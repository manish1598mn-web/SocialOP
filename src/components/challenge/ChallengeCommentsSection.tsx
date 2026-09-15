import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { commentService } from '../../services/commentService';
import type { CommentItem, AppView } from '../../types';
import { formatRelativeTime } from '../../utils/formatTime';
import { getErrorMessage } from '../../utils/errors';
import { MessageSquare, Heart, Send, Sparkles } from 'lucide-react';
import { Button } from '../common/Button';
import { useToast } from '../../context/ToastContext';

interface ChallengeCommentsSectionProps {
  targetId: string;
  creatorId?: string;
  returnView?: AppView;
}

export const ChallengeCommentsSection: React.FC<ChallengeCommentsSectionProps> = ({
  targetId,
  creatorId,
  returnView = 'challenge-detail'
}) => {
  const { user, isGuest, requireAuth } = useApp();
  const { showToast } = useToast();
  const [comments, setComments] = useState<CommentItem[]>(() => commentService.getComments(targetId, user.id));
  const [commentText, setCommentText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    if (isGuest) {
      requireAuth(returnView);
      return;
    }

    setSubmitting(true);
    try {
      const isCreator = user.id === creatorId;
      const newComment = commentService.addComment(targetId, user, commentText.trim(), isCreator);
      setComments(prev => [newComment, ...prev]);
      setCommentText('');
      showToast('Comment dropped in orbit! 💬', 'success');
    } catch (err: unknown) {
      showToast(getErrorMessage(err, 'Failed to post comment'), 'danger');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleLike = (commentId: string) => {
    const updated = commentService.toggleLike(commentId, user.id);
    if (updated) {
      setComments(prev => prev.map(c => c.id === commentId ? { ...updated } : c));
    }
  };

  return (
    <div
      style={{
        padding: 'var(--space-5)',
        borderRadius: 'var(--radius-2xl)',
        background: 'var(--color-surface)',
        border: '1.5px solid var(--color-border)',
        boxShadow: 'var(--shadow-sm)'
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-4)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              backgroundColor: 'var(--color-primary-bg)',
              color: 'var(--color-primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <MessageSquare size={16} />
          </div>
          <div>
            <h3 className="text-h3" style={{ margin: 0, fontSize: '1rem', fontWeight: 800 }}>
              Orbiter Discussion ({comments.length})
            </h3>
            <span style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>
              Tips, reactions, and hype from challengers
            </span>
          </div>
        </div>
      </div>

      {/* Comment Input Form */}
      <form onSubmit={handleSubmit} style={{ marginBottom: 'var(--space-5)' }}>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
          <img
            src={user.avatar}
            alt={user.displayName}
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              objectFit: 'cover',
              border: '1.5px solid var(--color-border)',
              flexShrink: 0
            }}
          />
          <div style={{ flex: 1, display: 'flex', gap: '8px' }}>
            <input
              type="text"
              value={commentText}
              onChange={e => setCommentText(e.target.value)}
              placeholder={isGuest ? 'Sign in to join the discussion...' : 'Drop advice, hype, or your reaction...'}
              className="input-field"
              style={{ fontSize: 'var(--text-xs)', height: '40px', flex: 1 }}
            />
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={!commentText.trim() || submitting}
              loading={submitting}
              icon={<Send size={14} />}
              style={{ height: '40px', padding: '0 14px' }}
            >
              Post
            </Button>
          </div>
        </div>
      </form>

      {/* Comments List */}
      {comments.length > 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
          {comments.map(c => (
            <div
              key={c.id}
              style={{
                padding: 'var(--space-3)',
                borderRadius: 'var(--radius-lg)',
                backgroundColor: 'var(--color-bg)',
                border: '1px solid var(--color-border)',
                display: 'flex',
                gap: '10px',
                alignItems: 'flex-start',
                transition: 'background-color 0.15s ease'
              }}
            >
              <img
                src={c.authorAvatar}
                alt={c.authorName}
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  objectFit: 'cover',
                  flexShrink: 0
                }}
              />

              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '2px', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '12px', fontWeight: 800, color: 'var(--color-text-primary)' }}>
                    {c.authorName}
                  </span>
                  <span style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>
                    {c.authorHandle}
                  </span>
                  {c.isCreator && (
                    <span
                      style={{
                        fontSize: '9px',
                        fontWeight: 800,
                        backgroundColor: 'var(--color-primary-bg)',
                        color: 'var(--color-primary)',
                        padding: '1px 6px',
                        borderRadius: 'var(--radius-sm)',
                        textTransform: 'uppercase'
                      }}
                    >
                      Creator
                    </span>
                  )}
                  <span style={{ fontSize: '10px', color: 'var(--color-text-muted)', marginLeft: 'auto' }}>
                    {formatRelativeTime(c.createdAt)}
                  </span>
                </div>

                <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-primary)', margin: '0 0 6px', lineHeight: 1.45 }}>
                  {c.content}
                </p>

                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <button
                    type="button"
                    onClick={() => handleToggleLike(c.id)}
                    style={{
                      background: 'none',
                      border: 'none',
                      padding: 0,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      fontSize: '11px',
                      fontWeight: 700,
                      color: c.hasLiked ? 'var(--color-pink)' : 'var(--color-text-muted)',
                      transition: 'color 0.15s ease'
                    }}
                  >
                    <Heart size={12} fill={c.hasLiked ? 'var(--color-pink)' : 'none'} />
                    <span>{c.likesCount}</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div style={{ textAlign: 'center', padding: 'var(--space-6) 0', color: 'var(--color-text-muted)' }}>
          <Sparkles size={24} style={{ margin: '0 auto 6px', opacity: 0.6 }} />
          <p style={{ fontSize: 'var(--text-xs)', margin: 0 }}>
            No comments yet. Be the first orbiter to drop tactical advice or hype!
          </p>
        </div>
      )}
    </div>
  );
};
