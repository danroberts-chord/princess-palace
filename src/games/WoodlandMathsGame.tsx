import React, { useEffect, useMemo, useState } from 'react';
import { Difficulty } from '../types';
import { TopBar } from '../components/TopBar';
import { PrincessAvatar } from '../components/PrincessAvatar';
import { CelebrationOverlay } from '../components/CelebrationOverlay';
import { audio, pickEncouragement, pickPraise } from '../utils/audio';

interface WoodlandMathsGameProps {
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

interface MathsQuestion {
  kind: 'count' | 'add' | 'sub';
  a: number;
  b: number;
  answer: number;
  emoji: string;
  emoji2: string;
  itemWord: string;
  choices: number[];
  spokenPrompt: string;
  label: string;
}

const WOODLAND_THEMES = [
  { emoji: '🍎', emoji2: '🍏', word: 'apples' },
  { emoji: '🍓', emoji2: '🫐', word: 'berries' },
  { emoji: '🧁', emoji2: '🍰', word: 'cupcakes' },
  { emoji: '🌸', emoji2: '🌼', word: 'flowers' },
  { emoji: '🦋', emoji2: '🐝', word: 'woodland friends' }
];

function buildChoices(answer: number, maxVal: number): number[] {
  const set = new Set<number>([answer]);
  const offsets = [-3, -2, -1, 1, 2, 3, 4, -4];
  let guard = 0;
  while (set.size < 4 && guard < 40) {
    guard++;
    const off = offsets[Math.floor(Math.random() * offsets.length)];
    const candidate = answer + off;
    if (candidate >= 1 && candidate <= Math.max(maxVal + 3, 20)) {
      set.add(candidate);
    }
  }
  return Array.from(set).sort((x, y) => x - y);
}

function generateQuestions(difficulty: Difficulty): MathsQuestion[] {
  const qs: MathsQuestion[] = [];
  const types: ('count' | 'add' | 'sub')[] =
    difficulty === 'gentle'
      ? ['count', 'count', 'add', 'count', 'add']
      : ['count', 'add', 'sub', 'add', 'sub'];

  types.forEach((kind, idx) => {
    const theme = WOODLAND_THEMES[idx % WOODLAND_THEMES.length];

    if (kind === 'count') {
      const minC = difficulty === 'gentle' ? 4 : difficulty === 'confident' ? 10 : 12;
      const maxC = difficulty === 'gentle' ? 10 : 18;
      const a = minC + Math.floor(Math.random() * (maxC - minC + 1));
      qs.push({
        kind,
        a,
        b: 0,
        answer: a,
        emoji: theme.emoji,
        emoji2: theme.emoji2,
        itemWord: theme.word,
        choices: buildChoices(a, 20),
        spokenPrompt: `How many ${theme.word} can you count? You can tap each one to count aloud!`,
        label: `Count ${a}`
      });
    } else if (kind === 'add') {
      const maxSingle = difficulty === 'gentle' ? 4 : difficulty === 'confident' ? 6 : 9;
      const a = 2 + Math.floor(Math.random() * (maxSingle - 1));
      const b = 1 + Math.floor(Math.random() * Math.min(maxSingle, difficulty === 'gentle' ? 3 : 6));
      const ans = a + b;
      qs.push({
        kind,
        a,
        b,
        answer: ans,
        emoji: theme.emoji,
        emoji2: theme.emoji2,
        itemWord: theme.word,
        choices: buildChoices(ans, 20),
        spokenPrompt: `What is ${a} add ${b}? Tap the ${theme.word} if you want to count them!`,
        label: `${a} + ${b} = ${ans}`
      });
    } else {
      const maxStart = difficulty === 'confident' ? 10 : 15;
      const a = 5 + Math.floor(Math.random() * (maxStart - 4));
      const b = 1 + Math.floor(Math.random() * Math.min(a - 2, difficulty === 'confident' ? 4 : 6));
      const ans = a - b;
      qs.push({
        kind,
        a,
        b,
        answer: ans,
        emoji: theme.emoji,
        emoji2: theme.emoji2,
        itemWord: theme.word,
        choices: buildChoices(ans, 18),
        spokenPrompt: `Snow White had ${a} ${theme.word}, and a cheeky squirrel ate ${b}! How many are left? What is ${a} take away ${b}?`,
        label: `${a} - ${b} = ${ans}`
      });
    }
  });
  return qs;
}

export const WoodlandMathsGame: React.FC<WoodlandMathsGameProps> = ({
  difficulty,
  gems,
  childName,
  equipped,
  onBack,
  onAttempt,
  onQuestComplete
}) => {
  const [sessionKey, setSessionKey] = useState(0);
  const questions = useMemo(() => generateQuestions(difficulty), [difficulty, sessionKey]);
  const [round, setRound] = useState(0);
  const [tappedIndices, setTappedIndices] = useState<number[]>([]);
  const [wrongChoices, setWrongChoices] = useState<number[]>([]);
  const [status, setStatus] = useState<'playing' | 'correct' | 'finished'>('playing');

  const q = questions[round];

  useEffect(() => {
    if (status === 'finished' || !q) return;
    setTappedIndices([]);
    setWrongChoices([]);
    const timer = setTimeout(() => {
      audio.speak(q.spokenPrompt, { rate: 0.92 });
    }, 350);
    return () => clearTimeout(timer);
  }, [round, sessionKey, status, q]);

  const handleTapItem = (idx: number) => {
    if (status !== 'playing') return;
    if (tappedIndices.includes(idx)) {
      audio.playTap();
      return;
    }
    const next = [...tappedIndices, idx];
    setTappedIndices(next);
    audio.playCountPop(next.length - 1);
    audio.speak(String(next.length), { rate: 1.05, pitch: 1.16 });
  };

  const handleChoice = (choice: number) => {
    if (status !== 'playing' || !q) return;

    if (choice === q.answer) {
      setStatus('correct');
      audio.playSuccess();
      onAttempt(true, q.label);
      const praise = pickPraise(childName);
      const summary =
        q.kind === 'add'
          ? `${praise} ${q.a} add ${q.b} equals ${q.answer}!`
          : q.kind === 'sub'
          ? `${praise} ${q.a} take away ${q.b} equals ${q.answer}!`
          : `${praise} There are ${q.answer} ${q.itemWord}!`;
      audio.speak(summary, { rate: 0.94 });

      setTimeout(() => {
        if (round + 1 >= questions.length) {
          setStatus('finished');
          onQuestComplete(10);
        } else {
          setRound((r) => r + 1);
          setStatus('playing');
        }
      }, 1750);
    } else {
      audio.playGentleTryAgain();
      onAttempt(false, q.label);
      if (!wrongChoices.includes(choice)) {
        setWrongChoices((prev) => [...prev, choice]);
      }
      audio.speak(pickEncouragement(), { rate: 0.95 });
    }
  };

  const resetGame = () => {
    setRound(0);
    setStatus('playing');
    setSessionKey((k) => k + 1);
  };

  const showHint = wrongChoices.length >= 2;

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        background: 'linear-gradient(180deg, #38bdf8 0%, #7dd3fc 36%, #86efac 72%, #22c55e 100%)',
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      <TopBar
        title="Snow White's Woodland Maths"
        gems={gems}
        roundIndex={round}
        totalRounds={questions.length}
        onBack={onBack}
        onSpeakPrompt={() => q && audio.speak(q.spokenPrompt)}
        accentColor="#e11d48"
      />

      {q && (
        <main
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '6px 18px 18px',
            gap: 12,
            minHeight: 0
          }}
        >
          {/* Top Story Banner + Snow White */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 14,
              width: '100%',
              maxWidth: 860
            }}
          >
            <PrincessAvatar
              princess="snowwhite"
              size={112}
              mood={status === 'correct' ? 'cheering' : 'happy'}
              equipped={equipped}
              onClick={() => audio.speak(q.spokenPrompt)}
            />
            <div
              className="story-card"
              style={{
                flex: 1,
                padding: '14px 20px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                minHeight: 88
              }}
            >
              {q.kind === 'count' ? (
                <div
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: 'clamp(1.25rem, 3vw, 1.85rem)',
                    fontWeight: 700,
                    color: '#be123c',
                    textAlign: 'center'
                  }}
                >
                  Tap to count the {q.itemWord}!
                  {tappedIndices.length > 0 && (
                    <span
                      style={{
                        marginLeft: 12,
                        background: '#fef08a',
                        color: '#92400e',
                        padding: '4px 14px',
                        borderRadius: 999
                      }}
                    >
                      Counted: {tappedIndices.length}
                    </span>
                  )}
                </div>
              ) : (
                <div
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: 'clamp(1.9rem, 4.5vw, 2.8rem)',
                    fontWeight: 800,
                    color: '#be123c',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 14
                  }}
                >
                  <span>{q.a}</span>
                  <span style={{ color: '#0284c7' }}>{q.kind === 'add' ? '+' : '−'}</span>
                  <span>{q.b}</span>
                  <span>=</span>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      minWidth: 64,
                      height: 58,
                      borderRadius: 16,
                      background: status === 'correct' ? '#bbf7d0' : '#fef08a',
                      color: status === 'correct' ? '#166534' : '#92400e',
                      padding: '0 14px',
                      border: '3px dashed #f59e0b'
                    }}
                  >
                    {status === 'correct' ? q.answer : '?'}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Interactive Countable Woodland Board */}
          <div
            className="story-card"
            style={{
              width: '100%',
              maxWidth: 860,
              flex: 1,
              minHeight: 140,
              padding: '16px 20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexWrap: 'wrap',
              gap: q.kind === 'add' ? 18 : 10,
              background: 'rgba(255,255,255,0.9)'
            }}
          >
            {q.kind === 'count' && (
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'center',
                  gap: 12,
                  maxWidth: 740
                }}
              >
                {Array.from({ length: q.a }).map((_, idx) => {
                  const tappedOrder = tappedIndices.indexOf(idx);
                  const isTapped = tappedOrder !== -1;
                  return (
                    <button
                      key={idx}
                      onClick={() => handleTapItem(idx)}
                      style={{
                        position: 'relative',
                        width: 68,
                        height: 68,
                        borderRadius: 20,
                        background: isTapped
                          ? 'linear-gradient(135deg, #fef08a, #fde047)'
                          : 'linear-gradient(135deg, #fff1f2, #ffe4e6)',
                        border: isTapped ? '3px solid #f59e0b' : '3px solid #fda4af',
                        fontSize: '2.35rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        transform: isTapped ? 'scale(1.08)' : 'scale(1)',
                        transition: 'transform 0.16s ease'
                      }}
                    >
                      <span>{q.emoji}</span>
                      {isTapped && (
                        <span
                          style={{
                            position: 'absolute',
                            top: -8,
                            right: -8,
                            background: '#e11d48',
                            color: '#ffffff',
                            borderRadius: 999,
                            minWidth: 26,
                            height: 26,
                            fontSize: '0.9rem',
                            fontWeight: 900,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            border: '2px solid #ffffff'
                          }}
                        >
                          {tappedOrder + 1}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            {q.kind === 'add' && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexWrap: 'wrap',
                  gap: 18,
                  width: '100%'
                }}
              >
                {/* Basket A */}
                <div
                  style={{
                    background: '#fff1f2',
                    border: '3px solid #fda4af',
                    borderRadius: 22,
                    padding: 12,
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: 8,
                    justifyContent: 'center',
                    maxWidth: 320
                  }}
                >
                  {Array.from({ length: q.a }).map((_, idx) => {
                    const order = tappedIndices.indexOf(idx);
                    return (
                      <button
                        key={`a-${idx}`}
                        onClick={() => handleTapItem(idx)}
                        style={{
                          position: 'relative',
                          width: 58,
                          height: 58,
                          borderRadius: 16,
                          background: order !== -1 ? '#fef08a' : '#ffffff',
                          border: '2px solid #fb7185',
                          fontSize: '2rem',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}
                      >
                        {q.emoji}
                        {order !== -1 && (
                          <span
                            style={{
                              position: 'absolute',
                              top: -6,
                              right: -6,
                              background: '#e11d48',
                              color: '#fff',
                              borderRadius: 999,
                              width: 22,
                              height: 22,
                              fontSize: '0.8rem',
                              fontWeight: 900,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center'
                            }}
                          >
                            {order + 1}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                <div style={{ fontSize: '2.6rem', fontWeight: 900, color: '#0284c7' }}>+</div>

                {/* Basket B */}
                <div
                  style={{
                    background: '#f0fdf4',
                    border: '3px solid #86efac',
                    borderRadius: 22,
                    padding: 12,
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: 8,
                    justifyContent: 'center',
                    maxWidth: 320
                  }}
                >
                  {Array.from({ length: q.b }).map((_, idx) => {
                    const globalIdx = 100 + idx;
                    const order = tappedIndices.indexOf(globalIdx);
                    return (
                      <button
                        key={`b-${idx}`}
                        onClick={() => handleTapItem(globalIdx)}
                        style={{
                          position: 'relative',
                          width: 58,
                          height: 58,
                          borderRadius: 16,
                          background: order !== -1 ? '#fef08a' : '#ffffff',
                          border: '2px solid #4ade80',
                          fontSize: '2rem',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}
                      >
                        {q.emoji2}
                        {order !== -1 && (
                          <span
                            style={{
                              position: 'absolute',
                              top: -6,
                              right: -6,
                              background: '#16a34a',
                              color: '#fff',
                              borderRadius: 999,
                              width: 22,
                              height: 22,
                              fontSize: '0.8rem',
                              fontWeight: 900,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center'
                            }}
                          >
                            {order + 1}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {q.kind === 'sub' && (
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'center',
                  gap: 12,
                  maxWidth: 740
                }}
              >
                {Array.from({ length: q.a }).map((_, idx) => {
                  const eaten = idx >= q.answer;
                  const order = tappedIndices.indexOf(idx);
                  return (
                    <button
                      key={idx}
                      onClick={() => !eaten && handleTapItem(idx)}
                      style={{
                        position: 'relative',
                        width: 66,
                        height: 66,
                        borderRadius: 18,
                        background: eaten
                          ? '#f1f5f9'
                          : order !== -1
                          ? '#fef08a'
                          : '#fff1f2',
                        border: eaten ? '3px dashed #cbd5e1' : '3px solid #fb7185',
                        fontSize: '2.2rem',
                        opacity: eaten ? 0.5 : 1,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      <span style={{ filter: eaten ? 'grayscale(0.9)' : 'none' }}>{q.emoji}</span>
                      {eaten && (
                        <span
                          style={{
                            position: 'absolute',
                            fontSize: '1.7rem',
                            color: '#ef4444',
                            fontWeight: 900
                          }}
                        >
                          🐿️
                        </span>
                      )}
                      {!eaten && order !== -1 && (
                        <span
                          style={{
                            position: 'absolute',
                            top: -7,
                            right: -7,
                            background: '#e11d48',
                            color: '#ffffff',
                            borderRadius: 999,
                            width: 24,
                            height: 24,
                            fontSize: '0.85rem',
                            fontWeight: 900,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}
                        >
                          {order + 1}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* 4 Big Chunky Answer Buttons */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(4, minmax(76px, 160px))',
              gap: 14,
              width: '100%',
              justifyContent: 'center'
            }}
          >
            {q.choices.map((num) => {
              const isWrong = wrongChoices.includes(num);
              const isCorrectReveal = status === 'correct' && num === q.answer;
              const isHinted = showHint && num === q.answer && status === 'playing';

              return (
                <button
                  key={num}
                  onClick={() => handleChoice(num)}
                  disabled={status !== 'playing' || isWrong}
                  className={`magic-btn ${isWrong ? 'anim-wiggle' : ''} ${isHinted ? 'anim-pulse-glow' : ''}`}
                  style={{
                    height: 80,
                    fontSize: 'clamp(1.9rem, 4.5vw, 2.5rem)',
                    background: isCorrectReveal
                      ? 'linear-gradient(135deg, #4ade80, #16a34a)'
                      : isWrong
                      ? '#e2e8f0'
                      : 'linear-gradient(135deg, #fb7185, #e11d48)',
                    color: isWrong ? '#94a3b8' : '#ffffff',
                    border: '4px solid #ffffff',
                    opacity: isWrong ? 0.55 : 1
                  }}
                >
                  {num}
                </button>
              );
            })}
          </div>
        </main>
      )}

      {status === 'finished' && (
        <CelebrationOverlay
          princess="snowwhite"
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
