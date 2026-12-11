import React, { useRef, useState } from 'react';
import { AppState, CastleSticker } from '../types';
import { CASTLE_STICKERS } from '../data/catalog';
import { TopBar } from '../components/TopBar';
import { PrincessAvatar } from '../components/PrincessAvatar';
import { audio } from '../utils/audio';

interface StickerCastleProps {
  state: AppState;
  onBack: () => void;
  onUnlockOrToggleSticker: (sticker: CastleSticker) => void;
  onMoveSticker: (stickerId: string, x: number, y: number) => void;
  onChangeTheme: (theme: AppState['castle']['theme']) => void;
}

const THEME_STYLES: Record<AppState['castle']['theme'], { label: string; bg: string }> = {
  daylight: {
    label: '☀️ Sunny',
    bg: 'linear-gradient(180deg, #38bdf8 0%, #93c5fd 45%, #fbcfe8 75%, #86efac 100%)'
  },
  starlight: {
    label: '🌙 Lanterns',
    bg: 'linear-gradient(180deg, #1e1b4b 0%, #4c1d95 48%, #9333ea 82%, #312e81 100%)'
  },
  winter: {
    label: '❄️ Frozen',
    bg: 'linear-gradient(180deg, #0ea5e9 0%, #7dd3fc 48%, #e0f2fe 82%, #f8fafc 100%)'
  }
};

export const StickerCastle: React.FC<StickerCastleProps> = ({
  state,
  onBack,
  onUnlockOrToggleSticker,
  onMoveSticker,
  onChangeTheme
}) => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [bouncingId, setBouncingId] = useState<string | null>(null);

  const { unlockedStickers, placedStickers, theme } = state.castle;

  const handleStickerShopTap = (stk: CastleSticker) => {
    const isUnlocked = unlockedStickers.includes(stk.id);
    if (isUnlocked) {
      audio.playStickerNote(stk.soundNote);
      onUnlockOrToggleSticker(stk);
    } else if (state.gems >= stk.cost) {
      audio.playSuccess();
      audio.speak(`Hooray! You unlocked ${stk.name} for your castle!`, { rate: 0.94 });
      onUnlockOrToggleSticker(stk);
    } else {
      audio.playGentleTryAgain();
      audio.speak(`Earn ${stk.cost - state.gems} more magic gems to unlock ${stk.name}!`, { rate: 0.94 });
    }
  };

  const handleDragPointerDown = (e: React.PointerEvent, stickerId: string, soundNote: number) => {
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    setDraggingId(stickerId);
    setBouncingId(stickerId);
    audio.playStickerNote(soundNote);
    setTimeout(() => setBouncingId(null), 500);
  };

  const handleDragPointerMove = (e: React.PointerEvent, stickerId: string) => {
    if (draggingId !== stickerId || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const x = Math.min(92, Math.max(8, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.min(88, Math.max(12, ((e.clientY - rect.top) / rect.height) * 100));
    onMoveSticker(stickerId, x, y);
  };

  const handleDragPointerUp = () => {
    setDraggingId(null);
  };

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        background: THEME_STYLES[theme].bg,
        overflow: 'hidden'
      }}
    >
      <TopBar
        title="My Magic Sticker Castle"
        gems={state.gems}
        onBack={onBack}
        onSpeakPrompt={() =>
          audio.speak('Decorate your royal castle! Tap stickers to place them, or drag them around anywhere you like!')
        }
        accentColor="#7e22ce"
      />

      {/* Interactive Castle Stage */}
      <div
        ref={stageRef}
        style={{
          flex: 1,
          margin: '0 16px',
          borderRadius: 28,
          border: '5px solid rgba(255,255,255,0.9)',
          position: 'relative',
          overflow: 'hidden',
          boxShadow: 'inset 0 0 40px rgba(255,255,255,0.25), 0 12px 26px rgba(59,7,100,0.2)',
          background: 'rgba(255,255,255,0.08)'
        }}
      >
        {/* Sky theme buttons */}
        <div
          style={{
            position: 'absolute',
            top: 10,
            left: 12,
            zIndex: 6,
            display: 'flex',
            gap: 8
          }}
        >
          {(['daylight', 'starlight', 'winter'] as AppState['castle']['theme'][]).map((t) => (
            <button
              key={t}
              onClick={() => {
                audio.playTap();
                onChangeTheme(t);
              }}
              style={{
                padding: '6px 12px',
                borderRadius: 999,
                background: theme === t ? '#fef08a' : 'rgba(255,255,255,0.84)',
                color: '#581c87',
                fontWeight: 800,
                fontSize: '0.88rem',
                border: '2px solid #ffffff'
              }}
            >
              {THEME_STYLES[t].label}
            </button>
          ))}
        </div>

        {/* Illustrated Fairy-Tale Castle SVG backdrop */}
        <svg
          viewBox="0 0 800 420"
          preserveAspectRatio="xMidYMax slice"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            pointerEvents: 'none'
          }}
        >
          {/* Hills */}
          <ellipse cx="180" cy="410" rx="340" ry="95" fill={theme === 'winter' ? '#e0f2fe' : '#4ade80'} opacity="0.9" />
          <ellipse cx="640" cy="415" rx="360" ry="100" fill={theme === 'winter' ? '#bae6fd' : '#22c55e'} opacity="0.9" />

          {/* Castle main silhouette */}
          <g transform="translate(215, 65)">
            {/* Left & Right side towers */}
            <rect x="26" y="130" width="66" height="175" rx="6" fill="#fce7f3" stroke="#ffffff" strokeWidth="4" />
            <polygon points="18,130 59,56 100,130" fill="#ec4899" stroke="#ffffff" strokeWidth="4" strokeLinejoin="round" />
            <rect x="278" y="130" width="66" height="175" rx="6" fill="#fce7f3" stroke="#ffffff" strokeWidth="4" />
            <polygon points="270,130 311,56 352,130" fill="#ec4899" stroke="#ffffff" strokeWidth="4" strokeLinejoin="round" />

            {/* Centre Keep & Tall Spire */}
            <rect x="86" y="155" width="198" height="150" rx="8" fill="#fdf2f8" stroke="#ffffff" strokeWidth="4" />
            <rect x="148" y="88" width="74" height="120" rx="6" fill="#fae8ff" stroke="#ffffff" strokeWidth="4" />
            <polygon points="138,88 185,10 232,88" fill="#a855f7" stroke="#ffffff" strokeWidth="4" strokeLinejoin="round" />

            {/* Royal Flags */}
            <path d="M185 10 L185 -8 L212 0 L185 8 Z" fill="#facc15" />
            <path d="M59 56 L59 40 L82 47 L59 54 Z" fill="#38bdf8" />
            <path d="M311 56 L311 40 L334 47 L311 54 Z" fill="#38bdf8" />

            {/* Arched Golden Gate */}
            <path d="M152 305 L152 240 A33 33 0 0 1 218 240 L218 305 Z" fill="#a855f7" stroke="#facc15" strokeWidth="5" />

            {/* Sparkling windows */}
            <circle cx="59" cy="176" r="14" fill="#fef08a" stroke="#f59e0b" strokeWidth="3" />
            <circle cx="311" cy="176" r="14" fill="#fef08a" stroke="#f59e0b" strokeWidth="3" />
            <circle cx="185" cy="134" r="16" fill="#fef08a" stroke="#f59e0b" strokeWidth="3" />
          </g>
        </svg>

        {/* Active Princess standing proudly by her castle */}
        <div
          style={{
            position: 'absolute',
            left: '50%',
            bottom: 8,
            transform: 'translateX(-50%)',
            zIndex: 3
          }}
        >
          <PrincessAvatar
            princess={state.wardrobe.activePrincess}
            size={136}
            equipped={state.wardrobe.equipped}
            showPet={true}
            onClick={() => {
              audio.playSparkle();
              audio.speak('What a gorgeous castle!', { rate: 0.96 });
            }}
          />
        </div>

        {/* Draggable Placed Stickers */}
        {placedStickers.map((placed) => {
          const stk = CASTLE_STICKERS.find((s) => s.id === placed.stickerId);
          if (!stk) return null;
          const isDragging = draggingId === placed.stickerId;
          const isBouncing = bouncingId === placed.stickerId;
          return (
            <div
              key={placed.stickerId}
              onPointerDown={(e) => handleDragPointerDown(e, placed.stickerId, stk.soundNote)}
              onPointerMove={(e) => handleDragPointerMove(e, placed.stickerId)}
              onPointerUp={handleDragPointerUp}
              onPointerCancel={handleDragPointerUp}
              className={isBouncing ? 'anim-cheer' : ''}
              style={{
                position: 'absolute',
                left: `${placed.x}%`,
                top: `${placed.y}%`,
                transform: `translate(-50%, -50%) scale(${isDragging ? 1.25 : 1})`,
                fontSize: 'clamp(2.8rem, 6vw, 4rem)',
                cursor: 'grab',
                zIndex: isDragging ? 20 : 5,
                touchAction: 'none',
                filter: 'drop-shadow(0 6px 10px rgba(59,7,100,0.28))',
                transition: isDragging ? 'none' : 'transform 0.16s ease'
              }}
              title={stk.name}
            >
              {stk.emoji}
            </div>
          );
        })}
      </div>

      {/* Bottom Sticker Tray */}
      <div
        style={{
          padding: '10px 16px 14px',
          display: 'flex',
          gap: 10,
          overflowX: 'auto',
          flexShrink: 0,
          WebkitOverflowScrolling: 'touch'
        }}
      >
        {CASTLE_STICKERS.map((stk) => {
          const isUnlocked = unlockedStickers.includes(stk.id);
          const isPlaced = placedStickers.some((p) => p.stickerId === stk.id);
          const canAfford = state.gems >= stk.cost;

          return (
            <button
              key={stk.id}
              onClick={() => handleStickerShopTap(stk)}
              className="magic-btn"
              style={{
                flexShrink: 0,
                minWidth: 102,
                padding: '8px 10px',
                flexDirection: 'column',
                gap: 2,
                background: isPlaced
                  ? 'linear-gradient(135deg, #fef08a, #fde047)'
                  : isUnlocked
                  ? '#ffffff'
                  : 'rgba(255,255,255,0.82)',
                border: isPlaced ? '3px solid #f59e0b' : '3px solid #ffffff',
                color: '#581c87'
              }}
            >
              <span style={{ fontSize: '2rem', lineHeight: 1 }}>{stk.emoji}</span>
              <span style={{ fontSize: '0.75rem', fontWeight: 800, whiteSpace: 'nowrap' }}>
                {stk.name.split(' ')[0]}
              </span>
              {!isUnlocked ? (
                <span
                  style={{
                    background: canAfford ? '#db2777' : '#94a3b8',
                    color: '#fff',
                    borderRadius: 999,
                    padding: '2px 8px',
                    fontSize: '0.72rem',
                    fontWeight: 800
                  }}
                >
                  💎 {stk.cost}
                </span>
              ) : (
                <span style={{ fontSize: '0.72rem', fontWeight: 800, color: isPlaced ? '#15803d' : '#7e22ce' }}>
                  {isPlaced ? 'In Castle ✓' : '+ Place'}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
