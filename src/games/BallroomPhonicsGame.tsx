import React, { useEffect, useMemo, useState } from 'react';
import { Difficulty } from '../types';
import { RHYME_ROUNDS, WORD_BANK } from '../data/curriculum';
import { TopBar } from '../components/TopBar';
import { PrincessAvatar } from '../components/PrincessAvatar';
import { CelebrationOverlay } from '../components/CelebrationOverlay';
import { audio, pickEncouragement, pickPraise } from '../utils/audio';

interface BallroomPhonicsGameProps {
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

interface SlipperOption {
  id: string;
  label: string;
  emoji?: string;
  subLabel?: string;
  isCorrect: boolean;
}

interface PhonicsQuestion {
  kind: 'rhyme' | 'starting-sound' | 'case-match' | 'missing-letter';
  promptTitle: string;
  promptEmoji?: string;
  promptBigText?: string;
  spokenPrompt: string;
  correctSpoken: string;
  skillLabel: string;
  options: SlipperOption[];
}

const SOUND_DESC: Record<string, string> = {
  C: 'kuh', D: 'duh', F: 'fff', S: 'sss', B: 'buh', P: 'puh',
  M: 'mmm', R: 'rrr', H: 'huh', K: 'kuh', T: 'tuh', G: 'guh'
};

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildQuestions(difficulty: Difficulty): PhonicsQuestion[] {
  const qs: PhonicsQuestion[] = [];
  const shuffledRhymes = shuffle(RHYME_ROUNDS);
  const shuffledWords = shuffle(WORD_BANK.filter((w) => w.word.length <= (difficulty === 'gentle' ? 3 : 4)));

  // Round 1: Starting sound
  const w1 = shuffledWords[0];
  const startChar = w1.word[0];
  const otherWords = shuffle(WORD_BANK.filter((w) => w.word[0] !== startChar)).slice(0, 2);
  qs.push({
    kind: 'starting-sound',
    promptTitle: `Which slipper starts with "${startChar}"?`,
    promptBigText: startChar,
    spokenPrompt: `Which glass slipper starts with the sound ${SOUND_DESC[startChar] || startChar.toLowerCase()}?`,
    correctSpoken: `${w1.word.toLowerCase()} starts with ${startChar === 'Z' ? 'zed' : startChar}!`,
    skillLabel: `Start sound ${startChar}`,
    options: shuffle([
      { id: w1.word, label: w1.word, emoji: w1.emoji, isCorrect: true },
      ...otherWords.map((o) => ({ id: o.word, label: o.word, emoji: o.emoji, isCorrect: false }))
    ])
  });

  // Round 2: Rhyming magic
  const r1 = shuffledRhymes[0];
  qs.push({
    kind: 'rhyme',
    promptTitle: `Which slipper rhymes with ${r1.prompt.word}?`,
    promptEmoji: r1.prompt.emoji,
    promptBigText: r1.prompt.word,
    spokenPrompt: `Which slipper rhymes with ${r1.prompt.word.toLowerCase()}?`,
    correctSpoken: `${r1.prompt.word.toLowerCase()} and ${r1.match.word.toLowerCase()} rhyme!`,
    skillLabel: `Rhyme ${r1.prompt.word}/${r1.match.word}`,
    options: shuffle([
      { id: r1.match.word, label: r1.match.word, emoji: r1.match.emoji, isCorrect: true },
      ...r1.distractors.slice(0, 2).map((d) => ({
        id: d.word,
        label: d.word,
        emoji: d.emoji,
        isCorrect: false
      }))
    ])
  });

  // Round 3: Uppercase to Lowercase partner
  const letters = shuffle(['B', 'D', 'E', 'F', 'G', 'H', 'M', 'N', 'Q', 'R', 'T', 'A']);
  const targetUpper = letters[0];
  const distractors = letters.slice(1, 4);
  qs.push({
    kind: 'case-match',
    promptTitle: `Find the little slipper for big ${targetUpper}!`,
    promptBigText: targetUpper,
    spokenPrompt: `Cinderella lost her matching slipper! Find the little letter ${targetUpper === 'Z' ? 'zed' : targetUpper}!`,
    correctSpoken: `Big ${targetUpper} matches little ${targetUpper}!`,
    skillLabel: `Case ${targetUpper}/${targetUpper.toLowerCase()}`,
    options: shuffle([
      { id: targetUpper, label: targetUpper.toLowerCase(), isCorrect: true },
      ...distractors.map((d) => ({ id: d, label: d.toLowerCase(), isCorrect: false }))
    ])
  });

  // Round 4: Missing first letter
  const w4 = shuffledWords[1];
  const missing = w4.word[0];
  const wrongLetters = shuffle(['B', 'C', 'D', 'F', 'G', 'H', 'M', 'P', 'R', 'S', 'T'].filter((l) => l !== missing)).slice(0, 2);
  qs.push({
    kind: 'missing-letter',
    promptTitle: `Finish the word: _ ${w4.word.slice(1)}`,
    promptEmoji: w4.emoji,
    promptBigText: `_ ${w4.word.slice(1)}`,
    spokenPrompt: `Which letter starts the word ${w4.word.toLowerCase()}?`,
    correctSpoken: `${missing} makes ${w4.word.toLowerCase()}!`,
    skillLabel: `Missing ${w4.word}`,
    options: shuffle([
      { id: missing, label: missing, isCorrect: true },
      ...wrongLetters.map((l) => ({ id: l, label: l, isCorrect: false }))
    ])
  });

  // Round 5: Another Rhyme!
  const r2 = shuffledRhymes[1];
  qs.push({
    kind: 'rhyme',
    promptTitle: `Which slipper rhymes with ${r2.prompt.word}?`,
    promptEmoji: r2.prompt.emoji,
    promptBigText: r2.prompt.word,
    spokenPrompt: `One more royal rhyme! Which slipper rhymes with ${r2.prompt.word.toLowerCase()}?`,
    correctSpoken: `${r2.prompt.word.toLowerCase()} rhymes with ${r2.match.word.toLowerCase()}!`,
    skillLabel: `Rhyme ${r2.prompt.word}/${r2.match.word}`,
    options: shuffle([
      { id: r2.match.word, label: r2.match.word, emoji: r2.match.emoji, isCorrect: true },
      ...r2.distractors.slice(0, 2).map((d) => ({
        id: d.word,
        label: d.word,
        emoji: d.emoji,
        isCorrect: false
      }))
    ])
  });

  return qs;
}

export const BallroomPhonicsGame: React.FC<BallroomPhonicsGameProps> = ({
  difficulty,
  gems,
  childName,
  equipped,
  onBack,
  onAttempt,
  onQuestComplete
}) => {
  const [sessionKey, setSessionKey] = useState(0);
  const questions = useMemo(() => buildQuestions(difficulty), [difficulty, sessionKey]);
  const [round, setRound] = useState(0);
  const [wrongIds, setWrongIds] = useState<string[]>([]);
  const [status, setStatus] = useState<'playing' | 'correct' | 'finished'>('playing');

  const q = questions[round];

  useEffect(() => {
    if (status === 'finished' || !q) return;
    setWrongIds([]);
    const t = setTimeout(() => {
      audio.speak(q.spokenPrompt, { rate: 0.92 });
    }, 350);
    return () => clearTimeout(t);
  }, [round, sessionKey, status, q]);

  const handleOption = (opt: SlipperOption) => {
    if (status !== 'playing' || !q) return;

    if (opt.isCorrect) {
      setStatus('correct');
      audio.playSuccess();
      onAttempt(true, q.skillLabel);
      audio.speak(`${pickPraise(childName)} ${q.correctSpoken}`, { rate: 0.94 });

      setTimeout(() => {
        if (round + 1 >= questions.length) {
          setStatus('finished');
          onQuestComplete(10);
        } else {
          setRound((r) => r + 1);
          setStatus('playing');
        }
      }, 1850);
    } else {
      audio.playGentleTryAgain();
      onAttempt(false, q.skillLabel);
      if (!wrongIds.includes(opt.id)) {
        setWrongIds((prev) => [...prev, opt.id]);
      }
      audio.speak(pickEncouragement(), { rate: 0.95 });
    }
  };

  const resetGame = () => {
    setRound(0);
    setStatus('playing');
    setSessionKey((k) => k + 1);
  };

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        background: 'linear-gradient(180deg, #0284c7 0%, #38bdf8 48%, #bae6fd 88%, #e0f2fe 100%)',
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      <TopBar
        title="Cinderella's Ballroom Phonics"
        gems={gems}
        roundIndex={round}
        totalRounds={questions.length}
        onBack={onBack}
        onSpeakPrompt={() => q && audio.speak(q.spokenPrompt)}
        accentColor="#0284c7"
      />

      {q && (
        <main
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'space-evenly',
            padding: '8px 18px 22px',
            gap: 16,
            minHeight: 0
          }}
        >
          {/* Cinderella + Prompt Medallion */}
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
              princess="cinderella"
              size={128}
              mood={status === 'correct' ? 'cheering' : 'happy'}
              equipped={equipped}
              onClick={() => audio.speak(q.spokenPrompt)}
            />
            <button
              onClick={() => audio.speak(q.spokenPrompt)}
              className="story-card"
              style={{
                flex: 1,
                padding: '18px 24px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 6,
                border: '4px solid #ffffff'
              }}
            >
              <div
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 'clamp(1.2rem, 2.8vw, 1.65rem)',
                  fontWeight: 700,
                  color: '#0369a1'
                }}
              >
                {q.promptTitle}
              </div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 14,
                  marginTop: 4
                }}
              >
                {q.promptEmoji && <span style={{ fontSize: '3.6rem', lineHeight: 1 }}>{q.promptEmoji}</span>}
                {q.promptBigText && (
                  <span
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontSize: 'clamp(2.4rem, 5.5vw, 3.6rem)',
                      fontWeight: 800,
                      color: '#0284c7',
                      background: '#e0f2fe',
                      padding: '4px 24px',
                      borderRadius: 20,
                      border: '3px solid #7dd3fc'
                    }}
                  >
                    {q.promptBigText}
                  </span>
                )}
              </div>
            </button>
          </div>

          {/* Glass Slipper Answer Cards */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              gap: 18,
              width: '100%',
              maxWidth: 820
            }}
          >
            {q.options.map((opt) => {
              const isWrong = wrongIds.includes(opt.id);
              const isCorrectReveal = status === 'correct' && opt.isCorrect;
              const isHint = wrongIds.length >= 1 && opt.isCorrect && status === 'playing';

              return (
                <button
                  key={opt.id}
                  onClick={() => handleOption(opt)}
                  disabled={status !== 'playing' || isWrong}
                  className={`magic-btn ${isWrong ? 'anim-wiggle' : ''} ${isHint ? 'anim-pulse-glow' : ''}`}
                  style={{
                    minWidth: 165,
                    minHeight: 150,
                    padding: '16px 22px',
                    flexDirection: 'column',
                    background: isCorrectReveal
                      ? 'linear-gradient(135deg, #4ade80, #16a34a)'
                      : isWrong
                      ? 'rgba(226,232,240,0.85)'
                      : 'linear-gradient(180deg, #ffffff 0%, #e0f2fe 100%)',
                    color: isCorrectReveal ? '#ffffff' : isWrong ? '#94a3b8' : '#0369a1',
                    border: '4px solid #ffffff',
                    opacity: isWrong ? 0.5 : 1
                  }}
                >
                  <span style={{ fontSize: '1.2rem', opacity: 0.7 }}>👠</span>
                  {opt.emoji && <span style={{ fontSize: '3.2rem', lineHeight: 1 }}>{opt.emoji}</span>}
                  <span
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontSize: opt.emoji ? '1.65rem' : '3.2rem',
                      fontWeight: 800
                    }}
                  >
                    {opt.label}
                  </span>
                </button>
              );
            })}
          </div>
        </main>
      )}

      {status === 'finished' && (
        <CelebrationOverlay
          princess="cinderella"
          gemsEarned={10}
          childName={childName}
          equipped={equipped}
          onDone={onBack}
          onPlayAgain={resetGame}
        />
      )}
    </div>
  );
};
