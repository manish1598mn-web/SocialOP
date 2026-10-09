import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { ChallengePreviewCard } from '../components/creator/ChallengePreviewCard';
import { OriginalityAssistant } from '../components/creator/OriginalityAssistant';
import { AiChallengeGenerator } from '../components/creator/AiChallengeGenerator';
import { Button } from '../components/common/Button';
import type { SocialPlatform, ChallengeCategory, Challenge, DifficultyLevel } from '../types';
import { Sparkles, Plus, Lock, ShieldCheck, ArrowRight, LogIn, Share2, Scale, Gem, Clock, Zap } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { ShareModal } from '../components/common/ShareModal';
import { CreatorTermsModal } from '../components/creator/CreatorTermsModal';
import { HowItWorksModal } from '../components/common/HowItWorksModal';
import { draftService, type ChallengeDraft } from '../services/draftService';
import { scanSafety } from '../services/aiSuggestionService';
import { activateOnKey } from '../utils/a11y';
import { getErrorMessage } from '../utils/errors';
import { CHALLENGE_CATEGORIES } from '../utils/challengeCategories';
import { getCategoryColor } from '../utils/colors';

const CATEGORIES: ChallengeCategory[] = CHALLENGE_CATEGORIES.map(c => c.id);

const PLATFORM_OPTIONS: Array<{ id: SocialPlatform; label: string; icon: string }> = [
  { id: 'universal', label: 'Any Platform', icon: '🌐' },
  { id: 'tiktok', label: 'TikTok', icon: '🎵' },
  { id: 'instagram', label: 'Instagram', icon: '📸' },
  { id: 'youtube', label: 'YouTube', icon: '▶️' },
  { id: 'x', label: 'X / Twitter', icon: '🐦' },
  { id: 'facebook', label: 'Facebook', icon: '👥' },
];

const DIFFICULTY_OPTIONS: Array<{ id: DifficultyLevel; label: string; xp: number; desc: string }> = [
  { id: 'easy', label: 'Easy', xp: 50, desc: 'Quick 1-step prompt' },
  { id: 'medium', label: 'Medium', xp: 100, desc: 'Standard challenge' },
  { id: 'hard', label: 'Hard', xp: 200, desc: 'Advanced creative effort' },
];

const ESTIMATED_TIME_OPTIONS = [15, 30, 45, 60];

const CONSTRAINT_SUGGESTIONS = [
  'Under 30 seconds',
  'Split screen reaction',
  'Sound effect only',
  'Exactly 3 cuts',
  'No dialogue / silent POV',
];

export const CreateChallengeView: React.FC = () => {
  const { user, isGuest, createChallenge, navigateTo, requireAuth, isGenesisMode } = useApp();
  const { showToast } = useToast();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [platform, setPlatform] = useState<SocialPlatform>('universal');
  const [category, setCategory] = useState<ChallengeCategory>('fun');
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('medium');
  const [creativeConstraint, setCreativeConstraint] = useState('');
  const [estimatedMinutes, setEstimatedMinutes] = useState<number>(30);

  const [showAiModal, setShowAiModal] = useState(false);
  const [showTermsModal, setShowTermsModal] = useState(false);
  const [termsAgreed, setTermsAgreed] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [publishedChallenge, setPublishedChallenge] = useState<Challenge | null>(null);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showHowItWorks, setShowHowItWorks] = useState(false);

  // Draft autosave states
  const [pendingDraft, setPendingDraft] = useState<ChallengeDraft | null>(() => draftService.loadDraft());
  const [draftSavedTime, setDraftSavedTime] = useState<string>(() => draftService.getDraftAge());

  // Autosave when typing
  useEffect(() => {
    if (!title.trim() && !description.trim()) return;
    const timer = setTimeout(() => {
      draftService.saveDraft({
        title,
        description,
        category,
        platform,
        difficulty,
        estimatedTime: `${estimatedMinutes} min`,
        instructions: creativeConstraint ? [creativeConstraint] : []
      });
      setDraftSavedTime(draftService.getDraftAge());
    }, 1200);

    return () => clearTimeout(timer);
  }, [title, description, category, platform, difficulty, creativeConstraint, estimatedMinutes]);

  const hasCompletedFirst = user.completedChallengesCount >= 1;
  const isLocked = isGuest || (!isGenesisMode && (!hasCompletedFirst || user.creatorCredits < 1));

  const handleApplyConstraint = (constraint: string) => {
    setCreativeConstraint(constraint);
    showToast(`Applied creative constraint: "${constraint}" ✨`, 'success');
  };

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

    const safety = scanSafety(`${title} ${description} ${creativeConstraint}`);
    if (!safety.isSafe) {
      showToast(safety.rejectionReason || 'This challenge was flagged by the safety screen.', 'danger');
      return;
    }

    setIsPublishing(true);

    try {
      const instructions = [
        platform === 'universal' ? 'Choose any social platform of your choice' : `Create content on ${platform}`,
        creativeConstraint ? `Creative Rule: ${creativeConstraint}` : title.trim(),
        'Post to your public social account',
        'Return to SocialOP and verify your link'
      ];

      const result = createChallenge({
        title: title.trim(),
        description: description.trim() || 'Record your reaction and post your proof link!',
        platform,
        category,
        difficulty,
        estimatedTime: `${estimatedMinutes} min`,
        instructions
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
          🚀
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
            SHARE WITH FRIENDS 🚀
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
              <span style={{ fontSize: '1.4rem' }}>➕</span>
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
              <span>{isLocked ? '🔒' : '💎'}</span>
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
              <span>💡</span>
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
                <strong style={{ color: 'var(--color-success)' }}>🌟 Creator Studio Active</strong>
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
              <span style={{ fontSize: '1.4rem' }}>📝</span>
              <div>
                <div style={{ fontSize: '13px', fontWeight: 800, color: 'var(--text-primary)' }}>
                  Unfinished Challenge Draft Found
                </div>
                <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                  "{pendingDraft.title || 'Untitled mission'}" • Saved {draftService.getDraftAge()}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  setTitle(pendingDraft.title || '');
                  setDescription(pendingDraft.description || '');
                  if (pendingDraft.category) setCategory(pendingDraft.category);
                  if (pendingDraft.platform) setPlatform(pendingDraft.platform);
                  if (pendingDraft.difficulty) setDifficulty(pendingDraft.difficulty);
                  if (pendingDraft.estimatedTime) {
                    const mins = parseInt(pendingDraft.estimatedTime, 10);
                    if (!Number.isNaN(mins)) setEstimatedMinutes(mins);
                  }
                  if (pendingDraft.instructions && pendingDraft.instructions[0]) {
                    setCreativeConstraint(pendingDraft.instructions[0]);
                  }
                  setPendingDraft(null);
                  showToast('Draft restored! ✨', 'info');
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
            gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
            gap: 'var(--space-8)',
            alignItems: 'start'
          }}
        >
          {/* Form Left: Creation Studio */}
          <form
            onSubmit={handlePublish}
            style={{
              padding: 'clamp(20px, 4vw, 32px)',
              borderRadius: 'var(--radius-2xl)',
              background: 'var(--bg-surface-elevated)',
              border: '1.5px solid var(--border-subtle)',
              boxShadow: 'var(--shadow-md)',
              display: 'flex',
              flexDirection: 'column',
              gap: 'var(--space-5)'
            }}
          >
            {/* Live Autosave Status Chip */}
            {(title.trim() || description.trim()) && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '7px 12px',
                  background: 'rgba(255, 255, 255, 0.03)',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-subtle)',
                  fontSize: '11px',
                  marginBottom: '2px'
                }}
              >
                <span style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <span>💾</span>
                  <span>Draft saved locally {draftSavedTime ? `• ${draftSavedTime}` : ''}</span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    draftService.deleteDraft();
                    setTitle('');
                    setDescription('');
                    setCreativeConstraint('');
                    setPendingDraft(null);
                    showToast('Draft discarded', 'info');
                  }}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: 'var(--accent-magenta)',
                    fontSize: '11px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    padding: '2px 6px',
                    borderRadius: '4px'
                  }}
                >
                  Discard Draft
                </button>
              </div>
            )}

            {/* Title / Prompt */}
            <div className="input-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <label className="input-label" style={{ margin: 0 }}>
                  Challenge Prompt <span style={{ color: 'var(--accent-red)' }}>*</span>
                </label>
                <span style={{ fontSize: '11px', color: title.length > 100 ? 'var(--accent-orange)' : 'var(--text-muted)' }}>
                  {title.length}/120
                </span>
              </div>
              <textarea
                value={title}
                maxLength={120}
                onChange={e => setTitle(e.target.value)}
                placeholder="What should challengers do? (e.g. Cook your comfort food with one hand only)"
                className="input-field"
                rows={3}
                style={{
                  resize: 'vertical',
                  fontSize: 'var(--text-base)',
                  lineHeight: 1.4,
                  backgroundColor: 'var(--bg-surface-glass)',
                  borderColor: 'var(--border-subtle)'
                }}
                required
              />

              {/* Originality Assistant (Phase 22 & 23) */}
              <div style={{ marginTop: '10px' }}>
                <OriginalityAssistant
                  title={title}
                  description={description}
                  constraint={creativeConstraint}
                  onApplyConstraint={handleApplyConstraint}
                  onViewSimilar={id => navigateTo('challenge-detail', id)}
                />
              </div>
            </div>

            {/* Description / Instructions */}
            <div className="input-group">
              <label className="input-label">Details & Context (Optional)</label>
              <textarea
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder="Add extra guidance, props needed, or filming tips..."
                className="input-field"
                rows={2}
                style={{
                  resize: 'vertical',
                  fontSize: 'var(--text-sm)',
                  backgroundColor: 'var(--bg-surface-glass)',
                  borderColor: 'var(--border-subtle)'
                }}
              />
            </div>

            {/* Category Pills */}
            <div className="input-group">
              <label className="input-label">Category</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {CATEGORIES.map(cat => {
                  const catColor = getCategoryColor(cat);
                  const isSelected = category === cat;

                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      style={{
                        padding: '6px 14px',
                        borderRadius: 'var(--radius-full)',
                        border: `1.5px solid ${isSelected ? catColor.color : 'var(--border-subtle)'}`,
                        backgroundColor: isSelected ? catColor.bg : 'var(--bg-surface-glass)',
                        color: isSelected ? catColor.color : 'var(--text-secondary)',
                        fontWeight: isSelected ? 800 : 600,
                        fontSize: '12px',
                        textTransform: 'capitalize',
                        cursor: 'pointer',
                        boxShadow: isSelected ? `0 0 12px ${catColor.glow}` : 'none',
                        transition: 'var(--transition-smooth)'
                      }}
                    >
                      #{cat}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Target Platform Selector */}
            <div className="input-group">
              <label className="input-label">Social Platform</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {PLATFORM_OPTIONS.map(opt => {
                  const isSelected = platform === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setPlatform(opt.id)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '6px 14px',
                        borderRadius: 'var(--radius-md)',
                        border: `1.5px solid ${isSelected ? 'var(--accent-purple)' : 'var(--border-subtle)'}`,
                        backgroundColor: isSelected ? 'rgba(109, 61, 245, 0.15)' : 'var(--bg-surface-glass)',
                        color: isSelected ? 'var(--accent-purple)' : 'var(--text-secondary)',
                        fontWeight: isSelected ? 700 : 500,
                        fontSize: '12px',
                        cursor: 'pointer',
                        transition: 'var(--transition-smooth)'
                      }}
                    >
                      <span>{opt.icon}</span>
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Difficulty Tier */}
            <div className="input-group">
              <label className="input-label">Difficulty & XP Bounty</label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
                {DIFFICULTY_OPTIONS.map(opt => {
                  const isSelected = difficulty === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setDifficulty(opt.id)}
                      style={{
                        padding: '10px 12px',
                        borderRadius: 'var(--radius-md)',
                        border: `1.5px solid ${isSelected ? 'var(--accent-gold)' : 'var(--border-subtle)'}`,
                        backgroundColor: isSelected ? 'rgba(255, 184, 0, 0.12)' : 'var(--bg-surface-glass)',
                        color: isSelected ? 'var(--accent-gold)' : 'var(--text-secondary)',
                        cursor: 'pointer',
                        textAlign: 'center',
                        transition: 'var(--transition-smooth)'
                      }}
                    >
                      <div style={{ fontWeight: 800, fontSize: '13px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
                        <Zap size={13} />
                        <span>{opt.label}</span>
                      </div>
                      <div style={{ fontSize: '11px', marginTop: '2px', opacity: 0.85 }}>
                        +{opt.xp} XP
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Creative Constraint Input (Phase 23) */}
            <div className="input-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <label className="input-label" style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Sparkles size={14} color="var(--accent-purple)" />
                  <span>Creative Constraint (Make It Unique)</span>
                </label>
                {creativeConstraint && (
                  <button
                    type="button"
                    onClick={() => setCreativeConstraint('')}
                    style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', fontSize: '11px', cursor: 'pointer' }}
                  >
                    Clear
                  </button>
                )}
              </div>
              <input
                type="text"
                value={creativeConstraint}
                onChange={e => setCreativeConstraint(e.target.value)}
                placeholder="e.g. Under 30 seconds, Split screen reaction, No cuts..."
                className="input-field"
                style={{
                  backgroundColor: 'var(--bg-surface-glass)',
                  borderColor: creativeConstraint ? 'var(--accent-purple)' : 'var(--border-subtle)',
                  fontSize: '13px'
                }}
              />
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '8px' }}>
                {CONSTRAINT_SUGGESTIONS.map((c, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => handleApplyConstraint(c)}
                    style={{
                      padding: '4px 10px',
                      borderRadius: 'var(--radius-sm)',
                      background: 'var(--bg-surface-glass)',
                      border: '1px solid var(--border-subtle)',
                      color: 'var(--text-secondary)',
                      fontSize: '11px',
                      cursor: 'pointer'
                    }}
                  >
                    + {c}
                  </button>
                ))}
              </div>
            </div>

            {/* Estimated Completion Time */}
            <div className="input-group">
              <label className="input-label">Estimated Time</label>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {ESTIMATED_TIME_OPTIONS.map(mins => {
                  const isSelected = estimatedMinutes === mins;
                  return (
                    <button
                      key={mins}
                      type="button"
                      onClick={() => setEstimatedMinutes(mins)}
                      style={{
                        padding: '6px 16px',
                        borderRadius: 'var(--radius-md)',
                        border: `1.5px solid ${isSelected ? 'var(--accent-blue)' : 'var(--border-subtle)'}`,
                        backgroundColor: isSelected ? 'rgba(41, 121, 255, 0.15)' : 'var(--bg-surface-glass)',
                        color: isSelected ? 'var(--accent-blue)' : 'var(--text-secondary)',
                        fontWeight: isSelected ? 700 : 500,
                        fontSize: '12px',
                        cursor: 'pointer'
                      }}
                    >
                      {mins} min
                    </button>
                  );
                })}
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
                color: 'var(--text-secondary)',
                lineHeight: 1.5,
                padding: '12px 14px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--bg-surface-glass)',
                border: `1px solid ${termsAgreed ? 'var(--border-subtle)' : 'rgba(239, 68, 68, 0.4)'}`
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
                    color: 'var(--accent-purple)',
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
              loadingText="Launching Challenge into Orbit..."
              disabled={!title.trim() || !termsAgreed}
              icon={<Plus size={20} strokeWidth={3} />}
              style={{
                marginTop: 'var(--space-2)',
                fontSize: '1.05rem',
                fontWeight: 800
              }}
            >
              {isGuest ? 'SIGN IN TO PUBLISH' : 'LAUNCH CHALLENGE INTO ORBIT 🚀'}
            </Button>

            {/* Autosave Status Indicator */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '-4px' }}>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '5px' }}>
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
                    setCreativeConstraint('');
                    setDraftSavedTime('');
                    showToast('Draft cleared', 'info');
                  }}
                  style={{ border: 'none', background: 'transparent', color: 'var(--text-muted)', fontSize: '11px', cursor: 'pointer' }}
                >
                  Clear Form
                </button>
              )}
            </div>
          </form>

          {/* Right Column: Sticky Live Card Preview */}
          <div
            style={{
              position: 'sticky',
              top: '90px',
              display: 'flex',
              flexDirection: 'column',
              gap: 'var(--space-4)'
            }}
          >
            <div>
              <h3 className="text-h3" style={{ margin: 0, fontSize: '1.15rem' }}>Live Card Preview</h3>
            </div>

            <ChallengePreviewCard
              title={title}
              description={description}
              platform={platform}
              category={category}
              difficulty={difficulty}
              creatorHandle={isGuest ? '@you' : `@${user.username}`}
              constraint={creativeConstraint}
              estimatedTime={`${estimatedMinutes} min`}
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
                backgroundColor: 'var(--bg-surface-elevated)',
                border: '1px solid var(--border-subtle)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '10px',
                cursor: 'pointer',
                transition: 'border-color 0.2s ease'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <ShieldCheck size={20} color="var(--accent-green)" style={{ flexShrink: 0 }} />
                <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', margin: 0 }}>
                  Screened for community safety — no dangerous activities allowed.
                </p>
              </div>
              <span style={{ fontSize: '11px', color: 'var(--accent-purple)', fontWeight: 700, whiteSpace: 'nowrap' }}>
                View Rules ↗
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
          showToast('Applied AI challenge idea! ✨', 'success');
        }}
      />

      <CreatorTermsModal
        isOpen={showTermsModal}
        onClose={() => setShowTermsModal(false)}
        onAccept={() => {
          setTermsAgreed(true);
          showToast('Creator Terms & Guidelines accepted! 🛡️', 'success');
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
