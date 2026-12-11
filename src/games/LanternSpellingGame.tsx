import React, { useEffect, useMemo, useState } from 'react';
import { Difficulty } from '../types';
import { getWordsForDifficulty, WordEntry } from '../data/curriculum';
import { TopBar } from '../components/TopBar';
import { PrincessAvatar } from '../components/PrincessAvatar';
import { CelebrationOverlay } from '../components/CelebrationOverlay';
import { audio, pickEncouragement, pickPraise } from '../utils/audio';

interface LanternSpellingGameProps {
  difficulty: Difficulty;
  gems: number;
  childName: string;
  equipped: {
    crown?: string;
    dress?: string;
    wand?: string;
    pet?: string;
    aura?: string;
  };
  onBack: () => void;
  onAttempt: (correct: boolean, itemLabel: string) => void;
  onQuestComplete: (gemsWon: number) => void;
}

interface LanternTile {
  id: string;
  letter: string;
  used: boolean;
}

const EXTRA_LETTERS = 'AEIOURSTLMNPDGBCFHKW';

function pickWords(difficulty: Difficulty): WordEntry[] {
  const pool = [...getWordsForDifficulty(difficulty)];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, 5);
}

function makeLanternTiles(word: string, difficulty: Difficulty): LanternTile[] {
  const letters = word.split('');
  const extraCount = difficulty === 'gentle' ? 2 : 3;
  const extras: string[] = [];
  let guard = 0;
  while (extras.length < extraCount && guard < 40) {
    guard++;
    const ch = EXTRA_LETTERS[Math.floor(Math.random() * EXTRA_LETTERS.length)];
    if (!letters.includes(ch) && !extras.includes(ch)) {
      extras.push(ch);
    }
  }
  const all = [...letters, ...extras].map((letter, idx) => ({
    id: `${word}-${idx}-${letter}`,
    letter,
    used: false
  }));
  // Shuffle
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [all[i], all[j]] = [all[j], all[i]];
  }
  return all;
}

export const LanternSpellingGame: React.FC<LanternSpellingGameProps> = ({
  difficulty,
  gems,
  childName,
  equipped,
  onBack,
  onAttempt,
  onQuestComplete
}) => {
  const [sessionKey, setSessionKey] = useState(0);
  const words = useMemo(() => pickWords(difficulty), [difficulty, sessionKey]);
  const [round, setRound] = useState(0);
  const [tiles, setTiles] = useState<LanternTile[]>([]);
  const [filled, setFilled] = useState<string[]>([]);
  const [missesOnSlot, setMissesOnSlot] = useState(0);
  const [wiggleId, setWiggleId] = useState<string | null>(null);
  const [status, setStatus] = useState<'playing' | 'correct' | 'finished'>('playing');

  const currentWord = words[round];

  useEffect(() => {
    if (status === 'finished' || !currentWord) return;
    setTiles(makeLanternTiles(currentWord.word, difficulty));
    setFilled([]);
    setMissesOnSlot(0);
    const t = setTimeout(() => {
      audio.speak(`Help Rapunzel spell the word, ${currentWord.word.toLowerCase()}! ${currentWord.hint}`, {
        rate: 0.9
      });
    }, 350);
    return () => clearTimeout(t);
  }, [round, sessionKey, currentWord, difficulty, status]);

  const speakWordPrompt = () => {
    if (!currentWord) return;
    audio.speak(`Spell ${currentWord.word.toLowerCase()}!`, { rate: 0.88 });
  };

  const handleTileTap = (tile: LanternTile) => {
    if (status !== 'playing' || tile.used || !currentWord) return;

    const expectedLetter = currentWord.word[filled.length];
    if (tile.letter === expectedLetter) {
      audio.playCountPop(filled.length + 1);
      audio.speakLetterPhonics(tile.letter);

      const nextFilled = [...filled, tile.letter];
      setFilled(nextFilled);
      setMissesOnSlot(0);
      setTiles((prev) => prev.map((t) => (t.id === tile.id ? { ...t, used: true } : t)));

      if (nextFilled.length === currentWord.word.length) {
        setStatus('correct');
        onAttempt(true, currentWord.word);
        setTimeout(() => {
          audio.playSuccess();
          audio.speak(
            `${pickPraise(childName)} You spelled ${currentWord.word.toLowerCase()}!`,
            { rate: 0.93 }
          );
        }, 320);

        setTimeout(() => {
          if (round + 1 >= words.length) {
            setStatus('finished');
            onQuestComplete(12);
          } else {
            setRound((r) => r + 1);
            setStatus('playing');
          }
        }, 2100);
      }
    } else {
      audio.playGentleTryAgain();
      onAttempt(false, currentWord.word);
      setMissesOnSlot((m) => m + 1);
      setWiggleId(tile.id);
      setTimeout(() => setWiggleId(null), 420);
      audio.speak(pickEncouragement(), { rate: 0.95 });
    }
  };

  const resetGame = () => {
    setRound(0);
    setStatus('playing');
    setSessionKey((k) => k + 1);
  };

  const nextNeededLetter = currentWord ? currentWord.word[filled.length] : '';
  const showHint = missesOnSlot >= 2 && status === 'playing';

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        background: 'linear-gradient(180deg, #1e1b4b 0%, #4c1d95 48%, #7e22ce 85%, #a855f7 100%)',
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      {/* Twinkling starry night background */}
      <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
        {Array.from({ length: 18 }).map((_, i) => (
          <div
            key={i}
            className="anim-twinkle"
            style={{
              position: 'absolute',
              left: `${(i * 19 + 5) % 95}%`,
              top: `${(i * 13 + 7) % 60}%`,
              width: i % 2 === 0 ? 6 : 4,
              height: i % 2 === 0 ? 6 : 4,
              borderRadius: '50%',
              background: '#fef08a',
              animationDelay: `${(i % 5) * 0.4}s`
            }}
          />
        ))}
      </div>

      <TopBar
        title="Rapunzel's Lantern Spelling"
        gems={gems}
        roundIndex={round}
        totalRounds={words.length}
        onBack={onBack}
        onSpeakPrompt={speakWordPrompt}
        accentColor="#7e22ce"
      />

      {currentWord && (
        <main
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '6px 18px 20px',
            gap: 12,
            position: 'relative',
            zIndex: 2,
            minHeight: 0
          }}
        >
          {/* Rapunzel + Word Picture Medallion */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 18,
              width: '100%',
              maxWidth: 780
            }}
          >
            <PrincessAvatar
              princess="rapunzel"
              size={122}
              mood={status === 'correct' ? 'cheering' : 'happy'}
              equipped={equipped}
              onClick={speakWordPrompt}
            />
            <button
              onClick={speakWordPrompt}
              className="story-card"
              style={{
                padding: '14px 28px',
                display: 'flex',
                alignItems: 'center',
                gap: 18,
                background: 'rgba(255,255,255,0.94)',
                border: '4px solid #fde047'
              }}
            >
              <span style={{ fontSize: '4rem', lineHeight: 1 }}>{currentWord.emoji}</span>
              <div style={{ textAlign: 'left' }}>
                <div
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: 'clamp(1.2rem, 2.8vw, 1.6rem)',
                    fontWeight: 700,
                    color: '#6b21a8'
                  }}
                >
                  Tap to hear the word!
                </div>
                <div style={{ fontSize: '1rem', fontWeight: 700, color: '#9333ea', marginTop: 4 }}>
                  {currentWord.hint}
                </div>
              </div>
            </button>
          </div>

          {/* Word Letter Slots (Lantern Holders) */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 12,
              flexWrap: 'wrap',
              padding: '10px 16px'
            }}
          >
            {currentWord.word.split('').map((targetChar, idx) => {
              const placedChar = filled[idx];
              const isCurrentSlot = idx === filled.length && status === 'playing';
              return (
                <div
                  key={idx}
                  className={status === 'correct' ? 'anim-cheer' : ''}
                  style={{
                    width: 'clamp(64px, 14vw, 90px)',
                    height: 'clamp(74px, 15vw, 100px)',
                    borderRadius: 22,
                    background: placedChar
                      ? 'linear-gradient(180deg, #fef08a 0%, #f59e0b 100%)'
                      : 'rgba(255,255,255,0.18)',
                    border: placedChar
                      ? '4px solid #ffffff'
                      : isCurrentSlot
                      ? '4px dashed #fde047'
                      : '3px dashed rgba(255,255,255,0.55)',
                    boxShadow: placedChar
                      ? '0 0 24px rgba(250,204,21,0.75)'
                      : 'none',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: 'var(--font-display)',
                    fontSize: 'clamp(2.2rem, 5vw, 3.1rem)',
                    fontWeight: 800,
                    color: '#78350f',
                    transition: 'all 0.25s ease'
                  }}
                >
                  {placedChar ? placedChar : isCurrentSlot && showHint ? (
                    <span style={{ color: 'rgba(254,240,138,0.55)' }}>{targetChar}</span>
                  ) : null}
                </div>
              );
            })}
          </div>

          {/* Floating Golden Lantern Letter Tiles */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              gap: 14,
              maxWidth: 780,
              paddingBottom: 6
            }}
          >
            {tiles.map((tile) => {
              const isHintTarget =
                showHint && !tile.used && tile.letter === nextNeededLetter;
              const isWiggling = wiggleId === tile.id;

              return (
                <button
                  key={tile.id}
                  onClick={() => handleTileTap(tile)}
                  disabled={tile.used || status !== 'playing'}
                  className={`magic-btn ${isWiggling ? 'anim-wiggle' : ''} ${
                    isHintTarget ? 'anim-pulse-glow' : ''
                  }`}
                  style={{
                    width: 'clamp(72px, 14vw, 94px)',
                    height: 'clamp(80px, 15vw, 102px)',
                    borderRadius: '28px 28px 20px 20px',
                    background: tile.used
                      ? 'rgba(255,255,255,0.12)'
                      : 'linear-gradient(180deg, #fef9c3 0%, #facc15 55%, #ea580c 100%)',
                    color: tile.used ? 'transparent' : '#451a03',
                    border: tile.used ? '2px solid transparent' : '4px solid #fef08a',
                    fontSize: 'clamp(2rem, 4.5vw, 2.7rem)',
                    fontWeight: 800,
                    opacity: tile.used ? 0.2 : 1,
                    boxShadow: tile.used
                      ? 'none'
                      : '0 0 22px rgba(251,191,36,0.55), 0 6px 0 #b45309'
                  }}
                >
                  {tile.letter}
                </button>
              );
            })}
          </div>
        </main>
      )}

      {status === 'finished' && (
        <CelebrationOverlay
          princess="rapunzel"
          gemsEarned={12}
          childName={childName}
          equipped={equipped}
          onDone={onBack}
          onPlayAgain={resetGame}
        />
      )}
    </div>
  );
};
