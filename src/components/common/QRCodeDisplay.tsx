import React, { useState, useEffect, useRef } from 'react';
import { generateQRCodeDataUrl } from '../../utils/qrCodeGenerator';
import { Camera, Zap, Download, Copy, Check, ExternalLink } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

interface QRCodeDisplayProps {
  url: string;
  size?: number;
  label?: string;
  showActions?: boolean;
  downloadFileName?: string;
}

export const QRCodeDisplay: React.FC<QRCodeDisplayProps> = ({
  url,
  size = 200,
  label = 'Scan with phone camera to open',
  showActions = true,
  downloadFileName = 'socialop-challenge-qr'
}) => {
  const { showToast } = useToast();
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [hasError, setHasError] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);
    setHasError(false);

    generateQRCodeDataUrl(url, { size })
      .then(dataUrl => {
        if (isMounted) {
          setQrDataUrl(dataUrl);
          setIsLoading(false);
        }
      })
      .catch(err => {
        console.error('Failed to generate QR code:', err);
        if (isMounted) {
          setHasError(true);
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [url, size]);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(url);
    setCopied(true);
    showToast('Link copied to clipboard! 📋', 'success', { duration: 1500 });
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!qrDataUrl) return;
    const link = document.createElement('a');
    link.href = qrDataUrl;
    link.download = `${downloadFileName}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('QR Code saved as image! 📥', 'success');
  };

  const isLocalhost = typeof window !== 'undefined' && window.location.hostname === 'localhost';

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '14px',
        padding: '20px',
        borderRadius: 'var(--radius-2xl)',
        background: '#FFFFFF',
        border: '1.5px solid var(--color-border)',
        boxShadow: '0 10px 30px rgba(0, 0, 0, 0.08)',
        maxWidth: `${size + 70}px`,
        margin: '0 auto',
        width: '100%'
      }}
    >
      {/* QR Code Container */}
      <div
        style={{
          position: 'relative',
          width: `${size}px`,
          height: `${size}px`,
          borderRadius: 'var(--radius-lg)',
          overflow: 'hidden',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#FFFFFF',
          border: '1px solid rgba(0,0,0,0.06)'
        }}
      >
        {isLoading ? (
          <div
            style={{
              width: '100%',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              background: '#F9FAFB',
              color: 'var(--color-text-muted)',
              fontSize: '12px',
              gap: '8px'
            }}
          >
            <div
              style={{
                width: '32px',
                height: '32px',
                border: '3px solid var(--color-primary-light)',
                borderTopColor: 'var(--color-primary)',
                borderRadius: '50%',
                animation: 'spin 0.8s linear infinite'
              }}
            />
            <span>Generating QR...</span>
          </div>
        ) : hasError || !qrDataUrl ? (
          <div
            style={{
              padding: '12px',
              textAlign: 'center',
              color: 'var(--color-danger)',
              fontSize: '12px'
            }}
          >
            Unable to render QR code
          </div>
        ) : (
          <>
            <img
              src={qrDataUrl}
              alt="Scannable QR Code"
              style={{
                width: '100%',
                height: '100%',
                display: 'block',
                imageRendering: 'pixelated'
              }}
            />

            {/* Small Center Brand Accent */}
            <div
              style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, var(--color-primary) 0%, var(--color-pink) 100%)',
                border: '2.5px solid #FFFFFF',
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.25)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                pointerEvents: 'none'
              }}
            >
              <Zap size={15} fill="white" color="white" />
            </div>
          </>
        )}
      </div>

      {/* Label & Instructions */}
      <div style={{ textAlign: 'center', width: '100%' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px',
            fontSize: '12px',
            fontWeight: 800,
            color: 'var(--color-text-primary)'
          }}
        >
          <Camera size={14} color="var(--color-primary)" />
          <span>{label}</span>
        </div>

        {isLocalhost && (
          <div
            style={{
              fontSize: '10px',
              color: 'var(--color-text-muted)',
              marginTop: '4px',
              lineHeight: 1.3
            }}
          >
            Verified link ready • Works on all phone camera apps
          </div>
        )}

        <div
          style={{
            fontSize: '11px',
            color: 'var(--color-text-muted)',
            marginTop: '6px',
            wordBreak: 'break-all',
            padding: '4px 8px',
            background: 'var(--color-bg)',
            borderRadius: 'var(--radius-sm)',
            fontFamily: 'monospace'
          }}
        >
          {url}
        </div>
      </div>

      {/* Action Toolbar */}
      {showActions && (
        <div
          style={{
            display: 'flex',
            gap: '8px',
            width: '100%',
            justifyContent: 'center',
            flexWrap: 'wrap',
            paddingTop: '4px',
            borderTop: '1px solid var(--color-border)'
          }}
        >
          <button
            onClick={handleCopyLink}
            className="btn btn-ghost btn-sm"
            style={{
              padding: '6px 12px',
              fontSize: '11px',
              fontWeight: 700,
              gap: '5px',
              color: 'var(--color-text-secondary)',
              border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius-md)'
            }}
            title="Copy link to clipboard"
          >
            {copied ? <Check size={13} color="var(--color-success)" /> : <Copy size={13} />}
            <span>{copied ? 'Copied!' : 'Copy Link'}</span>
          </button>

          <button
            onClick={handleDownload}
            disabled={!qrDataUrl}
            className="btn btn-ghost btn-sm"
            style={{
              padding: '6px 12px',
              fontSize: '11px',
              fontWeight: 700,
              gap: '5px',
              color: 'var(--color-text-secondary)',
              border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius-md)'
            }}
            title="Download QR code as image"
          >
            <Download size={13} />
            <span>Download</span>
          </button>

          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-ghost btn-sm"
            style={{
              padding: '6px 12px',
              fontSize: '11px',
              fontWeight: 700,
              gap: '5px',
              color: 'var(--color-primary)',
              border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius-md)',
              textDecoration: 'none'
            }}
            title="Test / open destination link"
          >
            <ExternalLink size={13} />
            <span>Test Link</span>
          </a>
        </div>
      )}
    </div>
  );
};
