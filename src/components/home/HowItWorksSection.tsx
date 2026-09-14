import React from 'react';
import { 
  Compass, 
  Share2, 
  ShieldCheck, 
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { Button } from '../common/Button';
import { useApp } from '../../context/AppContext';

const STEPS = [
  {
    step: '01',
    title: 'Discover',
    desc: 'Browse social challenges from the community.',
    icon: <Compass size={18} />,
    color: 'var(--color-primary)',
    bgColor: 'var(--color-primary-bg)'
  },
  {
    step: '02',
    title: 'Do It',
    desc: 'Post your response on your social account.',
    icon: <Share2 size={18} />,
    color: 'var(--color-orange)',
    bgColor: 'var(--color-orange-bg)'
  },
  {
    step: '03',
    title: 'Verify',
    desc: 'Submit your public post link to verify.',
    icon: <ShieldCheck size={18} />,
    color: 'var(--color-mint)',
    bgColor: 'var(--color-mint-bg)'
  },
  {
    step: '04',
    title: 'Earn',
    desc: 'Earn Orbit XP, increase rank, and unlock Creator Studio.',
    icon: <Sparkles size={18} />,
    color: 'var(--color-pink)',
    bgColor: 'var(--color-pink-bg)'
  }
];

export const HowItWorksSection: React.FC = () => {
  const { isGuest, requireAuth, navigateTo } = useApp();

  return (
    <div
      className="card"
      style={{
        padding: 'clamp(20px, 3vw, 28px)',
        borderRadius: 'var(--radius-2xl)',
        background: 'linear-gradient(180deg, #FFFFFF 0%, #FAF9FE 100%)',
        border: '1.5px solid var(--color-border)',
        boxShadow: 'var(--shadow-md)',
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-4)'
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
        <div>
          <h2 className="text-h2" style={{ fontSize: '1.15rem', color: 'var(--color-text-primary)', margin: 0 }}>
            How It Works
          </h2>
          <p style={{ fontSize: '12px', color: 'var(--color-text-secondary)', margin: '2px 0 0 0' }}>
            Discover, execute, verify, and earn.
          </p>
        </div>

        {isGuest ? (
          <Button
            variant="primary"
            size="sm"
            onClick={() => requireAuth()}
            icon={<ArrowRight size={13} />}
            iconPosition="right"
            style={{ fontSize: '11px', padding: '5px 12px' }}
          >
            Get Started
          </Button>
        ) : (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigateTo('discovery')}
            icon={<ArrowRight size={13} />}
            iconPosition="right"
            style={{ fontSize: '11px', padding: '5px 10px' }}
          >
            Explore All
          </Button>
        )}
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '12px'
        }}
      >
        {STEPS.map(step => (
          <div
            key={step.step}
            style={{
              padding: '16px',
              borderRadius: 'var(--radius-xl)',
              background: 'var(--color-surface)',
              border: '1px solid var(--color-border)',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
              transition: 'all 0.2s ease'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '10px',
                  backgroundColor: step.bgColor,
                  color: step.color,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                {step.icon}
              </div>
              <span style={{ fontSize: '11px', fontWeight: 800, color: 'var(--color-text-muted)', letterSpacing: '0.05em' }}>
                {step.step}
              </span>
            </div>

            <div>
              <div style={{ fontSize: 'var(--text-sm)', fontWeight: 800, color: 'var(--color-text-primary)', marginBottom: '4px' }}>
                {step.title}
              </div>
              <p style={{ fontSize: '12px', color: 'var(--color-text-secondary)', lineHeight: 1.4, margin: 0 }}>
                {step.desc}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
