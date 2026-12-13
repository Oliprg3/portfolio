import { useCallback, useEffect, useRef, useState } from 'react';
import { getGlyphMatrix } from './PixelGlyphMap';

interface InteractivePixelWordProps {
  text: string;
  className?: string;
  accentColor?: string;
  triggerOnView?: boolean;
  ambientPulse?: boolean;
}

/**
 * Interactive pixelated-to-vector display phrase for post-hero sections.
 * Triggers a 5x5 pixel-block reconstruction wave on scroll entry, periodic ambient
 * pulses, hover, or click while keeping word wrapping strictly at word boundaries.
 */
export default function InteractivePixelWord({
  text,
  className = '',
  accentColor = '#DF4B18',
  triggerOnView = true,
  ambientPulse = true,
}: InteractivePixelWordProps) {
  const containerRef = useRef<HTMLSpanElement | null>(null);
  const [step, setStep] = useState<number>(999);
  const stepRef = useRef<number>(999);
  const [hoveredCharIdx, setHoveredCharIdx] = useState<number | null>(null);
  const hasPlayedInitialRef = useRef(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    stepRef.current = step;
  }, [step]);

  const chars = text.split('');
  const totalSteps = chars.length + 8;

  // Group characters into words paired with their global character indices
  // so line wrapping only happens between words, never mid-word.
  const wordGroups: { chars: { char: string; index: number }[] }[] = [];
  let runningIdx = 0;
  for (const word of text.split(' ')) {
    const entries: { char: string; index: number }[] = [];
    for (const ch of word) {
      entries.push({ char: ch, index: runningIdx });
      runningIdx += 1;
    }
    wordGroups.push({ chars: entries });
    runningIdx += 1;
  }

  const triggerReconstruction = useCallback(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setStep(999);
      return;
    }

    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
    }

    let current = 0;
    setStep(0);
    timerRef.current = window.setInterval(() => {
      current += 1;
      setStep(current);
      if (current >= totalSteps) {
        if (timerRef.current !== null) {
          window.clearInterval(timerRef.current);
          timerRef.current = null;
        }
        setStep(999);
      }
    }, 62);
  }, [totalSteps]);

  useEffect(() => {
    if (!triggerOnView || hasPlayedInitialRef.current) return;
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          hasPlayedInitialRef.current = true;
          triggerReconstruction();
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      if (timerRef.current !== null) window.clearInterval(timerRef.current);
    };
  }, [triggerOnView, triggerReconstruction]);

  // Ambient periodic pixel pulse so headlines stay visibly alive when scrolled into view
  useEffect(() => {
    if (!ambientPulse) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const offsetMs = (text.length * 370) % 2400;
    let intervalId: number | null = null;
    const initialTimeout = window.setTimeout(() => {
      intervalId = window.setInterval(() => {
        if (stepRef.current >= 999) triggerReconstruction();
      }, 4200);
    }, offsetMs);

    return () => {
      window.clearTimeout(initialTimeout);
      if (intervalId !== null) window.clearInterval(intervalId);
    };
  }, [ambientPulse, text.length, triggerReconstruction]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearInterval(timerRef.current);
    };
  }, []);

  return (
    <span
      ref={containerRef}
      onMouseEnter={() => {
        if (step >= 999) triggerReconstruction();
      }}
      onClick={triggerReconstruction}
      className={`inline cursor-pointer select-none ${className}`}
      title="Hover or click to reconstruct pixel typography"
    >
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {wordGroups.map((group, wordIdx) => (
          <span key={`wg-${wordIdx}`}>
            <span className="inline-block whitespace-nowrap">
              {group.chars.map(({ char, index }) => {
                const waveDelta = step < 999 ? index - step : -99;
                const isPixelActive =
                  step < 999 && waveDelta >= -4 && waveDelta <= 2;
                const isDirectHover =
                  hoveredCharIdx !== null && Math.abs(hoveredCharIdx - index) <= 1;
                const isExactHover = hoveredCharIdx === index;
                const showPixels = isPixelActive || isDirectHover;
                const pixelOpacity = isExactHover
                  ? 1
                  : isDirectHover
                    ? 0.8
                    : isPixelActive
                      ? 0.96
                      : 0;
                const liftY = isExactHover
                  ? -5
                  : isDirectHover
                    ? -2
                    : isPixelActive && waveDelta === 0
                      ? -4
                      : 0;
                const isNarrowI = char.toUpperCase() === 'I';
                const matrix = isNarrowI
                  ? ['111', '010', '010', '010', '111']
                  : getGlyphMatrix(char);
                const viewBox = isNarrowI ? '0 0 15 25' : '0 0 25 25';

                return (
                  <span
                    key={`${char}-${index}`}
                    onMouseEnter={() => setHoveredCharIdx(index)}
                    onMouseLeave={() => setHoveredCharIdx(null)}
                    style={{
                      transform: `translate3d(0, ${liftY}px, 0)`,
                      transition:
                        'transform 150ms cubic-bezier(0.16, 1, 0.3, 1)',
                    }}
                    className="relative inline-block"
                  >
                    {/* Base crisp character anchors exact glyph metrics (0 layout shift) */}
                    <span
                      style={{
                        opacity: showPixels ? 0.04 : 1,
                        transition: 'opacity 90ms ease',
                      }}
                    >
                      {char}
                    </span>

                    {/* Crisp 5x5 pixel block matrix glyph overlay */}
                    {showPixels && (
                      <svg
                        viewBox={viewBox}
                        preserveAspectRatio="xMidYMid meet"
                        aria-hidden="true"
                        style={{ opacity: pixelOpacity }}
                        className={`pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-[0.72em] ${
                          isNarrowI ? 'w-[0.42em]' : 'w-[0.74em]'
                        }`}
                      >
                        {matrix.map((rowStr, rIdx) =>
                          rowStr.split('').map((bit, cIdx) => {
                            if (bit !== '1') return null;
                            const useAccent = (rIdx + cIdx + index) % 2 === 0;
                            return (
                              <rect
                                key={`${rIdx}-${cIdx}`}
                                x={cIdx * 5 + 0.3}
                                y={rIdx * 5 + 0.3}
                                width="4.3"
                                height="4.3"
                                fill={useAccent ? accentColor : 'currentColor'}
                              />
                            );
                          })
                        )}
                      </svg>
                    )}
                  </span>
                );
              })}
            </span>
            {wordIdx < wordGroups.length - 1 ? ' ' : ''}
          </span>
        ))}
      </span>
    </span>
  );
}
