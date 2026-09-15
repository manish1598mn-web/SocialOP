import type { CommentItem, User } from '../types';
import { readJson, writeJson, removeKey, isArrayOf } from './storage';

const STORAGE_KEY = 'socialop_comments_v2';

const INITIAL_COMMENTS: CommentItem[] = [];

class CommentService {
  private comments: CommentItem[] = [];

  constructor() {
    this.loadFromStorage();
  }

  private loadFromStorage() {
    removeKey('socialop_comments_v1');
    removeKey('chally_comments_v1');
    this.comments = readJson<CommentItem[]>(STORAGE_KEY, isArrayOf<CommentItem>(), INITIAL_COMMENTS);
  }

  private saveToStorage() {
    writeJson(STORAGE_KEY, this.comments);
  }

  /**
   * Returns comments for a target, with hasLiked derived for the given viewer
   * from the per-user likedBy set (A63). Newest first by createdAt.
   */
  public getComments(targetId: string, viewerId?: string): CommentItem[] {
    return this.comments
      .filter(c => c.targetId === targetId)
      .map(c => this.withViewerState(c, viewerId))
      .sort((a, b) => (b.createdAt > a.createdAt ? 1 : -1));
  }

  private withViewerState(c: CommentItem, viewerId?: string): CommentItem {
    const likedBy = c.likedBy ?? [];
    return {
      ...c,
      likesCount: likedBy.length,
      hasLiked: !!viewerId && likedBy.includes(viewerId)
    };
  }

  public addComment(targetId: string, author: User, content: string, isCreator = false): CommentItem {
    const cleanContent = content.trim();
    if (!cleanContent) throw new Error('Comment cannot be empty');

    const newComment: CommentItem = {
      id: crypto.randomUUID(),
      targetId,
      authorId: author.id,
      authorName: author.displayName,
      authorHandle: `@${author.username}`,
      authorAvatar: author.avatar,
      content: cleanContent,
      createdAt: new Date().toISOString(),
      likesCount: 0,
      likedBy: [],
      hasLiked: false,
      isCreator
    };

    this.comments.unshift(newComment);
    this.saveToStorage();
    return newComment;
  }

  /** Toggles the viewer's like via the per-user likedBy set (A63). */
  public toggleLike(commentId: string, viewerId: string): CommentItem | null {
    const comm = this.comments.find(c => c.id === commentId);
    if (!comm) return null;

    const likedBy = comm.likedBy ?? [];
    comm.likedBy = likedBy.includes(viewerId)
      ? likedBy.filter(id => id !== viewerId)
      : [...likedBy, viewerId];
    comm.likesCount = comm.likedBy.length;

    this.saveToStorage();
    return this.withViewerState(comm, viewerId);
  }
}

export const commentService = new CommentService();
