import React, { useState } from 'react';
import { Swords, Trophy, Clock, ExternalLink, ThumbsUp, CheckCircle2, Share2, AlertCircle } from 'lucide-react';
import type { Duel } from '../../types';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import { duelService } from '../../services/duelService';
import { Button } from '../common/Button';

interface DuelShowdownCardProps {
  duel: Duel;
  onVoteSuccess?: (updatedDuel: Duel) => void;
  onOpenInvite?: (duel: Duel) => void;
}

export const DuelShowdownCard: React.FC<DuelShowdownCardProps> = ({
  duel: initialDuel,
  onVoteSuccess,
  onOpenInvite
}) => {
  const { user, isGuest, requireAuth } = useApp();
  const { showToast } = useToast();
  const [duel, setDuel] = useState<Duel>(initialDuel);
  const [isVoting, setIsVoting] = useState(false);

  const hasVoted = Boolean(user && duel.votedUserIds?.[user.id]);
  const userVotedTarget = user ? duel.votedUserIds?.[user.id] : null;

  const totalVotes = duel.totalVotes || 0;
  const cVotes = duel.challenger.votesCount || 0;
  const oVotes = duel.opponent?.votesCount || 0;

  const cPercent = totalVotes > 0 ? Math.round((cVotes / totalVotes) * 100) : 50;
  const oPercent = totalVotes > 0 ? (100 - cPercent) : 50;

  const isCompleted = duel.status === 'completed';
  const isVotingStatus = duel.status === 'voting';
  const isWaiting = duel.status === 'waiting';
  const isActive = duel.status === 'active';

  const isUserChallenger = user?.id === duel.challenger.userId;
  const isUserOpponent = user?.id === duel.opponent?.userId;
  const isParticipant = isUserChallenger || isUserOpponent;

  // Determine winner if completed
  let winnerId = duel.winnerId;
  if (isCompleted && !winnerId && totalVotes > 0) {
    if (cVotes > oVotes) winnerId = duel.challenger.userId;
    else if (oVotes > cVotes && duel.opponent) winnerId = duel.opponent.userId;
  }

  const handleVote = (targetUserId: string) => {
    if (isGuest) {
      requireAuth('duels');
      return;
    }
    if (hasVoted) {
      showToast('You already voted in this showdown!', 'warning');
      return;
    }
    if (isParticipant) {
      showToast('Participants cannot vote in their own showdown!', 'warning');
      return;
    }

    setIsVoting(true);
    try {
      const res = duelService.voteOnDuel(duel.id, user.id, targetUserId);
      if (res.success) {
        setDuel({ ...res.duel });
        showToast('🎯 Vote counted! +10 XP for community judging', 'success');
        if (onVoteSuccess) onVoteSuccess(res.duel);
      } else {
        showToast(res.message || 'Could not register vote', 'danger');
      }
    } catch (err: any) {
      showToast(err.message || 'Voting failed', 'danger');
    } finally {
      setIsVoting(false);
    }
  };

  const formatTimeRemaining = (deadlineStr?: string) => {
    if (!deadlineStr) return null;
    const diff = new Date(deadlineStr).getTime() - Date.now();
    if (diff <= 0) return 'Ended';
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    if (hours > 24) {
      const days = Math.floor(hours / 24);
      return `${days}d ${hours % 24}h remaining`;
    }
    return `${hours}h ${mins}m remaining`;
  };

  return (
    <div
      className="card"
      style={{
        borderRadius: 'var(--radius-xl)',
        background: 'var(--color-surface)',
        border: isVotingStatus ? '1.5px solid var(--color-primary)' : '1px solid var(--color-border)',
        overflow: 'hidden',
        boxShadow: isVotingStatus ? '0 8px 30px rgba(99, 102, 241, 0.12)' : 'var(--shadow-sm)',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative'
      }}
    >
      {/* Top Header Bar */}
      <div
        style={{
          padding: 'var(--space-3) var(--space-4)',
          background: 'linear-gradient(90deg, rgba(99, 102, 241, 0.08) 0%, rgba(236, 72, 153, 0.08) 100%)',
          borderBottom: '1px solid var(--color-border)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '8px'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span
            style={{
              padding: '2px 8px',
              borderRadius: 'var(--radius-full)',
              fontSize: '0.72rem',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
              background: isVotingStatus
                ? 'linear-gradient(135deg, #ef4444, #f97316)'
                : isCompleted
                ? 'var(--color-success)'
                : 'var(--color-primary)',
              color: '#fff',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px'
            }}
          >
            {isVotingStatus && <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#fff', animation: 'pulse 1.5s infinite' }} />}
            {isVotingStatus ? '🔥 Live Showdown' : isCompleted ? '🏆 Completed' : isWaiting ? '⏳ Waiting Opponent' : '⚔️ In Progress'}
          </span>

          <span style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
            <Clock size={13} />
            {isVotingStatus
              ? formatTimeRemaining(duel.votingDeadline)
              : isCompleted
              ? 'Final Results'
              : formatTimeRemaining(duel.submissionDeadline)}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span
            style={{
              fontSize: '0.78rem',
              fontWeight: 700,
              color: 'var(--color-warning)',
              background: 'rgba(234, 179, 8, 0.12)',
              padding: '2px 8px',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid rgba(234, 179, 8, 0.25)'
            }}
          >
            +{duel.xpReward} XP Prize
          </span>

          {totalVotes > 0 && (
            <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--color-text-tertiary)' }}>
              {totalVotes.toLocaleString()} votes
            </span>
          )}
        </div>
      </div>

      {/* Challenge Title */}
      <div style={{ padding: 'var(--space-4) var(--space-4) var(--space-3)' }}>
        <h3
          style={{
            fontSize: '1.05rem',
            fontWeight: 700,
            color: 'var(--color-text-primary)',
            lineHeight: 1.4,
            marginBottom: '4px'
          }}
        >
          {duel.challengeTitle}
        </h3>
      </div>

      {/* Arena Split View: Challenger vs Opponent */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr auto 1fr',
          padding: '0 var(--space-4) var(--space-4)',
          gap: 'var(--space-3)',
          alignItems: 'stretch'
        }}
      >
        {/* Left Side: Challenger */}
        <div
          style={{
            background: 'var(--color-surface-hover)',
            borderRadius: 'var(--radius-lg)',
            padding: 'var(--space-3)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            border: winnerId === duel.challenger.userId
              ? '2px solid var(--color-warning)'
              : userVotedTarget === duel.challenger.userId
              ? '2px solid var(--color-primary)'
              : '1px solid var(--color-border)',
            position: 'relative',
            overflow: 'hidden'
          }}
        >
          {winnerId === duel.challenger.userId && (
            <div
              style={{
                position: 'absolute',
                top: 8,
                right: 8,
                background: 'linear-gradient(135deg, #f59e0b, #d97706)',
                color: '#fff',
                padding: '2px 8px',
                borderRadius: 'var(--radius-full)',
                fontSize: '0.7rem',
                fontWeight: 800,
                display: 'flex',
                alignItems: 'center',
                gap: '3px',
                boxShadow: '0 2px 8px rgba(245, 158, 11, 0.4)'
              }}
            >
              <Trophy size={11} /> WINNER
            </div>
          )}

          <div>
            {/* Challenger Header */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
              <img
                src={duel.challenger.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80'}
                alt={duel.challenger.displayName}
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  objectFit: 'cover',
                  border: '2px solid var(--color-primary)'
                }}
              />
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--color-text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {duel.challenger.displayName}
                </div>
                <div style={{ fontSize: '0.72rem', color: 'var(--color-text-tertiary)' }}>
                  @{duel.challenger.username}
                </div>
              </div>
            </div>

            {/* Proof Preview */}
            <div
              style={{
                width: '100%',
                height: '140px',
                borderRadius: 'var(--radius-md)',
                overflow: 'hidden',
                background: 'var(--color-bg)',
                position: 'relative',
                marginBottom: '10px'
              }}
            >
              {duel.challenger.mediaPreviewUrl ? (
                <img
                  src={duel.challenger.mediaPreviewUrl}
                  alt="Proof submission"
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              ) : duel.challenger.submittedUrl ? (
                <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '10px', textAlign: 'center' }}>
                  <CheckCircle2 size={28} color="var(--color-success)" />
                  <span style={{ fontSize: '0.75rem', fontWeight: 600, marginTop: '4px' }}>Proof Submitted</span>
                </div>
              ) : (
                <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--color-text-tertiary)', padding: '10px', textAlign: 'center' }}>
                  <Clock size={24} style={{ opacity: 0.5 }} />
                  <span style={{ fontSize: '0.75rem', marginTop: '4px' }}>Working on proof...</span>
                </div>
              )}

              {duel.challenger.submittedUrl && (
                <a
                  href={duel.challenger.submittedUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={e => e.stopPropagation()}
                  style={{
                    position: 'absolute',
                    bottom: 6,
                    right: 6,
                    background: 'rgba(0, 0, 0, 0.65)',
                    backdropFilter: 'blur(4px)',
                    color: '#fff',
                    borderRadius: 'var(--radius-sm)',
                    padding: '3px 6px',
                    fontSize: '0.68rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    textDecoration: 'none'
                  }}
                >
                  Proof Link <ExternalLink size={10} />
                </a>
              )}
            </div>
          </div>

          {/* Voting Action / Percent */}
          <div>
            {isVotingStatus && (
              <Button
                variant={userVotedTarget === duel.challenger.userId ? 'primary' : 'secondary'}
                size="sm"
                fullWidth
                disabled={hasVoted || isParticipant || isVoting}
                onClick={() => handleVote(duel.challenger.userId)}
                icon={<ThumbsUp size={13} />}
                style={{
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  borderColor: userVotedTarget === duel.challenger.userId ? 'var(--color-primary)' : undefined
                }}
              >
                {userVotedTarget === duel.challenger.userId
                  ? 'Voted! ✓'
                  : hasVoted
                  ? `${cVotes} votes (${cPercent}%)`
                  : `Vote (${cVotes})`}
              </Button>
            )}

            {(isCompleted || !isVotingStatus) && (
              <div style={{ textAlign: 'center', padding: '4px 0' }}>
                <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--color-text-primary)' }}>
                  {cVotes} votes
                </span>
                <span style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)', marginLeft: '4px' }}>
                  ({cPercent}%)
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Center VS Indicator */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '0 4px',
            position: 'relative'
          }}
        >
          <div
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, var(--color-primary), #ec4899)',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 900,
              fontSize: '0.82rem',
              boxShadow: '0 0 16px rgba(99, 102, 241, 0.4)',
              border: '3px solid var(--color-surface)',
              zIndex: 2
            }}
          >
            <Swords size={18} />
          </div>
          <span style={{ fontSize: '0.7rem', fontWeight: 800, color: 'var(--color-text-tertiary)', marginTop: '6px', letterSpacing: '1px' }}>
            VS
          </span>
        </div>

        {/* Right Side: Opponent */}
        <div
          style={{
            background: 'var(--color-surface-hover)',
            borderRadius: 'var(--radius-lg)',
            padding: 'var(--space-3)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            border: duel.opponent && winnerId === duel.opponent.userId
              ? '2px solid var(--color-warning)'
              : duel.opponent && userVotedTarget === duel.opponent.userId
              ? '2px solid var(--color-primary)'
              : '1px solid var(--color-border)',
            position: 'relative',
            overflow: 'hidden'
          }}
        >
          {duel.opponent && winnerId === duel.opponent.userId && (
            <div
              style={{
                position: 'absolute',
                top: 8,
                right: 8,
                background: 'linear-gradient(135deg, #f59e0b, #d97706)',
                color: '#fff',
                padding: '2px 8px',
                borderRadius: 'var(--radius-full)',
                fontSize: '0.7rem',
                fontWeight: 800,
                display: 'flex',
                alignItems: 'center',
                gap: '3px',
                boxShadow: '0 2px 8px rgba(245, 158, 11, 0.4)'
              }}
            >
              <Trophy size={11} /> WINNER
            </div>
          )}

          <div>
            {/* Opponent Header or Waiting State */}
            {duel.opponent ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                <img
                  src={duel.opponent.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80'}
                  alt={duel.opponent.displayName}
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '50%',
                    objectFit: 'cover',
                    border: '2px solid #ec4899'
                  }}
                />
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--color-text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {duel.opponent.displayName}
                  </div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--color-text-tertiary)' }}>
                    @{duel.opponent.username}
                  </div>
                </div>
              </div>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                <div
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '50%',
                    background: 'var(--color-surface)',
                    border: '2px dashed var(--color-border)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--color-text-tertiary)'
                  }}
                >
                  ?
                </div>
                <div>
                  <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--color-text-secondary)' }}>
                    Open Slot
                  </div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--color-text-tertiary)' }}>
                    Awaiting rival
                  </div>
                </div>
              </div>
            )}

            {/* Proof Preview */}
            <div
              style={{
                width: '100%',
                height: '140px',
                borderRadius: 'var(--radius-md)',
                overflow: 'hidden',
                background: 'var(--color-bg)',
                position: 'relative',
                marginBottom: '10px'
              }}
            >
              {duel.opponent?.mediaPreviewUrl ? (
                <img
                  src={duel.opponent.mediaPreviewUrl}
                  alt="Proof submission"
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              ) : duel.opponent?.submittedUrl ? (
                <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '10px', textAlign: 'center' }}>
                  <CheckCircle2 size={28} color="var(--color-success)" />
                  <span style={{ fontSize: '0.75rem', fontWeight: 600, marginTop: '4px' }}>Proof Submitted</span>
                </div>
              ) : (
                <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--color-text-tertiary)', padding: '10px', textAlign: 'center' }}>
                  {duel.opponent ? (
                    <>
                      <Clock size={24} style={{ opacity: 0.5 }} />
                      <span style={{ fontSize: '0.75rem', marginTop: '4px' }}>Working on proof...</span>
                    </>
                  ) : (
                    <>
                      <AlertCircle size={24} style={{ opacity: 0.5, color: 'var(--color-primary)' }} />
                      <span style={{ fontSize: '0.75rem', marginTop: '4px' }}>Invite a friend to accept!</span>
                    </>
                  )}
                </div>
              )}

              {duel.opponent?.submittedUrl && (
                <a
                  href={duel.opponent.submittedUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={e => e.stopPropagation()}
                  style={{
                    position: 'absolute',
                    bottom: 6,
                    right: 6,
                    background: 'rgba(0, 0, 0, 0.65)',
                    backdropFilter: 'blur(4px)',
                    color: '#fff',
                    borderRadius: 'var(--radius-sm)',
                    padding: '3px 6px',
                    fontSize: '0.68rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    textDecoration: 'none'
                  }}
                >
                  Proof Link <ExternalLink size={10} />
                </a>
              )}
            </div>
          </div>

          {/* Opponent Action / Percent */}
          <div>
            {isVotingStatus && duel.opponent && (
              <Button
                variant={userVotedTarget === duel.opponent.userId ? 'primary' : 'secondary'}
                size="sm"
                fullWidth
                disabled={hasVoted || isParticipant || isVoting}
                onClick={() => handleVote(duel.opponent!.userId)}
                icon={<ThumbsUp size={13} />}
                style={{
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  borderColor: userVotedTarget === duel.opponent.userId ? 'var(--color-primary)' : undefined
                }}
              >
                {userVotedTarget === duel.opponent.userId
                  ? 'Voted! ✓'
                  : hasVoted
                  ? `${oVotes} votes (${oPercent}%)`
                  : `Vote (${oVotes})`}
              </Button>
            )}

            {isWaiting && (
              <Button
                variant="secondary"
                size="sm"
                fullWidth
                onClick={() => onOpenInvite && onOpenInvite(duel)}
                icon={<Share2 size={13} />}
                style={{ fontSize: '0.75rem' }}
              >
                Share Invite
              </Button>
            )}

            {(isCompleted || (isActive && duel.opponent)) && (
              <div style={{ textAlign: 'center', padding: '4px 0' }}>
                <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--color-text-primary)' }}>
                  {oVotes} votes
                </span>
                <span style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)', marginLeft: '4px' }}>
                  ({oPercent}%)
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Split Voting Progress Bar */}
      {(isVotingStatus || isCompleted) && totalVotes > 0 && (
        <div style={{ padding: '0 var(--space-4) var(--space-3)' }}>
          <div
            style={{
              height: '8px',
              borderRadius: 'var(--radius-full)',
              background: 'var(--color-border)',
              display: 'flex',
              overflow: 'hidden'
            }}
          >
            <div
              style={{
                width: `${cPercent}%`,
                background: 'linear-gradient(90deg, var(--color-primary), #818cf8)',
                transition: 'width 0.4s ease'
              }}
              title={`${duel.challenger.displayName}: ${cPercent}%`}
            />
            <div
              style={{
                width: `${oPercent}%`,
                background: 'linear-gradient(90deg, #f472b6, #ec4899)',
                transition: 'width 0.4s ease'
              }}
              title={`${duel.opponent?.displayName || 'Opponent'}: ${oPercent}%`}
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '4px', fontSize: '0.72rem', color: 'var(--color-text-tertiary)' }}>
            <span>{cPercent}% ({cVotes} votes)</span>
            <span>{oPercent}% ({oVotes} votes)</span>
          </div>
        </div>
      )}
    </div>
  );
};
