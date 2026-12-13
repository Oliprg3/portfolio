import { useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { SHIPPED_SYSTEMS, ShippedSystem } from '../lib/portfolioData';
import ArchitecturalGrid from './ArchitecturalGrid';
import Hero2DRocket from './Hero2DRocket';
import InteractiveHeroName from './InteractiveHeroName';
import TactileTiltCard from './TactileTiltCard';
import { SectionId } from './TopNav';

interface HeroSectionProps {
  onNavigate: (id: SectionId) => void;
  onInspectProject: (project: ShippedSystem) => void;
}

const CARD_ARTWORKS = [
  {
    id: 'rona-erp',
    shortLabel: 'RONA ERP',
    shortCat: '/SaaS Platform',
    bg: '#C78328',
  },
  {
    id: 'rag-engine',
    shortLabel: 'RAG ENGINE',
    shortCat: '/Hybrid AI',
    bg: '#161616',
  },
  {
    id: 'neuralforge',
    shortLabel: 'NEURALFORGE',
    shortCat: '/ML Tooling',
    bg: '#DF4B18',
  },
  {
    id: 'ethio-impact-novus',
    shortLabel: 'ETHIO & NOVUS',
    shortCat: '/Web Platforms',
    bg: '#23201C',
  },
];

function HeroCardArtwork({ projectId }: { projectId: string }) {
  if (projectId === 'rag-engine') {
    return (
      <svg viewBox="0 0 200 200" className="h-full w-full" aria-hidden="true">
        <rect width="200" height="200" fill="#141414" />
        <g stroke="rgba(255,255,255,0.14)" strokeWidth="1">
          <line x1="0" y1="66" x2="200" y2="66" />
          <line x1="0" y1="134" x2="200" y2="134" />
          <line x1="66" y1="0" x2="66" y2="200" />
          <line x1="134" y1="0" x2="134" y2="200" />
        </g>
        <circle cx="58" cy="64" r="14" fill="#F5F4F0" />
        <circle cx="142" cy="64" r="14" fill="#DF4B18" />
        <circle cx="100" cy="136" r="18" fill="#F5F4F0" />
        <line x1="70" y1="74" x2="92" y2="120" stroke="#DF4B18" strokeWidth="3" />
        <line x1="130" y1="74" x2="108" y2="120" stroke="#F5F4F0" strokeWidth="3" />
        <line x1="72" y1="64" x2="128" y2="64" stroke="rgba(255,255,255,0.45)" strokeWidth="2" />
      </svg>
    );
  }

  if (projectId === 'neuralforge') {
    return (
      <svg viewBox="0 0 200 200" className="h-full w-full" aria-hidden="true">
        <rect width="200" height="200" fill="#DF4B18" />
        <rect x="28" y="34" width="54" height="36" fill="#0D0D0D" />
        <rect x="118" y="34" width="54" height="36" fill="#F5F4F0" />
        <rect x="73" y="122" width="54" height="44" fill="#0D0D0D" />
        <path
          d="M55 70 L55 96 L100 96 L100 122 M145 70 L145 96 L100 96"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="3"
        />
        <circle cx="100" cy="144" r="7" fill="#DF4B18" />
      </svg>
    );
  }

  if (projectId === 'ethio-impact-novus') {
    return (
      <svg viewBox="0 0 200 200" className="h-full w-full" aria-hidden="true">
        <rect width="200" height="200" fill="#23201C" />
        <rect x="30" y="36" width="140" height="24" fill="#F5F4F0" />
        <rect x="30" y="70" width="66" height="94" fill="#DF4B18" />
        <rect x="104" y="70" width="66" height="44" fill="#3B3732" />
        <rect x="104" y="120" width="66" height="44" fill="#F5F4F0" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 200 200" className="h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id="bgFloor" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#9C6018" />
          <stop offset="100%" stopColor="#D8963A" />
        </linearGradient>
      </defs>
      <rect width="200" height="200" fill="url(#bgFloor)" />
      <path d="M42 0 L76 46" stroke="#2B231D" strokeWidth="4" fill="none" />
      <g transform="translate(100,104) rotate(-32)">
        <rect
          x="-54"
          y="-40"
          width="108"
          height="82"
          rx="6"
          fill="#1B1917"
          opacity="0.22"
          transform="translate(8,10)"
        />
        <rect x="-52" y="-38" width="50" height="38" rx="4" fill="#F5F4F0" />
        <circle cx="-36" cy="-22" r="9" fill="#D4D2CA" />
        <circle cx="-36" cy="-22" r="7" fill="#E8E6DF" />
        <rect x="2" y="-38" width="50" height="38" rx="4" fill="#E7E5DE" />
        <circle cx="24" cy="-22" r="9" fill="#C7C5BD" />
        <circle cx="24" cy="-22" r="7" fill="#F5F4F0" />
        <rect x="-52" y="3" width="50" height="38" rx="4" fill="#DF4B18" />
        <circle cx="-26" cy="21" r="9" fill="#B5380F" />
        <circle cx="-26" cy="21" r="7" fill="#EAE8E1" />
        <rect x="2" y="3" width="50" height="38" rx="4" fill="#F05822" />
        <circle cx="26" cy="21" r="9" fill="#B5380F" />
        <circle cx="26" cy="21" r="7" fill="#F5F4F0" />
        <circle cx="38" cy="30" r="2.5" fill="#2563EB" />
      </g>
    </svg>
  );
}

export default function HeroSection({
  onNavigate,
  onInspectProject,
}: HeroSectionProps) {
  const [planePulse, setPlanePulse] = useState(0);
  const [cardIndex, setCardIndex] = useState(0);

  const featuredProject =
    SHIPPED_SYSTEMS[cardIndex % SHIPPED_SYSTEMS.length] ?? SHIPPED_SYSTEMS[0];
  const cardMeta =
    CARD_ARTWORKS[cardIndex % CARD_ARTWORKS.length] ?? CARD_ARTWORKS[0];

  const handleCyclePrev = () => {
    setCardIndex((prev) => (prev - 1 + SHIPPED_SYSTEMS.length) % SHIPPED_SYSTEMS.length);
  };

  const handleCycleNext = () => {
    setCardIndex((prev) => (prev + 1) % SHIPPED_SYSTEMS.length);
  };

  return (
    <section
      id="home"
      aria-label="Hero"
      className="relative min-h-[100svh] lg:min-h-screen w-full overflow-hidden hero-orange-canvas text-white flex flex-col justify-between"
    >
      <ArchitecturalGrid variant="orange" />

      {/* Main Content Container */}
      <div className="relative z-10 mx-auto flex min-h-[100svh] lg:min-h-screen w-full max-w-[1360px] flex-col justify-between px-4 pt-20 pb-5 sm:px-10 sm:pt-28 sm:pb-10">
        {/* Spacer below top bar */}
        <div className="hidden lg:block h-2" />

        {/* Middle Rail: Left Statement + Monumental Center Sculpture + Right Featured Project Card */}
        <div className="my-auto grid grid-cols-1 lg:grid-cols-12 items-center gap-4 sm:gap-6 lg:gap-4 py-1">
          <div className="lg:col-span-3 max-w-[340px] lg:max-w-[290px]">
            <div className="inline-flex items-center gap-2 mb-2 sm:mb-3">
              <span className="h-2 w-2 rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.6)]" />
              <span className="font-mono-tech text-[10px] font-bold tracking-[0.16em] uppercase text-white/90">
                SYSTEMS PRACTICE
              </span>
            </div>
            <p className="font-sans-body text-xs sm:text-[13px] font-medium uppercase leading-[1.5] sm:leading-[1.55] tracking-[0.02em] text-white/95">
              I engineer production AI systems, multi-tenant platforms, and digital products that are simple, smart, and impactful.
            </p>
          </div>

          <div className="lg:col-span-6 relative z-20 flex items-center justify-center">
            <div className="h-[240px] w-full max-w-[350px] sm:h-[360px] sm:max-w-[500px] lg:h-[520px] lg:w-[620px] lg:max-w-none xl:h-[560px] xl:w-[660px] lg:-my-12">
              <Hero2DRocket
                externalPulse={planePulse}
                onTriggerSurge={() => setPlanePulse((prev) => prev + 1)}
              />
            </div>
          </div>

          {/* Right-Rail Preview Card: Compact Horizontal Strip on Phone, Full Square on Desktop */}
          <div className="lg:col-span-3 flex lg:justify-end mt-5 sm:mt-0">
            <TactileTiltCard maxTiltDeg={4} className="w-full lg:w-auto">
              <div className="w-full lg:w-[228px] bg-white p-2 sm:p-2.5 text-[#0D0D0D] shadow-[0_24px_48px_rgba(0,0,0,0.22)] flex lg:block items-center gap-3">
                <button
                  type="button"
                  onClick={() => onInspectProject(featuredProject)}
                  aria-label={`Inspect featured project ${featuredProject.title}`}
                  className="group block w-[64px] sm:w-[76px] shrink-0 lg:w-full text-left cursor-pointer focus:outline-none"
                >
                  <div className="relative aspect-square w-full overflow-hidden">
                    <HeroCardArtwork projectId={featuredProject.id} />
                  </div>
                </button>

                <div className="flex-1 lg:mt-2.5 flex items-center justify-between gap-2 px-0.5 pt-0.5 text-xs lg:text-[11px] leading-none min-w-0">
                  <button
                    type="button"
                    onClick={() => onInspectProject(featuredProject)}
                    className="inline-flex flex-col lg:flex-row lg:items-center gap-1 font-bold tracking-[0.02em] text-[#0D0D0D] hover:text-[#16181D] transition-colors truncate text-left cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-1 truncate">
                      <span aria-hidden="true" className="text-[#16181D]">✳</span>
                      <span className="truncate">{cardMeta.shortLabel}</span>
                    </span>
                    <span className="lg:hidden font-medium text-[#5C5952] text-[10px]">
                      {cardMeta.shortCat}
                    </span>
                  </button>

                  <div className="flex items-center gap-0.5 sm:gap-1 shrink-0">
                    <span className="hidden lg:inline font-medium text-[#5C5952] text-[10px]">
                      {cardMeta.shortCat}
                    </span>
                    <button
                      type="button"
                      onClick={handleCyclePrev}
                      aria-label="Previous featured project"
                      className="min-h-[38px] min-w-[38px] lg:min-h-0 lg:min-w-0 flex items-center justify-center lg:p-0.5 text-[#5C5952] hover:text-[#0D0D0D] transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4 lg:w-3.5 lg:h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={handleCycleNext}
                      aria-label="Next featured project"
                      className="min-h-[38px] min-w-[38px] lg:min-h-0 lg:min-w-0 flex items-center justify-center lg:p-0.5 text-[#5C5952] hover:text-[#0D0D0D] transition-colors cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4 lg:w-3.5 lg:h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </TactileTiltCard>
          </div>
        </div>

        {/* Bottom Monument Row: Interactive Display Name + Void Black 'Let's Talk' Widget */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 sm:gap-6 lg:gap-8 pt-2 sm:pt-4">
          <InteractiveHeroName
            onInteract={() => {
              setPlanePulse((prev) => prev + 1);
            }}
          />

          {/* Bottom-Right Dark 'Let's Talk' Contact Widget */}
          <div className="w-full sm:w-[320px] shrink-0 bg-[#0D0D0D] p-2.5 sm:p-3 text-white shadow-[0_24px_48px_rgba(0,0,0,0.34)]">
            <div className="flex items-stretch gap-3 sm:gap-3.5">
              {/* Studio Architectural Monogram Block in Obsidian #16181D */}
              <div className="h-[56px] w-[56px] sm:h-[68px] sm:w-[68px] shrink-0 bg-[#16181D] border border-white/10 flex items-center justify-center relative overflow-hidden shadow-[0_8px_16px_rgba(0,0,0,0.3)]">
                <span className="font-display text-xl sm:text-2xl font-extrabold tracking-[-0.05em] text-white">
                  OA
                </span>
              </div>

              <div className="flex flex-1 flex-col justify-between py-0.5 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <span className="font-sans-body text-[11px] font-medium text-white/75">
                    Let&apos;s Talk
                  </span>
                  <span aria-hidden="true" className="text-xs leading-none text-white/70">
                    ✳
                  </span>
                </div>

                <div className="flex items-end justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-display text-sm font-bold tracking-[-0.02em] text-white truncate">
                      Oliyad Abenet
                    </div>
                    <div className="font-sans-body text-[11px] text-white/65 truncate">
                      AI &amp; Systems Engineer
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onNavigate('contact')}
                    aria-label="Go to Contact section"
                    className="flex h-11 w-11 sm:h-9 sm:w-9 shrink-0 items-center justify-center bg-white text-[#0D0D0D] hover:bg-[#16181D] hover:text-white transition-colors cursor-pointer"
                  >
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
