import React from 'react';
import { Volume2, Home } from 'lucide-react';
import { audio } from '../utils/audio';

interface TopBarProps {
  title: string;
  gems: number;
  roundIndex?: number;
  totalRounds?: number;
  onBack: () => void;
  onSpeakPrompt?: () => void;
  accentColor?: string;
}

export const TopBar: React.FC<TopBarProps> = ({
  title,
  gems,
  roundIndex,
  totalRounds,
  onBack,
  onSpeakPrompt,
  accentColor = '#9333ea'
}) => {
  return (
    <header
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 10,
        padding: '10px 16px',
        width: '100%',
        flexShrink: 0,
        zIndex: 10
      }}
    >
      <button
        className="magic-btn"
        onClick={() => {
          audio.playTap();
          audio.stopSpeaking();
          onBack();
        }}
        style={{
          background: 'linear-gradient(135deg, #ffffff, #fdf2f8)',
          color: accentColor,
          padding: '10px 16px',
          fontSize: '1.05rem',
          border: '3px solid rgba(255,255,255,0.9)'
        }}
        aria-label="Back to Castle"
      >
        <Home size={24} strokeWidth={2.8} />
        <span>Castle</span>
      </button>

      {/* Progress Stars or Title */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 2,
          flex: 1,
          minWidth: 0
        }}
      >
        <div
          style={{
            fontFamily: 'var(--font-display)',
            fontWeight: 700,
            fontSize: 'clamp(1.05rem, 2.5vw, 1.45rem)',
            color: '#ffffff',
            textShadow: '0 2px 6px rgba(59,7,100,0.4)',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            maxWidth: '100%'
          }}
        >
          {title}
        </div>
        {typeof roundIndex === 'number' && typeof totalRounds === 'number' && (
          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            {Array.from({ length: totalRounds }).map((_, i) => {
              const filled = i < roundIndex;
              const current = i === roundIndex;
              return (
                <span
                  key={i}
                  style={{
                    fontSize: current ? '1.35rem' : '1.15rem',
                    filter: filled
                      ? 'drop-shadow(0 0 6px #fef08a)'
                      : current
                      ? 'drop-shadow(0 0 4px #ffffff)'
                      : 'grayscale(1) opacity(0.45)',
                    transform: current ? 'scale(1.15)' : 'scale(1)',
                    transition: 'all 0.25s ease'
                  }}
                >
                  ⭐
                </span>
              );
            })}
          </div>
        )}
      </div>

      {/* Right controls: Speak Again + Gems */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        {onSpeakPrompt && (
          <button
            className="magic-btn"
            onClick={() => {
              audio.playTap();
              onSpeakPrompt();
            }}
            style={{
              background: 'linear-gradient(135deg, #fde047, #f59e0b)',
              color: '#78350f',
              padding: '10px 14px',
              border: '3px solid #ffffff'
            }}
            aria-label="Hear instructions again"
          >
            <Volume2 size={24} strokeWidth={2.8} />
          </button>
        )}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            background: 'rgba(255,255,255,0.92)',
            border: '3px solid #ffffff',
            borderRadius: 999,
            padding: '8px 14px',
            fontWeight: 900,
            fontSize: '1.15rem',
            color: '#9333ea',
            boxShadow: '0 4px 12px rgba(59,7,100,0.16)'
          }}
        >
          <span>💎</span>
          <span>{gems}</span>
        </div>
      </div>
    </header>
  );
};
