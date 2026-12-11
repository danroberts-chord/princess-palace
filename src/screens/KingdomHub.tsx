import React from 'react';
import { AppState, PrincessId, ScreenId } from '../types';
import { PRINCESSES } from '../data/catalog';
import { PrincessAvatar } from '../components/PrincessAvatar';
import { audio } from '../utils/audio';
import { getTodayStr } from '../utils/storage';
import { Lock } from 'lucide-react';

interface KingdomHubProps {
  state: AppState;
  onNavigate: (screen: ScreenId) => void;
  onClaimDailyChest: () => void;
}

const QUEST_CARDS: {
  screen: ScreenId;
  princess: PrincessId;
  badge: string;
}[] = [
  { screen: 'maths', princess: 'snowwhite', badge: '🍎 Counting & Sums' },
  { screen: 'spelling', princess: 'rapunzel', badge: '🏮 Spell Words' },
  { screen: 'phonics', princess: 'cinderella', badge: '👠 Sounds & Rhymes' },
  { screen: 'frozen', princess: 'elsa', badge: '❄️ Crystal Pop' }
];

export const KingdomHub: React.FC<KingdomHubProps> = ({
  state,
  onNavigate,
  onClaimDailyChest
}) => {
  const canClaimDaily = state.dailyChestClaimedDate !== getTodayStr();
  const displayName = state.settings.childName.trim() || 'Princess';

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        background: 'linear-gradient(165deg, #fdf2f8 0%, #f5d0fe 42%, #ddd6fe 78%, #bae6fd 100%)',
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      {/* Top Royal Header */}
      <header
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '10px 18px 6px',
          gap: 10,
          flexShrink: 0
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button
            onClick={() => {
              audio.playSparkle();
              audio.speak(`Hello ${displayName}! You have ${state.gems} sparkling magic gems!`, { rate: 0.94 });
            }}
            style={{
              background: 'rgba(255,255,255,0.9)',
              border: '3px solid #ffffff',
              borderRadius: 999,
              padding: '6px 16px 6px 8px',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              boxShadow: '0 4px 12px rgba(88,28,135,0.12)'
            }}
          >
            <span style={{ fontSize: '1.6rem' }}>👑</span>
            <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', fontWeight: 700, color: '#7e22ce' }}>
              Hi, {displayName}!
            </span>
          </button>

          {canClaimDaily && (
            <button
              onClick={() => {
                audio.playFanfare();
                audio.speak(`Hooray! Here are ten bonus daily treasure gems, ${displayName}!`, { rate: 0.94 });
                onClaimDailyChest();
              }}
              className="magic-btn anim-chest"
              style={{
                background: 'linear-gradient(135deg, #fef08a, #f59e0b)',
                color: '#78350f',
                padding: '8px 16px',
                fontSize: '0.98rem',
                border: '3px solid #ffffff'
              }}
            >
              🎁 Daily Gift (+10 💎)
            </button>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              background: '#ffffff',
              borderRadius: 999,
              padding: '8px 16px',
              fontWeight: 900,
              fontSize: '1.2rem',
              color: '#9333ea',
              boxShadow: '0 4px 12px rgba(88,28,135,0.14)'
            }}
          >
            <span>💎</span>
            <span>{state.gems}</span>
          </div>

          <button
            onClick={() => {
              audio.playTap();
              onNavigate('parent');
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 5,
              background: 'rgba(255,255,255,0.68)',
              color: '#6b21a8',
              borderRadius: 999,
              padding: '8px 12px',
              fontSize: '0.84rem',
              fontWeight: 800,
              border: '2px solid rgba(255,255,255,0.9)'
            }}
            aria-label="Grown-Up Corner"
          >
            <Lock size={15} />
            <span>Grown-Ups</span>
          </button>
        </div>
      </header>

      {/* Main Kingdom Map */}
      <main
        className="scroll-area"
        style={{
          flex: 1,
          padding: '8px 18px 18px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          gap: 14,
          maxWidth: 1120,
          width: '100%',
          margin: '0 auto'
        }}
      >
        {/* 4 Princess Learning Quests */}
        <section
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(215px, 1fr))',
            gap: 14,
            flex: 1,
            alignContent: 'center'
          }}
        >
          {QUEST_CARDS.map(({ screen, princess, badge }) => {
            const p = PRINCESSES[princess];
            return (
              <button
                key={screen}
                onClick={() => {
                  audio.playTap();
                  onNavigate(screen);
                }}
                className="magic-btn"
                style={{
                  background: p.gradient,
                  border: '4px solid #ffffff',
                  borderRadius: 28,
                  padding: '14px 14px 16px',
                  flexDirection: 'column',
                  color: '#ffffff',
                  minHeight: 225,
                  justifyContent: 'space-between',
                  textAlign: 'center'
                }}
              >
                <div
                  style={{
                    background: 'rgba(255,255,255,0.26)',
                    borderRadius: 999,
                    padding: '4px 12px',
                    fontSize: '0.88rem',
                    fontWeight: 800
                  }}
                >
                  {badge}
                </div>

                <PrincessAvatar princess={princess} size={116} showWand={false} />

                <div>
                  <div
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontSize: '1.35rem',
                      fontWeight: 800,
                      textShadow: '0 2px 4px rgba(0,0,0,0.18)'
                    }}
                  >
                    {p.name}
                  </div>
                  <div style={{ fontSize: '0.9rem', fontWeight: 700, opacity: 0.94 }}>
                    {p.title}
                  </div>
                </div>
              </button>
            );
          })}
        </section>

        {/* Bottom Creative & Reward Worlds: Magic Wand Tracing, Dress-Up, Sticker Castle */}
        <section
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: 14,
            flexShrink: 0
          }}
        >
          <button
            onClick={() => {
              audio.playTap();
              onNavigate('tracing');
            }}
            className="magic-btn"
            style={{
              background: 'linear-gradient(135deg, #f472b6 0%, #db2777 100%)',
              color: '#ffffff',
              border: '4px solid #ffffff',
              padding: '14px 18px',
              justifyContent: 'flex-start',
              gap: 14
            }}
          >
            <span style={{ fontSize: '2.5rem' }}>🪄</span>
            <div style={{ textAlign: 'left' }}>
              <div style={{ fontSize: '1.25rem', fontWeight: 800 }}>Magic Wand Tracing</div>
              <div style={{ fontSize: '0.88rem', opacity: 0.92 }}>Trace A–Z, 0–20 & Shapes!</div>
            </div>
          </button>

          <button
            onClick={() => {
              audio.playTap();
              onNavigate('dressup');
            }}
            className="magic-btn"
            style={{
              background: 'linear-gradient(135deg, #facc15 0%, #f59e0b 100%)',
              color: '#451a03',
              border: '4px solid #ffffff',
              padding: '14px 18px',
              justifyContent: 'flex-start',
              gap: 14
            }}
          >
            <span style={{ fontSize: '2.5rem' }}>👗</span>
            <div style={{ textAlign: 'left' }}>
              <div style={{ fontSize: '1.25rem', fontWeight: 800 }}>Princess Dress-Up</div>
              <div style={{ fontSize: '0.88rem', opacity: 0.88 }}>Crowns, Gowns & Pets!</div>
            </div>
          </button>

          <button
            onClick={() => {
              audio.playTap();
              onNavigate('castle');
            }}
            className="magic-btn"
            style={{
              background: 'linear-gradient(135deg, #34d399 0%, #059669 100%)',
              color: '#ffffff',
              border: '4px solid #ffffff',
              padding: '14px 18px',
              justifyContent: 'flex-start',
              gap: 14
            }}
          >
            <span style={{ fontSize: '2.5rem' }}>🏰</span>
            <div style={{ textAlign: 'left' }}>
              <div style={{ fontSize: '1.25rem', fontWeight: 800 }}>My Sticker Castle</div>
              <div style={{ fontSize: '0.88rem', opacity: 0.92 }}>Decorate Your Palace!</div>
            </div>
          </button>
        </section>
      </main>
    </div>
  );
};
