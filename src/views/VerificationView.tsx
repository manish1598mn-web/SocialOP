import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { 
  analyzeSocialUrl, 
  simulateVerificationPipeline 
} from '../services/verificationService';
import { UrlValidationInput } from '../components/verification/UrlValidationInput';
import { ConfidenceBreakdownCard } from '../components/verification/ConfidenceBreakdownCard';
import { VerificationProgress } from '../components/verification/VerificationProgress';
import { PlatformBadge } from '../components/challenge/PlatformBadge';
import { Button } from '../components/common/Button';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorState } from '../components/common/ErrorState';
import { challengeService } from '../services/challengeService';
import { cloudVerificationService } from '../services/cloudVerificationService';
import type { VerificationStep, VerificationStatus, VerificationResult } from '../types';
import { ArrowLeft, ShieldCheck, CheckCircle2, Check, Clipboard, ExternalLink } from 'lucide-react';
import { useToast } from '../context/ToastContext';

export const VerificationView: React.FC = () => {
  const { user, isGuest, requireAuth, activeChallenge, navigateTo, completeChallenge, updateChallengeProgress } = useApp();
  const { showToast } = useToast();

  const [url, setUrl] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationStatus, setVerificationStatus] = useState<VerificationStatus>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [verificationResult, setVerificationResult] = useState<VerificationResult | null>(null);
  // The cloud path's outcome. Kept separate from `verificationResult` on purpose:
  // that object carries a client-computed `confidenceBreakdown`, and after a real
  // server verification there is no client-side estimate to show — the server's own
  // score and message are the whole truth of what happened.
  const [cloudOutcome, setCloudOutcome] = useState<{ message: string; confidenceScore: number } | null>(null);

  const [steps, setSteps] = useState<VerificationStep[]>([
    { id: 'step_1', label: 'Recognizing link structure & domain', status: 'pending' },
    { id: 'step_2', label: 'Detecting social platform & account', status: 'pending' },
    { id: 'step_3', label: 'Locating published media & timestamp', status: 'pending' },
    { id: 'step_4', label: 'Compiling multi-factor verification score', status: 'pending' }
  ]);

  // Track the post-verify completion timer so it can be cancelled on unmount,
  // preventing a navigation fired from a component the user already left (A9).
  // Declared above the early return below to keep hook order stable.
  const completionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    return () => {
      if (completionTimerRef.current) clearTimeout(completionTimerRef.current);
    };
  }, []);

  if (!activeChallenge) {
    return (
      <EmptyState
        icon="🔗"
        title="No active challenge to verify"
        description="Accept a challenge first before submitting verification."
        actionText="EXPLORE CHALLENGES"
        onAction={() => navigateTo('home')}
      />
    );
  }

  const existingSubmissions = challengeService.getSubmittedUrls();
  // `analyzeSocialUrl` trims internally, so the raw input is fine here.
  const analysis = analyzeSocialUrl(url, { existingSubmissions });
  const targetPlatform = activeChallenge.platform === 'universal'
    ? (analysis.isSupported ? analysis.platform : null)
    : activeChallenge.platform;
  const connectedAccount = targetPlatform
    ? user.connectedAccounts?.find(a => a.platform === targetPlatform && a.isConnected)
    : null;

  const sanitizeUrl = (raw: string): string => {
    const trimmed = raw.trim();
    try {
      const u = new URL(trimmed);
      const trackingParams = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'igsh', 'si', 'feature', 'fbclid', 'ref'];
      trackingParams.forEach(param => u.searchParams.delete(param));
      return u.toString();
    } catch {
      return trimmed;
    }
  };

  const handlePasteFromClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        // Trimmed and sanitized tracking parameters to create a clean canonical proof URL
        const cleaned = sanitizeUrl(text);
        setUrl(cleaned);
        showToast('Pasted & sanitized canonical proof link! 📋', 'info', { duration: 1500 });
      }
    } catch {
      showToast('Unable to access clipboard. Please paste manually.', 'info');
    }
  };

  const handleStartVerification = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!analysis.isValid || !analysis.isSupported) {
      showToast(analysis.errorMessage || 'Please enter a valid social media URL', 'danger');
      return;
    }

    setIsVerifying(true);
    setVerificationStatus('validating_url');
    setErrorMessage(null);
    setVerificationResult(null);
    setCloudOutcome(null);
    updateChallengeProgress(activeChallenge.id, 'verifying');

    const challengeId = activeChallenge.id;
    // Trimmed once, here, and every downstream call gets the trimmed value.
    // `verify-proof` stores `(body.url ?? '').trim()` (index.ts:89) while
    // `award_completion` matches `submitted_url = p_submitted_url` *exactly* — so a
    // link pasted with surrounding whitespace used to verify, then fail to match,
    // and the failure was invisible because the client granted local XP anyway.
    const submittedUrl = url.trim();

    try {
      // Server-authoritative path: the Edge Function does a real fetch and the
      // award RPC grants XP against that verification. Runs for authenticated cloud
      // users, and falls back to the local simulation pipeline for guests or when
      // cloud is not configured.
      if (cloudVerificationService.isAvailable() && !isGuest) {
        const markAll = (status: VerificationStep['status'], detail?: string) =>
          setSteps(prev => prev.map(s => ({ ...s, status, detail })));

        markAll('in_progress');
        const cloud = await cloudVerificationService.verifyProof(challengeId, submittedUrl);

        if (cloud.status !== 'verified') {
          markAll('failed', cloud.message);
          setVerificationStatus('failed');
          setErrorMessage(cloud.message);
          return;
        }

        // Award BEFORE anything claims success. The order is the point: this used to
        // mark the challenge verified and toast "Proof accepted!" and *then* call the
        // RPC, falling through to a local `completeChallenge` when the server refused
        // — so a refused award still marked the mission complete and paid local XP,
        // in the one place the server is meant to be authoritative.
        const award = await cloudVerificationService.awardCompletion(challengeId, submittedUrl);

        // The server refuses to pay twice, and says so rather than failing: a repeat
        // submit of an already-completed challenge comes back `success: true` with
        // `alreadyAwarded: true`. Handled here rather than left to the local guard,
        // because the two states deserve different things — this is not an error, it is
        // a completion that already happened, so there is nothing to retry and nothing to
        // celebrate a second time (D21).
        if (award.success && award.alreadyAwarded) {
          // Routed away rather than left on this screen, and deliberately not shown as
          // a verification: the panel below renders only when there is an outcome to
          // report (`verificationResult || cloudOutcome`), and this response carries
          // neither — it is the server saying the award already exists, not a score.
          // Inventing one to fill the panel would be the same fabrication §7 removes
          // elsewhere. The toast carries the fact; home is where the result lives.
          showToast('This challenge is already complete 🎯', 'info');
          handleReset();
          navigateTo('home');
          return;
        }

        if (!award.success) {
          // Fail loudly. The server's own message, no toast claiming acceptance, and
          // no XP: the mission stays unverified and the user can retry.
          // `award.message` is optional on the result type, and every RPC refusal in
          // the migration supplies one — the fallback covers a transport failure.
          const refusal = award.message || 'The server could not award this completion.';
          markAll('failed', refusal);
          setVerificationStatus('failed');
          setErrorMessage(refusal);
          return;
        }

        markAll('completed');
        setVerificationStatus('verified');
        setCloudOutcome({ message: cloud.message, confidenceScore: cloud.confidenceScore });
        showToast('Proof accepted! 🎉', 'success', { icon: '🎉' });
        completionTimerRef.current = setTimeout(async () => {
          // The verified write happens once, here, inside `completeChallenge` — which
          // also reconciles XP/level/streak from the server through `serverProgress`.
          // `updateChallengeProgress(…, 'verified')` used to run above this, before
          // the award was even attempted.
          const ok = await completeChallenge(
            challengeId,
            submittedUrl,
            { xp: award.xp, level: award.level, streak: award.streak },
            // The only writer of `isVerified: true` in the app: this branch runs
            // because `verify-proof` fetched the post and returned this score.
            { confidenceScore: cloud.confidenceScore, isVerified: true }
          );
          if (!ok) {
            // Reachable for one realistic reason now: the local record already holds a
            // verified row for this challenge, so `completeChallenge` refused to write a
            // second one. The old wording ("could not be updated") described a storage
            // failure the user could do nothing about; this names the actual state.
            showToast('Proof verified, but this completion is already on your record.', 'danger');
          }
        }, 1800);
        return;
      }

      const result = await simulateVerificationPipeline(
        challengeId,
        submittedUrl,
        (stepIndex, updatedStep) => {
          setSteps(prev => {
            const next = [...prev];
            next[stepIndex] = updatedStep;
            return next;
          });
        },
        !!connectedAccount,
        { existingSubmissions }
      );

      setVerificationResult(result);
      setVerificationStatus(result.status);

      if (result.status === 'verified') {
        showToast('Proof accepted! 🎉', 'success', { icon: '🎉' });
        // `updateChallengeProgress(challengeId, 'verified')` used to run here. It is the
        // same redundant write §6 removed from the cloud branch above, and leaving it in
        // this branch is no longer merely redundant: it marks the row verified, and
        // `completeChallenge` — called below, one countdown later — now refuses a
        // challenge whose row is already verified. The verified write, `completedAt`,
        // `submittedUrl` and the `verified` timestamp are all `completeChallenge`'s, and
        // they are a superset of what this call did. It happens once, there.
        completionTimerRef.current = setTimeout(() => {
          // No `proofOutcome`: this pipeline simulates its result without fetching
          // anything, so the proof it produces must not claim verification. It gets
          // the self-attested default, which is what it is.
          completeChallenge(challengeId, submittedUrl);
        }, 1800);
      } else {
        setErrorMessage(result.message);
      }
    } catch (err) {
      console.error(err);
      setVerificationStatus('failed');
      setErrorMessage('Verification failed due to a connection error. Please retry.');
    } finally {
      setIsVerifying(false);
    }
  };

  const handleReset = () => {
    // Cancel any pending completion. The unmount effect cleared this, but "Try Again"
    // did not — so retrying inside the 1.8s window left the previous submission's
    // timer running, and it would complete a challenge the user had just backed out
    // of. Reachable in the cloud path whenever the success state is showing.
    if (completionTimerRef.current) {
      clearTimeout(completionTimerRef.current);
      completionTimerRef.current = null;
    }
    setVerificationStatus('idle');
    setErrorMessage(null);
    setVerificationResult(null);
    setCloudOutcome(null);
    setSteps([
      { id: 'step_1', label: 'Recognizing link structure & domain', status: 'pending' },
      { id: 'step_2', label: 'Detecting social platform & account', status: 'pending' },
      { id: 'step_3', label: 'Locating published media & timestamp', status: 'pending' },
      { id: 'step_4', label: 'Compiling multi-factor verification score', status: 'pending' }
    ]);
  };

  const getFailureSuggestion = () => {
    const msg = (errorMessage || '').toLowerCase();
    if (analysis.isPrivateLikely || msg.includes('private') || msg.includes('protected') || msg.includes('lock')) {
      return 'Your post or account might be set to private. Make sure your account privacy is public and the post visibility is set to Everyone in your platform settings, then try again.';
    }
    if (analysis.isTemporaryLikely || msg.includes('story') || msg.includes('ephemeral')) {
      return 'Stories expire after 24 hours. Submit a permanent Reel, Post, or Video link to guarantee verification.';
    }
    if (analysis.isDuplicate || msg.includes('already') || msg.includes('duplicate')) {
      return 'This link was already submitted for another challenge. Submit fresh proof created specifically for this challenge.';
    }
    if (!analysis.isSupported || msg.includes('unsupported')) {
      return 'SocialOP supports links from Instagram, TikTok, YouTube, X, Facebook, and Snapchat. Verify that your link is from one of these platforms.';
    }
    return 'Make sure the link opens directly to your public post in an incognito browser window, then paste and retry.';
  };

  // Detected URL preview data
  const showUrlPreview = url.trim().length > 10 && analysis.isSupported;

  return (
    <div style={{ maxWidth: '640px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      {/* Header Back Button */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <button
          onClick={() => navigateTo('active')}
          className="btn btn-ghost btn-sm"
          style={{ gap: '6px' }}
          disabled={isVerifying}
        >
          <ArrowLeft size={18} />
          <span>Back to Challenge</span>
        </button>
      </div>

      {/* Main Verification Form Card */}
      <div
        className="card anim-slide-in"
        style={{
          padding: 'clamp(24px, 5vw, 36px)',
          borderRadius: 'var(--radius-2xl)',
          border: '1.5px solid var(--border-subtle)',
          background: 'var(--bg-surface-elevated)',
          boxShadow: 'var(--shadow-lg)',
          backdropFilter: 'blur(16px)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: 'var(--space-3)' }}>
          <span style={{ fontSize: '1.5rem' }}>🔗</span>
          <div>
            <h1 className="text-h1" style={{ fontSize: '1.5rem', margin: 0 }}>Verify Challenge</h1>
            <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
              Submit your public social media post or story link
            </span>
          </div>
        </div>

        {/* Selected Challenge Snippet */}
        <div
          style={{
            padding: '12px 16px',
            background: 'var(--bg-surface-glass)',
            borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--border-subtle)',
            marginBottom: 'var(--space-4)',
            fontWeight: 700,
            fontSize: 'var(--text-sm)',
            color: 'var(--text-primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '8px'
          }}
        >
          <span>"{activeChallenge.title}"</span>
          <span
            style={{
              padding: '2px 8px',
              borderRadius: 'var(--radius-full)',
              backgroundColor: 'rgba(109, 61, 245, 0.15)',
              border: '1px solid rgba(109, 61, 245, 0.3)',
              color: 'var(--accent-purple)',
              fontSize: '11px',
              fontWeight: 800,
              textTransform: 'capitalize'
            }}
          >
            #{activeChallenge.category}
          </span>
        </div>

        {/* Guest Session Notice */}
        {isGuest && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '12px 16px',
              borderRadius: 'var(--radius-lg)',
              backgroundColor: 'rgba(109, 61, 245, 0.08)',
              border: '1px solid rgba(109, 61, 245, 0.25)',
              marginBottom: 'var(--space-4)',
              gap: '12px',
              flexWrap: 'wrap'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '1.25rem' }}>👤</span>
              <div>
                <strong style={{ fontSize: '13px', color: 'var(--text-primary)', display: 'block' }}>
                  Guest Session — Local Mode
                </strong>
                <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                  Sign in to save your verified mission to the live network & leaderboard.
                </span>
              </div>
            </div>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => requireAuth('active')}
              style={{ padding: '6px 14px', fontSize: '12px', fontWeight: 700 }}
            >
              Sign In / Register
            </button>
          </div>
        )}

        {/* Connected Social Account Status Indicator or Pro Tip */}
        {connectedAccount ? (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '8px 14px',
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'rgba(16, 185, 129, 0.12)',
              border: '1px solid rgba(16, 185, 129, 0.25)',
              marginBottom: 'var(--space-5)',
              fontSize: 'var(--text-xs)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--accent-green)', fontWeight: 700 }}>
              <Check size={14} />
              <span>{targetPlatform ? targetPlatform.toUpperCase() : 'ACCOUNT'} linked ({connectedAccount.username})</span>
            </div>
            <span style={{ color: 'var(--text-muted)', fontSize: '11px' }}>Boosts verification score</span>
          </div>
        ) : (
          <div
            style={{
              padding: '10px 14px',
              borderRadius: 'var(--radius-md)',
              background: 'rgba(109, 61, 245, 0.12)',
              border: '1px solid rgba(109, 61, 245, 0.25)',
              marginBottom: 'var(--space-5)',
              fontSize: '11px',
              fontWeight: 600,
              color: 'var(--accent-purple)',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <span>🌐 Paste your public social post URL below to verify.</span>
          </div>
        )}

        {/* Live scanning progress checklist */}
        {verificationStatus !== 'idle' && (
          <VerificationProgress steps={steps} status={verificationStatus} />
        )}

        {/* Failure Message state using ErrorState */}
        {verificationStatus === 'failed' ? (
          <ErrorState
            title="Could Not Verify Content"
            description={errorMessage || "We couldn't confirm that this content matches the challenge."}
            suggestion={getFailureSuggestion()}
            errorCode={analysis.code || 'VERIFICATION_UNCONFIRMED'}
            actionText="Try Again"
            onAction={handleReset}
            secondaryActionText="View Challenge"
            onSecondaryAction={() => navigateTo('active')}
          />
        ) : verificationStatus === 'verified' && (verificationResult || cloudOutcome) ? (
          /* Verified Success Breakdown State (Phase 25) */
          <div style={{ marginBottom: 'var(--space-6)', animation: 'cardSlideIn 0.3s ease-out' }}>
            <div
              style={{
                padding: 'var(--space-5)',
                borderRadius: 'var(--radius-xl)',
                backgroundColor: 'rgba(16, 185, 129, 0.15)',
                border: '1.5px solid rgba(16, 185, 129, 0.35)',
                marginBottom: 'var(--space-4)',
                textAlign: 'center',
                boxShadow: '0 0 24px rgba(16, 185, 129, 0.2)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', color: 'var(--accent-green)', fontWeight: 800, marginBottom: '6px' }}>
                <CheckCircle2 size={26} />
                <span style={{ fontSize: '1.25rem' }}>PROOF ACCEPTED & VERIFIED!</span>
              </div>
              <p className="text-body-sm" style={{ color: 'var(--text-secondary)', margin: '0 0 var(--space-3)' }}>
                {verificationResult?.message ?? cloudOutcome?.message}
              </p>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '6px 14px',
                  borderRadius: 'var(--radius-full)',
                  backgroundColor: 'rgba(16, 185, 129, 0.2)',
                  color: 'var(--accent-green)',
                  fontWeight: 800,
                  fontSize: '13px'
                }}
              >
                <span>🎉 +100 XP Awarded</span>
              </div>
            </div>

            {/* Score & Factors Breakdown */}
            {verificationResult?.confidenceBreakdown ? (
              <ConfidenceBreakdownCard
                breakdown={verificationResult.confidenceBreakdown}
                submissionType="url"
              />
            ) : cloudOutcome ? (
              <div
                style={{
                  padding: 'var(--space-4)',
                  borderRadius: 'var(--radius-lg)',
                  backgroundColor: 'var(--bg-surface-glass)',
                  border: '1px solid var(--border-subtle)',
                  textAlign: 'center'
                }}
              >
                <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--accent-green)', lineHeight: 1 }}>
                  {Math.round(cloudOutcome.confidenceScore)}%
                </div>
                <div style={{ fontSize: 'var(--text-xs)', fontWeight: 700, color: 'var(--text-muted)', marginTop: '4px' }}>
                  Confidence reported by the verification service
                </div>
              </div>
            ) : null}

            <div style={{ marginTop: 'var(--space-4)', textAlign: 'center' }}>
              <Button
                variant="primary"
                size="lg"
                fullWidth
                onClick={() => navigateTo('completion', activeChallenge.id)}
              >
                View Mission Celebration 🚀
              </Button>
            </div>
          </div>
        ) : (
          /* Initial Form State */
          <form onSubmit={handleStartVerification}>
            <div style={{ marginBottom: 'var(--space-4)' }}>
              <UrlValidationInput
                url={url}
                onChange={setUrl}
                analysis={analysis}
                disabled={isVerifying}
              />
            </div>

            {/* Quick Actions Bar */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '8px',
                marginBottom: 'var(--space-5)'
              }}
            >
              <button
                type="button"
                onClick={handlePasteFromClipboard}
                disabled={isVerifying}
                className="btn btn-ghost btn-sm"
                style={{
                  gap: '6px',
                  fontSize: '12px',
                  fontWeight: 700,
                  color: 'var(--color-primary)'
                }}
              >
                <Clipboard size={14} />
                <span>Paste from Clipboard</span>
              </button>

              {analysis.isValid && (
                <a
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-ghost btn-sm"
                  style={{
                    gap: '6px',
                    fontSize: '12px',
                    fontWeight: 700,
                    padding: '6px 14px',
                    borderRadius: 'var(--radius-full)',
                    textDecoration: 'none'
                  }}
                >
                  <ExternalLink size={14} />
                  <span>Preview Link</span>
                </a>
              )}
            </div>

            {/* URL Preview Card */}
            {showUrlPreview && (
              <div
                style={{
                  padding: '14px 16px',
                  borderRadius: 'var(--radius-lg)',
                  background: 'var(--bg-surface-glass)',
                  border: '1.5px solid var(--border-subtle)',
                  marginBottom: 'var(--space-5)',
                  animation: 'cardSlideIn 0.25s ease-out'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                  <PlatformBadge platform={analysis.platform} size="sm" />
                  <div>
                    <div style={{ fontSize: '11px', fontWeight: 800, color: 'var(--text-primary)', textTransform: 'uppercase' }}>
                      {analysis.platform.toUpperCase()} CONTENT DETECTED
                    </div>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                      {analysis.contentType ? `Type: ${analysis.contentType}` : 'Analyzing content format...'}
                    </div>
                  </div>
                </div>

                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 1fr)',
                  gap: '8px',
                  marginTop: '8px'
                }}>
                  <div style={{
                    padding: '6px 10px',
                    borderRadius: 'var(--radius-sm)',
                    background: 'rgba(16, 185, 129, 0.15)',
                    border: '1px solid rgba(16, 185, 129, 0.25)',
                    textAlign: 'center'
                  }}>
                    <div style={{ fontSize: '10px', fontWeight: 800, color: 'var(--accent-green)' }}>✓ PLATFORM</div>
                    <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-primary)', textTransform: 'capitalize' }}>{analysis.platform}</div>
                  </div>
                  <div style={{
                    padding: '6px 10px',
                    borderRadius: 'var(--radius-sm)',
                    background: analysis.isValid ? 'rgba(16, 185, 129, 0.15)' : 'rgba(255, 184, 0, 0.15)',
                    border: `1px solid ${analysis.isValid ? 'rgba(16, 185, 129, 0.25)' : 'rgba(255, 184, 0, 0.25)'}`,
                    textAlign: 'center'
                  }}>
                    <div style={{ fontSize: '10px', fontWeight: 800, color: analysis.isValid ? 'var(--accent-green)' : 'var(--accent-gold)' }}>
                      {analysis.isValid ? '✓' : '⚠'} LINK
                    </div>
                    <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-primary)' }}>
                      {analysis.isValid ? 'Valid' : 'Check'}
                    </div>
                  </div>
                  <div style={{
                    padding: '6px 10px',
                    borderRadius: 'var(--radius-sm)',
                    background: connectedAccount ? 'rgba(16, 185, 129, 0.15)' : 'var(--bg-surface-glass)',
                    textAlign: 'center',
                    border: connectedAccount ? '1px solid rgba(16, 185, 129, 0.25)' : '1px solid var(--border-subtle)'
                  }}>
                    <div style={{ fontSize: '10px', fontWeight: 800, color: connectedAccount ? 'var(--accent-green)' : 'var(--text-muted)' }}>
                      {connectedAccount ? '✓' : '○'} ACCOUNT
                    </div>
                    <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-primary)' }}>
                      {connectedAccount ? 'Linked' : 'Manual'}
                    </div>
                  </div>
                </div>
              </div>
            )}

            <Button
              type="submit"
              variant="primary"
              size="xl"
              fullWidth
              loading={isVerifying}
              loadingText="Verifying Social Link in Orbit..."
              disabled={!url.trim() || !analysis.isSupported}
              icon={<ShieldCheck size={20} />}
              style={{
                fontSize: '1.05rem',
                fontWeight: 800
              }}
            >
              Verify Social Link
            </Button>
          </form>
        )}

        {/* What We Verify Trust Card */}
        <div
          style={{
            marginTop: 'var(--space-6)',
            padding: 'var(--space-4)',
            borderRadius: 'var(--radius-lg)',
            backgroundColor: 'var(--bg-surface-glass)',
            border: '1px solid var(--border-subtle)',
            fontSize: 'var(--text-xs)'
          }}
        >
          <div style={{ fontWeight: 800, color: 'var(--text-primary)', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <ShieldCheck size={16} color="var(--accent-purple)" />
            <span>Multi-Factor Verification Protocol</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '8px', color: 'var(--text-secondary)', fontWeight: 600 }}>
            {cloudVerificationService.isAvailable() && !isGuest ? (
              <>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><span style={{ color: 'var(--accent-green)' }}>✓</span> Our server opens the link and reads the post</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><span style={{ color: 'var(--accent-green)' }}>✓</span> The post is scored 60–90 from what it finds</div>
              </>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>Your link is verified for authentic platform structure and format</div>
            )}
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><span style={{ color: 'var(--accent-green)' }}>✓</span> A link you already submitted is rejected to prevent duplicate claiming</div>
          </div>
        </div>
      </div>
    </div>
  );
};
