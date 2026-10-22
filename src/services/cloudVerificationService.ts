import { supabase, isCloudConfigured } from './supabaseClient';
import type { SocialPlatform } from '../types';

export interface CloudVerifyResult {
  success: boolean;
  status: 'verified' | 'failed';
  platform: SocialPlatform;
  confidenceScore: number; // 0-100
  message: string;
}

export interface CloudAwardResult {
  success: boolean;
  xpEarned?: number;
  xp?: number;
  level?: number;
  streak?: number;
  alreadyAwarded?: boolean;
  message?: string;
}

/**
 * XP reasons a client may request from `grant_xp`. The server also issues reasons
 * a client cannot ask for — `welcome` (on profile creation) and `bootstrap` (via
 * `claim_local_xp`) — and owns every amount, so this union is only about what may
 * be *requested*.
 */
export type XpGrantReason = 'accept' | 'quest' | 'trophy';

export interface CloudGrantResult {
  success: boolean;
  alreadyGranted?: boolean;
  amount?: number;
  xp?: number;
  level?: number;
  granted?: number;
  message?: string;
}

/**
 * Client bridge to the server-authoritative verification pipeline (Phase 5e).
 *
 * verifyProof() invokes the `verify-proof` Edge Function, which performs a REAL
 * server-side fetch of the submitted link and records a proof_verifications row.
 * awardCompletion() then calls the award_completion RPC, which grants XP ONLY
 * against that server-recorded verification. Neither can be forged from the client.
 *
 * When cloud is not configured, isAvailable() is false and callers fall back to
 * the local (offline/demo) verification pipeline.
 */
class CloudVerificationService {
  public isAvailable(): boolean {
    return isCloudConfigured() && !!supabase;
  }

  public async verifyProof(challengeId: string, url: string): Promise<CloudVerifyResult> {
    if (!this.isAvailable() || !supabase) {
      return { success: false, status: 'failed', platform: 'other', confidenceScore: 0, message: 'Cloud verification unavailable.' };
    }
    try {
      const { data, error } = await supabase.functions.invoke('verify-proof', {
        body: { challengeId, url },
      });
      if (error) {
        let message = 'Verification service error. Please try again.';
        try {
          if (error.context && typeof error.context.json === 'function') {
            const errBody = await error.context.json();
            if (errBody?.message) {
              message = errBody.message;
            }
          }
        } catch {
          // Keep fallback message
        }
        if (error.context?.status === 401 || message === 'Not authenticated') {
          message = 'Please sign in to verify your proof on the live network.';
        }
        return { success: false, status: 'failed', platform: 'other', confidenceScore: 0, message };
      }
      return {
        success: !!data?.success,
        status: data?.status === 'verified' ? 'verified' : 'failed',
        platform: (data?.platform as SocialPlatform) ?? 'other',
        confidenceScore: typeof data?.confidenceScore === 'number' ? data.confidenceScore : 0,
        message: data?.message ?? 'Verification complete.',
      };
    } catch {
      return { success: false, status: 'failed', platform: 'other', confidenceScore: 0, message: 'Verification service unreachable.' };
    }
  }

  public async awardCompletion(challengeId: string, url: string): Promise<CloudAwardResult> {
    if (!this.isAvailable() || !supabase) {
      return { success: false, message: 'Cloud progression unavailable.' };
    }
    try {
      const { data, error } = await supabase.rpc('award_completion', {
        p_challenge_id: challengeId,
        p_submitted_url: url,
      });
      if (error) {
        return { success: false, message: error.message };
      }
      // The RPC returns a JSONB object.
      return (data ?? { success: false }) as CloudAwardResult;
    } catch {
      return { success: false, message: 'Could not award completion.' };
    }
  }

  /**
   * Grant accept / quest / trophy XP (H11). These three were previously local-only,
   * so the server's `xp` under-counted every user who earned them — which the
   * leaderboard, which ranks on `profiles.xp`, would have shown as a wrong rank.
   *
   * Only a reason and a reference are sent. The server owns every amount and is
   * idempotent per (user, reason, ref), so a repeated call is a no-op rather than
   * a second payout.
   */
  public async grantXp(reason: XpGrantReason, ref: string): Promise<CloudGrantResult> {
    if (!this.isAvailable() || !supabase) {
      return { success: false, message: 'Cloud progression unavailable.' };
    }
    try {
      const { data, error } = await supabase.rpc('grant_xp', {
        p_reason: reason,
        p_ref: ref,
      });
      if (error) {
        return { success: false, message: error.message };
      }
      return (data ?? { success: false }) as CloudGrantResult;
    } catch {
      return { success: false, message: 'Could not grant XP.' };
    }
  }

  /**
   * One-shot lift of XP earned before the cloud backend existed. Honoured once per
   * account — the server gates on the absence of a `bootstrap` ledger row, not on
   * the current XP total — and clamps the value, so it cannot be replayed to top
   * up an established account.
   */
  public async claimLocalXp(localXp: number): Promise<CloudGrantResult> {
    if (!this.isAvailable() || !supabase) {
      return { success: false, message: 'Cloud progression unavailable.' };
    }
    try {
      const { data, error } = await supabase.rpc('claim_local_xp', {
        p_local_xp: Math.max(0, Math.round(localXp)),
      });
      if (error) {
        return { success: false, message: error.message };
      }
      return (data ?? { success: false }) as CloudGrantResult;
    } catch {
      return { success: false, message: 'Could not claim local XP.' };
    }
  }

  /**
   * Permanently delete the signed-in account and everything that cascades from it.
   *
   * The Edge Function derives the user from the caller's JWT, so no id is sent —
   * there is nothing here a caller could point at someone else's account. Any
   * non-2xx (401, 500) surfaces through `error`, which is why the failure branch is
   * not "assume it worked": a silent no-op behind a typed-DELETE confirmation is
   * the worst outcome this call can have.
   *
   * The session is deliberately NOT signed out here — the caller must do that only
   * after this returns success, because the JWT is what authorises the delete.
   */
  public async deleteAccount(): Promise<{ success: boolean; message?: string }> {
    if (!this.isAvailable() || !supabase) {
      return {
        success: false,
        message: 'Account deletion needs a connected backend. This build runs offline.',
      };
    }
    try {
      const { data, error } = await supabase.functions.invoke('delete-account', { method: 'POST' });
      if (error) {
        return { success: false, message: 'Could not delete your account. Please try again.' };
      }
      return {
        success: !!data?.success,
        message: data?.message ?? (data?.success ? 'Account deleted.' : 'Could not delete your account.'),
      };
    } catch {
      return { success: false, message: 'Could not reach the deletion service. Please try again.' };
    }
  }
}

export const cloudVerificationService = new CloudVerificationService();
