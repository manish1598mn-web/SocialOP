import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { challengeService } from '../services/challengeService';
import { SOCIALOP_CREATOR_ID } from '../services/seedChallenges';
import { useAcceptChallenge } from '../hooks/useAcceptChallenge';
import { ProofCard } from '../components/showcase/ProofCard';
import { Button } from '../components/common/Button';
import { EmptyState } from '../components/common/EmptyState';
import { PlatformBadge } from '../components/challenge/PlatformBadge';
import { ParticipantAvatarRing } from '../components/challenge/ParticipantAvatarRing';
import { ChallengeProgressPipeline } from '../components/challenge/ChallengeProgressPipeline';
import { 
  ArrowLeft, 
  Check, 
  Share2, 
  ShieldAlert, 
  UserX, 
  Flag, 
  MoreVertical, 
  Zap, 
  Clock, 
  Trophy, 
  Sparkles, 
  Send,
  Orbit
} from 'lucide-react';
import { ShareModal } from '../components/common/ShareModal';
import { ReportModal } from '../components/safety/ReportModal';
import { BlockUserModal } from '../components/safety/BlockUserModal';
import { ChallengeCommentsSection } from '../components/challenge/ChallengeCommentsSection';
import type { ChallengeCategory, ChallengeProgressStage } from '../types';

export const ChallengeDetailView: React.FC = () => {
  const {
    selectedChallengeId,
    navigateTo,
    activeChallenge,
    isUserBlocked,
    unblockUser,
    isGuest,
    requireAuth,
    refreshData,
    updateChallengeProgress
  } = useApp();
  const { requestAccept, replaceDialog } = useAcceptChallenge();
  const [showShare, setShowShare] = useState(false);
  const [showReport, setShowReport] = useState(false);
  const [reportMode, setReportMode] = useState<'challenge' | 'user'>('challenge');
  const [showBlockModal, setShowBlockModal] = useState(false);
  const [showCreatorMenu, setShowCreatorMenu] = useState(false);

  const challenge = selectedChallengeId
    ? challengeService.getChallengeById(selectedChallengeId)
    : undefined;

  if (!challenge) {
    return (
      <EmptyState
        icon="🔍"
        title="Challenge not found"
        description="This challenge might have expired or been removed."
        actionText="EXPLORE CHALLENGES"
        onAction={() => navigateTo('home')}
      />
    );
  }

  const proofs = challengeService.getCommunityProofs(challenge.id);

  const handleProofReact = (proofId: string, type: 'like' | 'fire') => {
    challengeService.toggleProofReaction(proofId, type);
    refreshData();
  };

  const isCurrentActive = activeChallenge?.id === challenge.id;
  const creatorId = challenge.creatorId || challenge.creatorHandle.replace('@', '');
  const creatorHandleClean = challenge.creatorHandle.replace('@', '');
  const creatorIsBlocked = isUserBlocked(creatorId) || isUserBlocked(creatorHandleClean);

  // User Participation State Tracking
  const userChallenges = challengeService.getUserChallenges();
  const userRecord = userChallenges.find(uc => uc.challengeId === challenge.id);
  const isCompleted = userRecord?.status === 'verified';
  const isVerifying = userRecord?.status === 'verifying' || userRecord?.status === 'submitted';
  const currentProgressStage: ChallengeProgressStage = userRecord?.progressStage || (
    isCompleted ? 'verified' : isVerifying ? 'verifying' : isCurrentActive ? 'creating' : 'accepted'
  );

  // Difficulty & Bounty Tier
  const difficulty = challenge.difficulty || 'medium';
  const xpReward = difficulty === 'hard' ? 200 : difficulty === 'medium' ? 100 : 50;

  // Category Color Accent
  const getCategoryColor = (cat: ChallengeCategory) => {
    switch (cat) {
      case 'creative':
      case 'photo':
        return 'var(--accent-magenta)';
      case 'fun':
      case 'random':
        return 'var(--accent-orange)';
      case 'social':
      case 'friends':
      case 'conversation':
        return 'var(--accent-blue)';
      case 'video':
        return 'var(--accent-cyan)';
      case 'trending':
        return 'var(--accent-gold)';
      default:
        return 'var(--accent-purple)';
    }
  };

  const categoryColor = getCategoryColor(challenge.category);

  // Creative Constraints
  const creativeConstraint = (challenge as { creativeConstraint?: string }).creativeConstraint;

  // Instructions Checklist
  const instructions = challenge.instructions && challenge.instructions.length > 0 ? challenge.instructions : [
    'Accept this mission to lock your spot in orbit and track progress.',
    `Create and record original content according to the prompt on ${challenge.platform === 'universal' ? 'your platform of choice' : challenge.platform.toUpperCase()}.`,
    `Submit your public post link for multi-factor verification to claim +${xpReward} XP!`
  ];

  const handleAccept = () => {
    if (isGuest) {
      requireAuth('challenge-detail');
      return;
    }

    if (isCurrentActive) {
      navigateTo('active');
      return;
    }

    requestAccept(challenge.id);
  };

  const openReportChallenge = () => {
    setReportMode('challenge');
    setShowReport(true);
  };

  const openReportCreator = () => {
    setShowCreatorMenu(false);
    setReportMode('user');
    setShowReport(true);
  };

  const openBlockCreator = () => {
    setShowCreatorMenu(false);
    setShowBlockModal(true);
  };

  return (
    <>
      <div style={{ maxWidth: '820px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 'var(--space-8)' }}>
        {/* Top Back Navigation & Report */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <button
            onClick={() => navigateTo('home')}
            className="btn btn-ghost btn-sm"
            style={{ gap: '6px' }}
          >
            <ArrowLeft size={18} />
            <span>Back to Challenges</span>
          </button>

          <button
            onClick={openReportChallenge}
            className="btn btn-ghost btn-sm"
            style={{ color: 'var(--accent-red)', gap: '6px' }}
          >
            <ShieldAlert size={16} />
            <span>Report Challenge</span>
          </button>
        </div>

        {/* Big Public Challenge Card with Category Glowing Accent */}
        <div
          className="card anim-slide-in"
          style={{
            position: 'relative',
            padding: 'clamp(24px, 5vw, 40px)',
            borderRadius: 'var(--radius-2xl)',
            background: 'var(--bg-surface-elevated)',
            border: '1.5px solid var(--border-subtle)',
            boxShadow: 'var(--shadow-lg)',
            backdropFilter: 'blur(16px)',
            overflow: 'hidden'
          }}
        >
          {/* Category Top Glowing Accent Line */}
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: '3px',
              background: categoryColor,
              boxShadow: `0 0 16px ${categoryColor}`
            }}
          />

          {/* Guest Orbiter Banner */}
          {isGuest && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '12px 18px',
                borderRadius: 'var(--radius-lg)',
                background: 'linear-gradient(135deg, rgba(109, 61, 245, 0.15), rgba(41, 121, 255, 0.1))',
                border: '1px solid rgba(109, 61, 245, 0.3)',
                marginBottom: 'var(--space-6)',
                gap: '12px',
                flexWrap: 'wrap'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontSize: '1.3rem' }}>👋</span>
                <div>
                  <div style={{ fontWeight: 800, fontSize: 'var(--text-sm)', color: 'var(--text-primary)' }}>
                    Viewing as Guest Orbiter
                  </div>
                  <div style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-xs)' }}>
                    Sign in to accept this mission, submit evidence, and earn +{xpReward} XP!
                  </div>
                </div>
              </div>
              <Button
                variant="primary"
                size="sm"
                onClick={() => requireAuth('challenge-detail')}
              >
                Sign In
              </Button>
            </div>
          )}

          {/* Metadata Pill Capsule Matrix */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '10px',
              marginBottom: 'var(--space-4)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <PlatformBadge platform={challenge.platform} size="md" />

              {/* Category Pill */}
              <span
                style={{
                  padding: '4px 12px',
                  borderRadius: 'var(--radius-full)',
                  backgroundColor: 'rgba(109, 61, 245, 0.12)',
                  border: `1px solid ${categoryColor}`,
                  color: categoryColor,
                  fontWeight: 800,
                  fontSize: '11px',
                  textTransform: 'capitalize',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px'
                }}
              >
                #{challenge.category}
              </span>

              {/* Difficulty Bounty XP Pill */}
              <span
                style={{
                  padding: '4px 12px',
                  borderRadius: 'var(--radius-full)',
                  background: difficulty === 'hard'
                    ? 'rgba(255, 77, 141, 0.12)'
                    : difficulty === 'medium'
                      ? 'rgba(255, 184, 0, 0.12)'
                      : 'rgba(16, 185, 129, 0.12)',
                  border: `1px solid ${
                    difficulty === 'hard'
                      ? 'rgba(255, 77, 141, 0.3)'
                      : difficulty === 'medium'
                        ? 'rgba(255, 184, 0, 0.3)'
                        : 'rgba(16, 185, 129, 0.3)'
                  }`,
                  color: difficulty === 'hard'
                    ? 'var(--accent-magenta)'
                    : difficulty === 'medium'
                      ? 'var(--accent-gold)'
                      : 'var(--accent-green)',
                  fontWeight: 800,
                  fontSize: '11px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  textTransform: 'capitalize'
                }}
              >
                <Zap size={11} /> {difficulty} (+{xpReward} XP)
              </span>

              {/* Estimated Time Pill */}
              <span
                style={{
                  padding: '4px 10px',
                  borderRadius: 'var(--radius-full)',
                  background: 'var(--bg-surface-glass)',
                  border: '1px solid var(--border-subtle)',
                  color: 'var(--text-secondary)',
                  fontWeight: 700,
                  fontSize: '11px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px'
                }}
              >
                <Clock size={11} /> {challenge.estimatedTime || '30m'}
              </span>
            </div>

            <button
              onClick={() => setShowShare(true)}
              className="btn-icon btn-ghost"
              style={{ borderRadius: '50%', width: '38px', height: '38px' }}
              title="Share Challenge"
            >
              <Share2 size={18} />
            </button>
          </div>

          {/* Challenge Headline */}
          <h1 className="text-h1" style={{ marginBottom: 'var(--space-3)', color: 'var(--text-primary)', fontSize: 'clamp(1.6rem, 4vw, 2.2rem)' }}>
            {challenge.title}
          </h1>

          {/* Challenge Description */}
          <p className="text-body" style={{ fontSize: 'var(--text-base)', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: 'var(--space-5)' }}>
            {challenge.description}
          </p>

          {/* Creative Constraint Callout Box (Phase 28) */}
          {creativeConstraint && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '12px 16px',
                borderRadius: 'var(--radius-lg)',
                background: 'linear-gradient(135deg, rgba(109, 61, 245, 0.12), rgba(255, 77, 141, 0.08))',
                border: '1px solid rgba(109, 61, 245, 0.3)',
                color: 'var(--text-primary)',
                fontSize: 'var(--text-sm)',
                marginBottom: 'var(--space-5)'
              }}
            >
              <Sparkles size={18} color="var(--accent-purple)" style={{ flexShrink: 0 }} />
              <div>
                <strong style={{ color: 'var(--accent-purple)', marginRight: '6px' }}>Creative Constraint:</strong>
                <span>"{creativeConstraint}"</span>
              </div>
            </div>
          )}

          {/* Universal Challenge Info Pill */}
          {challenge.platform === 'universal' && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 14px',
                background: 'rgba(41, 121, 255, 0.1)',
                borderRadius: 'var(--radius-md)',
                color: 'var(--accent-blue)',
                fontSize: 'var(--text-xs)',
                fontWeight: 700,
                marginBottom: 'var(--space-5)',
                border: '1px solid rgba(41, 121, 255, 0.25)'
              }}
            >
              <span>🌐</span>
              <span>Universal Challenge: Post and verify on TikTok, Instagram, YouTube, X, or Facebook!</span>
            </div>
          )}

          {/* Mission Execution Steps (Phase 28) */}
          <div
            style={{
              padding: '16px 20px',
              borderRadius: 'var(--radius-xl)',
              background: 'var(--bg-surface-glass)',
              border: '1px solid var(--border-subtle)',
              marginBottom: 'var(--space-6)'
            }}
          >
            <div style={{ fontSize: '11px', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '12px' }}>
              Mission Instructions
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {instructions.map((step, idx) => (
                <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: 'var(--text-sm)', color: 'var(--text-primary)' }}>
                  <div
                    style={{
                      width: '20px',
                      height: '20px',
                      borderRadius: '50%',
                      background: 'rgba(109, 61, 245, 0.15)',
                      border: '1px solid rgba(109, 61, 245, 0.3)',
                      color: 'var(--accent-purple)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '11px',
                      fontWeight: 800,
                      flexShrink: 0,
                      marginTop: '2px'
                    }}
                  >
                    {idx + 1}
                  </div>
                  <span style={{ lineHeight: 1.5 }}>{step}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Dynamic Participant Avatar Ring (Phase 29) */}
          <ParticipantAvatarRing
            challenge={challenge}
            isCurrentActive={isCurrentActive}
            isCompleted={isCompleted}
          />

          {/* In-Flight Mission Pipeline Stepper (Phase 30) */}
          {(isCurrentActive || isCompleted || isVerifying) && (
            <div style={{ marginBottom: 'var(--space-6)' }}>
              <div style={{ fontSize: '11px', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '8px' }}>
                Your Mission Trajectory
              </div>
              <ChallengeProgressPipeline
                currentStage={currentProgressStage}
                timestamps={userRecord?.progressTimestamps}
                onAdvanceStage={(stage) => updateChallengeProgress(challenge.id, stage)}
                onVerifyClick={() => navigateTo('verify')}
              />
            </div>
          )}

          {/* Blocked Creator Banner */}
          {creatorIsBlocked && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '10px 14px',
                borderRadius: 'var(--radius-md)',
                background: 'rgba(239, 68, 68, 0.12)',
                border: '1px solid rgba(239, 68, 68, 0.3)',
                color: 'var(--accent-red)',
                fontSize: 'var(--text-xs)',
                fontWeight: 700,
                marginBottom: 'var(--space-4)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <UserX size={16} />
                <span>You have blocked this creator. Their challenges are hidden from your recommendations.</span>
              </div>
              <button
                onClick={() => unblockUser(creatorId)}
                className="btn btn-xs"
                style={{
                  background: 'var(--accent-red)',
                  color: '#fff',
                  border: 'none',
                  borderRadius: 'var(--radius-sm)',
                  padding: '4px 10px',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                Unblock
              </button>
            </div>
          )}

          {/* Creator Profile Attribution Card (Phase 30) */}
          <div
            style={{
              position: 'relative',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '14px 18px',
              borderRadius: 'var(--radius-xl)',
              border: '1px solid var(--border-subtle)',
              marginBottom: 'var(--space-6)',
              background: 'var(--bg-surface-glass)',
              backdropFilter: 'blur(12px)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, var(--accent-purple), var(--accent-blue))',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 800,
                  color: '#ffffff',
                  fontSize: '14px',
                  boxShadow: '0 2px 10px rgba(0, 0, 0, 0.3)'
                }}
              >
                {challenge.creatorName[0]}
              </div>
              <div>
                <div style={{ fontWeight: 800, fontSize: 'var(--text-sm)', color: 'var(--text-primary)' }}>{challenge.creatorName}</div>
                <div style={{ color: 'var(--accent-purple)', fontSize: '12px', fontWeight: 600 }}>{challenge.creatorHandle}</div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', position: 'relative' }}>
              {challenge.creatorId === SOCIALOP_CREATOR_ID && (
                <span
                  style={{
                    padding: '3px 10px',
                    borderRadius: 'var(--radius-full)',
                    background: 'rgba(16, 185, 129, 0.15)',
                    border: '1px solid rgba(16, 185, 129, 0.3)',
                    color: 'var(--accent-green)',
                    fontWeight: 800,
                    fontSize: '11px',
                    letterSpacing: '0.02em'
                  }}
                >
                  Official SocialOP
                </span>
              )}

              <button
                onClick={() => setShowCreatorMenu(prev => !prev)}
                className="btn-icon btn-ghost"
                style={{ borderRadius: '50%', width: '32px', height: '32px' }}
                title="Creator Safety Actions"
                aria-label="Creator Safety Actions"
              >
                <MoreVertical size={16} />
              </button>

              {showCreatorMenu && (
                <div
                  style={{
                    position: 'absolute',
                    top: 'calc(100% + 6px)',
                    right: 0,
                    zIndex: 20,
                    minWidth: '180px',
                    background: 'var(--bg-surface-elevated)',
                    border: '1px solid var(--border-medium)',
                    borderRadius: 'var(--radius-md)',
                    boxShadow: 'var(--shadow-xl)',
                    padding: '6px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '4px'
                  }}
                >
                  <button
                    onClick={openReportCreator}
                    className="btn btn-ghost btn-sm"
                    style={{
                      justifyContent: 'flex-start',
                      width: '100%',
                      padding: '8px 10px',
                      fontSize: 'var(--text-xs)',
                      gap: '8px',
                      color: 'var(--text-primary)'
                    }}
                  >
                    <Flag size={14} style={{ color: 'var(--accent-gold)' }} />
                    <span>Report Creator</span>
                  </button>

                  {creatorIsBlocked ? (
                    <button
                      onClick={() => {
                        unblockUser(creatorId);
                        setShowCreatorMenu(false);
                      }}
                      className="btn btn-ghost btn-sm"
                      style={{
                        justifyContent: 'flex-start',
                        width: '100%',
                        padding: '8px 10px',
                        fontSize: 'var(--text-xs)',
                        gap: '8px',
                        color: 'var(--accent-green)'
                      }}
                    >
                      <Check size={14} />
                      <span>Unblock Creator</span>
                    </button>
                  ) : (
                    <button
                      onClick={openBlockCreator}
                      className="btn btn-ghost btn-sm"
                      style={{
                        justifyContent: 'flex-start',
                        width: '100%',
                        padding: '8px 10px',
                        fontSize: 'var(--text-xs)',
                        gap: '8px',
                        color: 'var(--accent-red)'
                      }}
                    >
                      <UserX size={14} />
                      <span>Block Creator</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Adaptive State-Aware Primary Action Bar (Phase 30) */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 'var(--space-3)' }}>
            {isGuest ? (
              <Button
                variant="primary"
                size="xl"
                onClick={() => requireAuth('challenge-detail')}
                icon={<Check size={20} strokeWidth={3} />}
                style={{ fontSize: '1rem', fontWeight: 800 }}
              >
                SIGN IN TO ACCEPT MISSION
              </Button>
            ) : isCompleted ? (
              <Button
                variant="primary"
                size="xl"
                onClick={() => navigateTo('completion', challenge.id)}
                icon={<Trophy size={20} />}
                style={{ fontSize: '1rem', fontWeight: 800, background: 'linear-gradient(135deg, var(--accent-green), var(--accent-cyan))' }}
              >
                VIEW MISSION CELEBRATION 🏆
              </Button>
            ) : isVerifying ? (
              <Button
                variant="primary"
                size="xl"
                onClick={() => navigateTo('verify')}
                icon={<ShieldAlert size={20} />}
                style={{ fontSize: '1rem', fontWeight: 800 }}
              >
                CHECK VERIFICATION STATUS ⏳
              </Button>
            ) : isCurrentActive ? (
              <Button
                variant="primary"
                size="xl"
                onClick={() => navigateTo('verify')}
                icon={<Send size={18} />}
                style={{ fontSize: '1rem', fontWeight: 800 }}
              >
                SUBMIT PROOF TO VERIFY 🔗
              </Button>
            ) : (
              <Button
                variant="primary"
                size="xl"
                onClick={handleAccept}
                icon={<Check size={20} strokeWidth={3} />}
                style={{ fontSize: '1rem', fontWeight: 800 }}
              >
                ACCEPT MISSION (+{xpReward} XP) 🚀
              </Button>
            )}

            {isCurrentActive && !isCompleted ? (
              <Button
                variant="secondary"
                size="xl"
                onClick={() => navigateTo('active')}
                icon={<Orbit size={18} />}
              >
                ACTIVE ORBIT VIEW
              </Button>
            ) : (
              <Button
                variant="secondary"
                size="xl"
                onClick={() => setShowShare(true)}
                icon={<Share2 size={18} />}
              >
                SHARE CHALLENGE
              </Button>
            )}
          </div>
        </div>

        {/* Community Proofs / Evidence Showcase for this challenge */}
        {proofs.length > 0 && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-4)' }}>
              <div>
                <h3 className="text-h2" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span>📸</span> Your Evidence ({proofs.length})
                </h3>
                <p className="text-body-sm" style={{ color: 'var(--text-secondary)' }}>
                  Your submissions for this challenge
                </p>
              </div>

              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigateTo('showcase')}
              >
                View All Feed
              </Button>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                gap: 'var(--space-4)'
              }}
            >
              {proofs.map(proof => (
                <ProofCard
                  key={proof.id}
                  proof={proof}
                  showChallengeLink={false}
                  onReact={handleProofReact}
                />
              ))}
            </div>
          </div>
        )}

        {/* Challenge Community Discussion & Advice */}
        <ChallengeCommentsSection 
          targetId={challenge.id} 
          creatorId={challenge.creatorId} 
          returnView="challenge-detail"
        />
      </div>

      <ShareModal challenge={challenge} isOpen={showShare} onClose={() => setShowShare(false)} />
      <ReportModal
        challenge={challenge}
        targetUser={{
          id: creatorId,
          username: creatorHandleClean,
          displayName: challenge.creatorName
        }}
        initialMode={reportMode}
        isOpen={showReport}
        onClose={() => setShowReport(false)}
      />
      <BlockUserModal
        isOpen={showBlockModal}
        onClose={() => setShowBlockModal(false)}
        userToBlock={{
          id: creatorId,
          username: creatorHandleClean,
          displayName: challenge.creatorName
        }}
        onBlockSuccess={() => navigateTo('home')}
      />

      {replaceDialog}
    </>
  );
};
