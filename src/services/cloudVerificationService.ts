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
        return { success: false, status: 'failed', platform: 'other', confidenceScore: 0, message: 'Verification service error. Please try again.' };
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
}

export const cloudVerificationService = new CloudVerificationService();
