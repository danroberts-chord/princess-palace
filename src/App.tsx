import React, { useEffect, useState } from 'react';
import { AppSettings, AppState, CastleSticker, DressUpItem, PrincessId, ScreenId, SkillCategory } from './types';
import { createDefaultState, getTodayStr, loadState, recordSkillAttempt, saveState } from './utils/storage';
import { audio } from './utils/audio';
import { WelcomeGate } from './screens/WelcomeGate';
import { KingdomHub } from './screens/KingdomHub';
import { WoodlandMathsGame } from './games/WoodlandMathsGame';
import { LanternSpellingGame } from './games/LanternSpellingGame';
import { BallroomPhonicsGame } from './games/BallroomPhonicsGame';
import { IceCrystalPopGame } from './games/IceCrystalPopGame';
import { MagicTracingStudio } from './games/MagicTracingStudio';
import { DressUpStudio } from './screens/DressUpStudio';
import { StickerCastle } from './screens/StickerCastle';
import { ParentCorner } from './screens/ParentCorner';
import { PrincessAvatar } from './components/PrincessAvatar';

export function App() {
  const [state, setState] = useState<AppState>(() => loadState());
  const [screen, setScreen] = useState<ScreenId>('welcome');
  const [sessionStartMs, setSessionStartMs] = useState<number>(() => Date.now());
  const [sleepyTime, setSleepyTime] = useState(false);
  const [remainingMinutes, setRemainingMinutes] = useState<number | null>(null);

  // Sync settings to audio engine & persist state
  useEffect(() => {
    audio.voiceEnabled = state.settings.voiceEnabled;
    audio.sfxEnabled = state.settings.sfxEnabled;
    audio.preferredVoiceUri = state.settings.preferredVoiceUri;
    saveState(state);
  }, [state]);

  // Gentle Session Timer (Sleepy Castle wind-down)
  useEffect(() => {
    const limit = state.settings.sessionLimitMinutes;
    if (!limit || limit <= 0) {
      setRemainingMinutes(null);
      setSleepyTime(false);
      return;
    }

    const checkTimer = () => {
      const elapsedMin = (Date.now() - sessionStartMs) / 60000;
      const left = Math.max(0, Math.ceil(limit - elapsedMin));
      setRemainingMinutes(left);
      if (elapsedMin >= limit && screen !== 'parent' && screen !== 'welcome') {
        setSleepyTime(true);
        audio.speak(
          `Time for a cosy rest, ${state.settings.childName || 'Princess'}! The princesses are getting sleepy. See you again soon!`,
          { rate: 0.88 }
        );
      }
    };

    checkTimer();
    const id = window.setInterval(checkTimer, 15000);
    return () => window.clearInterval(id);
  }, [state.settings.sessionLimitMinutes, state.settings.childName, sessionStartMs, screen]);

  const handleAttempt = (category: SkillCategory, correct: boolean, itemLabel: string) => {
    setState((prev) => recordSkillAttempt(prev, category, correct, itemLabel));
  };

  const handleQuestComplete = (category: SkillCategory, gemsWon: number) => {
    setState((prev) => ({
      ...prev,
      gems: prev.gems + gemsWon,
      stars: prev.stars + 5,
      progress: {
        ...prev.progress,
        [category]: {
          ...prev.progress[category],
          questsCompleted: prev.progress[category].questsCompleted + 1
        }
      }
    }));
  };

  const handleTraceComplete = (itemLabel: string, gemsWon: number) => {
    setState((prev) => {
      const updated = recordSkillAttempt(prev, 'tracing', true, itemLabel);
      return {
        ...updated,
        gems: updated.gems + gemsWon,
        stars: updated.stars + 1,
        progress: {
          ...updated.progress,
          tracing: {
            ...updated.progress.tracing,
            questsCompleted: updated.progress.tracing.questsCompleted + 1
          }
        }
      };
    });
  };

  const handleUnlockAndEquip = (item: DressUpItem) => {
    setState((prev) => {
      const alreadyOwned = prev.wardrobe.unlockedIds.includes(item.id);
      if (!alreadyOwned && prev.gems < item.cost) return prev;
      return {
        ...prev,
        gems: alreadyOwned ? prev.gems : prev.gems - item.cost,
        wardrobe: {
          ...prev.wardrobe,
          unlockedIds: alreadyOwned ? prev.wardrobe.unlockedIds : [...prev.wardrobe.unlockedIds, item.id],
          equipped: {
            ...prev.wardrobe.equipped,
            [item.slot]: item.id
          }
        }
      };
    });
  };

  const handleUnlockOrToggleSticker = (sticker: CastleSticker) => {
    setState((prev) => {
      const unlocked = prev.castle.unlockedStickers.includes(sticker.id);
      if (!unlocked) {
        if (prev.gems < sticker.cost) return prev;
        return {
          ...prev,
          gems: prev.gems - sticker.cost,
          castle: {
            ...prev.castle,
            unlockedStickers: [...prev.castle.unlockedStickers, sticker.id],
            placedStickers: [
              ...prev.castle.placedStickers,
              { stickerId: sticker.id, x: sticker.defaultX, y: sticker.defaultY }
            ]
          }
        };
      }
      const isPlaced = prev.castle.placedStickers.some((p) => p.stickerId === sticker.id);
      return {
        ...prev,
        castle: {
          ...prev.castle,
          placedStickers: isPlaced
            ? prev.castle.placedStickers.filter((p) => p.stickerId !== sticker.id)
            : [
                ...prev.castle.placedStickers,
                { stickerId: sticker.id, x: sticker.defaultX, y: sticker.defaultY }
              ]
        }
      };
    });
  };

  const handleMoveSticker = (stickerId: string, x: number, y: number) => {
    setState((prev) => ({
      ...prev,
      castle: {
        ...prev.castle,
        placedStickers: prev.castle.placedStickers.map((p) =>
          p.stickerId === stickerId ? { ...p, x, y } : p
        )
      }
    }));
  };

  const handleUpdateSettings = (patch: Partial<AppSettings>) => {
    if (typeof patch.sessionLimitMinutes === 'number') {
      setSessionStartMs(Date.now());
      setSleepyTime(false);
    }
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch }
    }));
  };

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative', overflow: 'hidden' }}>
      {screen === 'welcome' && (
        <WelcomeGate
          childName={state.settings.childName}
          onEnter={() => {
            setSessionStartMs(Date.now());
            setScreen('hub');
          }}
        />
      )}

      {screen === 'hub' && (
        <KingdomHub
          state={state}
          onNavigate={setScreen}
          onClaimDailyChest={() =>
            setState((prev) => ({
              ...prev,
              gems: prev.gems + 10,
              dailyChestClaimedDate: getTodayStr()
            }))
          }
        />
      )}

      {screen === 'maths' && (
        <WoodlandMathsGame
          difficulty={state.settings.difficulty}
          gems={state.gems}
          childName={state.settings.childName}
          equipped={state.wardrobe.equipped}
          onBack={() => setScreen('hub')}
          onAttempt={(ok, lbl) => handleAttempt('maths', ok, lbl)}
          onQuestComplete={(g) => handleQuestComplete('maths', g)}
        />
      )}

      {screen === 'spelling' && (
        <LanternSpellingGame
          difficulty={state.settings.difficulty}
          gems={state.gems}
          childName={state.settings.childName}
          equipped={state.wardrobe.equipped}
          onBack={() => setScreen('hub')}
          onAttempt={(ok, lbl) => handleAttempt('spelling', ok, lbl)}
          onQuestComplete={(g) => handleQuestComplete('spelling', g)}
        />
      )}

      {screen === 'phonics' && (
        <BallroomPhonicsGame
          difficulty={state.settings.difficulty}
          gems={state.gems}
          childName={state.settings.childName}
          equipped={state.wardrobe.equipped}
          onBack={() => setScreen('hub')}
          onAttempt={(ok, lbl) => handleAttempt('phonics', ok, lbl)}
          onQuestComplete={(g) => handleQuestComplete('phonics', g)}
        />
      )}

      {screen === 'frozen' && (
        <IceCrystalPopGame
          difficulty={state.settings.difficulty}
          gems={state.gems}
          childName={state.settings.childName}
          equipped={state.wardrobe.equipped}
          onBack={() => setScreen('hub')}
          onAttempt={(ok, lbl) => handleAttempt('frozen', ok, lbl)}
          onQuestComplete={(g) => handleQuestComplete('frozen', g)}
        />
      )}

      {screen === 'tracing' && (
        <MagicTracingStudio
          gems={state.gems}
          childName={state.settings.childName}
          activePrincess={state.wardrobe.activePrincess}
          equipped={state.wardrobe.equipped}
          onBack={() => setScreen('hub')}
          onTraceComplete={handleTraceComplete}
        />
      )}

      {screen === 'dressup' && (
        <DressUpStudio
          state={state}
          onBack={() => setScreen('hub')}
          onSelectPrincess={(pid: PrincessId) =>
            setState((prev) => ({
              ...prev,
              wardrobe: { ...prev.wardrobe, activePrincess: pid }
            }))
          }
          onUnlockAndEquip={handleUnlockAndEquip}
        />
      )}

      {screen === 'castle' && (
        <StickerCastle
          state={state}
          onBack={() => setScreen('hub')}
          onUnlockOrToggleSticker={handleUnlockOrToggleSticker}
          onMoveSticker={handleMoveSticker}
          onChangeTheme={(theme) =>
            setState((prev) => ({
              ...prev,
              castle: { ...prev.castle, theme }
            }))
          }
        />
      )}

      {screen === 'parent' && (
        <ParentCorner
          state={state}
          remainingMinutes={remainingMinutes}
          onBack={() => setScreen('hub')}
          onUpdateSettings={handleUpdateSettings}
          onAwardBonusGems={(amt) => setState((prev) => ({ ...prev, gems: prev.gems + amt }))}
          onResetProgress={() => setState(createDefaultState())}
        />
      )}

      {/* Gentle Sleepy Castle Wind-Down Overlay */}
      {sleepyTime && screen !== 'parent' && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 100,
            background: 'linear-gradient(180deg, #0f172a 0%, #312e81 60%, #4c1d95 100%)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 24,
            color: '#ffffff',
            textAlign: 'center'
          }}
        >
          <div style={{ fontSize: '4rem', marginBottom: 8 }}>🌙✨</div>
          <PrincessAvatar
            princess={state.wardrobe.activePrincess}
            size={150}
            equipped={state.wardrobe.equipped}
            showPet={true}
          />
          <h2
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(1.8rem, 4.5vw, 2.7rem)',
              margin: '12px 0 8px'
            }}
          >
            Sleepy Castle Time!
          </h2>
          <p style={{ maxWidth: 460, fontSize: '1.15rem', opacity: 0.9, marginBottom: 26 }}>
            You did such sparkling maths and spelling today! The princesses are having a cosy rest. See you soon!
          </p>
          <button
            onClick={() => {
              setSleepyTime(false);
              setScreen('parent');
            }}
            style={{
              background: 'rgba(255,255,255,0.18)',
              color: '#e9d5ff',
              border: '2px solid rgba(255,255,255,0.35)',
              borderRadius: 999,
              padding: '10px 20px',
              fontSize: '0.92rem',
              fontWeight: 700
            }}
          >
            🔒 Grown-Up: Extend or Adjust Timer
          </button>
        </div>
      )}
    </div>
  );
}

export default App;
