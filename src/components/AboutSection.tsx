import { useEffect, useState } from 'react';
import { ArrowUpRight, Check, Download, Layers } from 'lucide-react';
import {
  SHIPPED_SYSTEMS,
  STUDIO_PRACTICE_ROWS,
  ShippedSystem,
} from '../lib/portfolioData';
import { formatAddisAbabaTime } from '../lib/portfolioLogic';
import ArchitecturalGrid from './ArchitecturalGrid';
import InteractivePixelWord from './InteractivePixelWord';
import PixelMatrixGridBackdrop from './PixelMatrixGridBackdrop';
import TactileTiltCard from './TactileTiltCard';
import { SectionId } from './TopNav';

interface AboutSectionProps {
  onNavigate: (id: SectionId) => void;
  onOpenCv: () => void;
  onInspectProject: (project: ShippedSystem) => void;
}

export default function AboutSection({
  onNavigate,
  onOpenCv,
  onInspectProject,
}: AboutSectionProps) {
  const [eatTime, setEatTime] = useState(() => formatAddisAbabaTime(new Date()));
  const [activeTrackIdx, setActiveTrackIdx] = useState<number>(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setEatTime(formatAddisAbabaTime(new Date()));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const activeTrack = STUDIO_PRACTICE_ROWS[activeTrackIdx] ?? STUDIO_PRACTICE_ROWS[0];
  const associatedProject =
    SHIPPED_SYSTEMS.find((s) => s.id === activeTrack.projectId) ?? SHIPPED_SYSTEMS[0];

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="relative bg-[#F5F4F0] dark:bg-[#0D0D0D] text-[#0D0D0D] dark:text-[#F5F4F0] border-t border-[#0D0D0D]/12 dark:border-white/12 py-14 sm:py-20 lg:py-32 transition-colors duration-200 overflow-hidden"
    >
      <PixelMatrixGridBackdrop variant="light" />
      <ArchitecturalGrid variant="light" mode="columns" />

      <div className="relative z-10 mx-auto max-w-[1360px] px-4 sm:px-10">
        {/* Eyebrow + Giant Tight Headline with Pixel Reconstruction Words */}
        <div className="max-w-4xl">
          <div className="flex items-center gap-3 font-mono-tech text-xs font-medium text-[#C93E0F] dark:text-[#F26430] uppercase tracking-[0.14em]">
            <span className="tabular-nums">01</span>
            <span className="h-px w-8 bg-[#0D0D0D]/25 dark:bg-white/25" />
            <span>About Practice</span>
          </div>

          <h2
            id="about-heading"
            className="mt-4 sm:mt-5 font-display text-[clamp(1.95rem,7.5vw,4.5rem)] sm:text-[clamp(2.35rem,5.2vw,4.5rem)] font-extrabold uppercase leading-[0.94] tracking-[-0.04em] text-[#0D0D0D] dark:text-white text-balance"
          >
            <InteractivePixelWord text="PRECISION SYSTEMS" /> FROM ARCHITECTURE TO{' '}
            <InteractivePixelWord text="RELEASE." />
          </h2>
        </div>

        {/* Asymmetric 2-Column Editorial Spread */}
        <div className="mt-10 sm:mt-14 lg:mt-20 grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-12 lg:gap-14 items-start border-t border-[#0D0D0D]/12 dark:border-white/12 pt-8 sm:pt-12">
          {/* Left Column: Bio & Interactive Pixelated Keyword Phrases */}
          <div className="lg:col-span-5 space-y-6">
            <p className="font-sans-body text-base sm:text-lg leading-[1.65] text-[#0D0D0D] dark:text-white font-medium">
              I am Oliyad Abenet—an AI systems and full-stack software engineer
              designing{' '}
              <InteractivePixelWord
                text="multi-tenant SaaS"
                triggerOnView={false}
                ambientPulse={false}
                className="font-bold border-b-2 border-dotted border-[#DF4B18]/80 hover:text-[#DF4B18]"
              />{' '}
              products,{' '}
              <InteractivePixelWord
                text="hybrid retrieval"
                triggerOnView={false}
                ambientPulse={false}
                className="font-bold border-b-2 border-dotted border-[#DF4B18]/80 hover:text-[#DF4B18]"
              />{' '}
              pipelines, and{' '}
              <InteractivePixelWord
                text="production ML"
                triggerOnView={false}
                ambientPulse={false}
                className="font-bold border-b-2 border-dotted border-[#DF4B18]/80 hover:text-[#DF4B18]"
              />{' '}
              workflows that hold up under real user load.
            </p>
            <p className="font-sans-body text-sm sm:text-base leading-[1.65] text-[#4A4741] dark:text-[#B5B0A8]">
              Every build pairs strict backend boundaries—row-level tenant isolation,
              typed DTO contracts, verifiable citations—with clean, disciplined
              interfaces.
            </p>

            <div className="pt-2 grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onOpenCv}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 bg-[#0D0D0D] dark:bg-white px-4 sm:px-5 py-3 font-sans-body text-xs font-semibold uppercase tracking-[0.06em] text-white dark:text-[#0D0D0D] hover:bg-[#DF4B18] dark:hover:bg-[#DF4B18] dark:hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download CV</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('work')}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 border border-[#0D0D0D]/25 dark:border-white/25 bg-white dark:bg-[#161616] px-4 sm:px-5 py-3 font-sans-body text-xs font-semibold uppercase tracking-[0.06em] text-[#0D0D0D] dark:text-white hover:border-[#DF4B18] hover:text-[#DF4B18] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Explore Work</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="pt-4 border-t border-[#0D0D0D]/12 dark:border-white/12 flex flex-wrap items-center justify-between gap-4 font-mono-tech text-xs text-[#4A4741] dark:text-[#B5B0A8]">
              <span>Addis Ababa, ET</span>
              <span className="tabular-nums text-[#0D0D0D] dark:text-white font-medium">
                {eatTime} EAT
              </span>
            </div>
          </div>

          {/* Right Column: Interactive 01-03 Engineering Tracks with Architectural Invariants & Deliverables */}
          <div className="lg:col-span-7 space-y-4">
            <div className="divide-y divide-[#0D0D0D]/12 dark:divide-white/12 border-y border-[#0D0D0D]/12 dark:border-white/12 bg-white dark:bg-[#161616] transition-colors">
              {STUDIO_PRACTICE_ROWS.map((row, idx) => {
                const isSelected = activeTrackIdx === idx;
                return (
                  <div
                    key={row.index}
                    role="button"
                    tabIndex={0}
                    aria-expanded={isSelected}
                    onClick={() => setActiveTrackIdx(idx)}
                    onMouseEnter={() => setActiveTrackIdx(idx)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setActiveTrackIdx(idx);
                      }
                    }}
                    className={`p-4 sm:p-7 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#DF4B18] ${
                      isSelected
                        ? 'bg-[#F9F8F5] dark:bg-[#1C1C1C]'
                        : 'hover:bg-[#F9F8F5] dark:hover:bg-[#1A1A1A]'
                    }`}
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6 items-baseline">
                      <div className="sm:col-span-2 font-mono-tech text-xs font-semibold text-[#C93E0F] dark:text-[#F26430] tabular-nums">
                        {row.index}
                      </div>
                      <div className="sm:col-span-10 space-y-1.5">
                        <div className="flex items-center justify-between gap-4">
                          <h3 className="font-display text-lg sm:text-xl font-bold tracking-[-0.025em] text-[#0D0D0D] dark:text-white">
                            {row.title}
                          </h3>
                          <span
                            className={`font-mono-tech text-[11px] font-medium transition-colors ${
                              isSelected
                                ? 'text-[#C93E0F] dark:text-[#F26430]'
                                : 'text-[#4A4741] dark:text-white/50'
                            }`}
                          >
                            {isSelected ? 'ACTIVE TRACK' : 'INSPECT'}
                          </span>
                        </div>
                        <p className="font-sans-body text-sm leading-relaxed text-[#4A4741] dark:text-[#B5B0A8]">
                          {row.detail}
                        </p>
                      </div>
                    </div>

                    {/* Active Track Invariant Details */}
                    {isSelected && (
                      <div className="mt-5 pt-4 border-t border-[#0D0D0D]/10 dark:border-white/10 sm:pl-16 space-y-3.5">
                        <div className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C93E0F] dark:text-[#F26430]">
                          Core Architectural Invariants:
                        </div>
                        <ul className="space-y-1.5">
                          {row.invariants.map((inv) => (
                            <li
                              key={inv}
                              className="flex items-start gap-2.5 font-sans-body text-xs sm:text-sm text-[#0D0D0D] dark:text-[#E2DFD9] leading-relaxed"
                            >
                              <span className="font-mono-tech text-xs text-[#DF4B18] mt-0.5 shrink-0">
                                —
                              </span>
                              <span>{inv}</span>
                            </li>
                          ))}
                        </ul>

                        <div className="mt-4 pt-3 border-t border-[#0D0D0D]/10 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-2 font-mono-tech text-xs text-[#4A4741] dark:text-[#B5B0A8]">
                            <Check className="w-3.5 h-3.5 text-[#DF4B18] shrink-0" />
                            <span className="font-medium text-[#0D0D0D] dark:text-white">
                              {row.deliverable}
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onInspectProject(associatedProject);
                            }}
                            className="inline-flex min-h-[40px] items-center gap-1.5 bg-[#0D0D0D] dark:bg-white px-3.5 py-2 sm:py-1.5 font-sans-body text-xs font-semibold text-white dark:text-[#0D0D0D] hover:bg-[#DF4B18] dark:hover:bg-[#DF4B18] dark:hover:text-white transition-colors cursor-pointer"
                          >
                            <Layers className="w-3.5 h-3.5" />
                            <span>Inspect Spec</span>
                            <ArrowUpRight className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bottom 4-Column Shipped Milestones Strip with Subtle Tactile Tilt */}
        <div className="mt-10 sm:mt-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-[#0D0D0D]/12 dark:border-white/12 bg-white dark:bg-[#161616] divide-y sm:divide-y-0 sm:divide-x divide-[#0D0D0D]/12 dark:divide-white/12">
          {SHIPPED_SYSTEMS.map((sys) => (
            <TactileTiltCard key={sys.id} maxTiltDeg={3}>
              <button
                type="button"
                onClick={() => onInspectProject(sys)}
                className="w-full h-full group p-6 text-left hover:bg-[#0D0D0D] hover:text-white dark:hover:bg-[#202020] transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2 font-mono-tech text-[11px] text-[#4A4741] dark:text-[#B5B0A8] group-hover:text-white/75 tabular-nums">
                  <span>{sys.year}</span>
                  <span>/{sys.categoryGroup}</span>
                </div>
                <div className="mt-4 flex items-center justify-between gap-2">
                  <span className="font-display text-lg font-bold tracking-[-0.025em] text-[#0D0D0D] dark:text-white group-hover:text-white">
                    {sys.title}
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-[#DF4B18] shrink-0" />
                </div>
                <p className="mt-2 font-sans-body text-xs text-[#4A4741] dark:text-[#B5B0A8] group-hover:text-white/80 line-clamp-2 leading-relaxed">
                  {sys.category}
                </p>
              </button>
            </TactileTiltCard>
          ))}
        </div>
      </div>
    </section>
  );
}
