import React, { useState } from 'react';
import type { UrlCheckResult } from '../../services/verificationService';
import { PlatformBadge } from '../challenge/PlatformBadge';
import { CheckCircle2, AlertCircle, AlertTriangle, Link as LinkIcon, Clipboard, Check } from 'lucide-react';

interface UrlValidationInputProps {
  url: string;
  onChange: (value: string) => void;
  analysis: UrlCheckResult;
  disabled?: boolean;
  onPasteClipboard?: () => void;
}

export const UrlValidationInput: React.FC<UrlValidationInputProps> = ({
  url,
  onChange,
  analysis,
  disabled = false,
  onPasteClipboard
}) => {
  const [justPasted, setJustPasted] = useState(false);
  const trimmed = url.trim();
  const showFeedback = trimmed.length > 5;

  const handleInternalPaste = async () => {
    if (onPasteClipboard) {
      onPasteClipboard();
      return;
    }

    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        onChange(text.trim());
        setJustPasted(true);
        setTimeout(() => setJustPasted(false), 2000);
      }
    } catch {
      // Fallback
    }
  };

  // Determine state style
  const isSuccess = showFeedback && analysis.isSupported && !analysis.warning && !analysis.isDuplicate;
  const isWarning = showFeedback && analysis.isSupported && !!analysis.warning;
  const isError = showFeedback && (!analysis.isSupported || analysis.isDuplicate);

  return (
    <div className="input-group" style={{ width: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
        <label className="input-label" style={{ margin: 0, fontWeight: 700, fontSize: 'var(--text-sm)' }}>
          Post / Proof Link
        </label>
        
        {/* Paste from Clipboard quick action */}
        <button
          type="button"
          onClick={handleInternalPaste}
          disabled={disabled}
          className="btn btn-ghost btn-xs"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '5px',
            fontSize: '11px',
            fontWeight: 700,
            color: justPasted ? 'var(--color-success)' : 'var(--color-primary)',
            padding: '4px 8px',
            borderRadius: 'var(--radius-sm)'
          }}
          title="Paste link from clipboard"
        >
          {justPasted ? <Check size={13} /> : <Clipboard size={13} />}
          <span>{justPasted ? 'Pasted!' : 'Paste Clipboard'}</span>
        </button>
      </div>

      <div style={{ position: 'relative', width: '100%' }}>
        <input
          type="url"
          value={url}
          onChange={e => onChange(e.target.value)}
          placeholder="https://www.instagram.com/reel/... or https://tiktok.com/..."
          disabled={disabled}
          className="input-field"
          style={{
            paddingLeft: '44px',
            paddingRight: showFeedback && analysis.isSupported ? '110px' : '18px',
            borderColor: showFeedback 
              ? isSuccess 
                ? 'var(--color-success)' 
                : isWarning
                ? 'var(--color-warning)'
                : 'var(--color-danger)'
              : 'var(--color-border)',
            fontSize: 'var(--text-base)',
            boxShadow: showFeedback && isSuccess 
              ? '0 0 0 3px rgba(16, 185, 129, 0.15)' 
              : showFeedback && isWarning
              ? '0 0 0 3px rgba(245, 158, 11, 0.15)'
              : showFeedback && isError
              ? '0 0 0 3px rgba(239, 68, 68, 0.15)'
              : 'none',
            transition: 'all 0.2s ease'
          }}
        />

        <div
          style={{
            position: 'absolute',
            left: '16px',
            top: '50%',
            transform: 'translateY(-50%)',
            color: showFeedback
              ? isSuccess
                ? 'var(--color-success)'
                : isWarning
                ? 'var(--color-warning)'
                : isError
                ? 'var(--color-danger)'
                : 'var(--color-text-muted)'
              : 'var(--color-text-muted)',
            display: 'flex',
            alignItems: 'center',
            transition: 'color 0.2s ease'
          }}
        >
          <LinkIcon size={18} />
        </div>

        {showFeedback && analysis.isSupported && (
          <div
            style={{
              position: 'absolute',
              right: '12px',
              top: '50%',
              transform: 'translateY(-50%)',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <PlatformBadge platform={analysis.platform} size="sm" />
          </div>
        )}
      </div>

      {/* LIVE VALIDATION FEEDBACK CARD */}
      {showFeedback && (
        <div style={{ marginTop: '8px' }}>
          {isSuccess && (
            <div
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '8px',
                padding: '10px 14px',
                backgroundColor: 'var(--color-success-bg)',
                border: '1px solid rgba(16, 185, 129, 0.25)',
                borderRadius: 'var(--radius-md)',
                color: 'var(--color-success)',
                fontSize: 'var(--text-xs)',
                fontWeight: 600,
                animation: 'cardSlideIn 0.2s ease-out'
              }}
            >
              <CheckCircle2 size={16} style={{ flexShrink: 0, marginTop: '1px' }} />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 800, color: 'var(--color-text-primary)' }}>
                  ✓ {analysis.platformName} • Valid {analysis.contentType || 'Post'}
                </div>
                <div style={{ color: 'var(--color-text-secondary)', fontSize: '11px', marginTop: '2px' }}>
                  Supported platform endpoint recognized. Ready to submit for verification.
                </div>
              </div>
            </div>
          )}

          {isWarning && (
            <div
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '8px',
                padding: '10px 14px',
                backgroundColor: 'rgba(245, 158, 11, 0.1)',
                border: '1px solid rgba(245, 158, 11, 0.3)',
                borderRadius: 'var(--radius-md)',
                color: '#d97706',
                fontSize: 'var(--text-xs)',
                fontWeight: 600,
                animation: 'cardSlideIn 0.2s ease-out'
              }}
            >
              <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: '1px' }} />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 800, color: '#b45309' }}>
                  ⚠ Notice: {analysis.warning}
                </div>
                <div style={{ color: 'var(--color-text-secondary)', fontSize: '11px', marginTop: '2px' }}>
                  Please ensure this link is publicly accessible without requiring a private login.
                </div>
              </div>
            </div>
          )}

          {isError && (
            <div
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '8px',
                padding: '10px 14px',
                backgroundColor: 'var(--color-danger-bg)',
                border: '1px solid rgba(239, 68, 68, 0.25)',
                borderRadius: 'var(--radius-md)',
                color: 'var(--color-danger)',
                fontSize: 'var(--text-xs)',
                fontWeight: 600,
                animation: 'cardSlideIn 0.2s ease-out'
              }}
            >
              <AlertCircle size={16} style={{ flexShrink: 0, marginTop: '1px' }} />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 800, color: 'var(--color-danger)' }}>
                  ✕ {analysis.errorMessage || 'Invalid or unsupported link'}
                </div>
                {analysis.suggestion && (
                  <div style={{ color: 'var(--color-text-secondary)', fontSize: '11px', marginTop: '2px' }}>
                    💡 Tip: {analysis.suggestion}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
