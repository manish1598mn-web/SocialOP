import React, { useState } from 'react';
import { Sparkles, X as CloseIcon, Wand2, RefreshCw, Check, ShieldCheck, AlertTriangle, Flame } from 'lucide-react';
import type { AiChallengeIdea, GenerateAiOptions } from '../../services/aiSuggestionService';
import { generateAiChallengeSuggestions, scanSafety } from '../../services/aiSuggestionService';
import { Button } from '../common/Button';
import { Modal } from '../common/Modal';

interface AiChallengeGeneratorProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectIdea: (idea: AiChallengeIdea) => void;
}

const VIBE_MOODS: Array<{ label: string; value: GenerateAiOptions['mood']; emoji: string }> = [
  { label: 'Funny', value: 'funny', emoji: '😂' },
  { label: 'Creative', value: 'creative', emoji: '🎨' },
  { label: 'Bold', value: 'bold', emoji: '⚡' },
  { label: 'Deep', value: 'deep', emoji: '🧠' },
  { label: 'Energetic', value: 'energetic', emoji: '🔥' },
  { label: 'Casual', value: 'casual', emoji: '☕' }
];

const QUICK_INSPIRATIONS = [
  'Let best friend pick a random word',
  'Camera roll chaos reaction',
  'Post song of the week emotion',
  'Unpopular food take with no replies',
  'Group chat 2-minute doodle battle',
  '10-second workspace reset timelapse'
];

export const AiChallengeGenerator: React.FC<AiChallengeGeneratorProps> = ({
  isOpen,
  onClose,
  onSelectIdea
}) => {
  const [prompt, setPrompt] = useState('');
  const [selectedMood, setSelectedMood] = useState<GenerateAiOptions['mood']>('creative');
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<AiChallengeIdea[]>([]);
  const [hasGenerated, setHasGenerated] = useState(false);
  const [safetyError, setSafetyError] = useState<string | null>(null);

  const handleGenerate = async (customPrompt?: string, moodOverride?: GenerateAiOptions['mood']) => {
    const query = customPrompt !== undefined ? customPrompt : prompt;
    const activeMood = moodOverride || selectedMood;
    setSafetyError(null);

    // Client-side quick safety pre-check
    if (query.trim()) {
      const check = scanSafety(query);
      if (!check.isSafe) {
        setSafetyError(check.rejectionReason || 'This prompt violates SocialOP safety standards.');
        return;
      }
    }

    setLoading(true);
    try {
      const result = await generateAiChallengeSuggestions(query, {
        prompt: query,
        mood: activeMood
      });
      if (!result.success) {
        setSafetyError(result.rejectionReason || 'This prompt was flagged by the safety screen.');
        return;
      }
      setSuggestions(result.ideas);
      setHasGenerated(true);
    } catch {
      setSafetyError('Could not generate ideas. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      labelledBy="ai-challenge-generator-title"
      contentClassName="anim-slide-in"
      contentStyle={{
        maxWidth: '640px',
        maxHeight: '90vh',
        overflowY: 'auto',
        borderRadius: 'var(--radius-2xl)',
        padding: 'clamp(20px, 4vw, 32px)'
      }}
    >
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-4)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                background: 'var(--color-orbit-gradient)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                boxShadow: '0 4px 14px rgba(109, 61, 245, 0.35)'
              }}
            >
              <Sparkles size={20} />
            </div>
            <div>
              <h3 id="ai-challenge-generator-title" style={{ margin: 0, fontSize: '1.2rem', fontWeight: 800, color: 'var(--color-text-primary)' }}>
                Challenge Ideas
              </h3>
              <p style={{ margin: '2px 0 0', fontSize: '12px', color: 'var(--color-text-muted)' }}>
                Fresh creative prompts for your next mission
              </p>
            </div>
          </div>

          <button 
            onClick={onClose} 
            className="btn-icon btn-ghost" 
            style={{ borderRadius: '50%', width: '36px', height: '36px' }}
            aria-label="Close"
          >
            <CloseIcon size={20} />
          </button>
        </div>

        {/* Mood / Tone Pills */}
        <div style={{ marginBottom: 'var(--space-4)' }}>
          <label style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', color: 'var(--color-text-muted)', display: 'block', marginBottom: '6px' }}>
            Choose Vibe & Tone
          </label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {VIBE_MOODS.map(m => {
              const isSelected = selectedMood === m.value;
              return (
                <button
                  key={m.value}
                  type="button"
                  onClick={() => {
                    setSelectedMood(m.value);
                    if (prompt.trim() || hasGenerated) {
                      handleGenerate(prompt, m.value);
                    }
                  }}
                  style={{
                    fontSize: 'var(--text-xs)',
                    fontWeight: 700,
                    padding: '6px 12px',
                    borderRadius: 'var(--radius-full)',
                    background: isSelected ? 'var(--color-primary)' : 'var(--color-bg)',
                    color: isSelected ? '#FFFFFF' : 'var(--color-text-secondary)',
                    border: isSelected ? '1px solid var(--color-primary)' : '1px solid var(--color-border)',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    transition: 'all 0.15s ease'
                  }}
                >
                  <span>{m.emoji}</span>
                  <span>{m.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Input & Action */}
        <div style={{ marginBottom: 'var(--space-4)' }}>
          <div style={{ display: 'flex', gap: 'var(--space-2)', marginBottom: 'var(--space-3)' }}>
            <input
              type="text"
              value={prompt}
              onChange={e => {
                setPrompt(e.target.value);
                if (safetyError) setSafetyError(null);
              }}
              placeholder="e.g. weekend vlog, music trivia, spicy food challenge..."
              className="input-field"
              style={{ flex: 1 }}
              onKeyDown={e => e.key === 'Enter' && handleGenerate()}
            />
            <Button
              variant="primary"
              size="md"
              onClick={() => handleGenerate()}
              loading={loading}
              icon={<Wand2 size={18} />}
            >
              Generate
            </Button>
          </div>

          {/* Safety Rejection Alert */}
          {safetyError && (
            <div
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '8px',
                padding: '10px 14px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--color-danger-bg)',
                border: '1px solid rgba(239, 68, 68, 0.3)',
                color: 'var(--color-danger)',
                fontSize: 'var(--text-xs)',
                fontWeight: 600,
                marginBottom: 'var(--space-3)'
              }}
            >
              <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
              <div>
                <strong>Safety Alert:</strong> {safetyError}
              </div>
            </div>
          )}

          {/* Quick Inspiration Chips */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {QUICK_INSPIRATIONS.map(vibe => (
              <button
                key={vibe}
                type="button"
                onClick={() => {
                  setPrompt(vibe);
                  handleGenerate(vibe);
                }}
                style={{
                  fontSize: '11px',
                  fontWeight: 600,
                  padding: '4px 10px',
                  borderRadius: 'var(--radius-full)',
                  background: 'var(--color-bg)',
                  border: '1px solid var(--color-border)',
                  color: 'var(--color-text-secondary)',
                  cursor: 'pointer'
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.borderColor = 'var(--color-primary)';
                  e.currentTarget.style.color = 'var(--color-primary)';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.borderColor = 'var(--color-border)';
                  e.currentTarget.style.color = 'var(--color-text-secondary)';
                }}
              >
                ✨ {vibe}
              </button>
            ))}
          </div>
        </div>

        {/* Safety Screen Scope Note */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '6px 12px',
            borderRadius: 'var(--radius-sm)',
            backgroundColor: 'var(--color-bg)',
            border: '1px solid var(--color-border)',
            marginBottom: 'var(--space-4)',
            fontSize: '11px',
            color: 'var(--color-text-muted)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <ShieldCheck size={14} color="var(--color-accent-neon)" />
            <span style={{ fontWeight: 600, color: 'var(--color-text-secondary)' }}>
              Basic safety keyword screen — please review ideas before publishing
            </span>
          </div>
          {/* A "v2.4" badge sat here. Nothing in the app read it, it tracked nothing, and it
              was already drifting from package.json's version — a third place to keep in
              step with no reader (§8.3). */}
        </div>

        {/* Suggestions List */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: 'var(--space-8) 0' }}>
            <Wand2 size={36} color="var(--color-primary)" className="anim-pulse" style={{ margin: '0 auto 12px' }} />
            {/* Was "Cooking up high-engagement challenge concepts..." / "Synthesizing viral
                hooks and safety clearance" — two lines that describe a generative model.
                There is none: this is a local `AI_IDEAS_DATABASE` filtered and scored in the
                browser, as the dialog's own subtitle says (§8.3). */}
            <p className="text-body-sm" style={{ fontWeight: 700, color: 'var(--color-text-primary)' }}>
              Searching the curated idea library...
            </p>
            <p className="text-caption" style={{ color: 'var(--color-text-muted)' }}>
              Matching your prompt against the ideas in SocialOP
            </p>
          </div>
        ) : suggestions.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)', marginBottom: 'var(--space-4)' }}>
            {suggestions.map(idea => (
              <div
                key={idea.id}
                style={{
                  padding: 'var(--space-4)',
                  borderRadius: 'var(--radius-lg)',
                  border: '1.5px solid var(--color-border)',
                  background: 'var(--color-surface)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                  boxShadow: 'var(--shadow-sm)',
                  transition: 'all 0.15s ease'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '6px' }}>
                  <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                    <span className="badge" style={{ fontSize: '11px', background: 'var(--color-bg)', color: 'var(--color-primary)', fontWeight: 700, textTransform: 'capitalize' }}>
                      #{idea.category}
                    </span>
                    {idea.difficulty && (
                      <span
                        style={{
                          fontSize: '11px',
                          fontWeight: 800,
                          color: 'var(--color-orange)',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '2px',
                          background: 'var(--color-orange-bg)',
                          padding: '2px 6px',
                          borderRadius: 'var(--radius-sm)',
                          textTransform: 'capitalize'
                        }}
                      >
                        <Flame size={12} /> {idea.difficulty}
                      </span>
                    )}
                  </div>
                  <span className="badge" style={{ backgroundColor: 'var(--color-primary-bg)', color: 'var(--color-primary)', fontWeight: 700 }}>
                    {idea.vibe}
                  </span>
                </div>

                <h4 style={{ fontSize: 'var(--text-sm)', fontWeight: 800, color: 'var(--color-text-primary)', margin: '2px 0' }}>
                  "{idea.title}"
                </h4>
                <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)', margin: 0 }}>
                  {idea.description}
                </p>

                {idea.suggestedHashtag && (
                  <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--color-primary)' }}>
                    {idea.suggestedHashtag}
                  </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '4px' }}>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => {
                      onSelectIdea(idea);
                      onClose();
                    }}
                    icon={<Check size={16} />}
                  >
                    Use This Challenge
                  </Button>
                </div>
              </div>
            ))}

            <div style={{ textAlign: 'center', marginTop: 'var(--space-2)' }}>
              <button
                onClick={() => handleGenerate()}
                className="btn btn-ghost btn-sm"
                style={{ display: 'inline-flex', gap: '6px', alignItems: 'center' }}
              >
                <RefreshCw size={14} /> Try Another Batch
              </button>
            </div>
          </div>
        ) : hasGenerated ? (
          <p className="text-body-sm" style={{ textAlign: 'center', padding: 'var(--space-4)', color: 'var(--color-text-secondary)' }}>
            No matching ideas found. Try a different term or tap one of the inspirations above.
          </p>
        ) : (
          <div style={{ textAlign: 'center', padding: 'var(--space-6) 0', color: 'var(--color-text-muted)' }}>
            <p className="text-body-sm">Pick a vibe above or type your idea to generate tailored challenges.</p>
          </div>
        )}
    </Modal>
  );
};
