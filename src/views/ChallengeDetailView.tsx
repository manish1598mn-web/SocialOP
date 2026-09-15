import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { challengeService } from '../services/challengeService';
import { ProofCard } from '../components/showcase/ProofCard';
import { Button } from '../components/common/Button';
import { EmptyState } from '../components/common/EmptyState';
import { ArrowLeft, Check, Share2, ShieldAlert, UserX, Flag, MoreVertical } from 'lucide-react';
import { ShareModal } from '../components/common/ShareModal';
import { ReportModal } from '../components/safety/ReportModal';
import { BlockUserModal } from '../components/safety/BlockUserModal';
import { ChallengeCommentsSection } from '../components/challenge/ChallengeCommentsSection';

export const ChallengeDetailView: React.FC = () => {
  const { 
    selectedChallengeId, 
    navigateTo, 
    acceptChallenge, 
    activeChallenge, 
    isUserBlocked, 
    unblockUser,
    isGuest,
    requireAuth
  } = useApp();
  const [showShare, setShowShare] = useState(false);
  const [showReport, setShowReport] = useState(false);
  const [reportMode, setReportMode] = useState<'challenge' | 'user'>('challenge');
  const [showBlockModal, setShowBlockModal] = useState(false);
  const [showCreatorMenu, setShowCreatorMenu] = useState(false);

  const challenge = selectedChallengeId 
    ? challengeService.getChallengeById(selectedChallengeId) 
    : challengeService.getAllChallenges()[0];

  const proofs = challenge ? challengeService.getCommunityProofs(challenge.id) : [];

  if (!challenge) {
    return (
      <EmptyState
        icon="ðŸ”"
        title="Challenge not found"
        description="This challenge might have expired or been removed."
        actionText="EXPLORE CHALLENGES"
        onAction={() => navigateTo('home')}
      />
    );
  }

  const isCurrentActive = activeChallenge?.id === challenge.id;
  const creatorId = challenge.creatorId || challenge.creatorHandle.replace('@', '');
  const creatorHandleClean = challenge.creatorHandle.replace('@', '');
  const creatorIsBlocked = isUserBlocked(creatorId) || isUserBlocked(creatorHandleClean);

  const handleAccept = async () => {
    if (isGuest) {
      requireAuth('challenge-detail');
      return;
    }

    if (isCurrentActive) {
      navigateTo('active');
    } else {
      const ok = await acceptChallenge(challenge.id);
      if (ok) {
        navigateTo('active');
      }
    }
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
      <div style={{ maxWidth: '780px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 'var(--space-8)' }}>
        {/* Top Back Navigation */}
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
            style={{ color: 'var(--color-danger)', gap: '6px' }}
          >
            <ShieldAlert size={16} />
            <span>Report Challenge</span>
          </button>
        </div>

        {/* Big Public Challenge Card */}
        <div
          className="card anim-slide-in"
          style={{
            padding: 'clamp(24px, 5vw, 40px)',
            borderRadius: 'var(--radius-2xl)',
            background: 'var(--color-surface)',
            border: '2px solid var(--color-border)',
            boxShadow: 'var(--shadow-xl)'
          }}
        >
          {isGuest && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '12px 16px',
                borderRadius: 'var(--radius-lg)',
                background: 'linear-gradient(135deg, rgba(109, 61, 245, 0.12), rgba(0, 240, 255, 0.08))',
                border: '1px solid rgba(109, 61, 245, 0.25)',
                marginBottom: 'var(--space-5)',
                gap: '12px',
                flexWrap: 'wrap'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontSize: '1.3rem' }}>ðŸ‘‹</span>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 'var(--text-sm)', color: 'var(--color-text-primary)' }}>
                    Viewing as Guest Orbiter
                  </div>
                  <div className="text-caption" style={{ color: 'var(--color-text-secondary)' }}>
                    Sign in to accept this mission, submit evidence, and earn XP on the leaderboard!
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

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-4)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '1.4rem' }}>ðŸŽ¯</span>
              <span className="badge" style={{ backgroundColor: 'var(--color-primary-bg)', color: 'var(--color-primary)', fontWeight: 700, textTransform: 'capitalize' }}>
                #{challenge.category}
              </span>
            </div>

            <button
              onClick={() => setShowShare(true)}
              className="btn-icon btn-ghost"
              style={{ borderRadius: '50%', width: '38px', height: '38px' }}
              title="Share"
            >
              <Share2 size={18} />
            </button>
          </div>

          <h1 className="text-h1" style={{ marginBottom: 'var(--space-3)', color: 'var(--color-text-primary)' }}>
            {challenge.title}
          </h1>

          <p className="text-body" style={{ fontSize: 'var(--text-base)', marginBottom: challenge.platform === 'universal' ? 'var(--space-3)' : 'var(--space-6)' }}>
            {challenge.description}
          </p>

          {challenge.platform === 'universal' && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 14px',
                background: 'var(--color-primary-bg)',
                borderRadius: 'var(--radius-md)',
                color: 'var(--color-primary)',
                fontSize: 'var(--text-xs)',
                fontWeight: 700,
                marginBottom: 'var(--space-6)',
                border: '1px solid rgba(109, 61, 245, 0.2)'
              }}
            >
              <span>ðŸŒ</span>
              <span>Universal Challenge: Complete on any social platform of your choice!</span>
            </div>
          )}

          {/* Social Proof Stats Grid */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
              gap: 'var(--space-3)',
              padding: 'var(--space-4)',
              background: 'var(--color-bg)',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--color-border)',
              marginBottom: 'var(--space-6)'
            }}
          >
            <div>
              <div className="text-caption">ACCEPTED</div>
              <div style={{ fontWeight: 800, fontSize: 'var(--text-base)' }}>ðŸ‘¥ {challenge.acceptedCount.toLocaleString()}</div>
            </div>
            <div>
              <div className="text-caption">DOING NOW</div>
              <div style={{ fontWeight: 800, fontSize: 'var(--text-base)', color: 'var(--color-primary)' }}>ðŸƒ {challenge.activeCount.toLocaleString()}</div>
            </div>
            <div>
              <div className="text-caption">COMPLETED</div>
              <div style={{ fontWeight: 800, fontSize: 'var(--text-base)', color: 'var(--color-success)' }}>âœ… {challenge.completedCount.toLocaleString()}</div>
            </div>
          </div>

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
                color: 'var(--color-danger)',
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
                  background: 'var(--color-danger)',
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

          {/* Creator Profile attribution */}
          <div
            style={{
              position: 'relative',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '12px 16px',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--color-border)',
              marginBottom: 'var(--space-8)',
              background: 'var(--color-surface)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--color-primary-bg)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 800,
                  color: 'var(--color-primary)'
                }}
              >
                {challenge.creatorName[0]}
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 'var(--text-sm)' }}>{challenge.creatorName}</div>
                <div className="text-caption" style={{ color: 'var(--color-primary)' }}>{challenge.creatorHandle}</div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', position: 'relative' }}>
              <span className="badge" style={{ backgroundColor: 'var(--color-success-bg)', color: 'var(--color-success)' }}>
                Verified Creator
              </span>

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
                    background: 'var(--color-surface)',
                    border: '1px solid var(--color-border)',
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
                      color: 'var(--color-text-primary)'
                    }}
                  >
                    <Flag size={14} style={{ color: 'var(--color-warning)' }} />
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
                        color: 'var(--color-success)'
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
                        color: 'var(--color-danger)'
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

          {/* Primary Action Buttons */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 'var(--space-3)' }}>
            <Button
              variant="primary"
              size="xl"
              onClick={handleAccept}
              icon={<Check size={20} strokeWidth={3} />}
              style={{
                fontSize: '1rem',
                fontWeight: 800
              }}
            >
              {isGuest 
                ? 'SIGN IN TO ACCEPT MISSION' 
                : isCurrentActive 
                  ? 'CONTINUE ORBIT' 
                  : 'ACCEPT CHALLENGE'}
            </Button>

            <Button
              variant="secondary"
              size="xl"
              onClick={() => setShowShare(true)}
              icon={<Share2 size={18} />}
            >
              SHARE
            </Button>
          </div>
        </div>

        {/* Community Proofs / Evidence Showcase for this challenge */}
        {proofs.length > 0 && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-4)' }}>
              <div>
                <h3 className="text-h2" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span>ðŸ“¸</span> Community Evidence ({proofs.length})
                </h3>
                <p className="text-body-sm">See how other orbiters completed this challenge on social media</p>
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
    </>
  );
};
