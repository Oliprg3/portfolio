import { useMemo, useState } from 'react';
import { ArrowUpRight, ChevronDown, ChevronUp, FileText } from 'lucide-react';
import {
  ARCHITECTURE_PILLARS,
  RESEARCH_LOGS,
  ResearchLog,
  SHIPPED_SYSTEMS,
  STACK_CAPABILITIES,
  StackTag,
} from '../lib/portfolioData';
import {
  InquiryScope,
  filterResearchByStack,
  filterSystemsByStack,
} from '../lib/portfolioLogic';
import ArchitecturalGrid from './ArchitecturalGrid';
import InteractivePixelWord from './InteractivePixelWord';
import PixelMatrixGridBackdrop from './PixelMatrixGridBackdrop';
import TactileTiltCard from './TactileTiltCard';

interface ServicesAndNotesSectionProps {
  activeTags: StackTag[];
  onToggleTag: (tag: StackTag) => void;
  onClearTags: () => void;
  onOpenReader: (log: ResearchLog) => void;
  onSelectScopeAndContact: (scope: InquiryScope) => void;
}

const SCOPE_FOR_PILLAR: Record<string, InquiryScope> = {
  'model-dev': 'AI / RAG Systems',
  'eval-mon': 'AI / RAG Systems',
  'ml-platform': 'Full-Stack SaaS',
};

const PILLAR_DELIVERABLES: Record<string, string[]> = {
  'model-dev': [
    'Fine-tuned domain transformer adapters with QLoRA 4-bit quantization',
    'Custom pgvector embedding models aligned to enterprise taxonomy',
    'Quantized TensorRT-LLM and GGUF runtime containers with <35ms p95 latency',
  ],
  'eval-mon': [
    'Deterministic regression suites benchmarking prompt drift and recall',
    'Grounding and citation verification gates eliminating ungrounded spans',
    'Structured OpenTelemetry tracing and Prometheus latency percentiles',
  ],
  'ml-platform': [
    'Multi-tenant service orchestration with row-level PostgreSQL isolation',
    'Declarative DAG workflow compiler compiling to hermetic Docker runs',
    'Automated Kubernetes rollout and GPU memory limit governors',
  ],
};

export default function ServicesAndNotesSection({
  activeTags,
  onToggleTag,
  onClearTags,
  onOpenReader,
  onSelectScopeAndContact,
}: ServicesAndNotesSectionProps) {
  const [activeServiceIdx, setActiveServiceIdx] = useState<number>(0);
  const [expandedLogId, setExpandedLogId] = useState<string | null>(
    RESEARCH_LOGS[0].id
  );

  const filteredLogs = useMemo(
    () => filterResearchByStack(RESEARCH_LOGS, activeTags),
    [activeTags]
  );

  const filteredSystemCount = useMemo(
    () => filterSystemsByStack(SHIPPED_SYSTEMS, activeTags).length,
    [activeTags]
  );

  const activePillar =
    ARCHITECTURE_PILLARS[activeServiceIdx] ?? ARCHITECTURE_PILLARS[0];
  const activeScope = SCOPE_FOR_PILLAR[activePillar.id] ?? 'Advisory';
  const activeDeliverables = PILLAR_DELIVERABLES[activePillar.id] ?? [];

  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className="relative bg-[#ECEAE3] dark:bg-[#0D0D0D] text-[#0D0D0D] dark:text-[#F5F4F0] border-t border-[#0D0D0D]/12 dark:border-white/12 py-14 sm:py-20 lg:py-32 transition-colors duration-200 overflow-hidden"
    >
      <PixelMatrixGridBackdrop variant="light" />
      <ArchitecturalGrid variant="light" mode="columns" />

      <div className="relative z-10 mx-auto max-w-[1360px] px-4 sm:px-10">
        {/* SERVICES HEADER */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6 pb-8 sm:pb-10 border-b border-[#0D0D0D]/12 dark:border-white/12">
          <div>
            <div className="flex items-center gap-3 font-mono-tech text-xs font-medium text-[#C93E0F] dark:text-[#F26430] uppercase tracking-[0.14em]">
              <span className="tabular-nums">03</span>
              <span className="h-px w-8 bg-[#0D0D0D]/25 dark:bg-white/25" />
              <span>Services &amp; Capabilities</span>
            </div>
            <h2
              id="services-heading"
              className="mt-4 font-display text-[clamp(2.05rem,7.5vw,4rem)] sm:text-[clamp(2.35rem,4.8vw,4rem)] font-extrabold uppercase leading-[0.94] tracking-[-0.04em] text-[#0D0D0D] dark:text-white"
            >
              <InteractivePixelWord text="WHAT WE BUILD." />
            </h2>
          </div>

          <span className="font-mono-tech text-xs text-[#4A4741] dark:text-[#B5B0A8] tabular-nums">
            03 Core Disciplines
          </span>
        </div>

        {/* Interactive 3-Pillar Service Split */}
        <div className="mt-8 sm:mt-12 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
          {/* Active Service Detailed Brief & Deliverables (below discipline list on phone for immediate feedback) */}
          <div className="lg:col-span-5 order-2 lg:order-1 space-y-4">
            <p className="font-sans-body text-sm sm:text-base text-[#0D0D0D] dark:text-white/90 leading-relaxed font-medium">
              Every engagement spans architecture design, backend invariants, and
              production deployment—never isolated slide decks.
            </p>
            <TactileTiltCard maxTiltDeg={2}>
              <div className="bg-white dark:bg-[#161616] border border-[#0D0D0D]/12 dark:border-white/12 p-5 sm:p-7 space-y-4 shadow-sm dark:shadow-xl transition-colors">
                <div className="flex items-center justify-between gap-2">
                  <div className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C93E0F] dark:text-[#F26430] tabular-nums">
                    Active Discipline · 0{activeServiceIdx + 1}
                  </div>
                  <span className="font-mono-tech text-[11px] text-[#4A4741] dark:text-[#B5B0A8]">
                    Scope: {activeScope}
                  </span>
                </div>

                <h3 className="font-display text-2xl font-bold tracking-[-0.025em] text-[#0D0D0D] dark:text-white">
                  {activePillar.title}
                </h3>
                <p className="font-sans-body text-sm text-[#4A4741] dark:text-[#B5B0A8] leading-relaxed">
                  {activePillar.description}
                </p>

                {/* Concrete Deliverables */}
                <div className="pt-2 border-t border-[#0D0D0D]/10 dark:border-white/10 space-y-2">
                  <div className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.12em] text-[#C93E0F] dark:text-[#F26430]">
                    Deliverables &amp; Artifacts:
                  </div>
                  <ul className="space-y-1.5">
                    {activeDeliverables.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2 font-sans-body text-xs text-[#0D0D0D] dark:text-[#E2DFD9] leading-relaxed"
                      >
                        <span className="font-mono-tech text-xs text-[#DF4B18] mt-0.5 shrink-0">
                          —
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-2 font-mono-tech text-xs text-[#4A4741] dark:text-[#B5B0A8]">
                  Stack: {activePillar.artifacts.join(' · ')}
                </div>

                <div className="pt-4 border-t border-[#0D0D0D]/10 dark:border-white/10 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onSelectScopeAndContact(activeScope)}
                    className="inline-flex min-h-[44px] w-full sm:w-auto items-center justify-center gap-2 bg-[#DF4B18] px-5 py-3 font-sans-body text-xs font-semibold uppercase tracking-[0.06em] text-white hover:bg-[#B83A12] transition-colors cursor-pointer"
                  >
                    <span>Request Scope ({activeScope})</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </TactileTiltCard>
          </div>

          {/* 3 Disciplines Selector List (top on mobile, right column on desktop) */}
          <div className="lg:col-span-7 order-1 lg:order-2 divide-y divide-[#0D0D0D]/12 dark:divide-white/12 border-y border-[#0D0D0D]/12 dark:border-white/12 bg-white dark:bg-[#141414] transition-colors">
            {ARCHITECTURE_PILLARS.map((pillar, idx) => {
              const active = idx === activeServiceIdx;
              return (
                <button
                  key={pillar.id}
                  type="button"
                  onMouseEnter={() => setActiveServiceIdx(idx)}
                  onClick={() => setActiveServiceIdx(idx)}
                  className={`w-full p-4 sm:p-7 text-left transition-colors cursor-pointer flex items-start justify-between gap-4 sm:gap-6 ${
                    active
                      ? 'bg-[#F9F8F5] dark:bg-[#1E1E1E]'
                      : 'hover:bg-[#F9F8F5] dark:hover:bg-[#181818]'
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-3">
                      <span
                        className={`font-mono-tech text-xs font-semibold tabular-nums ${
                          active
                            ? 'text-[#C93E0F] dark:text-[#F26430]'
                            : 'text-[#4A4741] dark:text-white/50'
                        }`}
                      >
                        0{idx + 1}
                      </span>
                      <h3 className="font-display text-xl sm:text-2xl font-bold tracking-[-0.025em] text-[#0D0D0D] dark:text-white">
                        {pillar.title}
                      </h3>
                    </div>
                    <p className="font-sans-body text-sm text-[#4A4741] dark:text-[#B5B0A8] pl-7">
                      {pillar.subtitle}
                    </p>
                  </div>

                  <ArrowUpRight
                    className={`w-5 h-5 shrink-0 transition-colors ${
                      active
                        ? 'text-[#DF4B18]'
                        : 'text-[#0D0D0D]/35 dark:text-white/35'
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* ENGINEERING NOTES & STACK FILTER */}
        <div
          id="research"
          className="mt-14 sm:mt-24 pt-12 sm:pt-16 border-t border-[#0D0D0D]/12 dark:border-white/12"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8">
            <div>
              <div className="font-mono-tech text-xs font-medium text-[#C93E0F] dark:text-[#F26430] uppercase tracking-[0.14em]">
                Engineering Notes
              </div>
              <h3 className="mt-2 font-display text-2xl sm:text-3xl font-extrabold tracking-[-0.03em] text-[#0D0D0D] dark:text-white">
                <InteractivePixelWord
                  text="ARCHITECTURE BRIEFS"
                  triggerOnView={false}
                />{' '}
                &amp; STACK
              </h3>
            </div>
            <div className="font-mono-tech text-xs text-[#4A4741] dark:text-[#B5B0A8] tabular-nums">
              {filteredLogs.length} / {RESEARCH_LOGS.length} notes
            </div>
          </div>

          <div className="border border-[#0D0D0D]/12 dark:border-white/12 divide-y divide-[#0D0D0D]/12 dark:divide-white/12 bg-white dark:bg-[#141414] transition-colors">
            {filteredLogs.length === 0 ? (
              <div className="p-10 text-center">
                <p className="font-sans-body text-base font-semibold text-[#0D0D0D] dark:text-white">
                  No engineering notes match the current stack filter.
                </p>
                <button
                  type="button"
                  onClick={onClearTags}
                  className="mt-4 bg-[#DF4B18] px-4 py-2 font-sans-body text-xs font-semibold text-white cursor-pointer"
                >
                  Clear stack filter
                </button>
              </div>
            ) : (
              filteredLogs.map((log) => {
                const isExpanded = expandedLogId === log.id;
                return (
                  <div
                    key={log.id}
                    className={`transition-colors ${
                      isExpanded ? 'bg-[#F9F8F5] dark:bg-[#1A1A1A]' : ''
                    }`}
                  >
                    <div className="p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedLogId(isExpanded ? null : log.id)
                        }
                        aria-expanded={isExpanded}
                        className="flex-1 text-left flex items-start gap-4 cursor-pointer"
                      >
                        <FileText className="w-5 h-5 text-[#DF4B18] mt-0.5 shrink-0" />
                        <div>
                          <h4 className="font-display text-base sm:text-lg font-bold tracking-[-0.015em] text-[#0D0D0D] dark:text-white">
                            {log.title}
                          </h4>
                          <div className="mt-1.5 flex flex-wrap items-center gap-2 font-mono-tech text-xs text-[#4A4741] dark:text-[#B5B0A8]">
                            <span className="text-[#C93E0F] dark:text-[#F26430] font-medium">
                              {log.venue}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">{log.year}</span>
                            <span aria-hidden="true">·</span>
                            <span>{log.readTime}</span>
                            <span aria-hidden="true">·</span>
                            <span className="text-[#0D0D0D]/80 dark:text-white/75">
                              {log.tags.join(' / ')}
                            </span>
                          </div>
                        </div>
                      </button>

                      <div className="flex items-center gap-3 shrink-0">
                        <button
                          type="button"
                          onClick={() => onOpenReader(log)}
                          className="min-h-[42px] border border-[#0D0D0D]/20 dark:border-white/25 bg-[#0D0D0D] dark:bg-[#0D0D0D] px-4 py-2 font-sans-body text-xs font-semibold text-white hover:border-[#DF4B18] hover:bg-[#DF4B18] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Read Note
                        </button>
                        <button
                          type="button"
                          aria-label={
                            isExpanded
                              ? `Collapse ${log.title}`
                              : `Expand ${log.title}`
                          }
                          onClick={() =>
                            setExpandedLogId(isExpanded ? null : log.id)
                          }
                          className="min-h-[42px] min-w-[42px] inline-flex items-center justify-center border border-[#0D0D0D]/15 dark:border-white/15 p-2 text-[#4A4741] dark:text-white/70 hover:border-[#0D0D0D] dark:hover:border-white/40 cursor-pointer"
                        >
                          {isExpanded ? (
                            <ChevronUp className="w-4 h-4" />
                          ) : (
                            <ChevronDown className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="px-5 sm:px-6 pb-6 pt-4 border-t border-[#0D0D0D]/10 dark:border-white/10 grid grid-cols-1 lg:grid-cols-12 gap-6">
                        <div className="lg:col-span-6">
                          <div className="font-mono-tech text-[11px] font-semibold tracking-[0.12em] text-[#C93E0F] dark:text-[#F26430] uppercase">
                            Summary
                          </div>
                          <p className="mt-2 font-sans-body text-sm text-[#0D0D0D] dark:text-white/85 leading-relaxed">
                            {log.abstract}
                          </p>
                        </div>

                        <div className="lg:col-span-6">
                          <div className="font-mono-tech text-[11px] font-semibold tracking-[0.12em] text-[#4A4741] dark:text-white/65 uppercase">
                            Key Takeaways
                          </div>
                          <ul className="mt-2 space-y-1.5">
                            {log.takeaways.map((point) => (
                              <li
                                key={point}
                                className="font-sans-body text-sm text-[#4A4741] dark:text-[#B5B0A8] flex items-start gap-2"
                              >
                                <span className="font-mono-tech text-xs text-[#DF4B18] mt-0.5">
                                  —
                                </span>
                                <span>{point}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* Core Stack Filter Bar */}
          <div className="mt-12 pt-10 border-t border-[#0D0D0D]/12 dark:border-white/12">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h4 className="font-display text-lg font-bold tracking-[-0.02em] text-[#0D0D0D] dark:text-white">
                  Filter by Core Stack
                </h4>
                <p className="mt-1 font-sans-body text-sm text-[#4A4741] dark:text-[#B5B0A8]">
                  Cross-filters both Shipped Systems above and Engineering Notes here.
                </p>
              </div>

              <div className="flex items-center gap-4 font-mono-tech text-xs tabular-nums">
                <span
                  data-testid="filter-count"
                  className="font-medium text-[#C93E0F] dark:text-[#F26430]"
                >
                  {filteredSystemCount} systems · {filteredLogs.length} notes
                </span>
                {activeTags.length > 0 && (
                  <button
                    type="button"
                    onClick={onClearTags}
                    className="font-sans-body font-semibold text-[#0D0D0D] dark:text-white underline underline-offset-4 cursor-pointer whitespace-nowrap"
                  >
                    Clear all
                  </button>
                )}
              </div>
            </div>

            <div className="mt-5 flex items-center gap-2 sm:gap-2.5 overflow-x-auto no-scrollbar sm:overflow-visible sm:flex-wrap -mx-4 px-4 sm:mx-0 sm:px-0 pb-1 sm:pb-0">
              {STACK_CAPABILITIES.map((cap) => {
                const active = activeTags.includes(cap.id);
                return (
                  <button
                    key={cap.id}
                    type="button"
                    onClick={() => onToggleTag(cap.id)}
                    aria-pressed={active}
                    className={`min-h-[40px] border px-4 py-2 font-sans-body text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'border-[#DF4B18] bg-[#DF4B18] text-white'
                        : 'border-[#0D0D0D]/15 dark:border-white/15 bg-white dark:bg-[#161616] text-[#0D0D0D] dark:text-white/85 hover:border-[#0D0D0D] dark:hover:border-white/45'
                    }`}
                  >
                    {cap.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
