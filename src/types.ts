export type PrincessId = 'snowwhite' | 'rapunzel' | 'cinderella' | 'elsa';

export type Difficulty = 'gentle' | 'confident' | 'superstar';

export type ScreenId =
  | 'welcome'
  | 'hub'
  | 'maths'
  | 'spelling'
  | 'phonics'
  | 'frozen'
  | 'tracing'
  | 'dressup'
  | 'castle'
  | 'parent';

export type SkillCategory = 'maths' | 'spelling' | 'phonics' | 'frozen' | 'tracing';

export interface DressUpItem {
  id: string;
  slot: 'crown' | 'dress' | 'wand' | 'pet' | 'aura';
  name: string;
  cost: number;
  primaryColor: string;
  secondaryColor?: string;
  emoji: string;
}

export interface CastleSticker {
  id: string;
  name: string;
  cost: number;
  emoji: string;
  defaultX: number; // percentage 10-90
  defaultY: number; // percentage 20-85
  soundNote: number;
}

export interface PlacedSticker {
  stickerId: string;
  x: number;
  y: number;
}

export interface SkillProgress {
  attempted: number;
  correct: number;
  questsCompleted: number;
  recentItems: string[];
}

export interface AppSettings {
  childName: string;
  difficulty: Difficulty;
  voiceEnabled: boolean;
  sfxEnabled: boolean;
  preferredVoiceUri: string;
  sessionLimitMinutes: number; // 0 = off
}

export interface WardrobeState {
  activePrincess: PrincessId;
  unlockedIds: string[];
  equipped: {
    crown: string;
    dress: string;
    wand: string;
    pet: string;
    aura: string;
  };
}

export interface CastleState {
  unlockedStickers: string[];
  placedStickers: PlacedSticker[];
  theme: 'daylight' | 'starlight' | 'winter';
}

export interface AppState {
  gems: number;
  stars: number;
  dailyStreak: number;
  lastPlayedDate: string;
  dailyChestClaimedDate: string;
  settings: AppSettings;
  wardrobe: WardrobeState;
  castle: CastleState;
  progress: Record<SkillCategory, SkillProgress>;
}
