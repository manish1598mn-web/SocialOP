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
  const { user, activeChallenge, navigateTo, completeChallenge, updateChallengeProgress } = useApp();
  const { showToast } = useToast();

  const [url, setUrl] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationStatus, setVerificationStatus] = useState<VerificationStatus>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [verificationResult, setVerificationResult] = useState<VerificationResult | null>(null);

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
        icon="ðŸ”—"
        title="No active challenge to verify"
        description="Accept a challenge first before submitting verification."
        actionText="EXPLORE CHALLENGES"
        onAction={() => navigateTo('home')}
      />
    );
  }

  const existingSubmissions = challengeService.getSubmittedUrls();
  const analysis = analyzeSocialUrl(url, {
    existingSubmissions,
    acceptedAt: activeChallenge.createdAt
  });
  const targetPlatform = activeChallenge.platform === 'universal'
    ? (analysis.isSupported ? analysis.platform : null)
    : activeChallenge.platform;
  const connectedAccount = targetPlatform
    ? user.connectedAccounts?.find(a => a.platform === targetPlatform && a.isConnected)
    : null;

  const handlePasteFromClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setUrl(text);
        showToast('Pasted from clipboard! ðŸ“‹', 'info', { duration: 1500 });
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
    updateChallengeProgress(activeChallenge.id, 'verifying');

    const challengeId = activeChallenge.id;
    const submittedUrl = url;

    try {
      // Server-authoritative path: the Edge Function does a real fetch and the
      // award RPC grants XP against that verification. Falls back to the local
      // (offline/demo) pipeline when cloud is not configured.
      if (cloudVerificationService.isAvailable()) {
        const markAll = (status: VerificationStep['status'], detail?: string) =>
          setSteps(prev => prev.map(s => ({ ...s, status, detail })));

        markAll('in_progress');
        const cloud = await cloudVerificationService.verifyProof(challengeId, submittedUrl);
        markAll(cloud.status === 'verified' ? 'completed' : 'failed', cloud.message);
        setVerificationStatus(cloud.status);

        if (cloud.status === 'verified') {
          showToast('Proof accepted! ðŸŽ‰', 'success', { icon: 'ðŸŽ‰' });
          updateChallengeProgress(challengeId, 'verified');
          completionTimerRef.current = setTimeout(async () => {
            // Award XP server-side (authoritative), then complete locally for
            // bookkeeping while reconciling XP/level/streak from the server.
            const award = await cloudVerificationService.awardCompletion(challengeId, submittedUrl);
            completeChallenge(
              challengeId,
              submittedUrl,
              award.success ? { xp: award.xp, level: award.level, streak: award.streak } : undefined
            );
          }, 1800);
        } else {
          setErrorMessage(cloud.message);
        }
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
        {
          existingSubmissions,
          acceptedAt: activeChallenge.createdAt
        }
      );

      setVerificationResult(result);
      setVerificationStatus(result.status);

      if (result.status === 'verified') {
        showToast('Proof accepted! ðŸŽ‰', 'success', { icon: 'ðŸŽ‰' });
        updateChallengeProgress(challengeId, 'verified');
        completionTimerRef.current = setTimeout(() => {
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
    setVerificationStatus('idle');
    setErrorMessage(null);
    setVerificationResult(null);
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
          border: '1.5px solid var(--color-border)',
          background: 'var(--color-surface)',
          boxShadow: 'var(--shadow-lg)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: 'var(--space-3)' }}>
          <span style={{ fontSize: '1.5rem' }}>ðŸ”—</span>
          <div>
            <h1 className="text-h1" style={{ fontSize: '1.5rem', margin: 0 }}>Verify Challenge</h1>
            <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
              Submit your public social media post or story link
            </span>
          </div>
        </div>

        {/* Selected Challenge Snippet */}
        <div
          style={{
            padding: '12px 16px',
            background: 'var(--color-bg)',
            borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--color-border)',
            marginBottom: 'var(--space-4)',
            fontWeight: 700,
            fontSize: 'var(--text-sm)',
            color: 'var(--color-text-primary)'
          }}
        >
          "{activeChallenge.title}"
        </div>

        {/* Connected Social Account Status Indicator or Pro Tip */}
        {connectedAccount ? (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '8px 14px',
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'var(--color-success-bg)',
              border: '1px solid rgba(16, 185, 129, 0.25)',
              marginBottom: 'var(--space-5)',
              fontSize: 'var(--text-xs)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--color-success)', fontWeight: 700 }}>
              <Check size={14} />
              <span>{targetPlatform ? targetPlatform.toUpperCase() : 'ACCOUNT'} linked ({connectedAccount.username})</span>
            </div>
            <span style={{ color: 'var(--color-text-muted)', fontSize: '11px' }}>Adds confidence</span>
          </div>
        ) : (
          <div
            style={{
              padding: '10px 14px',
              borderRadius: 'var(--radius-md)',
              background: 'var(--color-primary-bg)',
              border: '1px solid rgba(109, 61, 245, 0.2)',
              marginBottom: 'var(--space-5)',
              fontSize: '11px',
              fontWeight: 600,
              color: 'var(--color-primary)',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <span>ðŸŒ To Verify the challenge completed paste the public link below .</span>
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
        ) : verificationStatus === 'verified' && verificationResult ? (
          /* Verified Success Breakdown State */
          <div style={{ marginBottom: 'var(--space-6)', animation: 'cardSlideIn 0.3s ease-out' }}>
            <div
              style={{
                padding: 'var(--space-4)',
                borderRadius: 'var(--radius-lg)',
                backgroundColor: 'var(--color-success-bg)',
                border: '1.5px solid rgba(16, 185, 129, 0.3)',
                marginBottom: 'var(--space-4)',
                textAlign: 'center'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', color: 'var(--color-success)', fontWeight: 800, marginBottom: '6px' }}>
                <CheckCircle2 size={24} />
                <span style={{ fontSize: '1.1rem' }}>PROOF ACCEPTED</span>
              </div>
              <p className="text-body-sm" style={{ color: 'var(--color-text-secondary)', margin: 0 }}>
                {verificationResult.message}
              </p>
            </div>

            {/* Score & Factors Breakdown */}
            {verificationResult.confidenceBreakdown && (
              <ConfidenceBreakdownCard
                breakdown={verificationResult.confidenceBreakdown}
                submissionType="url"
              />
            )}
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
                  background: 'var(--color-bg)',
                  border: '1.5px solid var(--color-border)',
                  marginBottom: 'var(--space-5)',
                  animation: 'cardSlideIn 0.25s ease-out'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                  <PlatformBadge platform={analysis.platform} size="sm" />
                  <div>
                    <div style={{ fontSize: '11px', fontWeight: 800, color: 'var(--color-text-primary)', textTransform: 'uppercase' }}>
                      {analysis.platform.toUpperCase()} CONTENT DETECTED
                    </div>
                    <div style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>
                      {analysis.contentType ? `Type: ${analysis.contentType}` : 'Analyzing content type...'}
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
                    background: 'var(--color-success-bg)',
                    textAlign: 'center'
                  }}>
                    <div style={{ fontSize: '10px', fontWeight: 800, color: 'var(--color-success)' }}>âœ“ PLATFORM</div>
                    <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--color-text-primary)', textTransform: 'capitalize' }}>{analysis.platform}</div>
                  </div>
                  <div style={{
                    padding: '6px 10px',
                    borderRadius: 'var(--radius-sm)',
                    background: analysis.isValid ? 'var(--color-success-bg)' : 'var(--color-warning-bg)',
                    textAlign: 'center'
                  }}>
                    <div style={{ fontSize: '10px', fontWeight: 800, color: analysis.isValid ? 'var(--color-success)' : 'var(--color-warning)' }}>
                      {analysis.isValid ? 'âœ“' : 'âš '} LINK
                    </div>
                    <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--color-text-primary)' }}>
                      {analysis.isValid ? 'Valid' : 'Check'}
                    </div>
                  </div>
                  <div style={{
                    padding: '6px 10px',
                    borderRadius: 'var(--radius-sm)',
                    background: connectedAccount ? 'var(--color-success-bg)' : 'var(--color-bg)',
                    textAlign: 'center',
                    border: connectedAccount ? 'none' : '1px solid var(--color-border)'
                  }}>
                    <div style={{ fontSize: '10px', fontWeight: 800, color: connectedAccount ? 'var(--color-success)' : 'var(--color-text-muted)' }}>
                      {connectedAccount ? 'âœ“' : 'â—‹'} ACCOUNT
                    </div>
                    <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--color-text-primary)' }}>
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
              loadingText="Verifying Social Link..."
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
            backgroundColor: 'var(--color-bg)',
            border: '1px solid var(--color-border)',
            fontSize: 'var(--text-xs)'
          }}
        >
          <div style={{ fontWeight: 800, color: 'var(--color-text-primary)', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <ShieldCheck size={16} color="var(--color-primary)" />
            <span>Multi-Factor Automated Social Checks</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '8px', color: 'var(--color-text-secondary)', fontWeight: 600 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><span style={{ color: 'var(--color-success)' }}>âœ“</span> Platform & Format Integrity</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><span style={{ color: 'var(--color-success)' }}>âœ“</span> Public Post Freshness Window</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><span style={{ color: 'var(--color-success)' }}>âœ“</span> Visual & Text OCR Heuristics</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><span style={{ color: 'var(--color-success)' }}>âœ“</span> Anti-Recycling Protection</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><span style={{ color: 'var(--color-success)' }}>âœ“</span> Challenge Hashtag Verification</div>
          </div>
        </div>
      </div>
    </div>
  );
};
