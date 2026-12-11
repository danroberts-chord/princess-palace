import { CastleSticker, DressUpItem, PrincessId } from '../types';

export interface PrincessInfo {
  id: PrincessId;
  name: string;
  title: string;
  realmName: string;
  tagline: string;
  accentColor: string;
  gradient: string;
  hairColor: string;
  dressPrimary: string;
  dressSecondary: string;
}

export const PRINCESSES: Record<PrincessId, PrincessInfo> = {
  snowwhite: {
    id: 'snowwhite',
    name: 'Snow White',
    title: 'Woodland Maths',
    realmName: "Snow White's Woodland",
    tagline: 'Count apples & solve cosy sums!',
    accentColor: '#e11d48',
    gradient: 'linear-gradient(135deg, #fb7185 0%, #f43f5e 50%, #e11d48 100%)',
    hairColor: '#1e1b4b',
    dressPrimary: '#2563eb',
    dressSecondary: '#facc15'
  },
  rapunzel: {
    id: 'rapunzel',
    name: 'Rapunzel',
    title: 'Lantern Spelling',
    realmName: "Rapunzel's Tower",
    tagline: 'Spell words to float golden lanterns!',
    accentColor: '#9333ea',
    gradient: 'linear-gradient(135deg, #c084fc 0%, #a855f7 50%, #7e22ce 100%)',
    hairColor: '#fbbf24',
    dressPrimary: '#a855f7',
    dressSecondary: '#f472b6'
  },
  cinderella: {
    id: 'cinderella',
    name: 'Cinderella',
    title: 'Ballroom Phonics',
    realmName: "Cinderella's Ballroom",
    tagline: 'Match slippers, sounds & rhymes!',
    accentColor: '#0284c7',
    gradient: 'linear-gradient(135deg, #7dd3fc 0%, #38bdf8 50%, #0284c7 100%)',
    hairColor: '#fcd34d',
    dressPrimary: '#38bdf8',
    dressSecondary: '#e0f2fe'
  },
  elsa: {
    id: 'elsa',
    name: 'Ice Queen Elsa',
    title: 'Crystal Pop',
    realmName: "Elsa's Ice Palace",
    tagline: 'Pop icy sums, numbers & words!',
    accentColor: '#0891b2',
    gradient: 'linear-gradient(135deg, #67e8f9 0%, #22d3ee 45%, #3b82f6 100%)',
    hairColor: '#f8fafc',
    dressPrimary: '#06b6d4',
    dressSecondary: '#cffafe'
  }
};

export const DRESS_UP_ITEMS: DressUpItem[] = [
  // Crowns
  { id: 'crown-classic', slot: 'crown', name: 'Golden Tiara', cost: 0, primaryColor: '#facc15', secondaryColor: '#ec4899', emoji: '👑' },
  { id: 'crown-ruby', slot: 'crown', name: 'Ruby Ribbon Bow', cost: 8, primaryColor: '#f43f5e', secondaryColor: '#fef08a', emoji: '🎀' },
  { id: 'crown-flower', slot: 'crown', name: 'Rapunzel Flower Crown', cost: 10, primaryColor: '#c084fc', secondaryColor: '#fb7185', emoji: '🌸' },
  { id: 'crown-ice', slot: 'crown', name: 'Snowflake Crown', cost: 14, primaryColor: '#38bdf8', secondaryColor: '#e0f2fe', emoji: '❄️' },
  { id: 'crown-rainbow', slot: 'crown', name: 'Starlight Diadem', cost: 20, primaryColor: '#fbbf24', secondaryColor: '#a855f7', emoji: '🌟' },

  // Dresses
  { id: 'dress-default', slot: 'dress', name: 'Signature Gown', cost: 0, primaryColor: '#ec4899', secondaryColor: '#fbcfe8', emoji: '👗' },
  { id: 'dress-rose', slot: 'dress', name: 'Rose Petal Ballgown', cost: 10, primaryColor: '#f43f5e', secondaryColor: '#fda4af', emoji: '🌹' },
  { id: 'dress-lavender', slot: 'dress', name: 'Lantern Lilac Gown', cost: 12, primaryColor: '#a855f7', secondaryColor: '#e9d5ff', emoji: '💜' },
  { id: 'dress-ice', slot: 'dress', name: 'Frost Crystal Dress', cost: 15, primaryColor: '#06b6d4', secondaryColor: '#cffafe', emoji: '🧊' },
  { id: 'dress-sunshine', slot: 'dress', name: 'Golden Sunburst Dress', cost: 18, primaryColor: '#f59e0b', secondaryColor: '#fef08a', emoji: '☀️' },
  { id: 'dress-emerald', slot: 'dress', name: 'Enchanted Forest Gown', cost: 22, primaryColor: '#10b981', secondaryColor: '#a7f3d0', emoji: '🌿' },

  // Magic Wands
  { id: 'wand-star', slot: 'wand', name: 'Golden Star Wand', cost: 0, primaryColor: '#facc15', secondaryColor: '#fef08a', emoji: '🪄' },
  { id: 'wand-heart', slot: 'wand', name: 'Rose Heart Wand', cost: 8, primaryColor: '#fb7185', secondaryColor: '#fce7f3', emoji: '💖' },
  { id: 'wand-snowflake', slot: 'wand', name: 'Ice Magic Wand', cost: 12, primaryColor: '#38bdf8', secondaryColor: '#e0f2fe', emoji: '❄️' },
  { id: 'wand-butterfly', slot: 'wand', name: 'Butterfly Fairy Wand', cost: 16, primaryColor: '#c084fc', secondaryColor: '#fde047', emoji: '🦋' },

  // Adorable Pets
  { id: 'pet-none', slot: 'pet', name: 'Bluebird Friend', cost: 0, primaryColor: '#38bdf8', secondaryColor: '#fde047', emoji: '🐦' },
  { id: 'pet-chameleon', slot: 'pet', name: 'Cheeky Chameleon', cost: 10, primaryColor: '#22c55e', secondaryColor: '#86efac', emoji: '🦎' },
  { id: 'pet-bunny', slot: 'pet', name: 'Snowy Bunny', cost: 12, primaryColor: '#f8fafc', secondaryColor: '#fbcfe8', emoji: '🐰' },
  { id: 'pet-kitten', slot: 'pet', name: 'Royal Kitten', cost: 15, primaryColor: '#fb923c', secondaryColor: '#ffedd5', emoji: '🐱' },
  { id: 'pet-unicorn', slot: 'pet', name: 'Baby Unicorn', cost: 24, primaryColor: '#f472b6', secondaryColor: '#e9d5ff', emoji: '🦄' },

  // Magic Auras
  { id: 'aura-gold', slot: 'aura', name: 'Golden Sparkles', cost: 0, primaryColor: '#facc15', emoji: '✨' },
  { id: 'aura-hearts', slot: 'aura', name: 'Floating Hearts', cost: 10, primaryColor: '#f43f5e', emoji: '💕' },
  { id: 'aura-snow', slot: 'aura', name: 'Frost Flurries', cost: 14, primaryColor: '#38bdf8', emoji: '❄️' },
  { id: 'aura-rainbow', slot: 'aura', name: 'Rainbow Shimmer', cost: 20, primaryColor: '#a855f7', emoji: '🌈' }
];

export const CASTLE_STICKERS: CastleSticker[] = [
  { id: 'stk-lanterns', name: 'Floating Lanterns', cost: 0, emoji: '🏮', defaultX: 22, defaultY: 22, soundNote: 523.25 },
  { id: 'stk-rainbow', name: 'Magic Rainbow', cost: 0, emoji: '🌈', defaultX: 50, defaultY: 20, soundNote: 587.33 },
  { id: 'stk-carriage', name: 'Pumpkin Carriage', cost: 8, emoji: '🎃', defaultX: 20, defaultY: 74, soundNote: 659.25 },
  { id: 'stk-slipper', name: 'Glass Slipper', cost: 8, emoji: '👠', defaultX: 78, defaultY: 76, soundNote: 783.99 },
  { id: 'stk-snowman', name: 'Friendly Snowman', cost: 10, emoji: '⛄', defaultX: 82, defaultY: 62, soundNote: 698.46 },
  { id: 'stk-cupcake', name: 'Royal Cupcake', cost: 10, emoji: '🧁', defaultX: 36, defaultY: 78, soundNote: 880.0 },
  { id: 'stk-butterfly', name: 'Sparkle Butterflies', cost: 12, emoji: '🦋', defaultX: 74, defaultY: 30, soundNote: 987.77 },
  { id: 'stk-apple', name: 'Enchanted Apple', cost: 12, emoji: '🍎', defaultX: 16, defaultY: 56, soundNote: 587.33 },
  { id: 'stk-unicorn', name: 'Castle Unicorn', cost: 18, emoji: '🦄', defaultX: 66, defaultY: 72, soundNote: 1046.5 },
  { id: 'stk-harp', name: 'Golden Harp', cost: 16, emoji: '🎻', defaultX: 28, defaultY: 62, soundNote: 659.25 },
  { id: 'stk-rose', name: 'Enchanted Rose', cost: 14, emoji: '🌹', defaultX: 52, defaultY: 78, soundNote: 783.99 },
  { id: 'stk-fireworks', name: 'Castle Fireworks', cost: 20, emoji: '🎆', defaultX: 80, defaultY: 20, soundNote: 1174.66 }
];
