import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { StackTag } from '../lib/portfolioData';
import InteractivePixelWord from './InteractivePixelWord';
import { getGlyphMatrix } from './PixelGlyphMap';

interface PixelKineticTickerProps {
  onSelectStack: (tag: StackTag) => void;
}

const TICKER_WORDS: { label: string; tag: StackTag; code: string }[] = [
  { label: 'MULTI-TENANT ERP', tag: 'Next.js / NestJS', code: '01' },
  { label: 'HYBRID RAG', tag: 'RAG Systems', code: '02' },
  { label: 'POSTGRESQL RLS', tag: 'PostgreSQL', code: '03' },
  { label: 'PYTORCH LORA', tag: 'PyTorch', code: '04' },
  { label: 'FASTAPI WORKERS', tag: 'FastAPI', code: '05' },
  { label: 'DOCKER / AWS', tag: 'Docker / AWS', code: '06' },
];

function MiniPixelIcon({ active }: { active: boolean }) {
  const matrix = getGlyphMatrix(active ? 'X' : 'O');
  return (
    <svg viewBox="0 0 25 25" className="h-3 w-3 shrink-0" aria-hidden="true">
      {matrix.map((rowStr, rIdx) =>
        rowStr.split('').map((bit, cIdx) =>
          bit === '1' ? (
            <rect
              key={`${rIdx}-${cIdx}`}
              x={cIdx * 5}
              y={rIdx * 5}
              width="4.4"
              height="4.4"
              fill={active ? '#FFFFFF' : '#DF4B18'}
            />
          ) : null
        )
      )}
    </svg>
  );
}

/**
 * Interactive pixelated word strip positioned directly below the Hero.
 * Lets visitors hover, click-decode, and jump directly into filtered systems.
 */
export default function PixelKineticTicker({
  onSelectStack,
}: PixelKineticTickerProps) {
  const [hoveredCode, setHoveredCode] = useState<string | null>(null);
  const [pulseAllKey, setPulseAllKey] = useState(0);

  return (
    <div
      aria-label="Interactive pixelated engineering keywords"
      className="relative bg-[#0D0D0D] text-white border-y border-white/15 py-3.5 sm:py-4 overflow-hidden"
    >
      <div className="mx-auto max-w-[1360px] px-4 sm:px-10 flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4">
        <div className="flex items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setPulseAllKey((k) => k + 1)}
            className="inline-flex min-h-[38px] items-center gap-2 border border-white/25 bg-[#161616] px-2.5 py-1.5 font-mono-tech text-[10px] font-semibold uppercase tracking-[0.12em] text-[#F26430] hover:border-[#DF4B18] hover:text-white transition-colors cursor-pointer"
          >
            <MiniPixelIcon active={pulseAllKey % 2 === 1} />
            <span>PIXEL INDEX // TAP OR HOVER WORDS</span>
          </button>
        </div>

        <div className="flex items-center gap-2 sm:gap-2.5 overflow-x-auto no-scrollbar sm:overflow-visible sm:flex-wrap -mx-4 px-4 sm:mx-0 sm:px-0 pb-0.5 sm:pb-0">
          {TICKER_WORDS.map((item) => {
            const active = hoveredCode === item.code;
            return (
              <button
                key={`${item.code}-${pulseAllKey}`}
                type="button"
                onMouseEnter={() => setHoveredCode(item.code)}
                onMouseLeave={() => setHoveredCode(null)}
                onClick={() => onSelectStack(item.tag)}
                className={`group inline-flex min-h-[40px] items-center gap-2 border px-3 py-2 sm:py-1.5 font-mono-tech text-xs font-semibold tracking-[0.04em] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'border-[#DF4B18] bg-[#DF4B18] text-white'
                    : 'border-white/15 bg-[#151515] text-white/90 hover:border-[#DF4B18]'
                }`}
              >
                <span className="text-[10px] opacity-60 tabular-nums">
                  {item.code}
                </span>
                <InteractivePixelWord
                  text={item.label}
                  accentColor={active ? '#0D0D0D' : '#DF4B18'}
                  ambientPulse={true}
                />
                <ArrowUpRight className="w-3 h-3 opacity-60 group-hover:opacity-100 transition-opacity" />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
