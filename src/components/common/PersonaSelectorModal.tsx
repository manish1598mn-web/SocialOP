import React, { useState } from 'react';
import { X, Check } from 'lucide-react';
import { PERSONA_AVATAR_PRESETS } from '../../utils/personaAvatars';
import type { AvatarPreset } from '../../utils/personaAvatars';
import { sounds } from '../../utils/soundEffects';
import { Modal } from './Modal';
import { activateOnKey } from '../../utils/a11y';

interface PersonaSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentAvatarUrl?: string;
  onSelect: (preset: AvatarPreset, applyCatchphrase?: boolean) => void;
}

type CategoryFilter = 'all' | 'viral' | 'live' | 'audio' | 'lifestyle' | 'tech';

export const PersonaSelectorModal: React.FC<PersonaSelectorModalProps> = ({
  isOpen,
  onClose,
  currentAvatarUrl,
  onSelect
}) => {
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('all');
  const [selectedPersona, setSelectedPersona] = useState<AvatarPreset>(() => {
    return (
      PERSONA_AVATAR_PRESETS.find(p => p.url === currentAvatarUrl) ||
      PERSONA_AVATAR_PRESETS[0]
    );
  });
  const [alsoApplyCatchphrase, setAlsoApplyCatchphrase] = useState(false);

  const [prevProps, setPrevProps] = useState({ isOpen, currentAvatarUrl });
  if (prevProps.isOpen !== isOpen || prevProps.currentAvatarUrl !== currentAvatarUrl) {
    setPrevProps({ isOpen, currentAvatarUrl });
    if (isOpen) {
      const match = PERSONA_AVATAR_PRESETS.find(p => p.url === currentAvatarUrl);
      if (match) {
        setSelectedPersona(match);
      }
    }
  }

  const filteredPersonas = PERSONA_AVATAR_PRESETS.filter(p => {
    if (activeCategory === 'all') return true;
    return p.category === activeCategory;
  });

  const handleConfirm = () => {
    sounds.playLevelUp();
    onSelect(selectedPersona, alsoApplyCatchphrase);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      labelledBy="persona-selector-modal-title"
      contentClassName="card anim-scale-up"
      overlayStyle={{
        position: 'fixed',
        inset: 0,
        zIndex: 1000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
        backgroundColor: 'rgba(10, 8, 20, 0.8)',
        backdropFilter: 'blur(10px)',
        animation: 'fadeIn 0.2s ease-out'
      }}
      contentStyle={{
        width: '100%',
        maxWidth: '780px',
        maxHeight: '90vh',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: 'var(--color-surface)',
        border: '1.5px solid var(--color-border)',
        borderRadius: 'var(--radius-2xl)',
        boxShadow: '0 24px 60px rgba(0, 0, 0, 0.45)',
        overflow: 'hidden'
      }}
    >
        {/* Header */}
        <div
          style={{
            padding: '20px 24px 16px',
            borderBottom: '1px solid var(--color-border)',
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: '16px'
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '1.5rem' }}>🎭</span>
              <h2 id="persona-selector-modal-title" style={{ fontSize: '1.25rem', fontWeight: 900, margin: 0, color: 'var(--color-text-primary)' }}>
                Choose Challenger Persona
              </h2>
            </div>
            <p style={{ margin: '4px 0 0', fontSize: '12px', color: 'var(--color-text-secondary)' }}>
              Select your social creator archetype tailored to modern viral trends, content formats & aesthetics.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="btn btn-ghost btn-sm"
            style={{ borderRadius: 'var(--radius-full)', padding: '6px', color: 'var(--color-text-muted)' }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Content Type Filter Pills */}
        <div
          style={{
            padding: '10px 24px',
            borderBottom: '1px solid var(--color-border)',
            display: 'flex',
            gap: '6px',
            overflowX: 'auto',
            backgroundColor: 'rgba(255, 255, 255, 0.02)',
            scrollbarWidth: 'none'
          }}
        >
          {[
            { id: 'all', label: `All Personas (${PERSONA_AVATAR_PRESETS.length})`, emoji: '✦' },
            { id: 'viral', label: '⚡ Viral & Reels', emoji: '📱' },
            { id: 'live', label: '🟣 Live & Gaming', emoji: '🎮' },
            { id: 'audio', label: '🎙️ Audio & Debates', emoji: '🎧' },
            { id: 'lifestyle', label: '✨ Drip & Fitness', emoji: '🔥' },
            { id: 'tech', label: '🤖 AI & Code', emoji: '💻' }
          ].map(tab => {
            const isSelected = activeCategory === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  sounds.playPop();
                  setActiveCategory(tab.id as CategoryFilter);
                }}
                style={{
                  padding: '5px 12px',
                  borderRadius: 'var(--radius-full)',
                  fontSize: '11px',
                  fontWeight: isSelected ? 800 : 600,
                  cursor: 'pointer',
                  border: isSelected ? '1px solid var(--color-primary)' : '1px solid var(--color-border)',
                  backgroundColor: isSelected ? 'var(--color-primary-bg)' : 'transparent',
                  color: isSelected ? 'var(--color-primary)' : 'var(--color-text-secondary)',
                  whiteSpace: 'nowrap',
                  transition: 'all 0.15s ease'
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Persona Grid */}
        <div
          style={{
            padding: '20px 24px',
            overflowY: 'auto',
            flex: 1,
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))',
            gap: '14px'
          }}
        >
          {filteredPersonas.map(persona => {
            const isSelected = selectedPersona.id === persona.id;
            return (
              <div
                key={persona.id}
                role="button"
                tabIndex={0}
                onClick={() => {
                  sounds.playPop();
                  setSelectedPersona(persona);
                }}
                onKeyDown={activateOnKey(() => {
                  sounds.playPop();
                  setSelectedPersona(persona);
                })}
                style={{
                  cursor: 'pointer',
                  borderRadius: 'var(--radius-xl)',
                  padding: '14px',
                  border: isSelected
                    ? `2px solid ${persona.color || 'var(--color-primary)'}`
                    : '1.5px solid var(--color-border)',
                  backgroundColor: isSelected
                    ? 'rgba(109, 61, 245, 0.08)'
                    : 'var(--color-bg)',
                  boxShadow: isSelected
                    ? `0 6px 20px ${persona.color ? `${persona.color}33` : 'rgba(109, 61, 245, 0.25)'}`
                    : 'none',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px',
                  transition: 'all 0.18s ease',
                  position: 'relative'
                }}
              >
                {/* Active Checkmark Pill */}
                {isSelected && (
                  <div
                    style={{
                      position: 'absolute',
                      top: '10px',
                      right: '10px',
                      width: '20px',
                      height: '20px',
                      borderRadius: '50%',
                      backgroundColor: persona.color || 'var(--color-primary)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#000000',
                      boxShadow: '0 2px 6px rgba(0,0,0,0.3)'
                    }}
                  >
                    <Check size={12} strokeWidth={3.5} />
                  </div>
                )}

                {/* Avatar Visual & Badge Row */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div
                    style={{
                      width: '60px',
                      height: '60px',
                      borderRadius: '18px',
                      padding: '2px',
                      border: `2px solid ${isSelected ? persona.color : 'var(--color-border)'}`,
                      backgroundColor: 'var(--color-surface)',
                      flexShrink: 0,
                      boxShadow: isSelected ? `0 4px 14px ${persona.color}44` : 'none',
                      transition: 'all 0.18s ease'
                    }}
                  >
                    <img
                      src={persona.url}
                      alt={persona.label}
                      style={{ width: '100%', height: '100%', borderRadius: '15px', objectFit: 'cover' }}
                    />
                  </div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <span
                      style={{
                        display: 'inline-block',
                        fontSize: '9.5px',
                        fontWeight: 800,
                        padding: '2px 7px',
                        borderRadius: 'var(--radius-full)',
                        backgroundColor: isSelected ? 'var(--color-primary-bg)' : 'rgba(255,255,255,0.06)',
                        color: isSelected ? 'var(--color-primary)' : 'var(--color-text-secondary)',
                        marginBottom: '3px',
                        letterSpacing: '0.02em'
                      }}
                    >
                      {persona.badge}
                    </span>
                    <div
                      style={{
                        fontSize: '13.5px',
                        fontWeight: 900,
                        color: 'var(--color-text-primary)',
                        lineHeight: 1.2
                      }}
                    >
                      {persona.label}
                    </div>
                  </div>
                </div>

                {/* Content Type & Description */}
                <div>
                  <div style={{ fontSize: '11px', fontWeight: 700, color: persona.color || 'var(--color-primary)' }}>
                    {persona.contentType}
                  </div>
                  <p
                    style={{
                      margin: '4px 0 0',
                      fontSize: '11px',
                      color: 'var(--color-text-secondary)',
                      lineHeight: 1.35,
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden'
                    }}
                  >
                    {persona.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Selected Persona Spotlight & Action Footer */}
        <div
          style={{
            padding: '16px 24px',
            borderTop: '1px solid var(--color-border)',
            backgroundColor: 'rgba(10, 8, 20, 0.4)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '14px'
          }}
        >
          {/* Active selection summary */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: '1 1 300px' }}>
            <div
              style={{
                width: '42px',
                height: '42px',
                borderRadius: '13px',
                border: `2px solid ${selectedPersona.color}`,
                flexShrink: 0
              }}
            >
              <img
                src={selectedPersona.url}
                alt={selectedPersona.label}
                style={{ width: '100%', height: '100%', borderRadius: '11px', objectFit: 'cover' }}
              />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ fontSize: '13px', fontWeight: 800, color: 'var(--color-text-primary)' }}>
                  {selectedPersona.label}
                </span>
                <span style={{ fontSize: '10.5px', color: selectedPersona.color, fontWeight: 700 }}>
                  ({selectedPersona.contentType})
                </span>
              </div>
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '11px',
                  color: 'var(--color-text-secondary)',
                  cursor: 'pointer',
                  marginTop: '2px'
                }}
              >
                <input
                  type="checkbox"
                  checked={alsoApplyCatchphrase}
                  onChange={e => setAlsoApplyCatchphrase(e.target.checked)}
                  style={{ accentColor: 'var(--color-primary)', cursor: 'pointer' }}
                />
                <span>Apply catchphrase: "{selectedPersona.suggestedCatchphrase}"</span>
              </label>
            </div>
          </div>

          {/* Action buttons */}
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              type="button"
              onClick={onClose}
              className="btn btn-ghost btn-sm"
              style={{ borderRadius: 'var(--radius-full)', padding: '7px 16px', fontSize: '12px' }}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              className="btn btn-primary btn-sm"
              style={{
                borderRadius: 'var(--radius-full)',
                padding: '7px 20px',
                fontSize: '12px',
                fontWeight: 800,
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <span>Apply Persona</span>
              <Check size={14} />
            </button>
          </div>
        </div>
    </Modal>
  );
};
