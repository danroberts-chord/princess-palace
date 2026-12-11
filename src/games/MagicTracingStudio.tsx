import React, { useCallback, useEffect, useRef, useState } from 'react';
import { TopBar } from '../components/TopBar';
import { PrincessAvatar } from '../components/PrincessAvatar';
import { PrincessId } from '../types';
import { audio, pickPraise } from '../utils/audio';
import { NUMBER_WORDS } from '../data/curriculum';

interface MagicTracingStudioProps {
  gems: number;
  childName: string;
  activePrincess: PrincessId;
  equipped: {
    crown?: string;
    dress?: string;
    wand?: string;
    pet?: string;
    aura?: string;
  };
  onBack: () => void;
  onTraceComplete: (itemLabel: string, gemsEarned: number) => void;
}

type TraceMode = 'upper' | 'lower' | 'numbers' | 'shapes';

interface Checkpoint {
  x: number;
  y: number;
  hit: boolean;
}

interface SparkleParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
  size: number;
}

const UPPER_LIST = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const LOWER_LIST = 'abcdefghijklmnopqrstuvwxyz'.split('');
const NUMBER_LIST = Array.from({ length: 21 }, (_, i) => String(i));
const SHAPE_LIST = ['Star', 'Heart', 'Circle', 'Triangle', 'Diamond'];

const WAND_THEMES = [
  { id: 'rainbow', label: '🌈', colors: ['#f43f5e', '#facc15', '#34d399', '#38bdf8', '#a855f7'] },
  { id: 'pink', label: '💖', colors: ['#f472b6', '#ec4899', '#fb7185', '#fde047'] },
  { id: 'ice', label: '❄️', colors: ['#38bdf8', '#22d3ee', '#818cf8', '#e0f2fe'] },
  { id: 'gold', label: '✨', colors: ['#fbbf24', '#f59e0b', '#fef08a', '#fb923c'] }
];

function drawShapePath(ctx: CanvasRenderingContext2D, shape: string, cx: number, cy: number, r: number) {
  ctx.beginPath();
  if (shape === 'Circle') {
    ctx.arc(cx, cy, r * 0.85, 0, Math.PI * 2);
  } else if (shape === 'Triangle') {
    ctx.moveTo(cx, cy - r * 0.88);
    ctx.lineTo(cx + r * 0.88, cy + r * 0.72);
    ctx.lineTo(cx - r * 0.88, cy + r * 0.72);
    ctx.closePath();
  } else if (shape === 'Diamond') {
    ctx.moveTo(cx, cy - r * 0.92);
    ctx.lineTo(cx + r * 0.72, cy);
    ctx.lineTo(cx, cy + r * 0.92);
    ctx.lineTo(cx - r * 0.72, cy);
    ctx.closePath();
  } else if (shape === 'Star') {
    const spikes = 5;
    const outerR = r * 0.92;
    const innerR = r * 0.42;
    for (let i = 0; i < spikes * 2; i++) {
      const rad = i % 2 === 0 ? outerR : innerR;
      const angle = (i * Math.PI) / spikes - Math.PI / 2;
      const x = cx + Math.cos(angle) * rad;
      const y = cy + Math.sin(angle) * rad;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
  } else if (shape === 'Heart') {
    const s = r * 0.95;
    ctx.moveTo(cx, cy + s * 0.72);
    ctx.bezierCurveTo(cx - s * 1.15, cy + s * 0.05, cx - s * 0.95, cy - s * 0.85, cx, cy - s * 0.32);
    ctx.bezierCurveTo(cx + s * 0.95, cy - s * 0.85, cx + s * 1.15, cy + s * 0.05, cx, cy + s * 0.72);
    ctx.closePath();
  }
}

export const MagicTracingStudio: React.FC<MagicTracingStudioProps> = ({
  gems,
  childName,
  activePrincess,
  equipped,
  onBack,
  onTraceComplete
}) => {
  const [mode, setMode] = useState<TraceMode>('upper');
  const [itemIndex, setItemIndex] = useState(0);
  const [wandThemeIdx, setWandThemeIdx] = useState(0);
  const [progressPct, setProgressPct] = useState(0);
  const [completed, setCompleted] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const guideCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const checkpointsRef = useRef<Checkpoint[]>([]);
  const particlesRef = useRef<SparkleParticle[]>([]);
  const isDrawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const hueStepRef = useRef(0);
  const lastNoteTimeRef = useRef(0);
  const completedRef = useRef(false);

  const items =
    mode === 'upper'
      ? UPPER_LIST
      : mode === 'lower'
      ? LOWER_LIST
      : mode === 'numbers'
      ? NUMBER_LIST
      : SHAPE_LIST;
  const currentItem = items[itemIndex] || items[0];

  const speakCurrentItem = useCallback(
    (isCelebrate = false) => {
      if (mode === 'upper' || mode === 'lower') {
        const spokenName = currentItem.toUpperCase() === 'Z' ? 'zed' : currentItem.toUpperCase();
        if (isCelebrate) {
          audio.speak(`${pickPraise(childName)} That is the letter ${spokenName}!`, { rate: 0.92 });
        } else {
          audio.speak(`Use your magic wand to trace the letter ${spokenName}!`, { rate: 0.92 });
        }
      } else if (mode === 'numbers') {
        const n = Number(currentItem);
        const word = NUMBER_WORDS[n] || currentItem;
        if (isCelebrate) {
          audio.speak(`${pickPraise(childName)} You traced number ${word}!`, { rate: 0.92 });
        } else {
          audio.speak(`Trace the number ${word} with your magic wand!`, { rate: 0.92 });
        }
      } else {
        if (isCelebrate) {
          audio.speak(`${pickPraise(childName)} What a sparkly ${currentItem.toLowerCase()}!`, { rate: 0.92 });
        } else {
          audio.speak(`Trace the magic ${currentItem.toLowerCase()}!`, { rate: 0.92 });
        }
      }
    },
    [mode, currentItem, childName]
  );

  const initBoard = useCallback(() => {
    const canvas = canvasRef.current;
    const guide = guideCanvasRef.current;
    if (!canvas || !guide) return;

    const rect = canvas.getBoundingClientRect();
    const w = Math.max(300, Math.round(rect.width));
    const h = Math.max(260, Math.round(rect.height));

    canvas.width = w;
    canvas.height = h;
    guide.width = w;
    guide.height = h;

    const gctx = guide.getContext('2d');
    const dctx = canvas.getContext('2d');
    if (!gctx || !dctx) return;

    dctx.clearRect(0, 0, w, h);
    gctx.clearRect(0, 0, w, h);

    // Draw clean dotted guide + sample target checkpoints on an offscreen canvas
    const off = document.createElement('canvas');
    off.width = w;
    off.height = h;
    const octx = off.getContext('2d');
    if (!octx) return;

    const cx = w / 2;
    const cy = h / 2;
    const minDim = Math.min(w, h);

    if (mode === 'shapes') {
      const r = minDim * 0.36;
      // Guide outline
      gctx.save();
      gctx.strokeStyle = 'rgba(147, 51, 234, 0.22)';
      gctx.lineWidth = Math.max(24, minDim * 0.085);
      gctx.lineJoin = 'round';
      gctx.lineCap = 'round';
      drawShapePath(gctx, currentItem, cx, cy, r);
      gctx.stroke();

      gctx.strokeStyle = '#9333ea';
      gctx.lineWidth = 4;
      gctx.setLineDash([12, 12]);
      drawShapePath(gctx, currentItem, cx, cy, r);
      gctx.stroke();
      gctx.restore();

      // Offscreen mask for checkpoint sampling
      octx.strokeStyle = '#000';
      octx.lineWidth = 14;
      octx.lineJoin = 'round';
      drawShapePath(octx, currentItem, cx, cy, r);
      octx.stroke();
    } else {
      const fontSize = currentItem.length > 1 ? minDim * 0.62 : minDim * 0.76;
      const fontStr = `800 ${fontSize}px Fredoka, Nunito, "Segoe UI Rounded", sans-serif`;

      gctx.save();
      gctx.font = fontStr;
      gctx.textAlign = 'center';
      gctx.textBaseline = 'middle';

      // Soft wide pastel track
      gctx.fillStyle = 'rgba(168, 85, 247, 0.16)';
      gctx.fillText(currentItem, cx, cy + fontSize * 0.04);

      // Dashed outline guide
      gctx.strokeStyle = '#a855f7';
      gctx.lineWidth = 3.5;
      gctx.setLineDash([10, 10]);
      gctx.strokeText(currentItem, cx, cy + fontSize * 0.04);
      gctx.restore();

      // Offscreen solid fill for accurate checkpoint sampling
      octx.font = fontStr;
      octx.textAlign = 'center';
      octx.textBaseline = 'middle';
      octx.fillStyle = '#000';
      octx.fillText(currentItem, cx, cy + fontSize * 0.04);
    }

    // Sample a clean grid of checkpoints inside the shape/glyph
    const imgData = octx.getImageData(0, 0, w, h).data;
    const step = Math.max(18, Math.round(minDim / 15));
    const pts: Checkpoint[] = [];
    for (let y = step; y < h - step; y += step) {
      for (let x = step; x < w - step; x += step) {
        const alpha = imgData[(y * w + x) * 4 + 3];
        if (alpha > 120) {
          pts.push({ x, y, hit: false });
        }
      }
    }
    checkpointsRef.current = pts;
    completedRef.current = false;
    setCompleted(false);
    setProgressPct(0);

    // Draw a friendly pulsing start star at the topmost/leftmost checkpoint!
    if (pts.length > 0) {
      const firstPt = pts[0];
      gctx.save();
      gctx.fillStyle = '#facc15';
      gctx.strokeStyle = '#ffffff';
      gctx.lineWidth = 3;
      gctx.beginPath();
      gctx.arc(firstPt.x, firstPt.y, 14, 0, Math.PI * 2);
      gctx.fill();
      gctx.stroke();
      gctx.font = 'bold 14px sans-serif';
      gctx.textAlign = 'center';
      gctx.textBaseline = 'middle';
      gctx.fillStyle = '#92400e';
      gctx.fillText('★', firstPt.x, firstPt.y + 1);
      gctx.restore();
    }
  }, [mode, currentItem]);

  useEffect(() => {
    initBoard();
    const timer = setTimeout(() => speakCurrentItem(false), 320);
    const onResize = () => initBoard();
    window.addEventListener('resize', onResize);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', onResize);
    };
  }, [initBoard, speakCurrentItem]);

  const spawnSparkles = (x: number, y: number, count = 4) => {
    const palette = WAND_THEMES[wandThemeIdx].colors;
    for (let i = 0; i < count; i++) {
      particlesRef.current.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 3.2,
        vy: (Math.random() - 0.5) * 3.2 - 0.8,
        life: 1,
        color: palette[Math.floor(Math.random() * palette.length)],
        size: 3 + Math.random() * 5
      });
    }
  };

  const getPointerPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height
    };
  };

  const checkProgress = (x: number, y: number) => {
    const pts = checkpointsRef.current;
    if (pts.length === 0 || completedRef.current) return;

    const hitRadius = 34;
    const hitSq = hitRadius * hitRadius;
    let newlyHit = false;
    let hitCount = 0;

    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      if (!p.hit) {
        const dx = p.x - x;
        const dy = p.y - y;
        if (dx * dx + dy * dy <= hitSq) {
          p.hit = true;
          newlyHit = true;
        }
      }
      if (p.hit) hitCount++;
    }

    const ratio = hitCount / pts.length;
    const pct = Math.min(100, Math.round((ratio / 0.76) * 100));
    setProgressPct(pct);

    if (newlyHit) {
      const now = performance.now();
      if (now - lastNoteTimeRef.current > 110) {
        audio.playWandNote(ratio);
        lastNoteTimeRef.current = now;
      }
    }

    if (ratio >= 0.76 && !completedRef.current) {
      completedRef.current = true;
      setCompleted(true);
      setProgressPct(100);
      audio.playSuccess();
      setTimeout(() => audio.playSparkle(), 180);
      speakCurrentItem(true);
      onTraceComplete(`Trace ${currentItem}`, 4);
    }
  };

  const drawSegment = (from: { x: number; y: number }, to: { x: number; y: number }, pressure: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const palette = WAND_THEMES[wandThemeIdx].colors;
    const color = palette[Math.floor(hueStepRef.current / 5) % palette.length];
    hueStepRef.current++;

    // Responsive stroke width (S Pen pressure aware!)
    const width = 18 + Math.min(1, Math.max(0.25, pressure || 0.5)) * 14;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.shadowColor = color;
    ctx.shadowBlur = 12;
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();

    // Bright glossy core sparkle line
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = width * 0.32;
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();
    ctx.restore();

    // Little glitter dots along stroke
    if (Math.random() < 0.45) {
      ctx.save();
      ctx.fillStyle = '#ffffff';
      const sx = to.x + (Math.random() - 0.5) * 26;
      const sy = to.y + (Math.random() - 0.5) * 26;
      ctx.beginPath();
      ctx.arc(sx, sy, 2 + Math.random() * 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    spawnSparkles(to.x, to.y, 2);
    checkProgress(to.x, to.y);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    audio.unlock();
    isDrawingRef.current = true;
    const pos = getPointerPos(e);
    lastPointRef.current = pos;
    drawSegment(pos, { x: pos.x + 0.5, y: pos.y + 0.5 }, e.pressure);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || !lastPointRef.current) return;
    const pos = getPointerPos(e);
    drawSegment(lastPointRef.current, pos, e.pressure);
    lastPointRef.current = pos;
  };

  const handlePointerUp = () => {
    isDrawingRef.current = false;
    lastPointRef.current = null;
  };

  const goNext = () => {
    audio.playTap();
    setItemIndex((i) => (i + 1) % items.length);
  };

  const goPrev = () => {
    audio.playTap();
    setItemIndex((i) => (i - 1 + items.length) % items.length);
  };

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        background: 'linear-gradient(160deg, #ec4899 0%, #a855f7 48%, #6366f1 100%)',
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      <TopBar
        title="Magic Wand Tracing Studio"
        gems={gems}
        onBack={onBack}
        onSpeakPrompt={() => speakCurrentItem(false)}
        accentColor="#db2777"
      />

      {/* Mode Switcher Bar */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          gap: 10,
          padding: '0 14px 8px',
          flexWrap: 'wrap',
          flexShrink: 0
        }}
      >
        {(
          [
            { id: 'upper', label: 'A–Z' },
            { id: 'lower', label: 'a–z' },
            { id: 'numbers', label: '0–20' },
            { id: 'shapes', label: '★ Shapes' }
          ] as { id: TraceMode; label: string }[]
        ).map((tab) => {
          const active = mode === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => {
                audio.playTap();
                setMode(tab.id);
                setItemIndex(0);
              }}
              className="magic-btn"
              style={{
                padding: '8px 18px',
                fontSize: '1.05rem',
                background: active
                  ? 'linear-gradient(135deg, #fef08a, #facc15)'
                  : 'rgba(255,255,255,0.86)',
                color: active ? '#78350f' : '#6b21a8',
                border: '3px solid #ffffff'
              }}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Main Tracing Stage */}
      <main
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'stretch',
          justifyContent: 'center',
          gap: 14,
          padding: '4px 16px 16px',
          minHeight: 0,
          maxWidth: 1020,
          width: '100%',
          margin: '0 auto'
        }}
      >
        {/* Left Controls: Princess + Wand Colours */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
            width: 118,
            flexShrink: 0
          }}
        >
          <PrincessAvatar
            princess={activePrincess}
            size={104}
            mood={completed ? 'cheering' : 'happy'}
            equipped={equipped}
            onClick={() => speakCurrentItem(false)}
          />

          {/* Glitter Wand Colour Picker */}
          <div
            className="story-card"
            style={{
              padding: 8,
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
              alignItems: 'center'
            }}
          >
            {WAND_THEMES.map((wt, idx) => (
              <button
                key={wt.id}
                onClick={() => {
                  audio.playTap();
                  setWandThemeIdx(idx);
                }}
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: '50%',
                  background: `linear-gradient(135deg, ${wt.colors[0]}, ${wt.colors[1]})`,
                  border: wandThemeIdx === idx ? '4px solid #7e22ce' : '3px solid #ffffff',
                  fontSize: '1.35rem',
                  transform: wandThemeIdx === idx ? 'scale(1.12)' : 'scale(1)',
                  transition: 'transform 0.15s ease'
                }}
                aria-label={`Select ${wt.id} magic wand colour`}
              >
                {wt.label}
              </button>
            ))}
          </div>

          <button
            className="magic-btn"
            onClick={() => {
              audio.playTap();
              initBoard();
            }}
            style={{
              background: '#ffffff',
              color: '#9333ea',
              padding: '10px 14px',
              fontSize: '0.95rem',
              width: '100%'
            }}
          >
            🔄 Clear
          </button>
        </div>

        {/* Centre Canvas Parchment */}
        <div
          className="story-card"
          style={{
            flex: 1,
            position: 'relative',
            overflow: 'hidden',
            background: 'radial-gradient(circle at center, #ffffff 0%, #fdf4ff 100%)',
            border: completed ? '5px solid #facc15' : '5px solid #ffffff',
            boxShadow: completed
              ? '0 0 36px rgba(250,204,21,0.85)'
              : '0 12px 30px rgba(59,7,100,0.25)',
            display: 'flex',
            flexDirection: 'column'
          }}
        >
          {/* Top Magic Progress Strip */}
          <div
            style={{
              position: 'absolute',
              top: 10,
              left: 14,
              right: 14,
              zIndex: 4,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              pointerEvents: 'none'
            }}
          >
            <div
              style={{
                background: 'rgba(255,255,255,0.9)',
                borderRadius: 999,
                padding: '4px 14px',
                fontWeight: 800,
                fontSize: '1rem',
                color: '#7e22ce',
                border: '2px solid #e9d5ff'
              }}
            >
              🪄 Trace with finger or S Pen!
            </div>
            <div
              style={{
                width: 120,
                height: 18,
                background: '#f3e8ff',
                borderRadius: 999,
                overflow: 'hidden',
                border: '2px solid #d8b4fe'
              }}
            >
              <div
                style={{
                  width: `${progressPct}%`,
                  height: '100%',
                  background: 'linear-gradient(90deg, #f472b6, #a855f7, #facc15)',
                  transition: 'width 0.15s ease'
                }}
              />
            </div>
          </div>

          {/* Guide Layer */}
          <canvas
            ref={guideCanvasRef}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              pointerEvents: 'none'
            }}
          />

          {/* Interactive Magic Wand Layer */}
          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              touchAction: 'none',
              cursor: 'crosshair'
            }}
          />

          {/* Completion Sparkle Banner */}
          {completed && (
            <div
              className="anim-pop"
              style={{
                position: 'absolute',
                bottom: 14,
                left: '50%',
                transform: 'translateX(-50%)',
                zIndex: 6,
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                background: 'linear-gradient(135deg, #fef08a, #f59e0b)',
                color: '#78350f',
                padding: '10px 20px',
                borderRadius: 999,
                border: '4px solid #ffffff',
                boxShadow: '0 8px 22px rgba(180,83,9,0.35)'
              }}
            >
              <span style={{ fontWeight: 900, fontSize: '1.25rem' }}>✨ +4 Gems! Brilliant!</span>
              <button
                className="magic-btn"
                onClick={goNext}
                style={{
                  background: 'linear-gradient(135deg, #34d399, #059669)',
                  color: '#ffffff',
                  padding: '8px 18px',
                  fontSize: '1.1rem'
                }}
              >
                Next ➔
              </button>
            </div>
          )}
        </div>

        {/* Right Controls: Prev / Next + Current Badge */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 12,
            width: 84,
            flexShrink: 0
          }}
        >
          <button
            className="magic-btn"
            onClick={goPrev}
            style={{
              width: 70,
              height: 70,
              borderRadius: '50%',
              background: '#ffffff',
              color: '#7e22ce',
              fontSize: '1.8rem'
            }}
            aria-label="Previous item"
          >
            ◀
          </button>
          <div
            style={{
              background: 'rgba(255,255,255,0.92)',
              borderRadius: 18,
              padding: '8px 12px',
              fontFamily: 'var(--font-display)',
              fontWeight: 800,
              fontSize: currentItem.length > 2 ? '1rem' : '1.5rem',
              color: '#9333ea',
              textAlign: 'center',
              minWidth: 68,
              border: '3px solid #ffffff'
            }}
          >
            {currentItem}
          </div>
          <button
            className="magic-btn"
            onClick={goNext}
            style={{
              width: 70,
              height: 70,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #fde047, #f59e0b)',
              color: '#78350f',
              fontSize: '1.8rem'
            }}
            aria-label="Next item"
          >
            ▶
          </button>
        </div>
      </main>
    </div>
  );
};
