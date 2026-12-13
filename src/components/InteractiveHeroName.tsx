import { useCallback, useEffect, useRef, useState } from 'react';
import {
  computeDropReconstructState,
  computeLetterWave,
} from '../lib/portfolioLogic';
import { getGlyphMatrix } from './PixelGlyphMap';

interface InteractiveHeroNameProps {
  onInteract?: (cycleIndex: number) => void;
}

const IDENTITY_MODES = [
  '©2026',
  '©2026 · AI & SYSTEMS ENGINEER',
  '©2026 · ARCHITECT OF RONA ERP',
  '©2026 · ADDIS ABABA, ET',
];

const FIRST_NAME = 'OLIYAD';
const LAST_NAME = 'ABENET';
const TOTAL_LETTERS = FIRST_NAME.length + LAST_NAME.length;
const STAGGER_MS = 145;
const DROP_DURATION_MS = 1950;
const DROP_START_Y = -260;
const TOTAL_DURATION_MS = TOTAL_LETTERS * STAGGER_MS + DROP_DURATION_MS + 120;

function PixelGlyphOverlay({
  char,
  pixelBlend,
  letterIndex,
  accentColor = '#FFFFFF',
  enableScatter = false,
}: {
  char: string;
  pixelBlend: number;
  letterIndex: number;
  accentColor?: string;
  enableScatter?: boolean;
}) {
  if (pixelBlend <= 0.02) return null;
  const isNarrowI = char.toUpperCase() === 'I';
  const rows = isNarrowI
    ? ['111', '010', '010', '010', '111']
    : getGlyphMatrix(char);
  const viewBox = isNarrowI ? '0 0 15 25' : '0 0 25 25';

  return (
    <svg
      viewBox={viewBox}
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
      style={{ opacity: Math.min(1, pixelBlend * 1.15) }}
      className={`pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-[0.76em] ${
        isNarrowI ? 'w-[0.44em]' : 'w-[0.76em]'
      }`}
    >
      {rows.map((rowStr, rIdx) =>
        rowStr.split('').map((bit, cIdx) => {
          if (bit !== '1') return null;
          // Vertical & horizontal scatter only while falling/reconstructing from above
          const scatterY =
            enableScatter && pixelBlend > 0.28
              ? -(
                  (rIdx * 2.4 + ((cIdx * 2 + letterIndex) % 4) * 2.8) *
                  (pixelBlend - 0.28)
                )
              : 0;
          const scatterX =
            enableScatter && pixelBlend > 0.45
              ? (((cIdx + rIdx + letterIndex) % 3) - 1) * 1.9 * (pixelBlend - 0.45)
              : 0;
          const isObsidian = (rIdx + cIdx + letterIndex) % 3 === 0;
          return (
            <rect
              key={`${rIdx}-${cIdx}`}
              x={cIdx * 5 + 0.35 + scatterX}
              y={rIdx * 5 + 0.35 + scatterY}
              width="4.3"
              height="4.3"
              fill={isObsidian ? '#0D0D0D' : accentColor}
            />
          );
        })
      )}
    </svg>
  );
}

export default function InteractiveHeroName({
  onInteract,
}: InteractiveHeroNameProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [rippleIdx, setRippleIdx] = useState<number | null>(null);
  const [modeIndex, setModeIndex] = useState(0);
  const [pixelLock, setPixelLock] = useState(false);
  const [dropElapsedMs, setDropElapsedMs] = useState<number>(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return TOTAL_DURATION_MS + 100;
    }
    return 0;
  });

  const rafRef = useRef<number | null>(null);
  const delayTimerRef = useRef<number | null>(null);
  const rippleTimerRef = useRef<number | null>(null);

  const startDropReconstruct = useCallback((initialDelayMs = 0) => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (delayTimerRef.current !== null) {
      window.clearTimeout(delayTimerRef.current);
      delayTimerRef.current = null;
    }

    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setDropElapsedMs(TOTAL_DURATION_MS + 100);
      return;
    }

    setDropElapsedMs(0);

    const launch = () => {
      const startTime = performance.now();
      const step = (now: number) => {
        const elapsed = now - startTime;
        if (elapsed >= TOTAL_DURATION_MS) {
          setDropElapsedMs(TOTAL_DURATION_MS);
          rafRef.current = null;
          return;
        }
        setDropElapsedMs(elapsed);
        rafRef.current = requestAnimationFrame(step);
      };
      rafRef.current = requestAnimationFrame(step);
    };

    if (initialDelayMs > 0) {
      delayTimerRef.current = window.setTimeout(launch, initialDelayMs);
    } else {
      launch();
    }
  }, []);

  // Drop-and-reconstruct cascade fires immediately when website opens
  useEffect(() => {
    startDropReconstruct(60);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      if (delayTimerRef.current !== null) window.clearTimeout(delayTimerRef.current);
      if (rippleTimerRef.current !== null) window.clearInterval(rippleTimerRef.current);
    };
  }, [startDropReconstruct]);

  // Replay slow drop & reconstruction + wave ripple on click/tap
  const handleTrigger = () => {
    const nextMode = (modeIndex + 1) % IDENTITY_MODES.length;
    setModeIndex(nextMode);
    setHoveredIdx(null);
    onInteract?.(nextMode);

    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    startDropReconstruct(0);

    if (rippleTimerRef.current !== null) {
      window.clearInterval(rippleTimerRef.current);
    }
    let step = 0;
    rippleTimerRef.current = window.setInterval(() => {
      setRippleIdx(step);
      step += 1;
      if (step > TOTAL_LETTERS + 1) {
        if (rippleTimerRef.current !== null) {
          window.clearInterval(rippleTimerRef.current);
          rippleTimerRef.current = null;
        }
        setRippleIdx(null);
      }
    }, 75);
  };

  const effectiveIdx = rippleIdx !== null ? rippleIdx : hoveredIdx;

  const renderWord = (word: string, offset: number) =>
    word.split('').map((char, idx) => {
      const globalIdx = offset + idx;
      const drop = computeDropReconstructState(
        globalIdx,
        dropElapsedMs,
        STAGGER_MS,
        DROP_DURATION_MS,
        DROP_START_Y
      );
      const wave = computeLetterWave(effectiveIdx, globalIdx, 2.8);
      const isPeak = wave.intensity > 0.72;
      const isWarm = wave.intensity > 0.25;

      // Hovering turns the letter & neighbors directly into raised 5x5 pixel blocks
      const hoverPixelBlend =
        wave.intensity > 0.65
          ? 0.96
          : wave.intensity > 0.2
            ? 0.6
            : 0;
      const activePixelBlend = pixelLock
        ? 0.96
        : Math.max(drop.pixelBlend, hoverPixelBlend);

      const combinedY = drop.offsetY + wave.liftY * 1.4;
      const combinedScale = drop.scale * wave.scale;
      const vectorOpacity = drop.opacity * (1 - activePixelBlend * 0.96);

      return (
        <span
          key={`${word}-${idx}`}
          onMouseEnter={() => setHoveredIdx(globalIdx)}
          onMouseLeave={() => setHoveredIdx(null)}
          style={{
            transform: `translate3d(0, ${combinedY}px, 0) scale(${combinedScale}) rotate(${wave.rotateDeg}deg)`,
            opacity: drop.opacity,
            transition:
              drop.phase === 'solid'
                ? 'transform 200ms cubic-bezier(0.16, 1, 0.3, 1)'
                : 'none',
          }}
          className="relative inline-flex items-center justify-center will-change-transform"
        >
          {/* Pixelated reconstruction matrix during drop, pixel lock, OR hover wave */}
          <PixelGlyphOverlay
            char={char}
            pixelBlend={activePixelBlend}
            letterIndex={globalIdx}
            accentColor={isPeak ? '#16181D' : '#FFFFFF'}
            enableScatter={drop.phase === 'pixel' || drop.phase === 'settling'}
          />

          {/* Crisp vector letterform */}
          <span
            style={{
              opacity: vectorOpacity,
              color: isPeak ? '#16181D' : '#FFFFFF',
              textShadow: isPeak
                ? '0 4px 18px rgba(0, 0, 0, 0.35)'
                : isWarm
                  ? '0 2px 8px rgba(0, 0, 0, 0.2)'
                  : 'none',
              transition:
                'color 140ms ease, text-shadow 140ms ease, opacity 100ms ease',
            }}
          >
            {char}
          </span>
        </span>
      );
    });

  return (
    <div className="select-none max-w-full">
      <div className="mb-2 sm:mb-2.5 flex flex-wrap items-center gap-2 font-display text-xs sm:text-base font-bold tracking-[-0.02em] text-white/95 tabular-nums">
        <span className="inline-block h-2 w-2 rounded-full bg-[#16181D] shadow-[0_0_8px_rgba(22,24,29,0.5)] border border-white/40 shrink-0" />
        <span data-testid="hero-identity-caption" className="truncate max-w-[230px] sm:max-w-none">
          {IDENTITY_MODES[modeIndex]}
        </span>

        <div className="flex items-center gap-1.5 sm:ml-1">
          <button
            type="button"
            onClick={() => setPixelLock((prev) => !prev)}
            aria-pressed={pixelLock}
            data-testid="pixel-mode-btn"
            className={`inline-flex min-h-[38px] sm:min-h-0 items-center gap-1 border px-2.5 py-1.5 sm:px-2 sm:py-0.5 font-mono-tech text-[10px] font-semibold uppercase tracking-[0.1em] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              pixelLock
                ? 'border-[#0D0D0D] bg-[#0D0D0D] text-white'
                : 'border-white/35 bg-black/20 text-white hover:bg-[#0D0D0D] hover:border-white'
            }`}
          >
            <span>▓ {pixelLock ? 'Vector Type' : 'Pixel Mode'}</span>
          </button>
        </div>
      </div>

      <h1 className="font-display text-[clamp(2.35rem,11.2vw,6.4rem)] sm:text-[clamp(2.9rem,7.2vw,6.4rem)] font-extrabold uppercase leading-[0.88] tracking-[-0.045em] text-white">
        <button
          type="button"
          onClick={handleTrigger}
          aria-label="Oliyad Abenet — tap or click to drop and reconstruct display typography"
          title="Hover letters for pixel wave or tap to drop & reconstruct"
          data-testid="interactive-hero-name"
          className="group inline-flex flex-wrap items-baseline gap-x-[0.22em] text-left uppercase cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-4 focus-visible:ring-offset-[#DF4B18]"
        >
          <span className="inline-flex whitespace-nowrap">{renderWord(FIRST_NAME, 0)}</span>
          <span className="inline-flex whitespace-nowrap">
            {renderWord(LAST_NAME, FIRST_NAME.length)}
          </span>
        </button>
      </h1>
    </div>
  );
}
