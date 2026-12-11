import React from 'react';
import { PrincessAvatar } from '../components/PrincessAvatar';
import { audio } from '../utils/audio';

interface WelcomeGateProps {
  childName: string;
  onEnter: () => void;
}

export const WelcomeGate: React.FC<WelcomeGateProps> = ({ childName, onEnter }) => {
  const handleEnter = () => {
    audio.unlock();
    audio.playFanfare();
    const who = childName.trim() || 'Princess';
    audio.speak(`Welcome to Princess Palace, ${who}! Pick a princess to start your magical adventure!`, {
      rate: 0.94
    });
    onEnter();
  };

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
        background: 'radial-gradient(circle at top, #f472b6 0%, #a855f7 52%, #4c1d95 100%)',
        position: 'relative',
        overflow: 'hidden',
        textAlign: 'center'
      }}
    >
      {/* Floating stars */}
      {Array.from({ length: 16 }).map((_, i) => (
        <div
          key={i}
          className="anim-twinkle"
          style={{
            position: 'absolute',
            left: `${(i * 17 + 4) % 94}%`,
            top: `${(i * 23 + 6) % 88}%`,
            fontSize: i % 2 === 0 ? '1.3rem' : '0.9rem',
            animationDelay: `${(i % 4) * 0.5}s`,
            pointerEvents: 'none'
          }}
        >
          ✨
        </div>
      ))}

      <div
        className="story-card anim-pop"
        style={{
          maxWidth: 740,
          width: '100%',
          padding: '28px 24px 32px',
          background: 'rgba(255,255,255,0.92)',
          border: '5px solid #fef08a',
          position: 'relative',
          zIndex: 2
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'flex-end',
            gap: 4,
            flexWrap: 'wrap',
            marginBottom: 8
          }}
        >
          <PrincessAvatar princess="snowwhite" size={115} showWand={false} />
          <PrincessAvatar princess="rapunzel" size={125} showWand={false} />
          <PrincessAvatar princess="cinderella" size={125} showWand={false} />
          <PrincessAvatar princess="elsa" size={115} showWand={false} />
        </div>

        <h1
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(2.1rem, 5.5vw, 3.3rem)',
            margin: '4px 0 6px',
            background: 'linear-gradient(135deg, #db2777, #7c3aed)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}
        >
          👑 Princess Palace
        </h1>

        <p
          style={{
            fontSize: 'clamp(1.05rem, 2.5vw, 1.3rem)',
            fontWeight: 800,
            color: '#6b21a8',
            margin: '0 0 22px'
          }}
        >
          Magic Maths, Spelling, Phonics & Wand Tracing Kingdom!
        </p>

        <button
          onClick={handleEnter}
          className="magic-btn anim-pulse-glow"
          style={{
            background: 'linear-gradient(135deg, #facc15 0%, #f59e0b 100%)',
            color: '#451a03',
            fontSize: 'clamp(1.4rem, 3.6vw, 1.9rem)',
            padding: '18px 42px',
            borderRadius: 999,
            border: '4px solid #ffffff'
          }}
        >
          ✨ Tap to Enter the Castle! ✨
        </button>
      </div>
    </div>
  );
};
