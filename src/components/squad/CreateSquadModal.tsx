import React, { useState } from 'react';
import { X, Users, Rocket } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { squadService } from '../../services/squadService';
import { sounds } from '../../utils/soundEffects';
import confetti from 'canvas-confetti';
import type { OrbitSquad } from '../../types';

interface CreateSquadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreated: (squad: OrbitSquad) => void;
}

const BADGE_ICONS = ['🚀', '⚡', '☀️', '👾', '💎', '🛡️', '👑', '🪐', '🌌', '🔥', '⚔️', '🧬'];

const GRADIENT_PRESETS = [
  { label: 'Neon Orbit', value: 'linear-gradient(135deg, #6D3DF5 0%, #00F0FF 100%)' },
  { label: 'Solar Flare', value: 'linear-gradient(135deg, #FF6B00 0%, #FFAE00 100%)' },
  { label: 'Cyber Punk', value: 'linear-gradient(135deg, #FF007A 0%, #7928CA 100%)' },
  { label: 'Quantum Mint', value: 'linear-gradient(135deg, #00FFA3 0%, #00B8FF 100%)' },
  { label: 'Cosmic Prismatic', value: 'linear-gradient(135deg, #E0B0FF 0%, #6D3DF5 50%, #00FFA3 100%)' }
];

export const CreateSquadModal: React.FC<CreateSquadModalProps> = ({
  isOpen,
  onClose,
  onCreated
}) => {
  const { user } = useApp();
  const [name, setName] = useState('');
  const [tag, setTag] = useState('');
  const [motto, setMotto] = useState('');
  const [selectedBadge, setSelectedBadge] = useState('🚀');
  const [selectedGradient, setSelectedGradient] = useState(GRADIENT_PRESETS[0].value);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please provide a squad name');
      return;
    }
    const cleanTag = tag.trim().replace(/[^a-zA-Z0-9]/g, '').slice(0, 4).toUpperCase();
    if (cleanTag.length < 2) {
      setError('Squad Tag must be 2-4 alphanumeric characters (e.g. NOVA, SOL)');
      return;
    }

    try {
      const newSquad = squadService.createSquad(
        {
          name: name.trim(),
          tag: cleanTag,
          motto: motto.trim() || 'Cruising through the social cosmos together.',
          badgeIcon: selectedBadge,
          bannerGradient: selectedGradient
        },
        user
      );

      sounds.playSquadFanfare();
      confetti({
        particleCount: 70,
        spread: 70,
        origin: { y: 0.6 }
      });

      onCreated(newSquad);
      onClose();
    } catch {
      setError('Failed to create squad. Please try again.');
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.75)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1100,
        padding: '16px'
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '520px',
          backgroundColor: 'var(--color-surface)',
          borderRadius: 'var(--radius-2xl)',
          border: '1.5px solid var(--color-border)',
          boxShadow: 'var(--shadow-xl)',
          overflow: 'hidden',
          animation: 'scaleIn 0.2s cubic-bezier(0.16, 1, 0.3, 1)'
        }}
        onClick={e => e.stopPropagation()}
      >
        {/* Banner Preview */}
        <div
          style={{
            height: '110px',
            background: selectedGradient,
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px'
          }}
        >
          <button
            type="button"
            onClick={onClose}
            style={{
              position: 'absolute',
              top: '12px',
              right: '12px',
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              backgroundColor: 'rgba(0, 0, 0, 0.4)',
              border: 'none',
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer'
            }}
          >
            <X size={16} />
          </button>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              backgroundColor: 'rgba(0, 0, 0, 0.35)',
              padding: '8px 16px',
              borderRadius: 'var(--radius-full)',
              backdropFilter: 'blur(6px)',
              border: '1px solid rgba(255, 255, 255, 0.2)'
            }}
          >
            <span style={{ fontSize: '28px' }}>{selectedBadge}</span>
            <div style={{ color: '#FFFFFF' }}>
              <div style={{ fontWeight: 800, fontSize: '16px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span>[{tag.toUpperCase() || 'TAG'}]</span>
                <span>{name || 'Your Squad Name'}</span>
              </div>
              <div style={{ fontSize: '11px', opacity: 0.85 }}>
                {motto || 'Squad motto will appear here'}
              </div>
            </div>
          </div>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleCreate} style={{ padding: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '18px' }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '10px',
                background: 'var(--color-orbit-gradient)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#FFFFFF'
              }}
            >
              <Users size={20} />
            </div>
            <div>
              <h2 style={{ fontSize: '18px', fontWeight: 800, margin: 0 }}>Found an Orbit Squad</h2>
              <p style={{ fontSize: '12px', color: 'var(--color-text-secondary)', margin: 0 }}>
                Gather your crew, unlock collective XP chests, and dominate the leaderboard!
              </p>
            </div>
          </div>

          {error && (
            <div
              style={{
                backgroundColor: 'rgba(239, 68, 68, 0.1)',
                border: '1px solid var(--color-danger)',
                color: 'var(--color-danger)',
                padding: '8px 12px',
                borderRadius: 'var(--radius-md)',
                fontSize: '12px',
                marginBottom: '16px'
              }}
            >
              {error}
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '12px', marginBottom: '14px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, marginBottom: '4px' }}>
                Squad Name
              </label>
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="e.g. Star Voyagers"
                maxLength={24}
                style={{
                  width: '100%',
                  padding: '9px 12px',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--color-border)',
                  backgroundColor: 'var(--color-bg)',
                  fontSize: '13px'
                }}
                required
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, marginBottom: '4px' }}>
                Tag (2-4 letters)
              </label>
              <input
                type="text"
                value={tag}
                onChange={e => setTag(e.target.value.toUpperCase())}
                placeholder="NOVA"
                maxLength={4}
                style={{
                  width: '100%',
                  padding: '9px 12px',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--color-border)',
                  backgroundColor: 'var(--color-bg)',
                  fontSize: '13px',
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  letterSpacing: '1px'
                }}
                required
              />
            </div>
          </div>

          <div style={{ marginBottom: '14px' }}>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, marginBottom: '4px' }}>
              Motto / Squad Bio
            </label>
            <input
              type="text"
              value={motto}
              onChange={e => setMotto(e.target.value)}
              placeholder="e.g. Breaking gravity one challenge at a time."
              maxLength={60}
              style={{
                width: '100%',
                padding: '9px 12px',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--color-border)',
                backgroundColor: 'var(--color-bg)',
                fontSize: '13px'
              }}
            />
          </div>

          {/* Badge Icon Selection */}
          <div style={{ marginBottom: '14px' }}>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, marginBottom: '6px' }}>
              Squad Crest Emoji
            </label>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {BADGE_ICONS.map(icon => (
                <button
                  key={icon}
                  type="button"
                  onClick={() => {
                    sounds.playPop();
                    setSelectedBadge(icon);
                  }}
                  style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: '8px',
                    border: selectedBadge === icon ? '2px solid var(--color-primary)' : '1px solid var(--color-border)',
                    backgroundColor: selectedBadge === icon ? 'var(--color-primary-bg)' : 'var(--color-bg)',
                    fontSize: '18px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'all 0.15s ease'
                  }}
                >
                  {icon}
                </button>
              ))}
            </div>
          </div>

          {/* Banner Preset Selection */}
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, marginBottom: '6px' }}>
              Cosmic Banner Theme
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '8px' }}>
              {GRADIENT_PRESETS.map(preset => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    sounds.playPop();
                    setSelectedGradient(preset.value);
                  }}
                  title={preset.label}
                  style={{
                    height: '32px',
                    borderRadius: '6px',
                    background: preset.value,
                    border: selectedGradient === preset.value ? '2px solid #FFFFFF' : '1px solid var(--color-border)',
                    outline: selectedGradient === preset.value ? '2px solid var(--color-primary)' : 'none',
                    cursor: 'pointer',
                    transition: 'transform 0.1s ease'
                  }}
                />
              ))}
            </div>
          </div>

          {/* Action Row */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
            <button
              type="button"
              onClick={onClose}
              className="btn btn-ghost"
              style={{ fontSize: '13px' }}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-orbit"
              style={{
                fontSize: '13px',
                padding: '8px 20px',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <Rocket size={16} />
              <span>Launch Squad (+100 XP)</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
