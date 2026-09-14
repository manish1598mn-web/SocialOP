import type { CommentItem, User } from '../types';

const STORAGE_KEY = 'socialop_comments_v2';

const INITIAL_COMMENTS: CommentItem[] = [];

class CommentService {
  private comments: CommentItem[] = [];

  constructor() {
    this.loadFromStorage();
  }

  private loadFromStorage() {
    try {
      localStorage.removeItem('socialop_comments_v1');
      localStorage.removeItem('chally_comments_v1');
      const saved = localStorage.getItem(STORAGE_KEY);
      this.comments = saved ? JSON.parse(saved) : INITIAL_COMMENTS;
    } catch {
      this.comments = INITIAL_COMMENTS;
    }
  }

  private saveToStorage() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.comments));
    } catch (e) {
      console.error('Failed to save comments', e);
    }
  }

  public getComments(targetId: string): CommentItem[] {
    return this.comments.filter(c => c.targetId === targetId);
  }

  public addComment(targetId: string, author: User, content: string, isCreator = false): CommentItem {
    const cleanContent = content.trim();
    if (!cleanContent) throw new Error('Comment cannot be empty');

    const newComment: CommentItem = {
      id: `comm_${Date.now()}`,
      targetId,
      authorId: author.id,
      authorName: author.displayName,
      authorHandle: `@${author.username}`,
      authorAvatar: author.avatar,
      content: cleanContent,
      createdAt: 'Just now',
      likesCount: 0,
      hasLiked: false,
      isCreator
    };

    this.comments.unshift(newComment);
    this.saveToStorage();
    return newComment;
  }

  public toggleLike(commentId: string): CommentItem | null {
    const comm = this.comments.find(c => c.id === commentId);
    if (!comm) return null;

    if (comm.hasLiked) {
      comm.likesCount = Math.max(0, comm.likesCount - 1);
      comm.hasLiked = false;
    } else {
      comm.likesCount += 1;
      comm.hasLiked = true;
    }

    this.saveToStorage();
    return comm;
  }
}

export const commentService = new CommentService();
