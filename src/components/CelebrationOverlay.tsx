import React, { useState } from 'react';
import { PrincessId } from '../types';
import { PrincessAvatar } from './PrincessAvatar';
import { audio, pickPraise } from '../utils/audio';

interface CelebrationOverlayProps {
  princess: PrincessId;
  gemsEarned: number;
  childName?: string;
  equipped?: {
    crown?: string;
    dress?: string;
    wand?: string;
    pet?: string;
    aura?: string;
  };
  onDone: () => void;
  onPlayAgain: () => void;
}

const CONFETTI_COLORS = ['#f43f5e', '#facc15', '#38bdf8', '#a855f7', '#34d399', '#fb923c'];

export const CelebrationOverlay: React.FC<CelebrationOverlayProps> = ({
  princess,
  gemsEarned,
  childName,
  equipped,
  onDone,
  onPlayAgain
}) => {
  const [taps, setTaps] = useState(0);
  const opened = taps >= 3;

  const handleChestTap = () => {
    if (opened) return;
    const next = taps + 1;
    setTaps(next);
    if (next < 3) {
      audio.playCountPop(next * 2);
      audio.speak(next === 1 ? 'Tap again!' : 'One more tap!', { rate: 1.0 });
    } else {
      audio.playFanfare();
      audio.speak(
        `${pickPraise(childName)} You opened the magic treasure chest and won ${gemsEarned} sparkling gems!`,
        { rate: 0.94 }
      );
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 90,
        background: 'radial-gradient(circle at center, rgba(168,85,247,0.92), rgba(76,29,149,0.96))',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
        overflow: 'hidden'
      }}
    >
      {/* Confetti shower once opened */}
      {opened && (
        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden' }}>
          {Array.from({ length: 28 }).map((_, idx) => (
            <div
              key={idx}
              style={{
                position: 'absolute',
                left: `${(idx * 3.7) % 98}%`,
                top: -24,
                width: idx % 2 === 0 ? 14 : 18,
                height: idx % 2 === 0 ? 14 : 10,
                borderRadius: idx % 3 === 0 ? '50%' : '4px',
                background: CONFETTI_COLORS[idx % CONFETTI_COLORS.length],
                animation: `confettiFall ${1.8 + (idx % 5) * 0.35}s linear ${(idx % 6) * 0.14}s infinite`
              }}
            />
          ))}
        </div>
      )}

      <div
        className="story-card anim-pop"
        style={{
          maxWidth: 540,
          width: '100%',
          padding: '26px 24px',
          textAlign: 'center',
          position: 'relative',
          zIndex: 2
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 4 }}>
          <PrincessAvatar
            princess={princess}
            size={145}
            mood={opened ? 'cheering' : 'happy'}
            equipped={equipped}
            showPet={opened}
          />
        </div>

        {!opened ? (
          <>
            <h2
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'clamp(1.6rem, 3.6vw, 2.2rem)',
                margin: '4px 0 8px',
                color: '#7e22ce'
              }}
            >
              Tap the Magic Chest!
            </h2>
            <p style={{ margin: '0 0 18px', fontSize: '1.1rem', fontWeight: 700, color: '#6b21a8' }}>
              {3 - taps} more {3 - taps === 1 ? 'tap' : 'taps'} to open your treasure!
            </p>
            <button
              onClick={handleChestTap}
              className="anim-chest"
              style={{
                background: 'linear-gradient(135deg, #fef08a, #f59e0b)',
                borderRadius: 32,
                padding: '18px 38px',
                fontSize: '4.5rem',
                border: '5px solid #ffffff',
                boxShadow: '0 10px 0 #b45309, 0 18px 30px rgba(180,83,9,0.35)'
              }}
              aria-label="Open magic treasure chest"
            >
              🎁
            </button>
          </>
        ) : (
          <>
            <h2
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'clamp(1.8rem, 4vw, 2.5rem)',
                margin: '4px 0 10px',
                color: '#db2777'
              }}
            >
              Hooray! Quest Complete!
            </h2>
            <div
              className="anim-pop"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 10,
                background: 'linear-gradient(135deg, #fef08a, #fde047)',
                border: '4px solid #ffffff',
                borderRadius: 999,
                padding: '10px 26px',
                fontSize: '1.8rem',
                fontWeight: 900,
                color: '#92400e',
                boxShadow: '0 6px 16px rgba(245,158,11,0.35)',
                marginBottom: 22
              }}
            >
              <span>💎</span>
              <span>+{gemsEarned} Magic Gems!</span>
            </div>
            <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
              <button
                className="magic-btn"
                onClick={() => {
                  audio.playTap();
                  onPlayAgain();
                }}
                style={{
                  background: 'linear-gradient(135deg, #34d399, #059669)',
                  color: '#ffffff',
                  fontSize: '1.25rem',
                  padding: '14px 28px'
                }}
              >
                ✨ Play Again
              </button>
              <button
                className="magic-btn"
                onClick={() => {
                  audio.playTap();
                  onDone();
                }}
                style={{
                  background: 'linear-gradient(135deg, #f472b6, #db2777)',
                  color: '#ffffff',
                  fontSize: '1.25rem',
                  padding: '14px 28px'
                }}
              >
                🏰 Back to Castle
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
