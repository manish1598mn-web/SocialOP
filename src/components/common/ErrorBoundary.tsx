import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertOctagon, RotateCcw, ShieldAlert, ChevronDown, ChevronUp, Copy, Check } from 'lucide-react';
import { analyticsService } from '../../services/analyticsService';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
  showDetails: boolean;
  copied: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      showDetails: false,
      copied: false
    };
  }

  static getDerivedStateFromError(error: Error): Partial<State> {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    this.setState({ errorInfo });
    console.error('[SocialOP ErrorBoundary Caught Anomaly]:', error, errorInfo);
    
    // Log to telemetry service
    try {
      analyticsService.trackEvent('app_error', {
        name: error.name,
        message: error.message,
        stack: error.stack?.slice(0, 500),
        componentStack: errorInfo.componentStack?.slice(0, 500)
      });
    } catch {
      // Avoid cascading error in error boundary
    }
  }

  handleReload = () => {
    window.location.reload();
  };

  handleSafeReset = () => {
    try {
      // Clear non-essential runtime caches while preserving basic profile if possible
      sessionStorage.clear();
      // Remove possible corrupted drafts or temporary query states
      localStorage.removeItem('socialop_challenge_draft_v1');
      localStorage.removeItem('socialop_recent_searches_v1');
    } catch {}
    window.location.href = window.location.origin;
  };

  handleCopyDetails = () => {
    const { error, errorInfo } = this.state;
    const text = `SocialOP Anomaly Report:\nError: ${error?.message}\nStack: ${error?.stack}\nComponent Stack: ${errorInfo?.componentStack}`;
    navigator.clipboard.writeText(text);
    this.setState({ copied: true });
    setTimeout(() => this.setState({ copied: false }), 2000);
  };

  render() {
    if (this.state.hasError) {
      const { error, errorInfo, showDetails, copied } = this.state;

      return (
        <div
          style={{
            minHeight: '100vh',
            width: '100%',
            backgroundColor: 'var(--color-bg, #0B0819)',
            color: 'var(--color-text-primary, #F3F0FF)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '24px',
            fontFamily: 'var(--font-sans, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif)',
            boxSizing: 'border-box'
          }}
        >
          <div
            className="anim-slide-in"
            style={{
              maxWidth: '560px',
              width: '100%',
              background: 'var(--color-surface, #15112B)',
              border: '2px solid rgba(239, 68, 68, 0.4)',
              borderRadius: '24px',
              padding: 'clamp(24px, 5vw, 40px)',
              boxShadow: '0 20px 50px rgba(0, 0, 0, 0.6), 0 0 30px rgba(239, 68, 68, 0.2)',
              textAlign: 'center'
            }}
          >
            {/* Anomaly Icon Header */}
            <div
              style={{
                width: '68px',
                height: '68px',
                borderRadius: '50%',
                background: 'rgba(239, 68, 68, 0.12)',
                border: '1.5px solid rgba(239, 68, 68, 0.4)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '20px',
                color: 'var(--color-danger, #EF4444)'
              }}
            >
              <AlertOctagon size={34} strokeWidth={2.2} />
            </div>

            <h1
              style={{
                fontSize: 'clamp(20px, 4vw, 26px)',
                fontWeight: 800,
                letterSpacing: '-0.02em',
                marginBottom: '10px',
                color: 'var(--color-text-primary, #F3F0FF)'
              }}
            >
              Orbit Disrupted
            </h1>

            <p
              style={{
                fontSize: '14px',
                color: 'var(--color-text-secondary, #A09BB5)',
                lineHeight: 1.6,
                marginBottom: '24px'
              }}
            >
              SocialOP encountered an unexpected render anomaly. Your account, progress, and badges remain securely preserved.
            </p>

            {/* Action Buttons */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
                marginBottom: '20px'
              }}
            >
              <button
                onClick={this.handleReload}
                style={{
                  background: 'linear-gradient(135deg, var(--color-primary, #6D3DF5), #8B5CF6)',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '14px',
                  padding: '14px 24px',
                  fontSize: '15px',
                  fontWeight: 800,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  boxShadow: '0 4px 16px rgba(109, 61, 245, 0.4)'
                }}
              >
                <RotateCcw size={18} />
                <span>Reload Orbit</span>
              </button>

              <button
                onClick={this.handleSafeReset}
                style={{
                  background: 'transparent',
                  color: 'var(--color-text-secondary, #A09BB5)',
                  border: '1.5px solid var(--color-border, rgba(255, 255, 255, 0.1))',
                  borderRadius: '14px',
                  padding: '12px 20px',
                  fontSize: '13px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px'
                }}
              >
                <ShieldAlert size={16} />
                <span>Clear Cache & Restart Safely</span>
              </button>
            </div>

            {/* Diagnostic Details Toggle */}
            <div
              style={{
                borderTop: '1px solid var(--color-border, rgba(255, 255, 255, 0.1))',
                paddingTop: '16px',
                textAlign: 'left'
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between'
                }}
              >
                <button
                  type="button"
                  onClick={() => this.setState(prev => ({ showDetails: !prev.showDetails }))}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--color-text-muted, #7A7495)',
                    fontSize: '12px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    padding: 0
                  }}
                >
                  <span>Anomaly Diagnostics</span>
                  {showDetails ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                </button>

                {showDetails && (
                  <button
                    type="button"
                    onClick={this.handleCopyDetails}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: copied ? 'var(--color-success, #10B981)' : 'var(--color-primary, #6D3DF5)',
                      fontSize: '11px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      padding: 0
                    }}
                  >
                    {copied ? <Check size={12} /> : <Copy size={12} />}
                    <span>{copied ? 'Copied' : 'Copy'}</span>
                  </button>
                )}
              </div>

              {showDetails && (
                <div
                  style={{
                    marginTop: '12px',
                    padding: '12px',
                    borderRadius: '10px',
                    background: 'rgba(0, 0, 0, 0.35)',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                    maxHeight: '180px',
                    overflowY: 'auto',
                    fontFamily: 'monospace',
                    fontSize: '11px',
                    lineHeight: 1.4,
                    color: '#F87171',
                    wordBreak: 'break-all'
                  }}
                >
                  <strong>{error?.toString()}</strong>
                  <br />
                  <br />
                  <span style={{ color: '#9CA3AF' }}>{errorInfo?.componentStack}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
