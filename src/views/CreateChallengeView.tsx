import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { ChallengePreviewCard } from '../components/creator/ChallengePreviewCard';
import { AiChallengeGenerator } from '../components/creator/AiChallengeGenerator';
import { Button } from '../components/common/Button';
import type { SocialPlatform, ChallengeCategory, Challenge } from '../types';
import { Sparkles, Plus, Lock, ShieldCheck, ArrowRight, LogIn, Share2, Scale, Gem, Clock, AlertTriangle, ExternalLink, X } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { ShareModal } from '../components/common/ShareModal';
import { CreatorTermsModal } from '../components/creator/CreatorTermsModal';
import { HowItWorksModal } from '../components/common/HowItWorksModal';
import { draftService, type ChallengeDraft } from '../services/draftService';
import { challengeService } from '../services/challengeService';
import { activateOnKey } from '../utils/a11y';
import { getErrorMessage } from '../utils/errors';

const CATEGORIES: ChallengeCategory[] = ['fun', 'social', 'friends', 'creative', 'photo', 'video', 'conversation', 'random'];

export const CreateChallengeView: React.FC = () => {
  const { user, isGuest, createChallenge, navigateTo, requireAuth, isGenesisMode } = useApp();
  const { showToast } = useToast();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const platform: SocialPlatform = 'universal';
  const [category, setCategory] = useState<ChallengeCategory>('fun');
  const [showAiModal, setShowAiModal] = useState(false);
  const [showTermsModal, setShowTermsModal] = useState(false);
  const [termsAgreed, setTermsAgreed] = useState(true);
  const [isPublishing, setIsPublishing] = useState(false);
  const [publishedChallenge, setPublishedChallenge] = useState<Challenge | null>(null);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showHowItWorks, setShowHowItWorks] = useState(false);

  // Similar challenge detection (Duplicate Warning UX)
  const [similarChallenges, setSimilarChallenges] = useState<Array<{ challenge: Challenge; similarity: number }>>([]);
  const [dismissedDuplicateId, setDismissedDuplicateId] = useState<string | null>(null);

  // Draft autosave states
  const [pendingDraft, setPendingDraft] = useState<ChallengeDraft | null>(() => draftService.loadDraft());
  const [draftSavedTime, setDraftSavedTime] = useState<string>(() => draftService.getDraftAge());

  // Debounced duplicate detection
  useEffect(() => {
    if (title.trim().length < 5) {
      setSimilarChallenges([]);
      return;
    }

    const timer = setTimeout(() => {
      const matches = challengeService.findSimilarChallenges(title, 0.48);
      setSimilarChallenges(matches);
    }, 300);

    return () => clearTimeout(timer);
  }, [title]);

  // Autosave when typing
  useEffect(() => {
    if (!title.trim() && !description.trim()) return;
    const timer = setTimeout(() => {
      draftService.saveDraft({
        title,
        description,
        category,
        platform: 'universal'
      });
      setDraftSavedTime(draftService.getDraftAge());
    }, 1500);

    return () => clearTimeout(timer);
  }, [title, description, category]);

  const hasCompletedFirst = user.completedChallengesCount >= 1;
  const isLocked = isGuest || (!isGenesisMode && (!hasCompletedFirst || user.creatorCredits < 1));

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      showToast('Please enter a challenge prompt', 'warning');
      return;
    }

    if (isGuest) {
      requireAuth('create');
      return;
    }

    if (!isGenesisMode && !hasCompletedFirst) {
      showToast('You must complete at least 1 challenge before creating your own!', 'warning');
      return;
    }

    if (!isGenesisMode && user.creatorCredits < 1) {
      showToast('You need at least 1 Creator Credit to publish. Complete a challenge to earn credits!', 'warning');
      return;
    }

    if (!termsAgreed) {
      showToast('Please agree to the Creator Terms & Guidelines before publishing', 'warning');
      return;
    }

    setIsPublishing(true);

    try {
      const result = createChallenge({
        title: title.trim(),
        description: description.trim() || 'Record your reaction and post your proof link!',
        platform: 'universal',
        category,
        instructions: [
          'Choose any social platform of your choice',
          title.trim(),
          'Post to your public social account',
          'Return to SocialOP and verify your link'
        ]
      });

      setPublishedChallenge(result.challenge);
      draftService.deleteDraft();
      setPendingDraft(null);
    } catch (err: unknown) {
      showToast(getErrorMessage(err, 'Failed to create challenge'), 'danger');
    } finally {
      setIsPublishing(false);
    }
  };

  if (publishedChallenge) {
    return (
      <div style={{ maxWidth: '600px', margin: '0 auto', textAlign: 'center', padding: 'var(--space-8) var(--space-4)' }}>
        <div
          style={{
            width: '80px',
            height: '80px',
            borderRadius: '50%',
            backgroundColor: 'var(--color-success-bg)',
            color: 'var(--color-success)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '2.5rem',
            margin: '0 auto var(--space-4)',
            boxShadow: '0 8px 24px rgba(16, 185, 129, 0.25)',
            animation: 'bounceSubtle 2s infinite'
          }}
        >
          ðŸš€
        </div>

        <span className="text-caption" style={{ color: 'var(--color-success)', fontWeight: 800 }}>
          PUBLISHED TO COMMUNITY
        </span>

        <h1 className="text-display" style={{ margin: 'var(--space-2) 0 var(--space-3)' }}>
          YOUR CHALLENGE IS IN ORBIT!
        </h1>

        <p className="text-body" style={{ maxWidth: '460px', margin: '0 auto var(--space-8)' }}>
          Orbiters can now discover and attempt your challenge. Share it with your friends to see who accepts and finishes it first!
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
          <Button
            variant="accent-pink"
            size="xl"
            onClick={() => setShowShareModal(true)}
            icon={<Share2 size={20} />}
            fullWidth
          >
            SHARE WITH FRIENDS ðŸš€
          </Button>

          <Button
            variant="secondary"
            size="lg"
            onClick={() => navigateTo('my-challenges')}
            icon={<ArrowRight size={18} />}
            iconPosition="right"
            fullWidth
          >
            VIEW MY ORBIT & ANALYTICS
          </Button>

          <Button
            variant="ghost"
            size="md"
            onClick={() => {
              setPublishedChallenge(null);
              setTitle('');
              setDescription('');
            }}
            icon={<Plus size={16} />}
            fullWidth
          >
            Create Another Challenge
          </Button>
        </div>

        <ShareModal
          challenge={publishedChallenge}
          isOpen={showShareModal}
          onClose={() => setShowShareModal(false)}
        />
      </div>
    );
  }

  return (
    <>
      <div style={{ maxWidth: '1080px', margin: '0 auto' }}>
        {/* Header Row */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            marginBottom: 'var(--space-6)',
            flexWrap: 'wrap',
            gap: 'var(--space-4)'
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '1.4rem' }}>âž•</span>
              <h1 className="text-h1" style={{ margin: 0 }}>Launch Challenge</h1>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <div
              style={{
                padding: '8px 16px',
                borderRadius: 'var(--radius-full)',
                backgroundColor: isLocked ? 'var(--color-warning-bg)' : 'var(--color-pink-bg)',
                border: `1px solid ${isLocked ? 'rgba(245, 158, 11, 0.3)' : 'rgba(255, 77, 141, 0.3)'}`,
                color: isLocked ? 'var(--color-warning)' : 'var(--color-pink)',
                fontWeight: 800,
                fontSize: 'var(--text-sm)',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <span>{isLocked ? 'ðŸ”’' : 'ðŸ’Ž'}</span>
              <span>Credits: {isGuest ? 0 : user.creatorCredits}</span>
            </div>

            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowTermsModal(true)}
              style={{
                fontSize: '12px',
                fontWeight: 700,
                gap: '6px',
                border: '1px solid var(--color-border)',
                backgroundColor: 'var(--color-surface)'
              }}
            >
              <Scale size={15} />
              <span>Terms & Rules</span>
            </Button>

            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowHowItWorks(true)}
              style={{
                fontSize: '12px',
                fontWeight: 700,
                gap: '6px',
                border: '1px solid var(--color-border)',
                backgroundColor: 'var(--color-surface)'
              }}
            >
              <span>ðŸ’¡</span>
              <span>How It Works</span>
            </Button>

            <Button
              variant="accent-pink"
              size="sm"
              onClick={() => setShowAiModal(true)}
              icon={<Sparkles size={16} />}
            >
              AI Ideas
            </Button>
          </div>
        </div>

        {/* Gated Alert for Guests, Genesis Bootstrappers, or Locked Users */}
        {isGuest ? (
          <div
            style={{
              padding: '14px 18px',
              backgroundColor: 'var(--color-primary-bg)',
              border: '1.5px solid rgba(109, 61, 245, 0.3)',
              borderRadius: 'var(--radius-lg)',
              marginBottom: 'var(--space-6)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 'var(--space-4)',
              flexWrap: 'wrap'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Lock size={20} color="var(--color-primary)" />
              <div>
                <strong style={{ color: 'var(--color-primary)' }}>Creator Lab requires an account</strong>
                <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)', margin: '2px 0 0' }}>
                  Sign in or complete a challenge to start creating, earn credits, and track participant analytics!
                </p>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <Button variant="primary" size="sm" onClick={() => requireAuth('create')} icon={<LogIn size={15} />}>
                Sign In
              </Button>
              <Button variant="secondary" size="sm" onClick={() => navigateTo('home')}>
                Explore Challenges
              </Button>
            </div>
          </div>
        ) : isGenesisMode ? (
          <div
            style={{
              padding: '14px 18px',
              backgroundColor: 'rgba(16, 185, 129, 0.1)',
              border: '1.5px solid rgba(16, 185, 129, 0.35)',
              borderRadius: 'var(--radius-lg)',
              marginBottom: 'var(--space-6)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 'var(--space-4)',
              flexWrap: 'wrap'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Sparkles size={22} color="var(--color-success)" />
              <div>
                <strong style={{ color: 'var(--color-success)' }}>ðŸŒŸ Creator Studio Active</strong>
                <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)', margin: '2px 0 0' }}>
                  Create and publish interactive challenges for the community.
                </p>
              </div>
            </div>
            <Button variant="ghost" size="sm" onClick={() => setShowTermsModal(true)} style={{ fontSize: '12px' }}>
              Creator Rules
            </Button>
          </div>
        ) : !hasCompletedFirst ? (
          <div
            style={{
              padding: '14px 18px',
              backgroundColor: 'var(--color-warning-bg)',
              border: '1.5px solid rgba(245, 158, 11, 0.35)',
              borderRadius: 'var(--radius-lg)',
              marginBottom: 'var(--space-6)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 'var(--space-4)',
              flexWrap: 'wrap'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Lock size={20} color="var(--color-warning)" />
              <div>
                <strong style={{ color: 'var(--color-warning)' }}>Complete at least 1 challenge to unlock creation</strong>
                <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)', margin: '2px 0 0' }}>
                  Proof of participation keeps community missions high quality! Complete any mission to unlock Creator Studio and earn your first Creator Credit.
                </p>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <Button variant="ghost" size="sm" onClick={() => setShowTermsModal(true)} style={{ fontSize: '12px' }}>
                Terms & Rules
              </Button>
              <Button variant="primary" size="sm" onClick={() => navigateTo('home')}>
                Explore Challenges
              </Button>
            </div>
          </div>
        ) : user.creatorCredits < 1 ? (
          <div
            style={{
              padding: '14px 18px',
              backgroundColor: 'rgba(236, 72, 153, 0.1)',
              border: '1.5px solid rgba(236, 72, 153, 0.35)',
              borderRadius: 'var(--radius-lg)',
              marginBottom: 'var(--space-6)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 'var(--space-4)',
              flexWrap: 'wrap'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Gem size={20} color="var(--color-pink)" />
              <div>
                <strong style={{ color: 'var(--color-pink)' }}>0 Creator Credits Available</strong>
                <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)', margin: '2px 0 0' }}>
                  Publishing a challenge costs 1 Creator Credit. Complete any community challenge to replenish +1 Creator Credit!
                </p>
              </div>
            </div>
            <Button variant="accent-pink" size="sm" onClick={() => navigateTo('home')}>
              Earn Credits (+1)
            </Button>
          </div>
        ) : null}

        {/* Restore Draft Banner */}
        {pendingDraft && !title.trim() && (
          <div
            className="anim-slide-in"
            style={{
              padding: '14px 18px',
              borderRadius: 'var(--radius-xl)',
              background: 'linear-gradient(135deg, rgba(109, 61, 245, 0.08) 0%, rgba(0, 240, 255, 0.06) 100%)',
              border: '1.5px solid rgba(109, 61, 245, 0.35)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '12px',
              marginBottom: 'var(--space-5)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontSize: '1.4rem' }}>ðŸ“</span>
              <div>
                <div style={{ fontSize: '13px', fontWeight: 800, color: 'var(--color-text-primary)' }}>
                  Unfinished Challenge Draft Found
                </div>
                <div style={{ fontSize: '11px', color: 'var(--color-text-secondary)' }}>
                  "{pendingDraft.title || 'Untitled mission'}" â€¢ Saved {draftService.getDraftAge()}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  setTitle(pendingDraft.title);
                  setDescription(pendingDraft.description);
                  if (pendingDraft.category) setCategory(pendingDraft.category);
                  setPendingDraft(null);
                  showToast('Draft restored! âœ¨', 'info');
                }}
                style={{ borderRadius: 'var(--radius-full)', fontSize: '11px', fontWeight: 800 }}
              >
                Restore Draft
              </Button>

              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  draftService.deleteDraft();
                  setPendingDraft(null);
                  showToast('Draft discarded', 'info');
                }}
                style={{ borderRadius: 'var(--radius-full)', fontSize: '11px' }}
              >
                Discard
              </Button>
            </div>
          </div>
        )}

        {/* 2-Column Grid: Form Left, Real-Time Live Preview Right */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: 'var(--space-8)',
            alignItems: 'start'
          }}
        >
          {/* Form Left */}
          <form
            onSubmit={handlePublish}
            className="card"
            style={{
              padding: 'clamp(20px, 4vw, 32px)',
              borderRadius: 'var(--radius-2xl)',
              background: 'var(--color-surface)',
              border: '1.5px solid var(--color-border)',
              display: 'flex',
              flexDirection: 'column',
              gap: 'var(--space-5)'
            }}
          >
            {/* Title / Prompt */}
            <div className="input-group">
              <label className="input-label">
                Challenge Title <span style={{ color: 'var(--color-danger)' }}>*</span>
              </label>
              <textarea
                value={title}
                onChange={e => {
                  setTitle(e.target.value);
                  if (dismissedDuplicateId) setDismissedDuplicateId(null);
                }}
                placeholder="What should challengers do?"
                className="input-field"
                rows={3}
                style={{ resize: 'vertical', fontSize: 'var(--text-base)', lineHeight: 1.4 }}
                required
              />

              {/* Duplicate Warning Hint */}
              {similarChallenges.length > 0 && dismissedDuplicateId !== similarChallenges[0].challenge.id && (
                <div
                  className="anim-slide-in"
                  style={{
                    marginTop: '8px',
                    padding: '12px 14px',
                    borderRadius: 'var(--radius-lg)',
                    background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.08) 0%, rgba(236, 72, 153, 0.05) 100%)',
                    border: '1.5px solid rgba(245, 158, 11, 0.35)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '6px'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: 'var(--text-xs)', fontWeight: 800, color: 'var(--color-warning)' }}>
                      <AlertTriangle size={15} />
                      <span>Similar challenge already in orbit ({Math.round(similarChallenges[0].similarity * 100)}% match)</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setDismissedDuplicateId(similarChallenges[0].challenge.id)}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        color: 'var(--color-text-muted)',
                        cursor: 'pointer',
                        padding: '2px',
                        display: 'flex',
                        alignItems: 'center'
                      }}
                      title="Dismiss hint"
                    >
                      <X size={13} />
                    </button>
                  </div>

                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-primary)', fontWeight: 600 }}>
                    "{similarChallenges[0].challenge.title}"
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', marginTop: '2px' }}>
                    <span style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>
                      Created by {similarChallenges[0].challenge.creatorHandle} â€¢ Make your prompt unique to stand out!
                    </span>
                    <button
                      type="button"
                      onClick={() => navigateTo('challenge-detail', similarChallenges[0].challenge.id)}
                      className="btn btn-ghost btn-xs"
                      style={{ 
                        padding: '3px 8px', 
                        fontSize: '11px', 
                        color: 'var(--color-primary)', 
                        gap: '4px',
                        borderRadius: 'var(--radius-full)'
                      }}
                    >
                      <span>View Mission</span>
                      <ExternalLink size={12} />
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Description / Instructions */}
            <div className="input-group">
              <label className="input-label">Details (Optional)</label>
              <textarea
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder="Optional instructions or context..."
                className="input-field"
                rows={2}
                style={{ resize: 'vertical', fontSize: 'var(--text-sm)' }}
              />
            </div>

            {/* Category Pills */}
            <div className="input-group">
              <label className="input-label">Category</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {CATEGORIES.map(cat => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    style={{
                      padding: '6px 12px',
                      borderRadius: 'var(--radius-md)',
                      border: `1.5px solid ${category === cat ? 'var(--color-primary)' : 'var(--color-border)'}`,
                      backgroundColor: category === cat ? 'var(--color-primary-bg)' : 'var(--color-bg)',
                      color: category === cat ? 'var(--color-primary)' : 'var(--color-text-secondary)',
                      fontWeight: 600,
                      fontSize: 'var(--text-xs)',
                      textTransform: 'capitalize',
                      cursor: 'pointer'
                    }}
                  >
                    #{cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Creator Terms Agreement Checkbox */}
            <label
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '10px',
                cursor: 'pointer',
                fontSize: 'var(--text-xs)',
                color: 'var(--color-text-secondary)',
                lineHeight: 1.5,
                padding: '10px 12px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--color-bg)',
                border: `1px solid ${termsAgreed ? 'var(--color-border)' : 'rgba(239, 68, 68, 0.4)'}`
              }}
            >
              <input
                type="checkbox"
                checked={termsAgreed}
                onChange={e => setTermsAgreed(e.target.checked)}
                style={{ marginTop: '2px', cursor: 'pointer' }}
              />
              <span>
                I agree to SocialOP&apos;s{' '}
                <button
                  type="button"
                  onClick={e => {
                    e.preventDefault();
                    setShowTermsModal(true);
                  }}
                  style={{
                    color: 'var(--color-primary)',
                    fontWeight: 700,
                    textDecoration: 'underline',
                    background: 'none',
                    border: 'none',
                    padding: 0,
                    cursor: 'pointer'
                  }}
                >
                  Creator Terms & Safety Guidelines
                </button>
                . No dangerous stunts, harassment, or private info requests.
              </span>
            </label>

            {/* Submit Button */}
            <Button
              type="submit"
              variant="primary"
              size="xl"
              fullWidth
              loading={isPublishing}
              loadingText="Publishing Challenge..."
              disabled={!title.trim() || !termsAgreed}
              icon={<Plus size={20} strokeWidth={3} />}
              style={{
                marginTop: 'var(--space-2)',
                fontSize: '1.05rem',
                fontWeight: 800
              }}
            >
              {isGuest ? 'SIGN IN TO PUBLISH' : 'PUBLISH CHALLENGE'}
            </Button>

            {/* Autosave Status Indicator */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '-4px' }}>
              <span style={{ fontSize: '11px', color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center', gap: '5px' }}>
                <Clock size={12} />
                <span>{draftSavedTime ? `Draft autosaved ${draftSavedTime}` : 'Autosave enabled'}</span>
              </span>
              {title.trim() && (
                <button
                  type="button"
                  onClick={() => {
                    draftService.deleteDraft();
                    setTitle('');
                    setDescription('');
                    setDraftSavedTime('');
                    showToast('Draft cleared', 'info');
                  }}
                  style={{ border: 'none', background: 'transparent', color: 'var(--color-text-muted)', fontSize: '11px', cursor: 'pointer' }}
                >
                  Clear Form
                </button>
              )}
            </div>
          </form>

          {/* Real-time Preview Right */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            <div>
              <h3 className="text-h3" style={{ margin: 0 }}>Live Card Preview</h3>
            </div>

            <ChallengePreviewCard
              title={title}
              description={description}
              platform={platform}
              category={category}
              creatorHandle={isGuest ? '@you' : `@${user.username}`}
            />

            {/* Community Safety Note (Clickable to open Terms Modal) */}
            <div
              role="button"
              tabIndex={0}
              onClick={() => setShowTermsModal(true)}
              onKeyDown={activateOnKey(() => setShowTermsModal(true))}
              style={{
                padding: 'var(--space-4)',
                borderRadius: 'var(--radius-lg)',
                backgroundColor: 'var(--color-bg)',
                border: '1px solid var(--color-border)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '10px',
                cursor: 'pointer',
                transition: 'border-color 0.2s ease'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <ShieldCheck size={20} color="var(--color-mint)" style={{ flexShrink: 0 }} />
                <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', margin: 0 }}>
                  Screened for community safety. No dangerous stunts, harassment, or private requests.
                </p>
              </div>
              <span style={{ fontSize: '11px', color: 'var(--color-primary)', fontWeight: 700, whiteSpace: 'nowrap' }}>
                View Rules â†—
              </span>
            </div>

          </div>
        </div>
      </div>

      <AiChallengeGenerator
        isOpen={showAiModal}
        onClose={() => setShowAiModal(false)}
        onSelectIdea={idea => {
          setTitle(idea.title);
          setDescription(idea.description);
          setCategory(idea.category);
          showToast('Applied AI challenge idea! âœ¨', 'success');
        }}
      />

      <CreatorTermsModal
        isOpen={showTermsModal}
        onClose={() => setShowTermsModal(false)}
        onAccept={() => {
          setTermsAgreed(true);
          showToast('Creator Terms & Guidelines accepted! ðŸ›¡ï¸', 'success');
        }}
      />

      <HowItWorksModal
        isOpen={showHowItWorks}
        onClose={() => setShowHowItWorks(false)}
        onStart={() => setShowHowItWorks(false)}
      />
    </>
  );
};
