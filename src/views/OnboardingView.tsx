import React, { useState } from 'react';
import {
  Sparkles,
  Check,
  ArrowRight,
  ArrowLeft,
  User,
  Palette,
  Zap,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { Button } from '../components/common/Button';
import { OrbitLogo } from '../components/common/OrbitLogo';
import { useApp } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import type { AuthProvider } from '../types';
import { PERSONA_AVATAR_PRESETS } from '../utils/personaAvatars';
import { activateOnKey } from '../utils/a11y';

type PersonaFilter = 'all' | 'viral' | 'live' | 'audio' | 'lifestyle' | 'tech';
type Gender = 'prefer-not-to-say' | 'male' | 'female' | 'non-binary' | 'other';

const INTEREST_CHIPS = [
  { label: 'Funny', emoji: '😂', sample: 'Send an absurd out-of-context meme to a group chat and screenshot reaction' },
  { label: 'Friends', emoji: '👫', sample: 'Challenge a friend to a 30-second thumb war or compliment challenge' },
  { label: 'Creative', emoji: '🎨', sample: 'Draw a 15-second doodle of your current mood using whatever pen is near' },
  { label: 'Social Media', emoji: '📱', sample: 'Post a 1-sentence hot take on Threads/X and watch the replies' },
  { label: 'Random', emoji: '🎲', sample: 'Walk backwards for 10 paces outside while keeping a straight face' },
  { label: 'Challenges', emoji: '🏆', sample: 'Hold a 60-second plank while listing 5 things you are grateful for' },
  { label: 'Photography', emoji: '📸', sample: 'Find and capture an aesthetic reflection in water, glass, or sunglasses' },
  { label: 'Video', emoji: '🎬', sample: 'Record a 5-second transition clip switching outfits to a trending beat' },
  { label: 'Music', emoji: '🎵', sample: 'Hum a mystery song on your IG story and have followers guess the track' }
];

const DAILY_GOALS = [
  {
    id: 'casual',
    label: 'Casual Orbiter',
    pace: '1 mission / day',
    xpReward: '+100 XP / day',
    desc: 'Fun, low pressure daily habit',
    icon: '🟢'
  },
  {
    id: 'active',
    label: 'Trendsetter',
    pace: '2–3 missions / day',
    xpReward: '+300 XP / day',
    desc: 'Fast rank climb & credit unlock',
    icon: '🟣',
    recommended: true
  },
  {
    id: 'streak_beast',
    label: 'Streak Beast',
    pace: '4+ missions / day',
    xpReward: '+500+ XP / day',
    desc: 'Top of leaderboard dominance',
    icon: '🔥'
  }
];

export const OnboardingView: React.FC = () => {
  const { signup, navigateTo, authReturnView, onboardingMeta } = useApp();
  const { showToast } = useToast();

  // Step state: 1: Identity, 2: Vibes & Goals
  const [step, setStep] = useState(1);
  const totalSteps = 2;

  // Mobile interactive passport preview toggle
  const [showMobilePreview, setShowMobilePreview] = useState(false);

  // Auth provider carried from AuthView via typed context state (A96).
  const provider: AuthProvider = onboardingMeta.provider;

  // Step 1: Identity fields
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [age, setAge] = useState<number>(18);
  const [selectedAvatar, setSelectedAvatar] = useState(PERSONA_AVATAR_PRESETS[0]);
  const [personaFilter, setPersonaFilter] = useState<PersonaFilter>('all');
  const [gender, setGender] = useState<Gender>('prefer-not-to-say');
  const [bio, setBio] = useState(PERSONA_AVATAR_PRESETS[0].suggestedCatchphrase || 'Ready for social challenges! ✨');

  // Step 2: Vibes & Goals
  const [selectedInterests, setSelectedInterests] = useState<string[]>(['Funny', 'Creative', 'Video']);
  const [selectedGoal, setSelectedGoal] = useState<string>('active');

  const toggleInterest = (interest: string) => {
    if (selectedInterests.includes(interest)) {
      if (selectedInterests.length > 1) {
        setSelectedInterests(selectedInterests.filter(i => i !== interest));
      } else {
        showToast('Pick at least 1 vibe to curate your missions', 'warning');
      }
    } else {
      setSelectedInterests([...selectedInterests, interest]);
    }
  };

  const canProceedStep1 = username.trim().length >= 2 && displayName.trim().length >= 1 && age >= 13;
  const canProceedStep2 = selectedInterests.length >= 1;

  const handleNext = () => {
    if (step === 1 && !canProceedStep1) {
      if (age < 13) {
        showToast('You must be at least 13 years old to join SocialOP', 'warning');
      } else {
        showToast('Please enter a username and display name', 'warning');
      }
      return;
    }
    if (step === 2 && !canProceedStep2) {
      showToast('Please select at least 1 category', 'warning');
      return;
    }

    if (step < totalSteps) {
      setStep(step + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      handleComplete();
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      navigateTo('auth');
    }
  };

  const handleComplete = () => {
    const cleanUsername = username.trim().toLowerCase().replace(/[^a-z0-9_]/g, '') || 'challenger';

    signup(provider, {
      username: cleanUsername,
      displayName: displayName.trim() || cleanUsername,
      age: Math.max(13, Number(age) || 18),
      gender,
      interests: selectedInterests,
      avatar: selectedAvatar.url,
      bio: bio.trim() || 'Ready for social challenges! ✨',
      dailyGoal: selectedGoal
    });

    showToast(`Welcome to SocialOP, @${cleanUsername}! 🎉 (+100 XP Welcome Bounty)`, 'success');
    navigateTo(authReturnView || 'home');
  };

  const stepConfig = [
    { icon: <User size={14} />, label: 'Identity' },
    { icon: <Palette size={14} />, label: 'Vibes & Goals' }
  ];

  // Helper for matched sample mission
  const activeSampleMission =
    INTEREST_CHIPS.find(c => selectedInterests.includes(c.label))?.sample ||
    'Post a 5-second creative clip and challenge a friend!';

  const currentGoalConfig = DAILY_GOALS.find(g => g.id === selectedGoal) || DAILY_GOALS[1];

  // Reusable Passport Card component (renders identically on desktop sticky column and mobile expanded preview)
  const renderPassportCard = () => (
    <div
      style={{
        borderRadius: 'clamp(16px, 3vw, 24px)',
        backgroundColor: 'var(--color-surface)',
        border: '1.5px solid var(--color-border)',
        padding: 'clamp(16px, 3.5vw, 24px)',
        boxShadow: '0 20px 50px -10px rgba(109, 61, 245, 0.08), 0 4px 16px rgba(0, 0, 0, 0.03)',
        display: 'flex',
        flexDirection: 'column',
        gap: 'clamp(12px, 2.5vw, 18px)',
        position: 'relative',
        overflow: 'hidden',
        width: '100%',
        boxSizing: 'border-box'
      }}
    >
      {/* Holographic corner shimmer */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          right: 0,
          width: '120px',
          height: '120px',
          background: 'radial-gradient(circle at top right, rgba(255, 77, 141, 0.16) 0%, transparent 70%)',
          pointerEvents: 'none'
        }}
      />

      {/* ID Card Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1px solid var(--color-border)',
          paddingBottom: '10px',
          gap: '8px'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
          <Zap size={16} fill="var(--color-primary)" color="var(--color-primary)" style={{ flexShrink: 0 }} />
          <span
            style={{
              fontSize: 'clamp(10.5px, 2.2vw, 12px)',
              fontWeight: 900,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              color: 'var(--color-text-primary)',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis'
            }}
          >
            SocialOP Challenger Passport
          </span>
        </div>
        <span
          style={{
            fontSize: '9.5px',
            fontWeight: 800,
            backgroundColor: 'var(--color-success-bg)',
            color: 'var(--color-success)',
            padding: '2px 8px',
            borderRadius: 'var(--radius-full)',
            border: '1px solid rgba(16, 185, 129, 0.3)',
            flexShrink: 0
          }}
        >
          OFFICIAL
        </span>
      </div>

      {/* Challenger Profile Info */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 'clamp(10px, 2.5vw, 16px)' }}>
        {/* Selected Avatar with glow */}
        <div
          style={{
            width: 'clamp(52px, 11vw, 64px)',
            height: 'clamp(52px, 11vw, 64px)',
            borderRadius: '18px',
            padding: '3px',
            background: 'linear-gradient(135deg, var(--color-primary) 0%, #FF4D8D 100%)',
            boxShadow: '0 8px 24px rgba(109, 61, 245, 0.28)',
            flexShrink: 0
          }}
        >
          <img
            src={selectedAvatar.url}
            alt={displayName}
            style={{ width: '100%', height: '100%', borderRadius: '15px', objectFit: 'cover' }}
          />
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            style={{
              fontSize: 'clamp(1rem, 3.2vw, 1.25rem)',
              fontWeight: 800,
              color: 'var(--color-text-primary)',
              lineHeight: 1.2,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis'
            }}
          >
            {displayName.trim() || 'Your Name'}
          </div>
          <div
            style={{
              fontSize: 'clamp(11.5px, 2.4vw, 13px)',
              fontWeight: 700,
              color: 'var(--color-primary)',
              marginTop: '2px',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis'
            }}
          >
            @{username.trim() || 'your_handle'}
          </div>
          <div
            style={{
              fontSize: '11px',
              color: 'var(--color-text-secondary)',
              marginTop: '2px',
              textTransform: 'capitalize'
            }}
          >
            {gender === 'prefer-not-to-say' ? 'Challenger' : gender} • Orbiter Class 2026
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '5px', flexWrap: 'wrap' }}>
            <span
              style={{
                fontSize: '10px',
                fontWeight: 800,
                padding: '2px 7px',
                borderRadius: 'var(--radius-full)',
                background: 'linear-gradient(135deg, rgba(109, 61, 245, 0.15) 0%, rgba(255, 77, 141, 0.15) 100%)',
                border: '1px solid rgba(109, 61, 245, 0.3)',
                color: 'var(--color-primary)'
              }}
            >
              {selectedAvatar.badge || '✨ Creator'}
            </span>
            <span style={{ fontSize: '10.5px', color: 'var(--color-text-secondary)' }}>
              • {selectedAvatar.contentType}
            </span>
          </div>
        </div>
      </div>

      {/* Stats & Perks Row */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '6px',
          padding: '8px 10px',
          borderRadius: 'var(--radius-md)',
          backgroundColor: 'var(--color-bg)',
          border: '1px solid var(--color-border)',
          textAlign: 'center'
        }}
      >
        <div>
          <div style={{ fontSize: '9.5px', fontWeight: 700, color: 'var(--color-text-muted)' }}>Rank</div>
          <div style={{ fontSize: '12px', fontWeight: 800, color: 'var(--color-text-primary)', marginTop: '2px' }}>Level 1</div>
        </div>
        <div>
          <div style={{ fontSize: '9.5px', fontWeight: 700, color: 'var(--color-text-muted)' }}>Welcome XP</div>
          <div style={{ fontSize: '12px', fontWeight: 800, color: 'var(--color-primary)', marginTop: '2px' }}>+100 XP</div>
        </div>
        <div>
          <div style={{ fontSize: '9.5px', fontWeight: 700, color: 'var(--color-text-muted)' }}>Streak Shield</div>
          <div style={{ fontSize: '12px', fontWeight: 800, color: 'var(--color-success)', marginTop: '2px' }}>Active 🛡️</div>
        </div>
      </div>

      {/* Target Pace Badge */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '8px 12px',
          borderRadius: 'var(--radius-md)',
          backgroundColor: 'var(--color-primary-bg)',
          border: '1px solid rgba(109, 61, 245, 0.2)',
          gap: '8px',
          flexWrap: 'wrap'
        }}
      >
        <span style={{ fontSize: '11px', color: 'var(--color-primary)', fontWeight: 600 }}>Daily Goal:</span>
        <span style={{ fontSize: '11px', fontWeight: 800, color: 'var(--color-text-primary)', display: 'flex', alignItems: 'center', gap: '4px' }}>
          <span>{currentGoalConfig.icon}</span>
          <span>{currentGoalConfig.label} ({currentGoalConfig.pace})</span>
        </span>
      </div>

      {/* Dynamic Interests Preview */}
      <div>
        <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--color-text-secondary)', marginBottom: '5px' }}>
          Curated Vibes:
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
          {selectedInterests.length > 0 ? (
            selectedInterests.map(item => (
              <span
                key={item}
                style={{
                  fontSize: '10.5px',
                  fontWeight: 700,
                  backgroundColor: 'var(--color-primary-bg)',
                  color: 'var(--color-primary)',
                  padding: '2px 8px',
                  borderRadius: 'var(--radius-full)',
                  border: '1px solid rgba(109, 61, 245, 0.2)'
                }}
              >
                {item}
              </span>
            ))
          ) : (
            <span style={{ fontSize: '11px', color: 'var(--color-text-muted)', fontStyle: 'italic' }}>
              Select vibes in Step 2...
            </span>
          )}
        </div>
      </div>

      {/* Card Watermark Bottom */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: '9.5px',
          color: 'var(--color-text-muted)',
          paddingTop: '2px'
        }}
      >
        <span>ENCRYPTED SOCIAL PASSPORT</span>
        <span style={{ letterSpacing: '0.1em' }}>● ● ● ● 2026</span>
      </div>
    </div>
  );

  return (
    <div className="onboarding-page-wrap">
      <style>{`
        .onboarding-page-wrap {
          min-height: 100vh;
          min-height: 100dvh;
          background-color: var(--color-bg);
          background-image: radial-gradient(ellipse at 50% 0%, rgba(109, 61, 245, 0.08) 0%, rgba(248, 248, 252, 0.6) 50%, #F8F8FC 100%);
          color: var(--color-text-primary);
          position: relative;
          overflow-x: hidden;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: clamp(12px, 2.5vw, 32px);
          box-sizing: border-box;
        }

        .onboarding-header {
          width: 100%;
          max-width: 1160px;
          margin: 0 auto 16px auto;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          z-index: 10;
        }

        @media (max-width: 520px) {
          .onboarding-header {
            margin-bottom: 12px;
          }
          .onboarding-step-label-text {
            display: none;
          }
          .onboarding-header-pill {
            padding: 5px 10px !important;
          }
        }

        .onboarding-grid-layout {
          display: grid;
          grid-template-columns: minmax(0, 1.25fr) minmax(0, 0.95fr);
          gap: clamp(20px, 3.5vw, 48px);
          align-items: start;
          width: 100%;
          max-width: 1160px;
          margin: auto;
          flex: 1;
        }

        @media (max-width: 980px) {
          .onboarding-grid-layout {
            grid-template-columns: 1fr;
            max-width: 580px;
            margin: 0 auto;
          }
          .onboarding-preview-desktop {
            display: none !important;
          }
        }

        @media (min-width: 981px) {
          .onboarding-preview-desktop {
            position: sticky;
            top: 24px;
          }
          .onboarding-mobile-preview-box {
            display: none !important;
          }
        }

        .onboarding-form-card {
          background-color: var(--color-surface);
          color: var(--color-text-primary);
          border-radius: clamp(16px, 3vw, 24px);
          border: 1.5px solid var(--color-border);
          padding: clamp(16px, 3.5vw, 34px);
          box-shadow: 0 20px 50px -10px rgba(109, 61, 245, 0.08), 0 4px 16px rgba(0, 0, 0, 0.03);
          display: flex;
          flex-direction: column;
          gap: clamp(14px, 2.5vw, 20px);
          box-sizing: border-box;
          width: 100%;
        }

        .profile-name-gender-grid {
          display: grid;
          grid-template-columns: minmax(0, 1.4fr) minmax(0, 1.1fr);
          gap: 12px;
        }

        @media (max-width: 520px) {
          .profile-name-gender-grid {
            grid-template-columns: 1fr;
            gap: 12px;
          }
        }

        .daily-goals-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 8px;
        }

        @media (max-width: 560px) {
          .daily-goals-grid {
            grid-template-columns: 1fr;
            gap: 8px;
          }
        }

        .persona-category-scroll {
          display: flex;
          gap: 6px;
          overflow-x: auto;
          padding-bottom: 2px;
          -webkit-overflow-scrolling: touch;
          scrollbar-width: none;
        }
        .persona-category-scroll::-webkit-scrollbar {
          display: none;
        }

        .persona-avatars-scroll {
          display: flex;
          gap: 10px;
          overflow-x: auto;
          padding-bottom: 8px;
          padding-top: 2px;
          -webkit-overflow-scrolling: touch;
          scrollbar-width: thin;
          scroll-snap-type: x mandatory;
        }

        .persona-avatar-item {
          scroll-snap-align: start;
        }

        .persona-callout-banner {
          padding: 10px 14px;
          border-radius: var(--radius-lg);
          background-color: rgba(255, 255, 255, 0.03);
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          flex-wrap: wrap;
        }

        @media (max-width: 480px) {
          .persona-callout-banner {
            flex-direction: column;
            align-items: flex-start;
          }
          .persona-callout-banner button {
            width: 100%;
            justify-content: center;
          }
        }

        .chip-transition {
          transition: all 0.16s ease;
        }
        .chip-transition:hover {
          transform: translateY(-2px);
        }

        .avatar-preset-btn {
          transition: all 0.15s ease;
        }
        .avatar-preset-btn:hover {
          transform: scale(1.06);
        }

        .onboarding-mobile-preview-box {
          background: linear-gradient(135deg, rgba(109, 61, 245, 0.05) 0%, rgba(255, 77, 141, 0.05) 100%);
          border: 1px solid rgba(109, 61, 245, 0.2);
          border-radius: var(--radius-lg);
          padding: 10px 12px;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
      `}</style>

      {/* Subtle ambient lighting */}
      <div
        style={{
          position: 'absolute',
          top: '-8%',
          right: '8%',
          width: 'clamp(280px, 40vw, 520px)',
          height: 'clamp(280px, 40vw, 520px)',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(109, 61, 245, 0.1) 0%, transparent 70%)',
          pointerEvents: 'none',
          filter: 'blur(60px)'
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: '-8%',
          left: '5%',
          width: 'clamp(240px, 35vw, 440px)',
          height: 'clamp(240px, 35vw, 440px)',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(255, 77, 141, 0.08) 0%, transparent 70%)',
          pointerEvents: 'none',
          filter: 'blur(60px)'
        }}
      />

      {/* Top Header Bar */}
      <header className="onboarding-header">
        <OrbitLogo onClick={() => navigateTo('home')} size={34} textSize="1.25rem" />

        {/* Step Breadcrumb Indicator */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {stepConfig.map((s, i) => {
            const stepNum = i + 1;
            const isActive = stepNum === step;
            const isCompleted = stepNum < step;
            return (
              <div
                key={i}
                className="onboarding-header-pill"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '6px 12px',
                  borderRadius: 'var(--radius-full)',
                  backgroundColor: isActive
                    ? 'var(--color-primary-bg)'
                    : isCompleted
                      ? 'var(--color-success-bg)'
                      : 'var(--color-surface)',
                  border: `1.5px solid ${isActive
                    ? 'rgba(109, 61, 245, 0.3)'
                    : isCompleted
                      ? 'rgba(16, 185, 129, 0.3)'
                      : 'var(--color-border)'
                    }`,
                  color: isActive
                    ? 'var(--color-primary)'
                    : isCompleted
                      ? 'var(--color-success)'
                      : 'var(--color-text-muted)',
                  fontWeight: 700,
                  fontSize: '11.5px',
                  boxShadow: isActive ? 'var(--shadow-sm)' : 'none',
                  transition: 'all 0.2s ease'
                }}
              >
                {isCompleted ? <Check size={13} strokeWidth={3} /> : s.icon}
                <span className="onboarding-step-label-text">{s.label}</span>
                <span style={{ fontSize: '10.5px', opacity: 0.8 }}>({stepNum})</span>
              </div>
            );
          })}
        </div>
      </header>

      {/* Main 2-Column Responsive Studio Grid */}
      <main className="onboarding-grid-layout" style={{ zIndex: 1 }}>

        {/* LEFT COLUMN: Setup Wizard Form Card */}
        <div className="onboarding-form-card">
          {/* Progress Bar & Counter */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <button
                onClick={handleBack}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  color: 'var(--color-text-secondary)',
                  fontWeight: 700,
                  fontSize: '12px',
                  cursor: 'pointer',
                  background: 'none',
                  border: 'none',
                  padding: '4px 0',
                  minHeight: '32px'
                }}
              >
                <ArrowLeft size={14} /> Back
              </button>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '11px', color: 'var(--color-text-muted)', fontWeight: 600 }}>
                  ~30s to complete
                </span>
                <span style={{ fontSize: '12px', fontWeight: 800, color: 'var(--color-primary)' }}>
                  Step {step} of {totalSteps}
                </span>
              </div>
            </div>

            {/* Progress track */}
            <div style={{ width: '100%', height: '5px', backgroundColor: 'var(--color-border)', borderRadius: '3px', overflow: 'hidden' }}>
              <div
                style={{
                  height: '100%',
                  width: `${(step / totalSteps) * 100}%`,
                  background: 'linear-gradient(90deg, var(--color-primary) 0%, #FF4D8D 100%)',
                  transition: 'width 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
                }}
              />
            </div>
          </div>

          {/* Step Header Title & Subtitle */}
          <div>
            <h2
              style={{
                fontSize: 'clamp(1.25rem, 3.8vw, 1.55rem)',
                fontWeight: 900,
                color: 'var(--color-text-primary)',
                margin: 0,
                letterSpacing: '-0.02em',
                lineHeight: 1.2
              }}
            >
              {step === 1 && 'Create your Profile'}
              {step === 2 && 'Preferences & Pace'}
            </h2>
            <p
              style={{
                fontSize: 'clamp(12px, 2.4vw, 13px)',
                color: 'var(--color-text-secondary)',
                margin: '4px 0 0 0',
                lineHeight: 1.4
              }}
            >
              {step === 1 && 'Claim your challenger handle and select your creator persona.'}
              {step === 2 && 'Set your content vibes and daily challenge orbit pace.'}
            </p>
          </div>

          {/* Mobile & Tablet Interactive Live Passport Preview Box */}
          <div className="onboarding-mobile-preview-box">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                <div
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '10px',
                    padding: '2px',
                    background: `linear-gradient(135deg, ${selectedAvatar.color} 0%, #FF4D8D 100%)`,
                    flexShrink: 0
                  }}
                >
                  <img
                    src={selectedAvatar.url}
                    alt=""
                    style={{ width: '100%', height: '100%', borderRadius: '8px', objectFit: 'cover' }}
                  />
                </div>
                <div style={{ minWidth: 0 }}>
                  <div
                    style={{
                      fontSize: '12px',
                      fontWeight: 800,
                      color: 'var(--color-text-primary)',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis'
                    }}
                  >
                    {displayName.trim() || 'Your Name'}
                  </div>
                  <div
                    style={{
                      fontSize: '11px',
                      fontWeight: 700,
                      color: 'var(--color-primary)',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis'
                    }}
                  >
                    @{username.trim() || 'your_handle'} • {selectedAvatar.badge}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowMobilePreview(!showMobilePreview)}
                style={{
                  fontSize: '11px',
                  fontWeight: 800,
                  padding: '5px 10px',
                  borderRadius: 'var(--radius-full)',
                  backgroundColor: showMobilePreview ? 'var(--color-primary-bg)' : 'var(--color-surface)',
                  border: `1px solid ${showMobilePreview ? 'var(--color-primary)' : 'var(--color-border)'}`,
                  color: showMobilePreview ? 'var(--color-primary)' : 'var(--color-text-secondary)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  flexShrink: 0
                }}
              >
                <Sparkles size={12} color="var(--color-primary)" />
                <span>{showMobilePreview ? 'Hide Card' : 'Preview Card'}</span>
                {showMobilePreview ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
              </button>
            </div>

            {showMobilePreview && (
              <div style={{ paddingTop: '8px', borderTop: '1px dashed rgba(109, 61, 245, 0.2)' }}>
                {renderPassportCard()}
              </div>
            )}
          </div>

          {/* Step Content */}
          <div style={{ minHeight: '260px' }}>
            {/* STEP 1: Identity & Avatar Studio */}
            {step === 1 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'clamp(12px, 2.5vw, 16px)' }}>
                {/* Username handle */}
                <div className="input-group">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                    <label
                      className="input-label"
                      style={{ fontSize: '12.5px', fontWeight: 700, margin: 0, color: 'var(--color-text-primary)' }}
                    >
                      Challenger Handle
                    </label>
                    {username.trim().length >= 2 && (
                      <span
                        style={{
                          fontSize: '11px',
                          fontWeight: 700,
                          color: 'var(--color-success)',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px'
                        }}
                      >
                        <Check size={13} strokeWidth={3} /> Available
                      </span>
                    )}
                  </div>
                  <div style={{ position: 'relative' }}>
                    <span
                      style={{
                        position: 'absolute',
                        left: '12px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        fontWeight: 800,
                        color: 'var(--color-primary)',
                        fontSize: '1rem',
                        pointerEvents: 'none'
                      }}
                    >
                      @
                    </span>
                    <input
                      type="text"
                      value={username}
                      onChange={e => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
                      placeholder="challenger_pro"
                      className="input-field"
                      style={{
                        paddingLeft: '30px',
                        fontWeight: 700,
                        fontSize: '13.5px',
                        paddingTop: '10px',
                        paddingBottom: '10px',
                        border: '1.5px solid var(--color-border)',
                        borderRadius: 'var(--radius-md)',
                        backgroundColor: 'var(--color-surface)',
                        color: 'var(--color-text-primary)',
                        width: '100%',
                        boxSizing: 'border-box'
                      }}
                      autoFocus
                    />
                  </div>
                  <span style={{ fontSize: '11px', color: 'var(--color-text-muted)', marginTop: '4px', display: 'block' }}>
                    Lowercase letters, numbers, and underscores only.
                  </span>
                </div>

                {/* Display Name and Gender Grid */}
                <div className="profile-name-gender-grid">
                  <div className="input-group">
                    <label
                      className="input-label"
                      style={{ fontSize: '12.5px', fontWeight: 700, marginBottom: '6px', color: 'var(--color-text-primary)', display: 'block' }}
                    >
                      Display Name
                    </label>
                    <input
                      type="text"
                      value={displayName}
                      onChange={e => setDisplayName(e.target.value)}
                      placeholder="Alex Taylor"
                      className="input-field"
                      style={{
                        fontSize: '13.5px',
                        fontWeight: 600,
                        padding: '10px 12px',
                        border: '1.5px solid var(--color-border)',
                        borderRadius: 'var(--radius-md)',
                        backgroundColor: 'var(--color-surface)',
                        color: 'var(--color-text-primary)',
                        width: '100%',
                        boxSizing: 'border-box'
                      }}
                    />
                  </div>

                  <div className="input-group">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                      <label
                        className="input-label"
                        style={{ fontSize: '12.5px', fontWeight: 700, margin: 0, color: 'var(--color-text-primary)' }}
                      >
                        Gender
                      </label>
                      <span style={{ fontSize: '10.5px', color: 'var(--color-text-muted)' }}>Identity</span>
                    </div>
                    <select
                      value={gender}
                      onChange={e => setGender(e.target.value as Gender)}
                      className="input-field"
                      style={{
                        cursor: 'pointer',
                        fontWeight: 700,
                        fontSize: '13px',
                        padding: '10px 12px',
                        border: '1.5px solid var(--color-border)',
                        borderRadius: 'var(--radius-md)',
                        backgroundColor: 'var(--color-surface)',
                        color: 'var(--color-text-primary)',
                        width: '100%',
                        boxSizing: 'border-box'
                      }}
                    >
                      <option value="prefer-not-to-say">Prefer not to say</option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                </div>

                {/* Age & Compliance Input */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '10px 14px',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--color-surface)',
                    border: '1.5px solid var(--color-border)',
                    gap: '12px',
                    flexWrap: 'wrap'
                  }}
                >
                  <div>
                    <div style={{ fontSize: '12.5px', fontWeight: 700, color: 'var(--color-text-primary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span>🛡️</span>
                      <span>Age Verification (13+ Compliance)</span>
                    </div>
                    <div style={{ fontSize: '11px', color: 'var(--color-text-muted)', marginTop: '2px' }}>
                      Required for safety compliance and age-appropriate mission feeds
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <input
                      type="number"
                      min={13}
                      max={120}
                      value={age}
                      onChange={e => setAge(parseInt(e.target.value) || 13)}
                      className="input-field"
                      style={{
                        width: '75px',
                        fontSize: '13px',
                        fontWeight: 700,
                        padding: '6px 10px',
                        textAlign: 'center',
                        border: '1.5px solid var(--color-border)',
                        borderRadius: 'var(--radius-md)'
                      }}
                    />
                    <span
                      className="badge"
                      style={{
                        backgroundColor: age >= 18 ? 'var(--color-success-bg)' : age >= 13 ? 'var(--color-primary-bg)' : 'rgba(239, 68, 68, 0.15)',
                        color: age >= 18 ? 'var(--color-success)' : age >= 13 ? 'var(--color-primary)' : 'var(--color-danger)',
                        fontWeight: 800,
                        fontSize: '11px'
                      }}
                    >
                      {age >= 18 ? '18+ Verified' : age >= 13 ? '13+ Verified' : 'Under 13'}
                    </span>
                  </div>
                </div>

                {/* Preset Persona Avatar Studio */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '6px' }}>
                    <label
                      className="input-label"
                      style={{ fontSize: '12.5px', fontWeight: 800, margin: 0, color: 'var(--color-text-primary)', display: 'flex', alignItems: 'center', gap: '6px' }}
                    >
                      <span>🎭</span>
                      <span>Choose Challenger Persona</span>
                    </label>
                    <span style={{ fontSize: '11px', color: selectedAvatar.color, fontWeight: 800 }}>
                      {selectedAvatar.badge} • {selectedAvatar.contentType}
                    </span>
                  </div>

                  {/* Content Type Filter Chips */}
                  <div className="persona-category-scroll">
                    {([
                      { id: 'all', label: `All (${PERSONA_AVATAR_PRESETS.length})` },
                      { id: 'viral', label: '⚡ Viral & Reels' },
                      { id: 'live', label: '🟣 Live & Gaming' },
                      { id: 'audio', label: '🎙️ Audio & Takes' },
                      { id: 'lifestyle', label: '✨ Drip & Gym' },
                      { id: 'tech', label: '🤖 AI & Code' }
                    ] as { id: PersonaFilter; label: string }[]).map(tab => {
                      const isTabActive = personaFilter === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setPersonaFilter(tab.id)}
                          style={{
                            padding: '4px 10px',
                            borderRadius: 'var(--radius-full)',
                            fontSize: '10.5px',
                            fontWeight: isTabActive ? 800 : 600,
                            cursor: 'pointer',
                            border: isTabActive ? '1px solid var(--color-primary)' : '1px solid var(--color-border)',
                            backgroundColor: isTabActive ? 'var(--color-primary-bg)' : 'transparent',
                            color: isTabActive ? 'var(--color-primary)' : 'var(--color-text-secondary)',
                            whiteSpace: 'nowrap',
                            transition: 'all 0.15s ease',
                            flexShrink: 0
                          }}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>

                  {/* Persona Avatars Scroll / Grid */}
                  <div className="persona-avatars-scroll">
                    {PERSONA_AVATAR_PRESETS.filter(av => personaFilter === 'all' || av.category === personaFilter).map(av => {
                      const isSelected = selectedAvatar.id === av.id;
                      return (
                        <div
                          key={av.id}
                          role="button"
                          tabIndex={0}
                          aria-pressed={isSelected}
                          onClick={() => setSelectedAvatar(av)}
                          onKeyDown={activateOnKey(() => setSelectedAvatar(av))}
                          className="avatar-preset-btn persona-avatar-item"
                          style={{
                            cursor: 'pointer',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            gap: '4px',
                            flexShrink: 0,
                            width: 'clamp(62px, 15vw, 72px)'
                          }}
                        >
                          <div
                            style={{
                              width: 'clamp(52px, 13vw, 60px)',
                              height: 'clamp(52px, 13vw, 60px)',
                              borderRadius: '18px',
                              padding: '2px',
                              border: `2.5px solid ${isSelected ? av.color : 'var(--color-border)'}`,
                              backgroundColor: isSelected ? 'rgba(109, 61, 245, 0.12)' : 'var(--color-surface)',
                              boxShadow: isSelected ? `0 6px 20px ${av.color}44` : 'none',
                              transition: 'all 0.18s ease',
                              position: 'relative'
                            }}
                          >
                            <img
                              src={av.url}
                              alt={av.label}
                              style={{ width: '100%', height: '100%', borderRadius: '15px', objectFit: 'cover' }}
                            />
                            {isSelected && (
                              <div
                                style={{
                                  position: 'absolute',
                                  top: '-4px',
                                  right: '-4px',
                                  width: '16px',
                                  height: '16px',
                                  borderRadius: '50%',
                                  backgroundColor: av.color,
                                  color: '#000000',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  fontSize: '10px',
                                  fontWeight: 900
                                }}
                              >
                                ✓
                              </div>
                            )}
                          </div>
                          <span
                            style={{
                              fontSize: '10.5px',
                              fontWeight: isSelected ? 800 : 600,
                              color: isSelected ? av.color : 'var(--color-text-muted)',
                              textAlign: 'center',
                              lineHeight: 1.15,
                              whiteSpace: 'nowrap',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              width: '100%'
                            }}
                          >
                            {av.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Active Selected Persona Callout Banner */}
                  <div
                    className="persona-callout-banner"
                    style={{
                      border: `1.5px solid ${selectedAvatar.color}33`
                    }}
                  >
                    <div style={{ flex: 1, minWidth: '160px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span style={{ fontSize: '12px', fontWeight: 800, color: 'var(--color-text-primary)' }}>
                          {selectedAvatar.label}
                        </span>
                        <span
                          style={{
                            fontSize: '10px',
                            color: selectedAvatar.color,
                            fontWeight: 700,
                            padding: '1px 6px',
                            borderRadius: 'var(--radius-full)',
                            backgroundColor: `${selectedAvatar.color}15`
                          }}
                        >
                          {selectedAvatar.contentType}
                        </span>
                      </div>
                      <div style={{ fontSize: '11px', color: 'var(--color-text-secondary)', marginTop: '2px', lineHeight: 1.35 }}>
                        {selectedAvatar.description}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setBio(selectedAvatar.suggestedCatchphrase)}
                      className="btn btn-ghost btn-sm"
                      style={{
                        fontSize: '10.5px',
                        fontWeight: 700,
                        color: selectedAvatar.color,
                        padding: '5px 9px',
                        borderRadius: 'var(--radius-full)',
                        border: `1px dashed ${selectedAvatar.color}66`,
                        whiteSpace: 'nowrap'
                      }}
                      title="Use persona's suggested viral catchphrase"
                    >
                      💡 Use Catchphrase
                    </button>
                  </div>
                </div>

                {/* Short bio */}
                <div className="input-group">
                  <label
                    className="input-label"
                    style={{ fontSize: '12.5px', fontWeight: 700, marginBottom: '6px', color: 'var(--color-text-primary)', display: 'block' }}
                  >
                    Bio / Catchphrase (Optional)
                  </label>
                  <input
                    type="text"
                    value={bio}
                    onChange={e => setBio(e.target.value)}
                    placeholder="Add a short bio... ✨"
                    className="input-field"
                    style={{
                      fontSize: '13px',
                      padding: '10px 12px',
                      border: '1.5px solid var(--color-border)',
                      borderRadius: 'var(--radius-md)',
                      backgroundColor: 'var(--color-surface)',
                      color: 'var(--color-text-primary)',
                      width: '100%',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>
              </div>
            )}

            {/* STEP 2: Vibes & Daily Commitment */}
            {step === 2 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'clamp(12px, 2.5vw, 16px)' }}>
                {/* Interest Chips */}
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <span style={{ fontSize: '12.5px', fontWeight: 700, color: 'var(--color-text-primary)' }}>
                      Select Your Favorite Challenge Vibes
                    </span>
                    <span style={{ fontSize: '11px', color: 'var(--color-text-muted)', fontWeight: 600 }}>
                      Selected: {selectedInterests.length}
                    </span>
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'clamp(6px, 1.5vw, 8px)' }}>
                    {INTEREST_CHIPS.map(chip => {
                      const isSelected = selectedInterests.includes(chip.label);
                      return (
                        <button
                          key={chip.label}
                          type="button"
                          onClick={() => toggleInterest(chip.label)}
                          className="chip-transition"
                          style={{
                            padding: '7px 12px',
                            borderRadius: 'var(--radius-full)',
                            border: `1.5px solid ${isSelected ? 'var(--color-primary)' : 'var(--color-border)'}`,
                            backgroundColor: isSelected ? 'var(--color-primary-bg)' : 'var(--color-surface)',
                            color: isSelected ? 'var(--color-primary)' : 'var(--color-text-secondary)',
                            fontWeight: 700,
                            fontSize: '11.5px',
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px'
                          }}
                        >
                          <span>{chip.emoji}</span>
                          <span>{chip.label}</span>
                          {isSelected && <Check size={12} strokeWidth={3} />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Daily Goal Selector */}
                <div>
                  <span style={{ fontSize: '12.5px', fontWeight: 700, color: 'var(--color-text-primary)', display: 'block', marginBottom: '8px' }}>
                    Target Daily Orbit Pace
                  </span>
                  <div className="daily-goals-grid">
                    {DAILY_GOALS.map(g => {
                      const isSelected = selectedGoal === g.id;
                      return (
                        <div
                          key={g.id}
                          role="button"
                          tabIndex={0}
                          aria-pressed={isSelected}
                          onClick={() => setSelectedGoal(g.id)}
                          onKeyDown={activateOnKey(() => setSelectedGoal(g.id))}
                          style={{
                            padding: '11px 10px',
                            borderRadius: 'var(--radius-lg)',
                            border: `1.5px solid ${isSelected ? 'var(--color-primary)' : 'var(--color-border)'}`,
                            backgroundColor: isSelected ? 'var(--color-primary-bg)' : 'var(--color-surface)',
                            boxShadow: isSelected ? 'var(--shadow-sm)' : 'none',
                            cursor: 'pointer',
                            textAlign: 'center',
                            transition: 'all 0.15s ease'
                          }}
                        >
                          <div style={{ fontSize: '1.2rem', marginBottom: '2px' }}>{g.icon}</div>
                          <div style={{ fontSize: '12px', fontWeight: 800, color: 'var(--color-text-primary)' }}>
                            {g.label}
                          </div>
                          <div style={{ fontSize: '11px', color: 'var(--color-primary)', fontWeight: 700, marginTop: '2px' }}>
                            {g.pace}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Live Sample Matching Mission */}
                <div
                  style={{
                    padding: '12px 14px',
                    borderRadius: 'var(--radius-lg)',
                    backgroundColor: 'var(--color-primary-bg)',
                    border: '1.5px dashed rgba(109, 61, 245, 0.4)',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '10px'
                  }}
                >
                  <Sparkles size={16} color="var(--color-primary)" style={{ flexShrink: 0, marginTop: '2px' }} />
                  <div>
                    <div style={{ fontSize: '10.5px', fontWeight: 800, color: 'var(--color-primary)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                      Sample Mission Curated For You:
                    </div>
                    <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--color-text-primary)', marginTop: '2px', lineHeight: 1.4 }}>
                      "{activeSampleMission}"
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Stepper Navigation Actions */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', paddingTop: '4px' }}>
            <Button
              variant="primary"
              size="lg"
              fullWidth
              icon={<ArrowRight size={18} />}
              iconPosition="right"
              onClick={handleNext}
              disabled={
                (step === 1 && !canProceedStep1) ||
                (step === 2 && !canProceedStep2)
              }
              style={{
                padding: '12px',
                borderRadius: 'var(--radius-lg)',
                fontWeight: 800,
                fontSize: '14px',
                minHeight: '46px'
              }}
            >
              {step === totalSteps ? 'Complete Setup 🚀' : 'Continue'}
            </Button>
          </div>
        </div>

        {/* RIGHT COLUMN: Real-Time Live Challenger ID Card Studio Preview (Desktop sticky) */}
        <div className="onboarding-preview-desktop" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span
              style={{
                fontSize: '11.5px',
                fontWeight: 800,
                letterSpacing: '0.06em',
                color: 'var(--color-primary)',
                textTransform: 'uppercase',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <Sparkles size={14} color="var(--color-pink)" /> Live Profile Card Preview
            </span>
            <span style={{ fontSize: '11px', color: 'var(--color-text-muted)', fontWeight: 600 }}>
              Updates as you type
            </span>
          </div>

          {renderPassportCard()}
        </div>
      </main>

      {/* Studio Footer */}
      <footer
        style={{
          width: '100%',
          maxWidth: '1160px',
          margin: '16px auto 0 auto',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: '11.5px',
          color: 'var(--color-text-muted)',
          zIndex: 10
        }}
      >
        <div>SocialOP Studio • Challenger Setup</div>
        <div>Step {step} of {totalSteps}</div>
      </footer>
    </div>
  );
};
