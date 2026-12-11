import React, { useMemo, useState } from 'react';
import { AppSettings, AppState, Difficulty, SkillCategory } from '../types';
import { audio } from '../utils/audio';

interface ParentCornerProps {
  state: AppState;
  remainingMinutes: number | null;
  onBack: () => void;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onAwardBonusGems: (amount: number) => void;
  onResetProgress: () => void;
}

const SKILL_META: { key: SkillCategory; label: string; emoji: string }[] = [
  { key: 'maths', label: 'Woodland Maths (Counting & Sums)', emoji: '🍎' },
  { key: 'spelling', label: 'Lantern Spelling (3–4 Letter Words)', emoji: '🏮' },
  { key: 'phonics', label: 'Ballroom Phonics & Rhymes', emoji: '👠' },
  { key: 'frozen', label: 'Ice Crystal Pop (Sums & Sight Words)', emoji: '❄️' },
  { key: 'tracing', label: 'Magic Wand Tracing (Letters & Numbers)', emoji: '🪄' }
];

export const ParentCorner: React.FC<ParentCornerProps> = ({
  state,
  remainingMinutes,
  onBack,
  onUpdateSettings,
  onAwardBonusGems,
  onResetProgress
}) => {
  // Grown-up gate (simple multiplication so a 4-year-old cannot accidentally change settings)
  const gate = useMemo(() => {
    const a = 4 + Math.floor(Math.random() * 5); // 4..8
    const b = 3 + Math.floor(Math.random() * 4); // 3..6
    const ans = a * b;
    const choices = [ans, ans + 3, ans - 2, ans + 5].sort(() => Math.random() - 0.5);
    return { a, b, ans, choices };
  }, []);

  const [unlocked, setUnlocked] = useState(false);
  const [gateError, setGateError] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const voices = audio.getVoices();
  const britishVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('en-gb'));
  const displayVoices = britishVoices.length > 0 ? britishVoices : voices.filter((v) => v.lang.toLowerCase().startsWith('en'));

  if (!unlocked) {
    return (
      <div
        style={{
          width: '100%',
          height: '100%',
          background: 'linear-gradient(155deg, #312e81 0%, #581c87 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 20
        }}
      >
        <div className="story-card" style={{ maxWidth: 440, width: '100%', padding: 28, textAlign: 'center' }}>
          <div style={{ fontSize: '2.6rem', marginBottom: 6 }}>🔒</div>
          <h2 style={{ margin: '0 0 8px', color: '#4c1d95', fontFamily: 'var(--font-display)' }}>
            Grown-Up Corner
          </h2>
          <p style={{ margin: '0 0 18px', color: '#6b21a8', fontWeight: 700 }}>
            Solve this quick sum to open parent settings:
          </p>
          <div
            style={{
              fontSize: '2.2rem',
              fontWeight: 900,
              color: '#1e1b4b',
              marginBottom: 18,
              background: '#f3e8ff',
              borderRadius: 16,
              padding: '10px 0'
            }}
          >
            {gate.a} × {gate.b} = ?
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 18 }}>
            {gate.choices.map((c) => (
              <button
                key={c}
                onClick={() => {
                  if (c === gate.ans) {
                    setUnlocked(true);
                  } else {
                    setGateError(true);
                    setTimeout(() => setGateError(false), 700);
                  }
                }}
                className="magic-btn"
                style={{
                  padding: '14px',
                  fontSize: '1.4rem',
                  background: 'linear-gradient(135deg, #8b5cf6, #6d28d9)',
                  color: '#ffffff'
                }}
              >
                {c}
              </button>
            ))}
          </div>
          {gateError && (
            <div style={{ color: '#e11d48', fontWeight: 800, marginBottom: 12 }}>
              Not quite — try again!
            </div>
          )}
          <button
            onClick={onBack}
            style={{
              background: 'transparent',
              color: '#6b21a8',
              fontWeight: 800,
              fontSize: '1rem',
              padding: '8px 16px'
            }}
          >
            ← Back to Princess Palace
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        background: '#f8fafc',
        color: '#1e293b'
      }}
    >
      <header
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '14px 20px',
          background: '#4c1d95',
          color: '#ffffff',
          flexShrink: 0
        }}
      >
        <div>
          <h1 style={{ margin: 0, fontSize: '1.35rem', fontFamily: 'var(--font-display)' }}>
            👑 Parent Corner & Learning Progress
          </h1>
          <div style={{ fontSize: '0.88rem', opacity: 0.85 }}>
            British English Curriculum • Daily Streak: {state.dailyStreak} day{state.dailyStreak === 1 ? '' : 's'}
          </div>
        </div>
        <button
          onClick={onBack}
          style={{
            background: '#ffffff',
            color: '#4c1d95',
            borderRadius: 14,
            padding: '10px 18px',
            fontWeight: 800,
            fontSize: '1rem'
          }}
        >
          Done & Return
        </button>
      </header>

      <main
        className="scroll-area"
        style={{
          flex: 1,
          padding: 20,
          maxWidth: 960,
          width: '100%',
          margin: '0 auto',
          display: 'flex',
          flexDirection: 'column',
          gap: 18
        }}
      >
        {/* Settings Card */}
        <section
          style={{
            background: '#ffffff',
            borderRadius: 20,
            padding: 20,
            boxShadow: '0 4px 16px rgba(15,23,42,0.06)',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: 18
          }}
        >
          {/* Child Name */}
          <div>
            <label style={{ display: 'block', fontWeight: 800, marginBottom: 6, color: '#4c1d95' }}>
              Princess&apos;s Name (optional)
            </label>
            <input
              type="text"
              placeholder="e.g. Lily (used in spoken praise)"
              value={state.settings.childName}
              onChange={(e) => onUpdateSettings({ childName: e.target.value })}
              style={{
                width: '100%',
                padding: '10px 14px',
                borderRadius: 12,
                border: '2px solid #e2e8f0',
                fontSize: '1rem',
                fontWeight: 700
              }}
            />
          </div>

          {/* Learning Level */}
          <div>
            <label style={{ display: 'block', fontWeight: 800, marginBottom: 6, color: '#4c1d95' }}>
              Learning Difficulty
            </label>
            <div style={{ display: 'flex', gap: 8 }}>
              {(
                [
                  { id: 'gentle', label: 'Gentle (3–4)' },
                  { id: 'confident', label: 'Confident (4–5)' },
                  { id: 'superstar', label: 'Superstar (5–6)' }
                ] as { id: Difficulty; label: string }[]
              ).map((lvl) => (
                <button
                  key={lvl.id}
                  onClick={() => onUpdateSettings({ difficulty: lvl.id })}
                  style={{
                    flex: 1,
                    padding: '10px 8px',
                    borderRadius: 12,
                    border: '2px solid',
                    borderColor: state.settings.difficulty === lvl.id ? '#7c3aed' : '#e2e8f0',
                    background: state.settings.difficulty === lvl.id ? '#f3e8ff' : '#ffffff',
                    color: state.settings.difficulty === lvl.id ? '#5b21b6' : '#475569',
                    fontWeight: 800,
                    fontSize: '0.86rem'
                  }}
                >
                  {lvl.label}
                </button>
              ))}
            </div>
          </div>

          {/* Gentle Session Timer */}
          <div>
            <label style={{ display: 'block', fontWeight: 800, marginBottom: 6, color: '#4c1d95' }}>
              Gentle Sleepy Castle Timer
              {remainingMinutes !== null && (
                <span style={{ marginLeft: 8, color: '#059669', fontSize: '0.85rem' }}>
                  ({remainingMinutes} min left)
                </span>
              )}
            </label>
            <div style={{ display: 'flex', gap: 6 }}>
              {[0, 10, 15, 20, 30].map((mins) => (
                <button
                  key={mins}
                  onClick={() => onUpdateSettings({ sessionLimitMinutes: mins })}
                  style={{
                    flex: 1,
                    padding: '10px 6px',
                    borderRadius: 12,
                    border: '2px solid',
                    borderColor: state.settings.sessionLimitMinutes === mins ? '#7c3aed' : '#e2e8f0',
                    background: state.settings.sessionLimitMinutes === mins ? '#f3e8ff' : '#ffffff',
                    color: '#4c1d95',
                    fontWeight: 800,
                    fontSize: '0.88rem'
                  }}
                >
                  {mins === 0 ? 'Off' : `${mins}m`}
                </button>
              ))}
            </div>
          </div>

          {/* Audio & British Voice Picker */}
          <div>
            <label style={{ display: 'block', fontWeight: 800, marginBottom: 6, color: '#4c1d95' }}>
              Voice & Sound (British English)
            </label>
            <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
              <button
                onClick={() => onUpdateSettings({ voiceEnabled: !state.settings.voiceEnabled })}
                style={{
                  flex: 1,
                  padding: '8px 10px',
                  borderRadius: 10,
                  background: state.settings.voiceEnabled ? '#dcfce7' : '#f1f5f9',
                  color: state.settings.voiceEnabled ? '#166534' : '#64748b',
                  fontWeight: 800
                }}
              >
                {state.settings.voiceEnabled ? '🗣️ Voice: ON' : '🗣️ Voice: OFF'}
              </button>
              <button
                onClick={() => onUpdateSettings({ sfxEnabled: !state.settings.sfxEnabled })}
                style={{
                  flex: 1,
                  padding: '8px 10px',
                  borderRadius: 10,
                  background: state.settings.sfxEnabled ? '#dcfce7' : '#f1f5f9',
                  color: state.settings.sfxEnabled ? '#166534' : '#64748b',
                  fontWeight: 800
                }}
              >
                {state.settings.sfxEnabled ? '🎵 Music: ON' : '🎵 Music: OFF'}
              </button>
            </div>
            {displayVoices.length > 0 && (
              <div style={{ display: 'flex', gap: 8 }}>
                <select
                  value={state.settings.preferredVoiceUri}
                  onChange={(e) => onUpdateSettings({ preferredVoiceUri: e.target.value })}
                  style={{
                    flex: 1,
                    padding: '8px 10px',
                    borderRadius: 10,
                    border: '2px solid #e2e8f0',
                    fontSize: '0.88rem'
                  }}
                >
                  <option value="">Auto-pick British voice (en-GB)</option>
                  {displayVoices.map((v) => (
                    <option key={v.voiceURI} value={v.voiceURI}>
                      {v.name} ({v.lang})
                    </option>
                  ))}
                </select>
                <button
                  onClick={() =>
                    audio.speak(
                      `Hello ${state.settings.childName || 'Princess'}! Ready for some magical maths and spelling?`
                    )
                  }
                  style={{
                    padding: '8px 12px',
                    borderRadius: 10,
                    background: '#7c3aed',
                    color: '#ffffff',
                    fontWeight: 800,
                    fontSize: '0.88rem'
                  }}
                >
                  Test
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Progress Overview */}
        <section
          style={{
            background: '#ffffff',
            borderRadius: 20,
            padding: 20,
            boxShadow: '0 4px 16px rgba(15,23,42,0.06)'
          }}
        >
          <h2 style={{ margin: '0 0 14px', fontSize: '1.15rem', color: '#4c1d95' }}>
            📊 Learning Progress Summary
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {SKILL_META.map((skill) => {
              const p = state.progress[skill.key];
              const pct = p.attempted > 0 ? Math.round((p.correct / p.attempted) * 100) : 0;
              return (
                <div
                  key={skill.key}
                  style={{
                    background: '#f8fafc',
                    borderRadius: 14,
                    padding: '12px 14px',
                    border: '1px solid #e2e8f0'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                    <span style={{ fontWeight: 800 }}>
                      {skill.emoji} {skill.label}
                    </span>
                    <span style={{ fontWeight: 800, color: '#6d28d9', fontSize: '0.92rem' }}>
                      {p.questsCompleted} quests • {p.correct}/{p.attempted} right ({pct}%)
                    </span>
                  </div>
                  <div style={{ height: 10, background: '#e2e8f0', borderRadius: 999, overflow: 'hidden' }}>
                    <div
                      style={{
                        width: `${pct}%`,
                        height: '100%',
                        background: 'linear-gradient(90deg, #a855f7, #ec4899)'
                      }}
                    />
                  </div>
                  {p.recentItems.length > 0 && (
                    <div style={{ marginTop: 8, fontSize: '0.84rem', color: '#64748b' }}>
                      <strong>Recently practised:</strong> {p.recentItems.slice(0, 8).join(', ')}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Parent Tools */}
        <section
          style={{
            background: '#ffffff',
            borderRadius: 20,
            padding: 20,
            boxShadow: '0 4px 16px rgba(15,23,42,0.06)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 12
          }}
        >
          <button
            onClick={() => {
              audio.playSparkle();
              onAwardBonusGems(20);
            }}
            style={{
              padding: '10px 16px',
              borderRadius: 12,
              background: '#fef08a',
              color: '#92400e',
              fontWeight: 800,
              border: '2px solid #f59e0b'
            }}
          >
            💎 Give +20 Bonus Gems (Good Job Reward!)
          </button>

          {!confirmReset ? (
            <button
              onClick={() => setConfirmReset(true)}
              style={{
                padding: '10px 16px',
                borderRadius: 12,
                background: '#fee2e2',
                color: '#b91c1c',
                fontWeight: 800
              }}
            >
              Reset All Progress
            </button>
          ) : (
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <span style={{ fontWeight: 800, color: '#b91c1c' }}>Are you sure?</span>
              <button
                onClick={() => {
                  onResetProgress();
                  setConfirmReset(false);
                }}
                style={{
                  padding: '8px 14px',
                  borderRadius: 10,
                  background: '#dc2626',
                  color: '#ffffff',
                  fontWeight: 800
                }}
              >
                Yes, Reset
              </button>
              <button
                onClick={() => setConfirmReset(false)}
                style={{
                  padding: '8px 14px',
                  borderRadius: 10,
                  background: '#e2e8f0',
                  color: '#334155',
                  fontWeight: 800
                }}
              >
                Cancel
              </button>
            </div>
          )}
        </section>
      </main>
    </div>
  );
};
