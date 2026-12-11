import React, { useEffect, useMemo, useState } from 'react';
import { Difficulty } from '../types';
import { NUMBER_WORDS, SIGHT_WORDS } from '../data/curriculum';
import { TopBar } from '../components/TopBar';
import { PrincessAvatar } from '../components/PrincessAvatar';
import { CelebrationOverlay } from '../components/CelebrationOverlay';
import { audio, pickEncouragement, pickPraise } from '../utils/audio';

interface IceCrystalPopGameProps {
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

interface CrystalOption {
  id: string;
  text: string;
  isCorrect: boolean;
  floatDelay: number;
}

interface FrozenRound {
  kind: 'number' | 'sum' | 'word';
  bannerText: string;
  spokenPrompt: string;
  skillLabel: string;
  crystals: CrystalOption[];
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function generateFrozenRounds(difficulty: Difficulty): FrozenRound[] {
  const rounds: FrozenRound[] = [];
  const words = shuffle(SIGHT_WORDS[difficulty]);

  // 1. Number pop (up to 20)
  const numMin = difficulty === 'gentle' ? 3 : 11;
  const numMax = difficulty === 'gentle' ? 10 : 20;
  const targetNum = numMin + Math.floor(Math.random() * (numMax - numMin + 1));
  const numDistractors = shuffle(
    Array.from({ length: numMax - numMin + 1 }, (_, i) => numMin + i).filter((n) => n !== targetNum)
  ).slice(0, 3);

  rounds.push({
    kind: 'number',
    bannerText: `Pop the number ${NUMBER_WORDS[targetNum].toUpperCase()}!`,
    spokenPrompt: `Pop the ice crystal with the number ${NUMBER_WORDS[targetNum]}!`,
    skillLabel: `Number ${targetNum}`,
    crystals: shuffle([targetNum, ...numDistractors]).map((n, idx) => ({
      id: `n-${n}`,
      text: String(n),
      isCorrect: n === targetNum,
      floatDelay: idx * 0.35
    }))
  });

  // 2. Sight Word pop
  const targetWord1 = words[0];
  rounds.push({
    kind: 'word',
    bannerText: `Pop the word "${targetWord1}"!`,
    spokenPrompt: `Pop the snowflake crystal that says, ${targetWord1.toLowerCase()}!`,
    skillLabel: `Word ${targetWord1}`,
    crystals: shuffle([targetWord1, words[1], words[2], words[3]]).map((w, idx) => ({
      id: `w1-${w}`,
      text: w,
      isCorrect: w === targetWord1,
      floatDelay: idx * 0.4
    }))
  });

  // 3. Frozen Sum pop
  const sumTarget = difficulty === 'gentle' ? 5 : difficulty === 'confident' ? 8 : 12;
  const a1 = Math.floor(sumTarget / 2);
  const b1 = sumTarget - a1;
  const sumOptions = [
    { text: `${a1} + ${b1}`, isCorrect: true },
    { text: `${a1 + 1} + ${b1 + 1}`, isCorrect: false },
    { text: `${Math.max(1, a1 - 1)} + ${b1}`, isCorrect: false },
    { text: `${a1 + 2} + ${Math.max(1, b1 - 1)}`, isCorrect: false }
  ];
  rounds.push({
    kind: 'sum',
    bannerText: `Pop the sum that makes ${sumTarget}!`,
    spokenPrompt: `Pop the ice crystal that equals ${sumTarget}!`,
    skillLabel: `Sum makes ${sumTarget}`,
    crystals: shuffle(sumOptions).map((s, idx) => ({
      id: `s1-${idx}`,
      text: s.text,
      isCorrect: s.isCorrect,
      floatDelay: idx * 0.3
    }))
  });

  // 4. Sight Word pop #2
  const targetWord2 = words[4];
  rounds.push({
    kind: 'word',
    bannerText: `Pop the word "${targetWord2}"!`,
    spokenPrompt: `Can you pop the crystal that says, ${targetWord2.toLowerCase()}?`,
    skillLabel: `Word ${targetWord2}`,
    crystals: shuffle([targetWord2, words[5], words[6], words[7]]).map((w, idx) => ({
      id: `w2-${w}`,
      text: w,
      isCorrect: w === targetWord2,
      floatDelay: idx * 0.35
    }))
  });

  // 5. Frozen Sum or Number #2
  const sumTarget2 = difficulty === 'gentle' ? 6 : difficulty === 'confident' ? 10 : 14;
  const a2 = 4;
  const b2 = sumTarget2 - a2;
  const sumOptions2 = [
    { text: `${a2} + ${b2}`, isCorrect: true },
    { text: `${a2 + 2} + ${b2}`, isCorrect: false },
    { text: `${a2 - 1} + ${b2}`, isCorrect: false },
    { text: `${a2} + ${Math.max(1, b2 - 2)}`, isCorrect: false }
  ];
  rounds.push({
    kind: 'sum',
    bannerText: `Pop the sum that makes ${sumTarget2}!`,
    spokenPrompt: `Last icy crystal! Pop the sum that makes ${sumTarget2}!`,
    skillLabel: `Sum makes ${sumTarget2}`,
    crystals: shuffle(sumOptions2).map((s, idx) => ({
      id: `s2-${idx}`,
      text: s.text,
      isCorrect: s.isCorrect,
      floatDelay: idx * 0.32
    }))
  });

  return rounds;
}

export const IceCrystalPopGame: React.FC<IceCrystalPopGameProps> = ({
  difficulty,
  gems,
  childName,
  equipped,
  onBack,
  onAttempt,
  onQuestComplete
}) => {
  const [sessionKey, setSessionKey] = useState(0);
  const rounds = useMemo(() => generateFrozenRounds(difficulty), [difficulty, sessionKey]);
  const [round, setRound] = useState(0);
  const [poppedWrong, setPoppedWrong] = useState<string[]>([]);
  const [burstId, setBurstId] = useState<string | null>(null);
  const [status, setStatus] = useState<'playing' | 'correct' | 'finished'>('playing');

  const current = rounds[round];

  useEffect(() => {
    if (status === 'finished' || !current) return;
    setPoppedWrong([]);
    setBurstId(null);
    const t = setTimeout(() => {
      audio.speak(current.spokenPrompt, { rate: 0.92 });
    }, 350);
    return () => clearTimeout(t);
  }, [round, sessionKey, status, current]);

  const handleCrystalTap = (c: CrystalOption) => {
    if (status !== 'playing' || !current) return;

    if (c.isCorrect) {
      setStatus('correct');
      setBurstId(c.id);
      audio.playCrystalPop();
      setTimeout(() => audio.playSuccess(), 120);
      onAttempt(true, current.skillLabel);
      audio.speak(`${pickPraise(childName)} You popped ${c.text}!`, { rate: 0.95 });

      setTimeout(() => {
        if (round + 1 >= rounds.length) {
          setStatus('finished');
          onQuestComplete(12);
        } else {
          setRound((r) => r + 1);
          setStatus('playing');
        }
      }, 1750);
    } else {
      audio.playGentleTryAgain();
      onAttempt(false, current.skillLabel);
      if (!poppedWrong.includes(c.id)) {
        setPoppedWrong((prev) => [...prev, c.id]);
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
        background: 'linear-gradient(180deg, #0f172a 0%, #164e63 38%, #0891b2 76%, #67e8f9 100%)',
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      {/* Aurora shimmer glow */}
      <div
        style={{
          position: 'absolute',
          top: -60,
          left: '-10%',
          right: '-10%',
          height: 240,
          background:
            'radial-gradient(ellipse at 30% 40%, rgba(52,211,153,0.35), transparent 60%), radial-gradient(ellipse at 70% 30%, rgba(168,85,247,0.35), transparent 60%)',
          pointerEvents: 'none'
        }}
      />

      <TopBar
        title="Elsa's Ice Crystal Pop"
        gems={gems}
        roundIndex={round}
        totalRounds={rounds.length}
        onBack={onBack}
        onSpeakPrompt={() => current && audio.speak(current.spokenPrompt)}
        accentColor="#0891b2"
      />

      {current && (
        <main
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '6px 18px 22px',
            position: 'relative',
            zIndex: 2,
            minHeight: 0
          }}
        >
          {/* Elsa + Quest Prompt */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 16,
              width: '100%',
              maxWidth: 780
            }}
          >
            <PrincessAvatar
              princess="elsa"
              size={122}
              mood={status === 'correct' ? 'cheering' : 'happy'}
              equipped={equipped}
              onClick={() => audio.speak(current.spokenPrompt)}
            />
            <button
              onClick={() => audio.speak(current.spokenPrompt)}
              className="story-card"
              style={{
                flex: 1,
                padding: '18px 24px',
                background: 'rgba(236, 254, 255, 0.94)',
                border: '4px solid #67e8f9'
              }}
            >
              <div
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 'clamp(1.35rem, 3.4vw, 2.1rem)',
                  fontWeight: 800,
                  color: '#0e7490'
                }}
              >
                ❄️ {current.bannerText}
              </div>
              <div style={{ fontSize: '0.98rem', fontWeight: 700, color: '#0891b2', marginTop: 4 }}>
                Tap the right glowing crystal to pop it!
              </div>
            </button>
          </div>

          {/* Floating Ice Crystals Field */}
          <div
            style={{
              flex: 1,
              width: '100%',
              maxWidth: 840,
              display: 'grid',
              gridTemplateColumns: 'repeat(2, minmax(135px, 230px))',
              alignContent: 'center',
              justifyContent: 'center',
              gap: 24
            }}
          >
            {current.crystals.map((c) => {
              const isWrong = poppedWrong.includes(c.id);
              const isPoppedSuccess = burstId === c.id;
              const isHint = poppedWrong.length >= 2 && c.isCorrect && status === 'playing';

              return (
                <button
                  key={c.id}
                  onClick={() => handleCrystalTap(c)}
                  disabled={status !== 'playing' || isWrong}
                  className={`magic-btn ${!isWrong && !isPoppedSuccess ? 'anim-float' : ''} ${
                    isWrong ? 'anim-wiggle' : ''
                  } ${isHint ? 'anim-pulse-glow' : ''}`}
                  style={{
                    height: 'clamp(112px, 21vh, 148px)',
                    borderRadius: 34,
                    animationDelay: `${c.floatDelay}s`,
                    background: isPoppedSuccess
                      ? 'radial-gradient(circle, #fef08a 0%, #38bdf8 100%)'
                      : isWrong
                      ? 'rgba(148,163,184,0.35)'
                      : 'linear-gradient(145deg, rgba(255,255,255,0.94) 0%, rgba(186,230,253,0.92) 55%, rgba(56,189,248,0.92) 100%)',
                    border: '4px solid #ffffff',
                    color: isWrong ? '#cbd5e1' : '#0c4a6e',
                    fontSize: 'clamp(1.9rem, 4.5vw, 2.7rem)',
                    fontWeight: 900,
                    boxShadow: isPoppedSuccess
                      ? '0 0 38px #fef08a'
                      : '0 0 24px rgba(103,232,249,0.55), 0 8px 0 rgba(12,74,110,0.3)',
                    opacity: isWrong ? 0.45 : 1,
                    transform: isPoppedSuccess ? 'scale(1.14)' : undefined
                  }}
                >
                  {isPoppedSuccess ? (
                    <span>✨❄️✨</span>
                  ) : (
                    <>
                      <span style={{ fontSize: '1.5rem' }}>❄️</span>
                      <span>{c.text}</span>
                    </>
                  )}
                </button>
              );
            })}
          </div>
        </main>
      )}

      {status === 'finished' && (
        <CelebrationOverlay
          princess="elsa"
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
