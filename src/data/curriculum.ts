import { Difficulty } from '../types';

export interface WordEntry {
  word: string;
  emoji: string;
  hint: string;
  phonics: string[];
  level: Difficulty;
  rhymeGroup?: string;
}

// Curated British English Reception / Age 4-5 vocabulary (3- and 4-letter words!)
export const WORD_BANK: WordEntry[] = [
  // Gentle (3-letter CVC words)
  { word: 'CAT', emoji: '🐱', hint: 'A fluffy pet that says meow!', phonics: ['c', 'a', 't'], level: 'gentle', rhymeGroup: 'at' },
  { word: 'HAT', emoji: '👒', hint: 'You wear this on your head!', phonics: ['h', 'a', 't'], level: 'gentle', rhymeGroup: 'at' },
  { word: 'BAT', emoji: '🦇', hint: 'A little night flyer!', phonics: ['b', 'a', 't'], level: 'gentle', rhymeGroup: 'at' },
  { word: 'DOG', emoji: '🐶', hint: 'A friendly puppy that barks!', phonics: ['d', 'o', 'g'], level: 'gentle', rhymeGroup: 'og' },
  { word: 'LOG', emoji: '🪵', hint: 'A cosy piece of woodland wood!', phonics: ['l', 'o', 'g'], level: 'gentle', rhymeGroup: 'og' },
  { word: 'SUN', emoji: '☀️', hint: 'Bright and warm in the sky!', phonics: ['s', 'u', 'n'], level: 'gentle', rhymeGroup: 'un' },
  { word: 'BUN', emoji: '🧁', hint: 'A yummy sweet treat!', phonics: ['b', 'u', 'n'], level: 'gentle', rhymeGroup: 'un' },
  { word: 'PIG', emoji: '🐷', hint: 'A pink farm animal that goes oink!', phonics: ['p', 'i', 'g'], level: 'gentle', rhymeGroup: 'ig' },
  { word: 'BUG', emoji: '🐞', hint: 'A tiny spotted garden friend!', phonics: ['b', 'u', 'g'], level: 'gentle', rhymeGroup: 'ug' },
  { word: 'CUP', emoji: '☕', hint: 'You sip royal tea from this!', phonics: ['c', 'u', 'p'], level: 'gentle', rhymeGroup: 'up' },
  { word: 'BED', emoji: '🛏️', hint: 'Cosy place to sleep at night!', phonics: ['b', 'e', 'd'], level: 'gentle', rhymeGroup: 'ed' },
  { word: 'RED', emoji: '❤️', hint: 'The colour of Snow White’s apple!', phonics: ['r', 'e', 'd'], level: 'gentle', rhymeGroup: 'ed' },
  { word: 'FOX', emoji: '🦊', hint: 'A clever orange woodland animal!', phonics: ['f', 'o', 'x'], level: 'gentle', rhymeGroup: 'ox' },
  { word: 'BOX', emoji: '🎁', hint: 'A magic surprise inside!', phonics: ['b', 'o', 'x'], level: 'gentle', rhymeGroup: 'ox' },
  { word: 'BEE', emoji: '🐝', hint: 'Buzzy little honey maker!', phonics: ['b', 'e', 'e'], level: 'gentle', rhymeGroup: 'ee' },
  { word: 'BUS', emoji: '🚌', hint: 'A big red London ride!', phonics: ['b', 'u', 's'], level: 'gentle' },

  // Confident (4-letter fairy-tale & everyday words for 4-5 yr olds)
  { word: 'STAR', emoji: '⭐', hint: 'Twinkles high in the night sky!', phonics: ['s', 't', 'a', 'r'], level: 'confident', rhymeGroup: 'ar' },
  { word: 'CAKE', emoji: '🎂', hint: 'A yummy party treat with candles!', phonics: ['c', 'a', 'k', 'e'], level: 'confident', rhymeGroup: 'ake' },
  { word: 'FROG', emoji: '🐸', hint: 'A green woodland jumper that says ribbit!', phonics: ['f', 'r', 'o', 'g'], level: 'confident', rhymeGroup: 'og' },
  { word: 'FISH', emoji: '🐠', hint: 'Swims and splashes in the pond!', phonics: ['f', 'i', 's', 'h'], level: 'confident', rhymeGroup: 'ish' },
  { word: 'MOON', emoji: '🌙', hint: 'Glows silver in the night sky!', phonics: ['m', 'o', 'o', 'n'], level: 'confident', rhymeGroup: 'oon' },
  { word: 'SNOW', emoji: '❄️', hint: 'Soft white flakes in winter!', phonics: ['s', 'n', 'o', 'w'], level: 'confident', rhymeGroup: 'ow' },
  { word: 'KING', emoji: '🤴', hint: 'Lives in the royal palace!', phonics: ['k', 'i', 'n', 'g'], level: 'confident', rhymeGroup: 'ing' },
  { word: 'RING', emoji: '💍', hint: 'A sparkling jewel for your finger!', phonics: ['r', 'i', 'n', 'g'], level: 'confident', rhymeGroup: 'ing' },
  { word: 'ROSE', emoji: '🌹', hint: 'A pretty enchanted flower!', phonics: ['r', 'o', 's', 'e'], level: 'confident', rhymeGroup: 'ose' },
  { word: 'DUCK', emoji: '🦆', hint: 'Swims on the lake and says quack!', phonics: ['d', 'u', 'c', 'k'], level: 'confident' },
  { word: 'BOOK', emoji: '📖', hint: 'Full of fairy tales to read!', phonics: ['b', 'o', 'o', 'k'], level: 'confident' },
  { word: 'TREE', emoji: '🌳', hint: 'Tall and green in the woodland!', phonics: ['t', 'r', 'e', 'e'], level: 'confident', rhymeGroup: 'ee' },
  { word: 'BEAR', emoji: '🐻', hint: 'A cuddly furry friend!', phonics: ['b', 'e', 'a', 'r'], level: 'confident' },
  { word: 'BIRD', emoji: '🐦', hint: 'Sings sweet songs in the morning!', phonics: ['b', 'i', 'r', 'd'], level: 'confident' },
  { word: 'SHIP', emoji: '⛵', hint: 'Sails across the sparkling sea!', phonics: ['s', 'h', 'i', 'p'], level: 'confident' },
  { word: 'GOLD', emoji: '✨', hint: 'Shines bright like a princess crown!', phonics: ['g', 'o', 'l', 'd'], level: 'confident' },

  // Superstar (4-5 letter exciting fairy-tale words)
  { word: 'CROWN', emoji: '👑', hint: 'A royal princess wears this!', phonics: ['c', 'r', 'o', 'w', 'n'], level: 'superstar' },
  { word: 'HEART', emoji: '💖', hint: 'Full of love and kindness!', phonics: ['h', 'e', 'a', 'r', 't'], level: 'superstar' },
  { word: 'APPLE', emoji: '🍎', hint: 'Snow White’s crunchy red fruit!', phonics: ['a', 'p', 'p', 'l', 'e'], level: 'superstar' },
  { word: 'MAGIC', emoji: '🪄', hint: 'Sparkles from a fairy wand!', phonics: ['m', 'a', 'g', 'i', 'c'], level: 'superstar' },
  { word: 'FAIRY', emoji: '🧚', hint: 'Tiny magical winged helper!', phonics: ['f', 'a', 'i', 'r', 'y'], level: 'superstar' },
  { word: 'TIARA', emoji: '👑', hint: 'A glittery princess headpiece!', phonics: ['t', 'i', 'a', 'r', 'a'], level: 'superstar' }
];

export function getWordsForDifficulty(difficulty: Difficulty): WordEntry[] {
  if (difficulty === 'gentle') {
    return WORD_BANK.filter((w) => w.level === 'gentle');
  }
  if (difficulty === 'confident') {
    // Mix of 3-letter & 4-letter words!
    return WORD_BANK.filter((w) => w.level === 'gentle' || w.level === 'confident');
  }
  return WORD_BANK.filter((w) => w.level === 'confident' || w.level === 'superstar');
}

export const SIGHT_WORDS: Record<Difficulty, string[]> = {
  gentle: ['THE', 'AND', 'CAT', 'SUN', 'BIG', 'RED', 'YES', 'FUN', 'DOG', 'HAT', 'MUM', 'DAD'],
  confident: ['THE', 'AND', 'SHE', 'YOU', 'PLAY', 'LOVE', 'SNOW', 'STAR', 'CAKE', 'BLUE', 'PINK', 'KING', 'MOON', 'JUMP', 'LOOK'],
  superstar: ['MAGIC', 'CROWN', 'SNOW', 'QUEEN', 'HAPPY', 'SHINE', 'SPARK', 'DREAM', 'HEART', 'WATER', 'LIGHT', 'SMILE']
};

export const NUMBER_WORDS: Record<number, string> = {
  0: 'zero', 1: 'one', 2: 'two', 3: 'three', 4: 'four',
  5: 'five', 6: 'six', 7: 'seven', 8: 'eight', 9: 'nine',
  10: 'ten', 11: 'eleven', 12: 'twelve', 13: 'thirteen', 14: 'fourteen',
  15: 'fifteen', 16: 'sixteen', 17: 'seventeen', 18: 'eighteen', 19: 'nineteen', 20: 'twenty'
};

export interface RhymePair {
  prompt: { word: string; emoji: string };
  match: { word: string; emoji: string };
  distractors: { word: string; emoji: string }[];
}

export const RHYME_ROUNDS: RhymePair[] = [
  {
    prompt: { word: 'CAT', emoji: '🐱' },
    match: { word: 'HAT', emoji: '👒' },
    distractors: [{ word: 'DOG', emoji: '🐶' }, { word: 'SUN', emoji: '☀️' }, { word: 'FISH', emoji: '🐠' }]
  },
  {
    prompt: { word: 'DOG', emoji: '🐶' },
    match: { word: 'FROG', emoji: '🐸' },
    distractors: [{ word: 'CAKE', emoji: '🎂' }, { word: 'STAR', emoji: '⭐' }, { word: 'CUP', emoji: '☕' }]
  },
  {
    prompt: { word: 'BEE', emoji: '🐝' },
    match: { word: 'TREE', emoji: '🌳' },
    distractors: [{ word: 'PIG', emoji: '🐷' }, { word: 'MOON', emoji: '🌙' }, { word: 'FOX', emoji: '🦊' }]
  },
  {
    prompt: { word: 'KING', emoji: '🤴' },
    match: { word: 'RING', emoji: '💍' },
    distractors: [{ word: 'DUCK', emoji: '🦆' }, { word: 'BED', emoji: '🛏️' }, { word: 'BUS', emoji: '🚌' }]
  },
  {
    prompt: { word: 'SUN', emoji: '☀️' },
    match: { word: 'BUN', emoji: '🧁' },
    distractors: [{ word: 'BEAR', emoji: '🐻' }, { word: 'ROSE', emoji: '🌹' }, { word: 'SHIP', emoji: '⛵' }]
  },
  {
    prompt: { word: 'FOX', emoji: '🦊' },
    match: { word: 'BOX', emoji: '🎁' },
    distractors: [{ word: 'BIRD', emoji: '🐦' }, { word: 'CAKE', emoji: '🎂' }, { word: 'BOOK', emoji: '📖' }]
  },
  {
    prompt: { word: 'STAR', emoji: '⭐' },
    match: { word: 'CAR', emoji: '🚗' },
    distractors: [{ word: 'FROG', emoji: '🐸' }, { word: 'HAT', emoji: '👒' }, { word: 'SNOW', emoji: '❄️' }]
  },
  {
    prompt: { word: 'CAKE', emoji: '🎂' },
    match: { word: 'SNAKE', emoji: '🐍' },
    distractors: [{ word: 'DOG', emoji: '🐶' }, { word: 'MOON', emoji: '🌙' }, { word: 'PIG', emoji: '🐷' }]
  },
  {
    prompt: { word: 'MOON', emoji: '🌙' },
    match: { word: 'SPOON', emoji: '🥄' },
    distractors: [{ word: 'CAT', emoji: '🐱' }, { word: 'TREE', emoji: '🌳' }, { word: 'ROSE', emoji: '🌹' }]
  },
  {
    prompt: { word: 'BED', emoji: '🛏️' },
    match: { word: 'RED', emoji: '❤️' },
    distractors: [{ word: 'SUN', emoji: '☀️' }, { word: 'DUCK', emoji: '🦆' }, { word: 'RING', emoji: '💍' }]
  }
];
