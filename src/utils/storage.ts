import { AppState, SkillCategory } from '../types';

const STORAGE_KEY = 'princess_palace_state_v1';

export function getTodayStr(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function createDefaultState(): AppState {
  const today = getTodayStr();
  return {
    gems: 15, // Starter gems so she can immediately try unlocking something fun!
    stars: 0,
    dailyStreak: 1,
    lastPlayedDate: today,
    dailyChestClaimedDate: '',
    settings: {
      childName: '',
      difficulty: 'confident', // Default tailored for a confident 4-5 year old!
      voiceEnabled: true,
      sfxEnabled: true,
      preferredVoiceUri: '',
      sessionLimitMinutes: 0
    },
    wardrobe: {
      activePrincess: 'snowwhite',
      unlockedIds: ['crown-classic', 'dress-default', 'wand-star', 'pet-none', 'aura-gold'],
      equipped: {
        crown: 'crown-classic',
        dress: 'dress-default',
        wand: 'wand-star',
        pet: 'pet-none',
        aura: 'aura-gold'
      }
    },
    castle: {
      unlockedStickers: ['stk-lanterns', 'stk-rainbow'],
      placedStickers: [
        { stickerId: 'stk-lanterns', x: 22, y: 24 },
        { stickerId: 'stk-rainbow', x: 52, y: 20 }
      ],
      theme: 'daylight'
    },
    progress: {
      maths: { attempted: 0, correct: 0, questsCompleted: 0, recentItems: [] },
      spelling: { attempted: 0, correct: 0, questsCompleted: 0, recentItems: [] },
      phonics: { attempted: 0, correct: 0, questsCompleted: 0, recentItems: [] },
      frozen: { attempted: 0, correct: 0, questsCompleted: 0, recentItems: [] },
      tracing: { attempted: 0, correct: 0, questsCompleted: 0, recentItems: [] }
    }
  };
}

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw) as Partial<AppState>;
    const def = createDefaultState();
    const merged: AppState = {
      ...def,
      ...parsed,
      settings: { ...def.settings, ...(parsed.settings || {}) },
      wardrobe: {
        ...def.wardrobe,
        ...(parsed.wardrobe || {}),
        equipped: { ...def.wardrobe.equipped, ...(parsed.wardrobe?.equipped || {}) }
      },
      castle: { ...def.castle, ...(parsed.castle || {}) },
      progress: {
        maths: { ...def.progress.maths, ...(parsed.progress?.maths || {}) },
        spelling: { ...def.progress.spelling, ...(parsed.progress?.spelling || {}) },
        phonics: { ...def.progress.phonics, ...(parsed.progress?.phonics || {}) },
        frozen: { ...def.progress.frozen, ...(parsed.progress?.frozen || {}) },
        tracing: { ...def.progress.tracing, ...(parsed.progress?.tracing || {}) }
      }
    };

    // Update daily streak if new day
    const today = getTodayStr();
    if (merged.lastPlayedDate && merged.lastPlayedDate !== today) {
      const last = new Date(merged.lastPlayedDate + 'T00:00:00');
      const now = new Date(today + 'T00:00:00');
      const diffDays = Math.round((now.getTime() - last.getTime()) / (1000 * 60 * 60 * 24));
      merged.dailyStreak = diffDays === 1 ? merged.dailyStreak + 1 : 1;
      merged.lastPlayedDate = today;
    }

    return merged;
  } catch {
    return createDefaultState();
  }
}

export function saveState(state: AppState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors
  }
}

export function recordSkillAttempt(
  state: AppState,
  category: SkillCategory,
  correct: boolean,
  itemLabel?: string
): AppState {
  const prev = state.progress[category];
  const recentItems = itemLabel
    ? [itemLabel, ...prev.recentItems.filter((x) => x !== itemLabel)].slice(0, 12)
    : prev.recentItems;

  return {
    ...state,
    progress: {
      ...state.progress,
      [category]: {
        ...prev,
        attempted: prev.attempted + 1,
        correct: prev.correct + (correct ? 1 : 0),
        recentItems
      }
    }
  };
}
