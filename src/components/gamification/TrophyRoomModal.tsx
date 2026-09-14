import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  X, 
  Trophy, 
  Share2, 
  Check, 
  Lock, 
  Sparkles, 
  ArrowRight, 
  Volume2, 
  VolumeX, 
  Zap,
  Compass
} from 'lucide-react';
import { trophyService } from '../../services/trophyService';
import { CosmicBadgeCard } from './CosmicBadgeCard';
import { useToast } from '../../context/ToastContext';
import { useApp } from '../../context/AppContext';
import { sounds } from '../../utils/soundEffects';
import type { CosmicTrophy, TrophyRarity } from '../../types';

interface TrophyRoomModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTrophyId?: string;
}

type FilterTab = 'all' | 'unlocked' | 'locked' | 'cosmic' | 'epic' | 'rare' | 'common';

export const TrophyRoomModal: React.FC<TrophyRoomModalProps> = ({ 
  isOpen, 
  onClose,
  initialTrophyId
}) => {
  const { showToast } = useToast();
  const { user, navigateTo } = useApp();
  
  const [trophies, setTrophies] = useState<CosmicTrophy[]>(() => trophyService.getAllTrophies());
  const [filter, setFilter] = useState<FilterTab>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [selectedTrophy, setSelectedTrophy] = useState<CosmicTrophy | null>(null);
  const [copiedShare, setCopiedShare] = useState(false);
  const [isAudioMuted, setIsAudioMuted] = useState(() => sounds.getIsMuted());

  // 3D Tilt state for the Inspection Chamber
  const chamberRef = useRef<HTMLDivElement>(null);
  const [chamberTilt, setChamberTilt] = useState({ x: 0, y: 0 });

  // Sync trophies on open and handle initial selection
  useEffect(() => {
    if (isOpen) {
      trophyService.syncWithUserStats(user);
      const all = trophyService.getAllTrophies();
      setTrophies(all);

      if (initialTrophyId) {
        const found = all.find(t => t.id === initialTrophyId);
        if (found) setSelectedTrophy(found);
      }
    } else {
      setSelectedTrophy(null);
    }
  }, [isOpen, initialTrophyId, user]);

  // Handle ESC key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        if (selectedTrophy) {
          setSelectedTrophy(null);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, selectedTrophy, onClose]);

  // Lock body scroll
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  // Stats calculation
  const totalTrophies = trophies.length;
  const unlockedCount = trophies.filter(t => t.isUnlocked).length;
  const lockedCount = totalTrophies - unlockedCount;
  const totalCosmicXp = trophies.reduce((acc, t) => acc + (t.isUnlocked ? t.xpReward : 0), 0);
  const maxPotentialXp = trophies.reduce((acc, t) => acc + t.xpReward, 0);
  const completionPercent = Math.round((unlockedCount / (totalTrophies || 1)) * 100);

  const rarityCounts: Record<TrophyRarity, { total: number; unlocked: number }> = {
    cosmic: {
      total: trophies.filter(t => t.rarity === 'cosmic').length,
      unlocked: trophies.filter(t => t.rarity === 'cosmic' && t.isUnlocked).length
    },
    epic: {
      total: trophies.filter(t => t.rarity === 'epic').length,
      unlocked: trophies.filter(t => t.rarity === 'epic' && t.isUnlocked).length
    },
    rare: {
      total: trophies.filter(t => t.rarity === 'rare').length,
      unlocked: trophies.filter(t => t.rarity === 'rare' && t.isUnlocked).length
    },
    common: {
      total: trophies.filter(t => t.rarity === 'common').length,
      unlocked: trophies.filter(t => t.rarity === 'common' && t.isUnlocked).length
    }
  };

  // Filtered list
  const filteredTrophies = useMemo(() => {
    return trophies.filter(trophy => {
      // Tab filter
      if (filter === 'unlocked' && !trophy.isUnlocked) return false;
      if (filter === 'locked' && trophy.isUnlocked) return false;
      if (filter === 'cosmic' && trophy.rarity !== 'cosmic') return false;
      if (filter === 'epic' && trophy.rarity !== 'epic') return false;
      if (filter === 'rare' && trophy.rarity !== 'rare') return false;
      if (filter === 'common' && trophy.rarity !== 'common') return false;

      // Category filter
      if (categoryFilter !== 'all' && trophy.category !== categoryFilter) return false;

      return true;
    });
  }, [trophies, filter, categoryFilter]);

  const handleToggleAudio = () => {
    const muted = sounds.toggleMute();
    setIsAudioMuted(muted);
    showToast(muted ? '🔇 Sound effects muted' : '🔊 Holographic audio enabled', 'info');
  };

  const handleShareTrophy = (trophy: CosmicTrophy) => {
    sounds.playHoloShine();
    const shareText = `🏆 I unlocked the [${trophy.title}] (${trophy.rarity.toUpperCase()}) Cosmic Badge on @SocialOP! Only ${trophy.globalUnlockPercent}% of orbiters hold this rank! ⭐ +${trophy.xpReward} XP #SocialOP #CosmicBadge`;
    navigator.clipboard.writeText(shareText).then(() => {
      setCopiedShare(true);
      showToast(`✨ Holographic badge card copied to clipboard!`, 'success');
      setTimeout(() => setCopiedShare(false), 2200);
    }).catch(() => {
      showToast(shareText, 'info');
    });
  };

  const handleMissionNavigation = (trophy: CosmicTrophy) => {
    onClose();
    if (trophy.category === 'creator') {
      navigateTo('creator-dashboard');
    } else {
      navigateTo('discovery');
    }
  };

  const handleChamberMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!chamberRef.current) return;
    const rect = chamberRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    setChamberTilt({
      x: ((y - centerY) / centerY) * -16,
      y: ((x - centerX) / centerX) * 16
    });
  };

  const handleChamberMouseLeave = () => {
    setChamberTilt({ x: 0, y: 0 });
  };

  if (!isOpen) return null;

  return (
    <div
      className="modal-overlay"
      style={{
        zIndex: 'var(--z-modal)',
        padding: '16px',
        animation: 'fadeIn 0.2s ease-out'
      }}
      onClick={onClose}
    >
      <div
        className="card"
        style={{
          width: '100%',
          maxWidth: selectedTrophy ? '1020px' : '960px',
          maxHeight: '90vh',
          backgroundColor: 'var(--color-surface)',
          backgroundImage: 'radial-gradient(ellipse at 50% -10%, rgba(109, 61, 245, 0.12) 0%, rgba(0, 210, 180, 0.05) 45%, var(--color-surface) 100%)',
          borderRadius: 'var(--radius-2xl)',
          border: '1.5px solid var(--color-border)',
          boxShadow: 'var(--shadow-xl)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          position: 'relative',
          transition: 'max-width 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
          animation: 'modalSlideUp 0.25s cubic-bezier(0.16, 1, 0.3, 1)'
        }}
        onClick={e => e.stopPropagation()}
      >
        {/* Ambient Top Glow Line */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: '5%',
            right: '5%',
            height: '2.5px',
            background: 'linear-gradient(90deg, transparent, var(--color-primary), var(--color-mint), var(--color-pink), transparent)',
            zIndex: 10
          }}
        />

        {/* 1. VAULT HEADER */}
        <div
          style={{
            padding: '18px 24px',
            borderBottom: '1px solid var(--color-border)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            backgroundColor: 'var(--color-surface)',
            position: 'relative',
            zIndex: 5
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div
              style={{
                width: '46px',
                height: '46px',
                borderRadius: 'var(--radius-md)',
                background: 'var(--color-orbit-gradient)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#FFFFFF',
                boxShadow: 'var(--shadow-primary)',
                flexShrink: 0
              }}
            >
              <Trophy size={24} />
            </div>

            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 800, margin: 0, color: 'var(--color-text-primary)' }}>
                  Cosmic Trophy Room
                </h2>
                <span
                  style={{
                    fontSize: '11px',
                    fontWeight: 800,
                    background: 'var(--color-mint-bg)',
                    color: 'var(--color-mint)',
                    border: '1px solid rgba(0, 210, 180, 0.35)',
                    padding: '2px 10px',
                    borderRadius: 'var(--radius-full)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}
                >
                  <Sparkles size={11} /> {unlockedCount}/{totalTrophies} UNLOCKED ({completionPercent}%)
                </span>
              </div>
              <p style={{ fontSize: '12px', color: 'var(--color-text-muted)', margin: '2px 0 0' }}>
                Showcase of earned badges, orbital mastery, daily streaks, duels & creator milestones.
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {/* Audio Feedback Toggle */}
            <button
              type="button"
              onClick={handleToggleAudio}
              className="btn-icon btn-ghost"
              style={{
                width: '36px',
                height: '36px',
                borderRadius: 'var(--radius-full)',
                border: '1px solid var(--color-border)',
                color: isAudioMuted ? 'var(--color-text-muted)' : 'var(--color-primary)'
              }}
              title={isAudioMuted ? 'Unmute holographic audio' : 'Mute audio'}
            >
              {isAudioMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
            </button>

            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              className="btn-icon btn-ghost"
              style={{
                width: '36px',
                height: '36px',
                borderRadius: 'var(--radius-full)',
                border: '1px solid var(--color-border)',
                color: 'var(--color-text-secondary)'
              }}
              title="Close Room (Esc)"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* 2. PLANETARY MASTERY HUD & RARITY CHIPS */}
        <div
          style={{
            padding: '14px 24px',
            backgroundColor: 'var(--color-bg)',
            borderBottom: '1px solid var(--color-border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '14px',
            position: 'relative',
            zIndex: 4
          }}
        >
          {/* Progress Gauge */}
          <div style={{ flex: '1 1 280px', minWidth: '240px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', fontWeight: 800, marginBottom: '6px' }}>
              <span style={{ color: 'var(--color-primary)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Zap size={13} /> PLANETARY MASTERY PROGRESS
              </span>
              <span style={{ color: 'var(--color-yellow)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                ⭐ {totalCosmicXp.toLocaleString()} / {maxPotentialXp.toLocaleString()} Cosmic XP
              </span>
            </div>
            <div
              style={{
                width: '100%',
                height: '8px',
                backgroundColor: 'var(--color-border)',
                borderRadius: 'var(--radius-full)',
                overflow: 'hidden'
              }}
            >
              <div
                style={{
                  width: `${completionPercent}%`,
                  height: '100%',
                  background: 'linear-gradient(90deg, var(--color-primary) 0%, var(--color-pink) 50%, var(--color-mint) 100%)',
                  borderRadius: 'var(--radius-full)',
                  boxShadow: '0 0 10px rgba(109, 61, 245, 0.4)',
                  transition: 'width 0.4s cubic-bezier(0.16, 1, 0.3, 1)'
                }}
              />
            </div>
          </div>

          {/* Rarity Counter Micro-Pills */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => {
                sounds.playPop();
                setFilter('cosmic');
              }}
              style={{
                background: filter === 'cosmic' ? 'var(--color-yellow-bg)' : 'var(--color-surface)',
                border: `1.5px solid ${filter === 'cosmic' ? 'var(--color-yellow)' : 'var(--color-border)'}`,
                borderRadius: 'var(--radius-full)',
                padding: '4px 10px',
                fontSize: '11px',
                fontWeight: 800,
                color: '#D97706',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                transition: 'all 0.15s ease'
              }}
              title="Filter by Cosmic Rarity"
            >
              <span>👑 Cosmic</span>
              <span style={{ backgroundColor: 'rgba(255, 184, 0, 0.2)', padding: '1px 6px', borderRadius: '8px', fontSize: '10px' }}>
                {rarityCounts.cosmic.unlocked}/{rarityCounts.cosmic.total}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                sounds.playPop();
                setFilter('epic');
              }}
              style={{
                background: filter === 'epic' ? 'var(--color-primary-bg)' : 'var(--color-surface)',
                border: `1.5px solid ${filter === 'epic' ? 'var(--color-primary)' : 'var(--color-border)'}`,
                borderRadius: 'var(--radius-full)',
                padding: '4px 10px',
                fontSize: '11px',
                fontWeight: 800,
                color: 'var(--color-primary)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                transition: 'all 0.15s ease'
              }}
              title="Filter by Epic Rarity"
            >
              <span>☀️ Epic</span>
              <span style={{ backgroundColor: 'rgba(109, 61, 245, 0.15)', padding: '1px 6px', borderRadius: '8px', fontSize: '10px' }}>
                {rarityCounts.epic.unlocked}/{rarityCounts.epic.total}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                sounds.playPop();
                setFilter('rare');
              }}
              style={{
                background: filter === 'rare' ? 'var(--color-blue-bg)' : 'var(--color-surface)',
                border: `1.5px solid ${filter === 'rare' ? 'var(--color-blue)' : 'var(--color-border)'}`,
                borderRadius: 'var(--radius-full)',
                padding: '4px 10px',
                fontSize: '11px',
                fontWeight: 800,
                color: 'var(--color-blue)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                transition: 'all 0.15s ease'
              }}
              title="Filter by Rare Rarity"
            >
              <span>🔥 Rare</span>
              <span style={{ backgroundColor: 'rgba(41, 121, 255, 0.15)', padding: '1px 6px', borderRadius: '8px', fontSize: '10px' }}>
                {rarityCounts.rare.unlocked}/{rarityCounts.rare.total}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                sounds.playPop();
                setFilter('common');
              }}
              style={{
                background: filter === 'common' ? 'var(--color-bg-elevated)' : 'var(--color-surface)',
                border: `1.5px solid ${filter === 'common' ? 'var(--color-text-secondary)' : 'var(--color-border)'}`,
                borderRadius: 'var(--radius-full)',
                padding: '4px 10px',
                fontSize: '11px',
                fontWeight: 800,
                color: 'var(--color-text-secondary)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                transition: 'all 0.15s ease'
              }}
              title="Filter by Common Rarity"
            >
              <span>🚀 Common</span>
              <span style={{ backgroundColor: 'var(--color-border)', padding: '1px 6px', borderRadius: '8px', fontSize: '10px' }}>
                {rarityCounts.common.unlocked}/{rarityCounts.common.total}
              </span>
            </button>
          </div>
        </div>

        {/* 3. FILTER TOOLBAR */}
        <div
          style={{
            padding: '12px 24px',
            borderBottom: '1px solid var(--color-border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            flexWrap: 'wrap',
            backgroundColor: 'var(--color-surface)',
            position: 'relative',
            zIndex: 4
          }}
        >
          {/* Status Tab Chips */}
          <div style={{ display: 'flex', gap: '6px', overflowX: 'auto', paddingBottom: '2px', flexWrap: 'wrap' }}>
            {(
              [
                { id: 'all', label: `All (${totalTrophies})` },
                { id: 'unlocked', label: `Unlocked (${unlockedCount})` },
                { id: 'locked', label: `Locked (${lockedCount})` }
              ] as const
            ).map(tab => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  sounds.playPop();
                  setFilter(tab.id);
                }}
                className="badge"
                style={{
                  padding: '6px 14px',
                  borderRadius: 'var(--radius-full)',
                  border: filter === tab.id ? '1.5px solid var(--color-primary)' : '1px solid var(--color-border)',
                  backgroundColor: filter === tab.id ? 'var(--color-primary-bg)' : 'transparent',
                  color: filter === tab.id ? 'var(--color-primary)' : 'var(--color-text-secondary)',
                  fontWeight: 800,
                  fontSize: '11px',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  transition: 'all 0.15s ease'
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Category Filter Selector */}
          <select
            value={categoryFilter}
            onChange={e => {
              sounds.playPop();
              setCategoryFilter(e.target.value);
            }}
            style={{
              backgroundColor: 'var(--color-bg)',
              border: '1.5px solid var(--color-border)',
              borderRadius: 'var(--radius-full)',
              padding: '6px 14px',
              fontSize: '11px',
              fontWeight: 700,
              color: 'var(--color-text-primary)',
              cursor: 'pointer',
              outline: 'none'
            }}
          >
            <option value="all">All Disciplines</option>
            <option value="challenge">Missions & Velocity</option>
            <option value="streak">Daily Streaks</option>
            <option value="duel">1v1 Arena Duels</option>
            <option value="squad">Orbit Squads</option>
            <option value="creator">Creator Prompts</option>
            <option value="social">Social Proof Verification</option>
          </select>
        </div>

        {/* 4. MAIN WORKSPACE: GALLERY GRID OR INSPECTOR */}
        <div style={{ display: 'flex', flex: 1, overflow: 'hidden', position: 'relative' }}>
          {/* Gallery View */}
          <div
            style={{
              flex: 1,
              padding: '24px',
              overflowY: 'auto',
              maxHeight: 'calc(90vh - 210px)'
            }}
          >
            {filteredTrophies.length === 0 ? (
              <div
                style={{
                  textAlign: 'center',
                  padding: '60px 20px',
                  color: 'var(--color-text-muted)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '12px'
                }}
              >
                <div
                  style={{
                    width: '64px',
                    height: '64px',
                    borderRadius: '50%',
                    backgroundColor: 'var(--color-bg)',
                    border: '1px solid var(--color-border)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '28px'
                  }}
                >
                  🔭
                </div>
                <div style={{ fontSize: '15px', fontWeight: 800, color: 'var(--color-text-primary)' }}>
                  No Cosmic Badges Found
                </div>
                <p style={{ fontSize: '12px', maxWidth: '320px', margin: 0, color: 'var(--color-text-secondary)' }}>
                  No trophies match your active filter "{filter}".
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setFilter('all');
                    setCategoryFilter('all');
                  }}
                  className="btn btn-ghost btn-sm"
                  style={{ marginTop: '8px', fontSize: '11px', color: 'var(--color-primary)' }}
                >
                  Reset All Filters
                </button>
              </div>
            ) : (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))',
                  gap: '16px'
                }}
              >
                {filteredTrophies.map(trophy => (
                  <CosmicBadgeCard
                    key={trophy.id}
                    trophy={trophy}
                    isSelected={selectedTrophy?.id === trophy.id}
                    onClick={() => setSelectedTrophy(trophy)}
                  />
                ))}
              </div>
            )}
          </div>

          {/* 5. 3D HOLOGRAPHIC INSPECTION CHAMBER (SPOTLIGHT DRAWER) */}
          {selectedTrophy && (
            <div
              className="anim-slide-in"
              style={{
                width: '380px',
                backgroundColor: 'var(--color-bg)',
                borderLeft: '1.5px solid var(--color-border)',
                display: 'flex',
                flexDirection: 'column',
                overflowY: 'auto',
                boxShadow: '-8px 0 24px rgba(18, 17, 26, 0.08)',
                zIndex: 6
              }}
            >
              {/* Chamber Top Nav */}
              <div
                style={{
                  padding: '16px 20px',
                  borderBottom: '1px solid var(--color-border)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  backgroundColor: 'var(--color-surface)'
                }}
              >
                <div style={{ fontSize: '11px', fontWeight: 800, color: 'var(--color-primary)', letterSpacing: '0.6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Sparkles size={13} /> 3D HOLOGRAPHIC CHAMBER
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedTrophy(null)}
                  className="btn-icon btn-ghost"
                  style={{
                    width: '30px',
                    height: '30px',
                    borderRadius: 'var(--radius-full)',
                    color: 'var(--color-text-muted)'
                  }}
                  title="Close Inspector"
                >
                  <X size={16} />
                </button>
              </div>

              {/* 3D Rotating Projection Pedestal */}
              <div
                ref={chamberRef}
                onMouseMove={handleChamberMouseMove}
                onMouseLeave={handleChamberMouseLeave}
                style={{
                  padding: '30px 20px 20px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  position: 'relative',
                  perspective: '800px',
                  userSelect: 'none',
                  background: 'radial-gradient(circle at 50% 60%, rgba(109, 61, 245, 0.1) 0%, transparent 75%)'
                }}
              >
                {/* 3D Floating Emblem on Pedestal */}
                <div
                  style={{
                    transform: `perspective(800px) rotateX(${chamberTilt.x}deg) rotateY(${chamberTilt.y}deg)`,
                    transformStyle: 'preserve-3d',
                    transition: chamberTilt.x === 0 ? 'transform 0.5s ease' : 'none',
                    position: 'relative',
                    marginBottom: '16px'
                  }}
                >
                  {/* Hologram Light Cone Background */}
                  <div
                    style={{
                      position: 'absolute',
                      bottom: '-20px',
                      left: '50%',
                      transform: 'translateX(-50%)',
                      width: '120px',
                      height: '140px',
                      background: selectedTrophy.isUnlocked
                        ? 'linear-gradient(180deg, transparent 0%, rgba(109, 61, 245, 0.12) 100%)'
                        : 'linear-gradient(180deg, transparent 0%, rgba(143, 141, 162, 0.08) 100%)',
                      clipPath: 'polygon(20% 0%, 80% 0%, 100% 100%, 0% 100%)',
                      pointerEvents: 'none'
                    }}
                  />

                  {/* Main Emblem Icon Box */}
                  <div
                    style={{
                      width: '92px',
                      height: '92px',
                      borderRadius: 'var(--radius-xl)',
                      background: selectedTrophy.isUnlocked ? selectedTrophy.holographicStyle : 'var(--color-surface)',
                      border: `2.5px solid ${selectedTrophy.isUnlocked ? selectedTrophy.accentColor : 'var(--color-border)'}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '46px',
                      boxShadow: selectedTrophy.isUnlocked
                        ? `0 12px 32px ${selectedTrophy.accentColor}50, var(--shadow-sm)`
                        : 'var(--shadow-sm)',
                      filter: selectedTrophy.isUnlocked ? 'none' : 'grayscale(1) opacity(0.55)'
                    }}
                  >
                    {selectedTrophy.icon}
                  </div>
                </div>

                {/* Hologram Base Ring Platform */}
                <div
                  style={{
                    width: '130px',
                    height: '22px',
                    borderRadius: '50%',
                    border: `1.5px dashed ${selectedTrophy.isUnlocked ? selectedTrophy.accentColor : 'var(--color-border)'}`,
                    boxShadow: selectedTrophy.isUnlocked ? `0 0 14px ${selectedTrophy.accentColor}40` : 'none',
                    backgroundColor: 'var(--color-surface)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <div
                    style={{
                      width: '56px',
                      height: '6px',
                      borderRadius: '50%',
                      backgroundColor: selectedTrophy.isUnlocked ? selectedTrophy.accentColor : 'var(--color-text-muted)',
                      opacity: 0.6
                    }}
                  />
                </div>

                <div style={{ fontSize: '10px', color: 'var(--color-text-muted)', marginTop: '10px', fontWeight: 600 }}>
                  ✦ Tilt cursor to inspect in 3D ✦
                </div>
              </div>

              {/* Trophy Details Card */}
              <div style={{ padding: '0 20px 24px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {/* Title & Tier Header */}
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                    <span
                      style={{
                        fontSize: '10px',
                        fontWeight: 900,
                        textTransform: 'uppercase',
                        color: selectedTrophy.accentColor,
                        backgroundColor: `${selectedTrophy.accentColor}18`,
                        border: `1px solid ${selectedTrophy.accentColor}35`,
                        padding: '2px 8px',
                        borderRadius: 'var(--radius-full)',
                        letterSpacing: '0.6px'
                      }}
                    >
                      {selectedTrophy.rarity}
                    </span>

                    <span style={{ fontSize: '11px', color: 'var(--color-text-muted)', fontWeight: 700 }}>
                      Only {selectedTrophy.globalUnlockPercent}% of Orbiters
                    </span>
                  </div>

                  <h3 style={{ fontSize: '1.25rem', fontWeight: 800, margin: '0 0 6px', color: 'var(--color-text-primary)' }}>
                    {selectedTrophy.title}
                  </h3>

                  <div
                    style={{
                      fontSize: '12px',
                      color: 'var(--color-primary)',
                      fontStyle: 'italic',
                      backgroundColor: 'var(--color-primary-bg)',
                      padding: '8px 12px',
                      borderRadius: 'var(--radius-sm)',
                      borderLeft: '3px solid var(--color-primary)',
                      lineHeight: 1.45
                    }}
                  >
                    "{selectedTrophy.lore}"
                  </div>
                </div>

                {/* Unlock Criteria Checklist */}
                <div
                  style={{
                    backgroundColor: 'var(--color-surface)',
                    borderRadius: 'var(--radius-lg)',
                    padding: '14px',
                    border: '1px solid var(--color-border)'
                  }}
                >
                  <div style={{ fontSize: '10px', fontWeight: 800, color: 'var(--color-text-muted)', textTransform: 'uppercase', marginBottom: '8px', letterSpacing: '0.5px' }}>
                    MISSION OBJECTIVE
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)', lineHeight: 1.45, marginBottom: '12px' }}>
                    {selectedTrophy.criteria}
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '11px', fontWeight: 800 }}>
                    <span style={{ color: 'var(--color-yellow)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      ⭐ Reward: +{selectedTrophy.xpReward} Cosmic XP
                    </span>

                    {selectedTrophy.isUnlocked ? (
                      <span style={{ color: 'var(--color-mint)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Check size={14} /> Unlocked {selectedTrophy.unlockedAt ? new Date(selectedTrophy.unlockedAt).toLocaleDateString() : 'Active'}
                      </span>
                    ) : (
                      <span style={{ color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Lock size={13} /> Locked in Orbit
                      </span>
                    )}
                  </div>
                </div>

                {/* Action Buttons */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '4px' }}>
                  {selectedTrophy.isUnlocked ? (
                    <button
                      type="button"
                      onClick={() => handleShareTrophy(selectedTrophy)}
                      className="btn btn-primary"
                      style={{
                        borderRadius: 'var(--radius-md)',
                        padding: '12px',
                        fontWeight: 800,
                        fontSize: '13px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '8px',
                        cursor: 'pointer'
                      }}
                    >
                      {copiedShare ? <Check size={16} /> : <Share2 size={16} />}
                      <span>{copiedShare ? 'Badge Card Copied!' : 'Share Holographic Badge'}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleMissionNavigation(selectedTrophy)}
                      className="btn btn-primary"
                      style={{
                        borderRadius: 'var(--radius-md)',
                        padding: '12px',
                        fontWeight: 800,
                        fontSize: '13px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '8px',
                        cursor: 'pointer'
                      }}
                    >
                      <Compass size={16} />
                      <span>Launch Mission Objective</span>
                      <ArrowRight size={16} />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setSelectedTrophy(null)}
                    className="btn btn-ghost"
                    style={{
                      borderRadius: 'var(--radius-md)',
                      padding: '10px',
                      fontSize: '12px',
                      color: 'var(--color-text-muted)'
                    }}
                  >
                    Back to Gallery
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
