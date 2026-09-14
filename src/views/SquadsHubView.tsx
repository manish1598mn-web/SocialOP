import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Trophy, 
  Compass, 
  Plus, 
  Copy, 
  Check, 
  Zap, 
  LogOut, 
  Sparkles
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import { squadService } from '../services/squadService';
import { sounds } from '../utils/soundEffects';
import { CreateSquadModal } from '../components/squad/CreateSquadModal';
import { ConfirmationDialog } from '../components/common/ConfirmationDialog';
import type { OrbitSquad, SquadMember, SquadActivity } from '../types';

export const SquadsHubView: React.FC = () => {
  const { user } = useApp();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<'my_squad' | 'leaderboard' | 'explore'>('my_squad');
  const [userSquad, setUserSquad] = useState<OrbitSquad | null>(squadService.getUserSquad());
  const [allSquads, setAllSquads] = useState<OrbitSquad[]>(squadService.getAllSquads());
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showLeaveConfirm, setShowLeaveConfirm] = useState(false);
  const [joinCodeInput, setJoinCodeInput] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);

  // Check URL params for direct squad code e.g. ?squad=SQUAD-NOVA
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('squad');
    if (code) {
      setJoinCodeInput(code);
      setActiveTab('explore');
      showToast(`🚀 Squad invitation found: "${code}"!`, 'info');
    }
  }, [showToast]);

  const refreshSquads = () => {
    setUserSquad(squadService.getUserSquad());
    setAllSquads(squadService.getAllSquads());
  };

  const handleCopyInviteCode = (code: string) => {
    sounds.playPop();
    const shareUrl = `${window.location.origin}/?squad=${code}`;
    navigator.clipboard.writeText(shareUrl).then(() => {
      setCopiedCode(true);
      showToast(`📋 Copied squad invite link: ${code}!`, 'success');
      setTimeout(() => setCopiedCode(false), 2000);
    }).catch(() => {
      showToast(`Invite code: ${code}`, 'info');
    });
  };

  const handleJoinByCode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!joinCodeInput.trim()) return;
    const res = squadService.joinSquad(joinCodeInput.trim(), user);
    if (res.success) {
      sounds.playSquadFanfare();
      showToast(res.message, 'success');
      refreshSquads();
      setActiveTab('my_squad');
      setJoinCodeInput('');
    } else {
      showToast(res.message, 'danger');
    }
  };

  const handleDirectJoin = (squadId: string) => {
    const res = squadService.joinSquad(squadId, user);
    if (res.success) {
      sounds.playSquadFanfare();
      showToast(res.message, 'success');
      refreshSquads();
      setActiveTab('my_squad');
    } else {
      showToast(res.message, 'danger');
    }
  };

  const handleLeaveSquad = () => {
    if (!userSquad) return;
    setShowLeaveConfirm(true);
  };

  const handleConfirmLeave = () => {
    if (!userSquad) return;
    squadService.leaveSquad(user.id);
    sounds.playDump();
    showToast('You have left the squad.', 'info');
    setShowLeaveConfirm(false);
    refreshSquads();
  };

  const filteredSquads = allSquads;

  const squadLeaderboard = squadService.getSquadLeaderboard();

  return (
    <div style={{ maxWidth: '960px', margin: '0 auto', paddingBottom: '60px' }}>
      {/* Top Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px',
          marginBottom: '24px'
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '24px' }}>🚀</span>
            <h1 style={{ fontSize: '24px', fontWeight: 900, margin: 0 }}>Orbit Squads</h1>
            <span
              style={{
                fontSize: '11px',
                fontWeight: 800,
                background: 'var(--color-orbit-gradient)',
                color: '#FFFFFF',
                padding: '2px 8px',
                borderRadius: 'var(--radius-full)'
              }}
            >
              MULTIPLAYER
            </span>
          </div>
          <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', margin: '4px 0 0' }}>
            Join forces with other orbiters, achieve collective weekly milestones, and earn +15% XP boosts.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            sounds.playPop();
            setShowCreateModal(true);
          }}
          className="btn btn-orbit"
          style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px' }}
        >
          <Plus size={16} strokeWidth={3} />
          <span>Found a Squad</span>
        </button>
      </div>

      {/* Tabs Navigation */}
      <div
        style={{
          display: 'flex',
          gap: '8px',
          backgroundColor: 'var(--color-surface)',
          padding: '6px',
          borderRadius: 'var(--radius-xl)',
          border: '1px solid var(--color-border)',
          marginBottom: '24px'
        }}
      >
        <button
          type="button"
          onClick={() => {
            sounds.playPop();
            setActiveTab('my_squad');
          }}
          style={{
            flex: 1,
            padding: '10px 16px',
            borderRadius: 'var(--radius-lg)',
            border: 'none',
            backgroundColor: activeTab === 'my_squad' ? 'var(--color-primary)' : 'transparent',
            color: activeTab === 'my_squad' ? '#FFFFFF' : 'var(--color-text-secondary)',
            fontWeight: 800,
            fontSize: '13px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            transition: 'all 0.15s ease'
          }}
        >
          <Users size={16} />
          <span>My Squad</span>
          {userSquad && (
            <span
              style={{
                fontSize: '10px',
                backgroundColor: activeTab === 'my_squad' ? 'rgba(255, 255, 255, 0.25)' : 'var(--color-border)',
                padding: '1px 6px',
                borderRadius: 'var(--radius-sm)'
              }}
            >
              [{userSquad.tag}]
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => {
            sounds.playPop();
            setActiveTab('leaderboard');
          }}
          style={{
            flex: 1,
            padding: '10px 16px',
            borderRadius: 'var(--radius-lg)',
            border: 'none',
            backgroundColor: activeTab === 'leaderboard' ? 'var(--color-primary)' : 'transparent',
            color: activeTab === 'leaderboard' ? '#FFFFFF' : 'var(--color-text-secondary)',
            fontWeight: 800,
            fontSize: '13px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            transition: 'all 0.15s ease'
          }}
        >
          <Trophy size={16} />
          <span>Squad Leaderboard</span>
        </button>

        <button
          type="button"
          onClick={() => {
            sounds.playPop();
            setActiveTab('explore');
          }}
          style={{
            flex: 1,
            padding: '10px 16px',
            borderRadius: 'var(--radius-lg)',
            border: 'none',
            backgroundColor: activeTab === 'explore' ? 'var(--color-primary)' : 'transparent',
            color: activeTab === 'explore' ? '#FFFFFF' : 'var(--color-text-secondary)',
            fontWeight: 800,
            fontSize: '13px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            transition: 'all 0.15s ease'
          }}
        >
          <Compass size={16} />
          <span>Explore & Join</span>
        </button>
      </div>

      {/* Tab 1: My Squad */}
      {activeTab === 'my_squad' && (
        <div>
          {userSquad ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {/* Squad Hero Banner */}
              <div
                style={{
                  background: userSquad.bannerGradient,
                  borderRadius: 'var(--radius-2xl)',
                  padding: '28px',
                  color: '#FFFFFF',
                  position: 'relative',
                  overflow: 'hidden',
                  boxShadow: '0 12px 32px rgba(109, 61, 245, 0.3)'
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    flexWrap: 'wrap',
                    gap: '16px'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <div
                      style={{
                        width: '64px',
                        height: '64px',
                        borderRadius: '16px',
                        backgroundColor: 'rgba(0, 0, 0, 0.3)',
                        backdropFilter: 'blur(8px)',
                        border: '2px solid rgba(255, 255, 255, 0.3)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '32px'
                      }}
                    >
                      {userSquad.badgeIcon}
                    </div>

                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <h2 style={{ fontSize: '22px', fontWeight: 900, margin: 0 }}>
                          [{userSquad.tag}] {userSquad.name}
                        </h2>
                        <span
                          style={{
                            fontSize: '11px',
                            fontWeight: 800,
                            backgroundColor: 'rgba(255, 255, 255, 0.25)',
                            padding: '2px 8px',
                            borderRadius: 'var(--radius-full)'
                          }}
                        >
                          RANK #{userSquad.weeklyRank}
                        </span>
                      </div>
                      <p style={{ fontSize: '13px', opacity: 0.9, margin: '4px 0 0' }}>
                        "{userSquad.motto}"
                      </p>
                      <div style={{ fontSize: '11px', opacity: 0.75, marginTop: '4px' }}>
                        Founded by {userSquad.leaderName} • {userSquad.membersCount}/{userSquad.maxMembers} Orbiters
                      </div>
                    </div>
                  </div>

                  {/* Quick Action Buttons */}
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      onClick={() => handleCopyInviteCode(userSquad.joinCode)}
                      style={{
                        backgroundColor: 'rgba(0, 0, 0, 0.35)',
                        border: '1px solid rgba(255, 255, 255, 0.3)',
                        color: '#FFFFFF',
                        padding: '8px 14px',
                        borderRadius: 'var(--radius-lg)',
                        fontSize: '12px',
                        fontWeight: 700,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        cursor: 'pointer'
                      }}
                    >
                      {copiedCode ? <Check size={14} /> : <Copy size={14} />}
                      <span>{userSquad.joinCode}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleLeaveSquad}
                      style={{
                        backgroundColor: 'rgba(239, 68, 68, 0.2)',
                        border: '1px solid rgba(239, 68, 68, 0.4)',
                        color: '#FFFFFF',
                        padding: '8px 12px',
                        borderRadius: 'var(--radius-lg)',
                        fontSize: '12px',
                        fontWeight: 700,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        cursor: 'pointer'
                      }}
                      title="Leave Squad"
                    >
                      <LogOut size={14} />
                      <span>Leave</span>
                    </button>
                  </div>
                </div>

                {/* Weekly Goal Progress Bar */}
                <div
                  style={{
                    marginTop: '24px',
                    padding: '16px',
                    borderRadius: 'var(--radius-xl)',
                    backgroundColor: 'rgba(0, 0, 0, 0.25)',
                    backdropFilter: 'blur(8px)',
                    border: '1px solid rgba(255, 255, 255, 0.15)'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Zap size={16} color="#00FFA3" />
                      <span style={{ fontSize: '13px', fontWeight: 800 }}>Weekly Galactic Chest Goal</span>
                      <span style={{ fontSize: '10px', backgroundColor: 'rgba(0, 255, 163, 0.2)', color: '#00FFA3', padding: '2px 6px', borderRadius: 'var(--radius-sm)', fontWeight: 800 }}>
                        +15% XP MULTIPLIER
                      </span>
                    </div>
                    <span style={{ fontSize: '12px', fontWeight: 800 }}>
                      {userSquad.weeklyXp.toLocaleString()} / {userSquad.weeklyGoalXp.toLocaleString()} XP ({Math.min(100, Math.round((userSquad.weeklyXp / userSquad.weeklyGoalXp) * 100))}%)
                    </span>
                  </div>

                  <div style={{ width: '100%', height: '8px', backgroundColor: 'rgba(255, 255, 255, 0.2)', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}>
                    <div
                      style={{
                        width: `${Math.min(100, (userSquad.weeklyXp / userSquad.weeklyGoalXp) * 100)}%`,
                        height: '100%',
                        backgroundColor: '#00FFA3',
                        boxShadow: '0 0 12px #00FFA3'
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Two Column Layout: Members Roster + Activity Stream */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
                {/* Squad Members Roster */}
                <div
                  style={{
                    backgroundColor: 'var(--color-surface)',
                    borderRadius: 'var(--radius-xl)',
                    border: '1px solid var(--color-border)',
                    padding: '20px'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Users size={18} color="var(--color-primary)" />
                      <h3 style={{ fontSize: '16px', fontWeight: 800, margin: 0 }}>Crew Roster</h3>
                    </div>
                    <span style={{ fontSize: '12px', color: 'var(--color-text-secondary)', fontWeight: 700 }}>
                      {userSquad.membersCount} / {userSquad.maxMembers}
                    </span>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {userSquad.members.map((member: SquadMember, idx: number) => (
                      <div
                        key={member.userId}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '8px 12px',
                          borderRadius: 'var(--radius-lg)',
                          backgroundColor: member.userId === user.id ? 'var(--color-primary-bg)' : 'var(--color-bg)',
                          border: member.userId === user.id ? '1px solid var(--color-primary)' : '1px solid var(--color-border)'
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <span style={{ fontSize: '11px', fontWeight: 800, color: 'var(--color-text-muted)', width: '16px' }}>
                            #{idx + 1}
                          </span>
                          <img
                            src={member.avatar}
                            alt={member.displayName}
                            style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover' }}
                          />
                          <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                              <span style={{ fontSize: '13px', fontWeight: 800 }}>{member.displayName}</span>
                              {member.role === 'leader' && (
                                <span style={{ fontSize: '9px', fontWeight: 800, color: '#FFAE00', backgroundColor: 'rgba(255, 174, 0, 0.1)', padding: '1px 5px', borderRadius: 'var(--radius-sm)' }}>
                                  LEADER 👑
                                </span>
                              )}
                              {member.role === 'officer' && (
                                <span style={{ fontSize: '9px', fontWeight: 800, color: '#00F0FF', backgroundColor: 'rgba(0, 240, 255, 0.1)', padding: '1px 5px', borderRadius: 'var(--radius-sm)' }}>
                                  OFFICER 🛡️
                                </span>
                              )}
                            </div>
                            <div style={{ fontSize: '11px', color: 'var(--color-text-secondary)' }}>
                              @{member.username}
                            </div>
                          </div>
                        </div>

                        <div style={{ textAlign: 'right' }}>
                          <div style={{ fontSize: '12px', fontWeight: 800, color: 'var(--color-primary)' }}>
                            +{member.weeklyContributedXp} XP
                          </div>
                          <div style={{ fontSize: '10px', color: 'var(--color-text-muted)' }}>
                            this week
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Squad Activity Feed */}
                <div
                  style={{
                    backgroundColor: 'var(--color-surface)',
                    borderRadius: 'var(--radius-xl)',
                    border: '1px solid var(--color-border)',
                    padding: '20px'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                    <Sparkles size={18} color="#FF6B00" />
                    <h3 style={{ fontSize: '16px', fontWeight: 800, margin: 0 }}>Squad Cosmic Radar</h3>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {userSquad.recentActivities.map((act: SquadActivity) => (
                      <div
                        key={act.id}
                        style={{
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: '10px',
                          padding: '10px',
                          borderRadius: 'var(--radius-md)',
                          backgroundColor: 'var(--color-bg)'
                        }}
                      >
                        <img
                          src={act.userAvatar}
                          alt={act.userName}
                          style={{ width: '30px', height: '30px', borderRadius: '50%', objectFit: 'cover' }}
                        />
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: '12px', fontWeight: 700 }}>
                            <strong>{act.userName}</strong> {act.description}
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', color: 'var(--color-text-muted)', marginTop: '2px' }}>
                            <span>{act.timestamp}</span>
                            <span style={{ color: 'var(--color-primary)', fontWeight: 800 }}>+{act.xpGained} XP</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* Empty State */
            <div
              style={{
                backgroundColor: 'var(--color-surface)',
                borderRadius: 'var(--radius-2xl)',
                border: '1.5px dashed var(--color-border)',
                padding: '48px 24px',
                textAlign: 'center',
                maxWidth: '480px',
                margin: '0 auto'
              }}
            >
              <div
                style={{
                  width: '64px',
                  height: '64px',
                  borderRadius: '50%',
                  background: 'var(--color-orbit-gradient)',
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 16px',
                  fontSize: '28px'
                }}
              >
                🚀
              </div>
              <h2 style={{ fontSize: '20px', fontWeight: 900, marginBottom: '8px' }}>
                You are currently a Solo Orbiter
              </h2>
              <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', marginBottom: '24px' }}>
                Team up with friends or join an active squad to unlock collective rewards, weekly XP chests, and compete on the global leaderboard.
              </p>
              <div style={{ display: 'flex', justifyContent: 'center', gap: '12px' }}>
                <button
                  type="button"
                  onClick={() => setShowCreateModal(true)}
                  className="btn btn-orbit"
                  style={{ fontSize: '13px' }}
                >
                  Found a Squad
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('explore')}
                  className="btn btn-secondary"
                  style={{ fontSize: '13px' }}
                >
                  Browse Squads
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Squad Leaderboard */}
      {activeTab === 'leaderboard' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {squadLeaderboard.map((squad: OrbitSquad, idx: number) => {
            const isUserSquad = userSquad?.id === squad.id;
            const rankEmoji = idx === 0 ? '👑' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`;

            return (
              <div
                key={squad.id}
                style={{
                  backgroundColor: 'var(--color-surface)',
                  borderRadius: 'var(--radius-xl)',
                  border: isUserSquad ? '2px solid var(--color-primary)' : '1px solid var(--color-border)',
                  padding: '16px 20px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  boxShadow: idx === 0 ? '0 8px 24px rgba(255, 174, 0, 0.15)' : 'var(--shadow-sm)'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div
                    style={{
                      width: '36px',
                      fontSize: idx < 3 ? '20px' : '14px',
                      fontWeight: 900,
                      textAlign: 'center',
                      color: idx === 0 ? '#FFAE00' : 'var(--color-text-secondary)'
                    }}
                  >
                    {rankEmoji}
                  </div>

                  <div
                    style={{
                      width: '44px',
                      height: '44px',
                      borderRadius: '12px',
                      background: squad.bannerGradient,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '22px',
                      boxShadow: 'var(--shadow-sm)'
                    }}
                  >
                    {squad.badgeIcon}
                  </div>

                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '15px', fontWeight: 800 }}>
                        [{squad.tag}] {squad.name}
                      </span>
                      {isUserSquad && (
                        <span style={{ fontSize: '10px', backgroundColor: 'var(--color-primary-bg)', color: 'var(--color-primary)', fontWeight: 800, padding: '1px 6px', borderRadius: 'var(--radius-sm)' }}>
                          YOUR SQUAD
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>
                      {squad.membersCount}/{squad.maxMembers} Orbiters • Led by {squad.leaderName}
                    </div>
                  </div>
                </div>

                <div style={{ textAlign: 'right', display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div>
                    <div style={{ fontSize: '15px', fontWeight: 900, color: 'var(--color-primary)' }}>
                      {squad.weeklyXp.toLocaleString()} XP
                    </div>
                    <div style={{ fontSize: '10px', color: 'var(--color-text-muted)' }}>
                      this week • {squad.totalXp.toLocaleString()} total
                    </div>
                  </div>

                  {!isUserSquad && (
                    <button
                      type="button"
                      onClick={() => handleDirectJoin(squad.id)}
                      className="btn btn-sm btn-ghost"
                      style={{ fontSize: '12px', fontWeight: 700 }}
                    >
                      Join
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Tab 3: Explore & Join */}
      {activeTab === 'explore' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Join Code Input Form */}
          <form
            onSubmit={handleJoinByCode}
            style={{
              backgroundColor: 'var(--color-surface)',
              borderRadius: 'var(--radius-xl)',
              border: '1px solid var(--color-border)',
              padding: '20px',
              display: 'flex',
              gap: '12px',
              alignItems: 'center',
              flexWrap: 'wrap'
            }}
          >
            <div style={{ flex: 1, minWidth: '220px' }}>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, marginBottom: '4px' }}>
                Join with Squad Invite Code
              </label>
              <input
                type="text"
                value={joinCodeInput}
                onChange={e => setJoinCodeInput(e.target.value.toUpperCase())}
                placeholder="e.g. SQUAD-NOVA or SQUAD-SOL"
                style={{
                  width: '100%',
                  padding: '9px 12px',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--color-border)',
                  backgroundColor: 'var(--color-bg)',
                  fontSize: '13px',
                  fontWeight: 800,
                  letterSpacing: '0.5px'
                }}
              />
            </div>

            <button
              type="submit"
              className="btn btn-orbit"
              style={{ fontSize: '13px', marginTop: '18px', padding: '9px 20px' }}
            >
              Enter Squad Orbit
            </button>
          </form>

          {/* Public Squads Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
            {filteredSquads.map(squad => {
              const isMember = userSquad?.id === squad.id;
              const isFull = squad.membersCount >= squad.maxMembers;

              return (
                <div
                  key={squad.id}
                  style={{
                    backgroundColor: 'var(--color-surface)',
                    borderRadius: 'var(--radius-2xl)',
                    border: '1px solid var(--color-border)',
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column',
                    boxShadow: 'var(--shadow-sm)'
                  }}
                >
                  <div
                    style={{
                      height: '70px',
                      background: squad.bannerGradient,
                      padding: '12px 16px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      color: '#FFFFFF'
                    }}
                  >
                    <span style={{ fontSize: '24px' }}>{squad.badgeIcon}</span>
                    <span
                      style={{
                        fontSize: '10px',
                        fontWeight: 800,
                        backgroundColor: 'rgba(0, 0, 0, 0.4)',
                        padding: '2px 8px',
                        borderRadius: 'var(--radius-full)'
                      }}
                    >
                      {squad.membersCount}/{squad.maxMembers}
                    </span>
                  </div>

                  <div style={{ padding: '16px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                    <div style={{ fontWeight: 800, fontSize: '15px', marginBottom: '4px' }}>
                      [{squad.tag}] {squad.name}
                    </div>
                    <p style={{ fontSize: '12px', color: 'var(--color-text-secondary)', margin: '0 0 12px', flex: 1 }}>
                      {squad.motto}
                    </p>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', fontSize: '11px', color: 'var(--color-text-muted)' }}>
                      <span>Weekly XP:</span>
                      <strong style={{ color: 'var(--color-primary)' }}>{squad.weeklyXp.toLocaleString()} XP</strong>
                    </div>

                    {isMember ? (
                      <button
                        type="button"
                        disabled
                        className="btn btn-sm btn-ghost"
                        style={{ width: '100%', fontSize: '12px' }}
                      >
                        ✓ Current Squad
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={isFull}
                        onClick={() => handleDirectJoin(squad.id)}
                        className={isFull ? 'btn btn-sm btn-ghost' : 'btn btn-sm btn-orbit'}
                        style={{ width: '100%', fontSize: '12px' }}
                      >
                        {isFull ? 'Squad Full' : 'Join Squad'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <CreateSquadModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onCreated={(squad: OrbitSquad) => {
          showToast(`🚀 Squad [${squad.tag}] ${squad.name} founded!`, 'success');
          refreshSquads();
          setActiveTab('my_squad');
        }}
      />

      <ConfirmationDialog
        isOpen={showLeaveConfirm}
        onClose={() => setShowLeaveConfirm(false)}
        onConfirm={handleConfirmLeave}
        title={userSquad ? `Leave [${userSquad.tag}] ${userSquad.name}?` : 'Leave Squad?'}
        message="You will forfeit your squad multiplier bonus and membership in this squad leaderboard."
        confirmLabel="Leave Squad"
        variant="warning"
        icon={<LogOut size={24} color="#d97706" />}
      />
    </div>
  );
};
