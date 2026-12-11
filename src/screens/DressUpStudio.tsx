import React, { useState } from 'react';
import { AppState, DressUpItem, PrincessId } from '../types';
import { DRESS_UP_ITEMS, PRINCESSES } from '../data/catalog';
import { TopBar } from '../components/TopBar';
import { PrincessAvatar } from '../components/PrincessAvatar';
import { audio } from '../utils/audio';

interface DressUpStudioProps {
  state: AppState;
  onBack: () => void;
  onSelectPrincess: (id: PrincessId) => void;
  onUnlockAndEquip: (item: DressUpItem) => void;
}

const SLOTS: { id: DressUpItem['slot']; label: string; emoji: string }[] = [
  { id: 'crown', label: 'Crowns', emoji: '👑' },
  { id: 'dress', label: 'Dresses', emoji: '👗' },
  { id: 'wand', label: 'Wands', emoji: '🪄' },
  { id: 'pet', label: 'Pets', emoji: '🦄' },
  { id: 'aura', label: 'Sparkles', emoji: '✨' }
];

const PRINCESS_IDS: PrincessId[] = ['snowwhite', 'rapunzel', 'cinderella', 'elsa'];

export const DressUpStudio: React.FC<DressUpStudioProps> = ({
  state,
  onBack,
  onSelectPrincess,
  onUnlockAndEquip
}) => {
  const [slot, setSlot] = useState<DressUpItem['slot']>('crown');
  const [cheering, setCheering] = useState(false);

  const items = DRESS_UP_ITEMS.filter((i) => i.slot === slot);
  const { activePrincess, unlockedIds, equipped } = state.wardrobe;

  const triggerCheer = (msg?: string) => {
    setCheering(true);
    audio.playSparkle();
    if (msg) audio.speak(msg, { rate: 0.95 });
    setTimeout(() => setCheering(false), 1200);
  };

  const handleItemClick = (item: DressUpItem) => {
    const isUnlocked = unlockedIds.includes(item.id);
    if (isUnlocked) {
      onUnlockAndEquip(item);
      triggerCheer(`Lovely! Wearing the ${item.name}!`);
    } else if (state.gems >= item.cost) {
      onUnlockAndEquip(item);
      audio.playSuccess();
      triggerCheer(`Hooray! You unlocked the ${item.name}!`);
    } else {
      audio.playGentleTryAgain();
      audio.speak(`Play a princess game to earn ${item.cost - state.gems} more gems!`, { rate: 0.94 });
    }
  };

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        background: 'linear-gradient(155deg, #f472b6 0%, #c084fc 52%, #818cf8 100%)',
        overflow: 'hidden'
      }}
    >
      <TopBar
        title="Royal Dress-Up Boutique"
        gems={state.gems}
        onBack={onBack}
        onSpeakPrompt={() => audio.speak('Pick a princess and dress her up with crowns, gowns, wands and pets!')}
        accentColor="#db2777"
      />

      <main
        style={{
          flex: 1,
          display: 'grid',
          gridTemplateColumns: 'minmax(240px, 340px) 1fr',
          gap: 16,
          padding: '6px 18px 18px',
          minHeight: 0,
          maxWidth: 1040,
          width: '100%',
          margin: '0 auto'
        }}
      >
        {/* Left: Magic Mirror & Princess Switcher */}
        <div
          className="story-card"
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '16px 14px',
            background: 'radial-gradient(circle at 50% 42%, #ffffff 0%, #fdf2f8 65%, #f5d0fe 100%)',
            border: '5px solid #fde047'
          }}
        >
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
            {PRINCESS_IDS.map((pid) => {
              const pInfo = PRINCESSES[pid];
              const isSelected = activePrincess === pid;
              return (
                <button
                  key={pid}
                  onClick={() => {
                    audio.playTap();
                    onSelectPrincess(pid);
                    audio.speak(pInfo.name, { rate: 0.96 });
                  }}
                  style={{
                    padding: '6px 12px',
                    borderRadius: 999,
                    background: isSelected ? pInfo.gradient : '#ffffff',
                    color: isSelected ? '#ffffff' : pInfo.accentColor,
                    fontWeight: 800,
                    fontSize: '0.88rem',
                    border: `2px solid ${isSelected ? '#ffffff' : pInfo.accentColor}`
                  }}
                >
                  {pInfo.name.replace('Ice Queen ', '')}
                </button>
              );
            })}
          </div>

          <PrincessAvatar
            princess={activePrincess}
            size={215}
            mood={cheering ? 'cheering' : 'happy'}
            equipped={equipped}
            showPet={true}
            showWand={true}
            onClick={() => triggerCheer(`${PRINCESSES[activePrincess].name} looks magical!`)}
          />

          <div
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: '1.2rem',
              fontWeight: 800,
              color: '#9333ea'
            }}
          >
            ✨ Tap {PRINCESSES[activePrincess].name}!
          </div>
        </div>

        {/* Right: Boutique Tabs & Wardrobe Grid */}
        <div
          className="story-card"
          style={{
            display: 'flex',
            flexDirection: 'column',
            padding: 14,
            gap: 12,
            minHeight: 0
          }}
        >
          {/* Category tabs */}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {SLOTS.map((s) => {
              const active = slot === s.id;
              return (
                <button
                  key={s.id}
                  onClick={() => {
                    audio.playTap();
                    setSlot(s.id);
                  }}
                  className="magic-btn"
                  style={{
                    padding: '9px 14px',
                    fontSize: '0.98rem',
                    background: active
                      ? 'linear-gradient(135deg, #ec4899, #9333ea)'
                      : '#f3e8ff',
                    color: active ? '#ffffff' : '#6b21a8',
                    border: '2px solid #ffffff'
                  }}
                >
                  <span>{s.emoji}</span>
                  <span>{s.label}</span>
                </button>
              );
            })}
          </div>

          {/* Items shelf */}
          <div
            className="scroll-area"
            style={{
              flex: 1,
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
              gap: 12,
              alignContent: 'start',
              paddingRight: 4
            }}
          >
            {items.map((item) => {
              const isUnlocked = unlockedIds.includes(item.id);
              const isEquipped = equipped[item.slot] === item.id;
              const canAfford = state.gems >= item.cost;

              return (
                <button
                  key={item.id}
                  onClick={() => handleItemClick(item)}
                  className="magic-btn"
                  style={{
                    flexDirection: 'column',
                    padding: '14px 10px',
                    minHeight: 132,
                    background: isEquipped
                      ? 'linear-gradient(135deg, #fef08a, #fde047)'
                      : isUnlocked
                      ? '#ffffff'
                      : 'rgba(243,232,255,0.85)',
                    border: isEquipped ? '4px solid #f59e0b' : '3px solid #e9d5ff',
                    color: '#581c87',
                    gap: 6
                  }}
                >
                  <span style={{ fontSize: '2.4rem', lineHeight: 1 }}>{item.emoji}</span>
                  <span style={{ fontSize: '0.95rem', fontWeight: 800, textAlign: 'center', lineHeight: 1.2 }}>
                    {item.name}
                  </span>
                  {isEquipped ? (
                    <span
                      style={{
                        background: '#16a34a',
                        color: '#ffffff',
                        borderRadius: 999,
                        padding: '3px 10px',
                        fontSize: '0.78rem',
                        fontWeight: 800
                      }}
                    >
                      ✓ Wearing
                    </span>
                  ) : isUnlocked ? (
                    <span
                      style={{
                        background: '#e9d5ff',
                        color: '#7e22ce',
                        borderRadius: 999,
                        padding: '3px 10px',
                        fontSize: '0.78rem',
                        fontWeight: 800
                      }}
                    >
                      Tap to wear
                    </span>
                  ) : (
                    <span
                      style={{
                        background: canAfford ? '#db2777' : '#94a3b8',
                        color: '#ffffff',
                        borderRadius: 999,
                        padding: '3px 10px',
                        fontSize: '0.82rem',
                        fontWeight: 800
                      }}
                    >
                      💎 {item.cost}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
};
