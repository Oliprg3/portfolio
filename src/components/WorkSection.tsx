import { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  Code2,
  Database,
  Gauge,
  Layers,
  LayoutGrid,
  List,
  Search,
} from 'lucide-react';
import {
  ARCHITECTURE_TRADE_OFFS,
  NEURALFORGE_NODES,
  ProjectCategoryGroup,
  RAG_CORPUS_CHUNKS,
  RAG_SAMPLE_QUERIES,
  RONA_LAYER_NOTES,
  RonaLayerNote,
  SHIPPED_SYSTEMS,
  ShippedSystem,
  StackTag,
} from '../lib/portfolioData';
import {
  computeCosineRetrieval,
  filterSystemsByCategory,
  filterSystemsByStack,
} from '../lib/portfolioLogic';
import ArchitecturalGrid from './ArchitecturalGrid';
import InteractivePixelWord from './InteractivePixelWord';
import PixelMatrixGridBackdrop from './PixelMatrixGridBackdrop';

interface WorkSectionProps {
  activeTags: StackTag[];
  onClearTags: () => void;
  onInspectProject: (project: ShippedSystem) => void;
}

const CATEGORIES: ProjectCategoryGroup[] = [
  'All',
  'SaaS & ERP',
  'AI & RAG',
  'ML Tooling',
  'Web Apps',
];

type RagRetrievalMode = 'hybrid' | 'dense' | 'sparse';

const RAG_MODE_BENCHMARKS: Record<
  RagRetrievalMode,
  { label: string; latency: string; recall: string; precision: string }
> = {
  hybrid: {
    label: 'Hybrid (RRF + Cross-Encoder)',
    latency: '42ms p95',
    recall: '94.2%',
    precision: '91.8%',
  },
  dense: {
    label: 'Dense Only (pgvector HNSW)',
    latency: '18ms p95',
    recall: '78.4%',
    precision: '72.0%',
  },
  sparse: {
    label: 'Sparse Only (BM25 Lexical)',
    latency: '12ms p95',
    recall: '71.0%',
    precision: '84.5%',
  },
};

const RONA_LAYER_SPECS: Record<RonaLayerNote['id'], string> = {
  frontend: `// Next.js 15 SSR Workspace Session Context
export async function getTenantWorkspaceContext(req: Request) {
  const host = req.headers.get('x-tenant-host');
  const tenant = await resolveTenantByHost(host);
  return { tenantId: tenant.id, role: tenant.membershipRole, edgeRegion: 'fra1' };
}`,
  api: `// NestJS CQRS Invariant Guard
@CommandHandler(RecordLedgerEntryCommand)
export class RecordLedgerHandler implements ICommandHandler {
  async execute({ tenantId, idempotencyKey, entries }: RecordLedgerEntryCommand) {
    return this.prisma.$transaction(async (tx) => {
      await tx.$executeRaw\`SET LOCAL app.tenant_id = \${tenantId}\`;
      return this.ledgerService.appendBalancedDoubleEntry(tx, idempotencyKey, entries);
    });
  }
}`,
  'ai-service': `# FastAPI Python Retrieval Microservice Bridge
@router.post("/v1/forecast/demand")
async def forecast_sku_demand(req: SkuDemandRequest, tenant: TenantToken = Depends(verify_token)):
    embeddings = await embed_sku_history(req.history_tokens)
    scored = await vector_store.query_hybrid(tenant.tenant_id, embeddings, top_k=5)
    return {"forecast": run_inference_tensorrt(scored), "latency_ms": 24.8}`,
  database: `-- PostgreSQL 16 Row-Level Security Isolation Policy
ALTER TABLE tenant_ledgers ENABLE ROW LEVEL SECURITY;
CREATE POLICY rona_tenant_isolation ON tenant_ledgers
  USING (tenant_id = current_setting('app.tenant_id', true)::uuid)
  WITH CHECK (tenant_id = current_setting('app.tenant_id', true)::uuid);`,
  observability: `# OpenTelemetry + AWS ECS Blue/Green Health Gate
otel_trace:
  propagator: [tracecontext, baggage]
  exporters: [otlp_prometheus, jaeger]
ecs_service:
  health_check: GET /health/ready (pg_rls_check + pgvector_ping)
  drain_timeout_seconds: 30`,
};

const RAG_PIPELINE_SPEC = `-- Hybrid pgvector HNSW + BM25 Reciprocal Rank Fusion (k=60)
WITH dense AS (
  SELECT id, ROW_NUMBER() OVER (ORDER BY embedding <=> $1) AS r
  FROM doc_chunks WHERE tenant_id = current_setting('app.tenant_id')::uuid LIMIT 50
),
sparse AS (
  SELECT id, ROW_NUMBER() OVER (ORDER BY ts_rank_cd(tsv, plainto_tsquery($2)) DESC) AS r
  FROM doc_chunks WHERE tenant_id = current_setting('app.tenant_id')::uuid LIMIT 50
)
SELECT COALESCE(d.id, s.id) AS chunk_id,
       COALESCE(1.0 / (60 + d.r), 0.0) + COALESCE(1.0 / (60 + s.r), 0.0) AS rrf_score
FROM dense d FULL OUTER JOIN sparse s ON d.id = s.id
ORDER BY rrf_score DESC LIMIT $3;`;

export default function WorkSection({
  activeTags,
  onClearTags,
  onInspectProject,
}: WorkSectionProps) {
  const [selectedCategory, setSelectedCategory] =
    useState<ProjectCategoryGroup>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'showcase' | 'index'>('showcase');

  // Rona State
  const [selectedRonaLayerId, setSelectedRonaLayerId] =
    useState<RonaLayerNote['id']>('frontend');
  const [showRonaSpecCode, setShowRonaSpecCode] = useState(false);
  const [expandedTradeOffs, setExpandedTradeOffs] = useState<Record<string, boolean>>({
    'rona-erp': false,
    'rag-engine': false,
    neuralforge: false,
    'ethio-impact-novus': false,
  });

  // RAG Engine State
  const [ragQuery, setRagQuery] = useState<string>(RAG_SAMPLE_QUERIES[0]);
  const [ragTopK, setRagTopK] = useState<2 | 3 | 5>(3);
  const [ragMode, setRagMode] = useState<RagRetrievalMode>('hybrid');
  const [showRagSpecCode, setShowRagSpecCode] = useState(false);

  // NeuralForge State
  const [activeForgeStepId, setActiveForgeStepId] = useState<string>('train');

  // Web Platforms State
  const [platformTab, setPlatformTab] = useState<'ethio-impact' | 'novus'>(
    'ethio-impact'
  );

  const visibleSystems = useMemo(() => {
    const byStack = filterSystemsByStack(SHIPPED_SYSTEMS, activeTags);
    const byCat = filterSystemsByCategory(byStack, selectedCategory);
    const q = searchQuery.trim().toLowerCase();
    if (!q) return byCat;
    return byCat.filter((sys) =>
      `${sys.title} ${sys.category} ${sys.summary} ${sys.tags.join(' ')}`
        .toLowerCase()
        .includes(q)
    );
  }, [activeTags, selectedCategory, searchQuery]);

  const visibleIds = useMemo(
    () => new Set(visibleSystems.map((s) => s.id)),
    [visibleSystems]
  );

  const ragResults = useMemo(() => {
    const minThreshold = ragMode === 'sparse' ? 0.2 : 0.35;
    return computeCosineRetrieval(ragQuery, RAG_CORPUS_CHUNKS, ragTopK, minThreshold);
  }, [ragQuery, ragTopK, ragMode]);

  const activeRonaLayer =
    RONA_LAYER_NOTES.find((layer) => layer.id === selectedRonaLayerId) ??
    RONA_LAYER_NOTES[0];

  const activeForgeStage =
    NEURALFORGE_NODES.find((node) => node.id === activeForgeStepId) ??
    NEURALFORGE_NODES[0];

  const toggleTradeOff = (projectId: string) => {
    setExpandedTradeOffs((prev) => ({
      ...prev,
      [projectId]: !prev[projectId],
    }));
  };

  const ronaProject = SHIPPED_SYSTEMS.find((s) => s.id === 'rona-erp')!;
  const ragProject = SHIPPED_SYSTEMS.find((s) => s.id === 'rag-engine')!;
  const forgeProject = SHIPPED_SYSTEMS.find((s) => s.id === 'neuralforge')!;
  const webProject = SHIPPED_SYSTEMS.find((s) => s.id === 'ethio-impact-novus')!;

  return (
    <section
      id="work"
      aria-labelledby="work-heading"
      className="relative bg-[#F5F4F0] dark:bg-[#0D0D0D] text-[#0D0D0D] dark:text-[#F5F4F0] border-t border-[#0D0D0D]/12 dark:border-white/12 py-14 sm:py-20 lg:py-32 transition-colors duration-200 overflow-hidden"
    >
      <PixelMatrixGridBackdrop variant="light" />
      <ArchitecturalGrid variant="light" mode="columns" />

      <div className="relative z-10 mx-auto max-w-[1360px] px-4 sm:px-10">
        {/* Header + Category Filter Bar */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 sm:gap-8 pb-6 sm:pb-8 border-b border-[#0D0D0D]/12 dark:border-white/12">
          <div>
            <div className="flex items-center gap-3 font-mono-tech text-xs font-medium text-[#C93E0F] dark:text-[#F26430] uppercase tracking-[0.14em]">
              <span className="tabular-nums">02</span>
              <span className="h-px w-8 bg-[#0D0D0D]/25 dark:bg-white/25" />
              <span>Selected Work</span>
            </div>
            <h2
              id="work-heading"
              className="mt-4 font-display text-[clamp(2.05rem,7.5vw,4rem)] sm:text-[clamp(2.35rem,4.8vw,4rem)] font-extrabold uppercase leading-[0.94] tracking-[-0.04em] text-[#0D0D0D] dark:text-white"
            >
              <InteractivePixelWord text="SHIPPED" /> SYSTEMS.
            </h2>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar sm:overflow-visible sm:flex-wrap -mx-4 px-4 sm:mx-0 sm:px-0 pb-1 sm:pb-0">
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`min-h-[40px] px-3.5 py-2 font-sans-body text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#0D0D0D] dark:bg-white text-white dark:text-[#0D0D0D]'
                      : 'border border-[#0D0D0D]/15 dark:border-white/15 bg-white dark:bg-[#161616] text-[#5C5952] dark:text-[#9D9890] hover:border-[#0D0D0D] dark:hover:border-white'
                  }`}
                >
                  {cat}
                </button>
              );
            })}

            {activeTags.length > 0 && (
              <button
                type="button"
                onClick={onClearTags}
                className="min-h-[40px] px-3.5 py-2 bg-[#DF4B18] font-sans-body text-xs font-semibold text-white hover:bg-[#B83A12] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Reset stack filter
              </button>
            )}
          </div>
        </div>

        {/* Sub-toolbar: Count + Search + Showcase/Index View Switcher */}
        <div className="mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4 font-mono-tech text-xs text-[#5C5952] dark:text-[#9D9890] tabular-nums">
            <span>
              Showing {visibleSystems.length} / {SHIPPED_SYSTEMS.length} systems
            </span>
            {activeTags.length > 0 && (
              <span>Stack: {activeTags.join(', ')}</span>
            )}
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 sm:gap-3 w-full sm:w-auto">
            <div className="flex flex-1 sm:flex-none items-center gap-2 border border-[#0D0D0D]/15 dark:border-white/15 bg-white dark:bg-[#161616] px-3 py-2 sm:py-1.5 min-w-0">
              <Search className="w-3.5 h-3.5 text-[#5C5952] dark:text-[#9D9890] shrink-0" />
              <label htmlFor="work-search-input" className="sr-only">
                Search shipped systems
              </label>
              <input
                id="work-search-input"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter by name or stack..."
                className="w-full sm:w-48 bg-transparent font-sans-body text-base sm:text-xs text-[#0D0D0D] dark:text-white placeholder:text-[#5C5952] dark:placeholder:text-[#9D9890] focus:outline-none"
              />
            </div>

            <div
              role="group"
              aria-label="Work layout mode"
              className="inline-flex border border-[#0D0D0D]/15 dark:border-white/15 bg-white dark:bg-[#161616] p-0.5"
            >
              <button
                type="button"
                onClick={() => setViewMode('showcase')}
                aria-pressed={viewMode === 'showcase'}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 font-sans-body text-xs font-semibold transition-colors cursor-pointer ${
                  viewMode === 'showcase'
                    ? 'bg-[#0D0D0D] dark:bg-white text-white dark:text-[#0D0D0D]'
                    : 'text-[#5C5952] dark:text-[#9D9890] hover:text-[#0D0D0D] dark:hover:text-white'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>Showcase</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('index')}
                aria-pressed={viewMode === 'index'}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 font-sans-body text-xs font-semibold transition-colors cursor-pointer ${
                  viewMode === 'index'
                    ? 'bg-[#0D0D0D] dark:bg-white text-white dark:text-[#0D0D0D]'
                    : 'text-[#5C5952] dark:text-[#9D9890] hover:text-[#0D0D0D] dark:hover:text-white'
                }`}
              >
                <List className="w-3.5 h-3.5" />
                <span>Index</span>
              </button>
            </div>
          </div>
        </div>

        {/* Empty Filter State */}
        {visibleSystems.length === 0 ? (
          <div className="mt-10 border border-[#0D0D0D]/15 dark:border-white/15 bg-white dark:bg-[#161616] p-12 text-center">
            <h3 className="font-display text-2xl font-bold tracking-[-0.02em] text-[#0D0D0D] dark:text-white">
              No systems match these filters
            </h3>
            <p className="mt-2 font-sans-body text-sm text-[#5C5952] dark:text-[#9D9890]">
              Clear the active category, search text, or stack filters to view all projects.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('All');
                setSearchQuery('');
                onClearTags();
              }}
              className="mt-6 bg-[#DF4B18] px-5 py-2.5 font-sans-body text-xs font-semibold uppercase tracking-[0.06em] text-white cursor-pointer"
            >
              Show all systems
            </button>
          </div>
        ) : viewMode === 'index' ? (
          <div className="mt-8 border border-[#0D0D0D]/15 dark:border-white/15 bg-white dark:bg-[#161616] divide-y divide-[#0D0D0D]/12 dark:divide-white/12">
            {visibleSystems.map((sys, idx) => (
              <div
                key={sys.id}
                className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center hover:bg-[#F5F4F0] dark:hover:bg-[#1C1C1C] transition-colors"
              >
                <div className="lg:col-span-1 font-mono-tech text-xs text-[#DF4B18] tabular-nums">
                  0{idx + 1}
                </div>
                <div className="lg:col-span-3">
                  <div className="font-display text-lg font-bold tracking-[-0.02em] text-[#0D0D0D] dark:text-white">
                    {sys.title}
                  </div>
                  <div className="font-mono-tech text-[11px] text-[#5C5952] dark:text-[#9D9890] tabular-nums">
                    {sys.year} · {sys.category}
                  </div>
                </div>
                <div className="lg:col-span-4 font-sans-body text-xs sm:text-sm text-[#5C5952] dark:text-[#9D9890] leading-relaxed">
                  {sys.summary}
                </div>
                <div className="lg:col-span-2 font-mono-tech text-[11px] text-[#0D0D0D] dark:text-white">
                  {sys.tags.slice(0, 3).join(' / ')}
                </div>
                <div className="lg:col-span-2 flex lg:justify-end">
                  <button
                    type="button"
                    onClick={() => onInspectProject(sys)}
                    className="inline-flex items-center gap-1.5 bg-[#0D0D0D] dark:bg-white px-4 py-2 font-sans-body text-xs font-semibold text-white dark:text-[#0D0D0D] hover:bg-[#DF4B18] dark:hover:bg-[#DF4B18] dark:hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Open Brief</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* 01 — RONA ERP (Featured Wide Architectural Card + Spec Inspector) */}
            {visibleIds.has('rona-erp') && (
              <article className="lg:col-span-7 bg-white dark:bg-[#161616] border border-[#0D0D0D]/12 dark:border-white/12 p-5 sm:p-8 flex flex-col justify-between gap-6 transition-colors shadow-sm min-w-0">
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#0D0D0D]/10 dark:border-white/10 pb-4">
                    <div className="flex items-center gap-2.5 text-xs">
                      <span className="font-bold text-[#0D0D0D] dark:text-white">✳ RONA ERP</span>
                      <span className="text-[#5C5952] dark:text-[#9D9890]">/Multi-Tenant SaaS ERP · 2025</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <a
                        href="https://rona.pro.et"
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex min-h-[38px] items-center gap-1 border border-[#0D0D0D]/15 dark:border-white/15 px-3 py-1.5 font-mono-tech text-[11px] text-[#0D0D0D] dark:text-white hover:border-[#DF4B18] hover:text-[#DF4B18] transition-colors whitespace-nowrap shrink-0"
                      >
                        <span>rona.pro.et</span>
                        <ArrowUpRight className="w-3 h-3" />
                      </a>
                      <button
                        type="button"
                        onClick={() => onInspectProject(ronaProject)}
                        className="inline-flex min-h-[38px] items-center gap-1 bg-[#0D0D0D] dark:bg-white px-3 py-1.5 font-sans-body text-xs font-semibold text-white dark:text-[#0D0D0D] hover:bg-[#DF4B18] dark:hover:bg-[#DF4B18] dark:hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <span>Case Study</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-display text-2xl sm:text-3xl font-extrabold tracking-[-0.03em] text-[#0D0D0D] dark:text-white">
                      <InteractivePixelWord text="Rona ERP" triggerOnView={false} />
                    </h3>
                    <p className="mt-2 font-sans-body text-sm sm:text-base text-[#4A4741] dark:text-[#B5B0A8] leading-relaxed">
                      Multi-tenant enterprise resource planning suite unifying NestJS
                      domain ledgers, Next.js workspaces, a FastAPI AI microservice,
                      and PostgreSQL Row-Level Security isolation.
                    </p>
                  </div>
                </div>

                {/* Interactive 4-Layer Spec Inspector */}
                <div className="border-t border-[#0D0D0D]/10 dark:border-white/10 pt-5 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div
                      role="tablist"
                      aria-label="Rona ERP architecture layers"
                      className="flex items-center gap-2 overflow-x-auto no-scrollbar sm:overflow-visible sm:flex-wrap pb-0.5 sm:pb-0"
                    >
                      {RONA_LAYER_NOTES.map((layer) => {
                        const selected = layer.id === selectedRonaLayerId;
                        return (
                          <button
                            key={layer.id}
                            type="button"
                            role="tab"
                            aria-selected={selected}
                            onClick={() => setSelectedRonaLayerId(layer.id)}
                            className={`min-h-[38px] px-3.5 py-2 font-sans-body text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                              selected
                                ? 'bg-[#DF4B18] text-white'
                                : 'border border-[#0D0D0D]/15 dark:border-white/15 bg-[#F5F4F0] dark:bg-[#1E1E1E] text-[#5C5952] dark:text-[#9D9890] hover:text-[#0D0D0D] dark:hover:text-white'
                            }`}
                          >
                            {layer.tabLabel}
                          </button>
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowRonaSpecCode((prev) => !prev)}
                      className="inline-flex min-h-[36px] items-center gap-1.5 font-mono-tech text-xs text-[#5C5952] dark:text-[#9D9890] hover:text-[#DF4B18] dark:hover:text-[#DF4B18] transition-colors cursor-pointer self-start sm:self-auto"
                    >
                      <Code2 className="w-3.5 h-3.5" />
                      <span>{showRonaSpecCode ? 'View Summary' : 'View Spec Invariant'}</span>
                    </button>
                  </div>

                  <div className="bg-[#F5F4F0] dark:bg-[#1B1B1B] border border-[#0D0D0D]/10 dark:border-white/10 p-5 space-y-3 transition-colors">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h4 className="font-display text-base font-bold text-[#0D0D0D] dark:text-white">
                        {activeRonaLayer.layerName}
                      </h4>
                      <span className="font-mono-tech text-[11px] text-[#DF4B18]">
                        {activeRonaLayer.stack}
                      </span>
                    </div>

                    {showRonaSpecCode ? (
                      <pre className="p-3 bg-[#0D0D0D] text-[#E2DFD9] border border-white/10 font-mono-tech text-xs overflow-x-auto leading-relaxed whitespace-pre-wrap">
                        {RONA_LAYER_SPECS[activeRonaLayer.id]}
                      </pre>
                    ) : (
                      <>
                        <p className="font-sans-body text-sm text-[#5C5952] dark:text-[#9D9890] leading-relaxed">
                          {activeRonaLayer.summary}
                        </p>
                        <ul className="space-y-1.5 pt-1">
                          {activeRonaLayer.responsibilities.map((item) => (
                            <li
                              key={item}
                              className="flex items-start gap-2 font-sans-body text-xs sm:text-sm text-[#0D0D0D] dark:text-white"
                            >
                              <span className="font-mono-tech text-[#DF4B18]">—</span>
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </>
                    )}
                  </div>
                </div>

                {/* Expandable Architecture & Trade-Offs Brief */}
                <div className="border-t border-[#0D0D0D]/10 dark:border-white/10 pt-4">
                  <button
                    type="button"
                    onClick={() => toggleTradeOff('rona-erp')}
                    aria-expanded={expandedTradeOffs['rona-erp']}
                    className="w-full flex items-center justify-between text-left font-sans-body text-xs font-semibold uppercase tracking-[0.08em] text-[#0D0D0D] dark:text-white hover:text-[#DF4B18] transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <Database className="w-3.5 h-3.5 text-[#DF4B18]" />
                      <span>Architecture Decisions &amp; Real Trade-Offs (3)</span>
                    </span>
                    {expandedTradeOffs['rona-erp'] ? (
                      <ChevronUp className="w-4 h-4 text-[#DF4B18]" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </button>

                  {expandedTradeOffs['rona-erp'] && (
                    <div className="mt-4 pt-4 border-t border-[#0D0D0D]/10 dark:border-white/10 space-y-4">
                      {ARCHITECTURE_TRADE_OFFS['rona-erp'].map((to) => (
                        <div
                          key={to.decision}
                          className="p-3.5 bg-[#F5F4F0] dark:bg-[#1B1B1B] border border-[#0D0D0D]/10 dark:border-white/10 space-y-1.5"
                        >
                          <div className="font-mono-tech text-[11px] font-bold text-[#DF4B18] uppercase">
                            Decision: {to.decision}
                          </div>
                          <div className="font-sans-body text-xs font-semibold text-[#0D0D0D] dark:text-white">
                            Chosen: <span className="font-normal">{to.chosen}</span>
                          </div>
                          <div className="font-sans-body text-xs text-[#5C5952] dark:text-[#9D9890]">
                            Rejected: {to.alternative}
                          </div>
                          <p className="font-sans-body text-xs text-[#0D0D0D] dark:text-[#D1CDC7] leading-relaxed pt-1">
                            {to.rationale}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </article>
            )}

            {/* 02 — PRODUCTION RAG ENGINE (Latency Trade-Off Simulator & Spec Inspector) */}
            {visibleIds.has('rag-engine') && (
              <article className="lg:col-span-5 bg-white dark:bg-[#161616] border border-[#0D0D0D]/12 dark:border-white/12 p-5 sm:p-8 flex flex-col justify-between gap-6 transition-colors shadow-sm min-w-0">
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3 border-b border-[#0D0D0D]/10 dark:border-white/10 pb-4">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-bold text-[#0D0D0D] dark:text-white">✳ RAG ENGINE</span>
                      <span className="text-[#5C5952] dark:text-[#9D9890]">/Hybrid Retrieval · 2025</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onInspectProject(ragProject)}
                      className="inline-flex min-h-[38px] items-center gap-1 bg-[#0D0D0D] dark:bg-white px-3 py-1.5 font-sans-body text-xs font-semibold text-white dark:text-[#0D0D0D] hover:bg-[#DF4B18] dark:hover:bg-[#DF4B18] dark:hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>Brief</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div>
                    <h3 className="font-display text-2xl font-extrabold tracking-[-0.03em] text-[#0D0D0D] dark:text-white">
                      <InteractivePixelWord text="Production RAG" triggerOnView={false} /> Engine
                    </h3>
                    <p className="mt-2 font-sans-body text-sm text-[#4A4741] dark:text-[#B5B0A8] leading-relaxed">
                      Hybrid dense + BM25 retrieval with Reciprocal Rank Fusion,
                      cross-encoder reranking, and citation verification.
                    </p>
                  </div>
                </div>

                {/* Retrieval Mode + Top-K Benchmarks + SQL Spec Toggle */}
                <div className="border-t border-[#0D0D0D]/10 dark:border-white/10 pt-5 space-y-4">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="font-mono-tech text-[11px] font-medium uppercase tracking-[0.14em] text-[#C93E0F] dark:text-[#F26430]">
                        Retrieval Architecture
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowRagSpecCode((prev) => !prev)}
                        className="inline-flex min-h-[36px] items-center gap-1.5 font-mono-tech text-[11px] text-[#4A4741] dark:text-[#B5B0A8] hover:text-[#DF4B18] dark:hover:text-[#F26430] transition-colors cursor-pointer"
                      >
                        <Code2 className="w-3.5 h-3.5" />
                        <span>{showRagSpecCode ? 'Query Runner' : 'View RRF SQL'}</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#F5F4F0] dark:bg-[#1E1E1E] border border-[#0D0D0D]/10 dark:border-white/10">
                      {(['hybrid', 'dense', 'sparse'] as const).map((m) => {
                        const active = ragMode === m;
                        return (
                          <button
                            key={m}
                            type="button"
                            onClick={() => setRagMode(m)}
                            className={`min-h-[38px] py-1.5 px-2 font-sans-body text-xs font-semibold uppercase tracking-[0.04em] transition-colors cursor-pointer truncate ${
                              active
                                ? 'bg-[#0D0D0D] dark:bg-white text-white dark:text-[#0D0D0D]'
                                : 'text-[#5C5952] dark:text-[#9D9890] hover:text-[#0D0D0D] dark:hover:text-white'
                            }`}
                          >
                            {m}
                          </button>
                        );
                      })}
                    </div>

                    {/* Mode Metric Strip */}
                    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-1 sm:px-2 font-mono-tech text-[11px] text-[#5C5952] dark:text-[#9D9890] tabular-nums">
                      <span>Recall: {RAG_MODE_BENCHMARKS[ragMode].recall}</span>
                      <span>Precision: {RAG_MODE_BENCHMARKS[ragMode].precision}</span>
                      <span>Latency: {RAG_MODE_BENCHMARKS[ragMode].latency}</span>
                    </div>
                  </div>

                  {/* Interactive Query Input OR RRF SQL Spec */}
                  {showRagSpecCode ? (
                    <pre className="p-3.5 bg-[#0D0D0D] text-[#E2DFD9] border border-white/10 font-mono-tech text-[11px] overflow-x-auto leading-relaxed whitespace-pre-wrap">
                      {RAG_PIPELINE_SPEC}
                    </pre>
                  ) : (
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 border border-[#0D0D0D]/20 dark:border-white/20 bg-[#F5F4F0] dark:bg-[#1E1E1E] px-3 py-2.5">
                        <Search className="w-4 h-4 text-[#DF4B18] shrink-0" />
                        <label htmlFor="rag-query-input" className="sr-only">
                          RAG retrieval query
                        </label>
                        <input
                          id="rag-query-input"
                          type="text"
                          value={ragQuery}
                          onChange={(e) => setRagQuery(e.target.value)}
                          placeholder="Query retrieval corpus..."
                          className="w-full bg-transparent font-sans-body text-base sm:text-sm text-[#0D0D0D] dark:text-white placeholder:text-[#4A4741] dark:placeholder:text-[#B5B0A8] focus:outline-none"
                        />
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap gap-1.5">
                          {RAG_SAMPLE_QUERIES.map((preset, idx) => (
                            <button
                              key={preset}
                              type="button"
                              onClick={() => setRagQuery(preset)}
                              className={`min-h-[38px] px-2.5 py-1.5 font-sans-body text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                                ragQuery === preset
                                  ? 'bg-[#0D0D0D] dark:bg-white text-white dark:text-[#0D0D0D]'
                                  : 'border border-[#0D0D0D]/15 dark:border-white/15 bg-[#F5F4F0] dark:bg-[#1E1E1E] text-[#4A4741] dark:text-[#B5B0A8] hover:text-[#0D0D0D] dark:hover:text-white'
                              }`}
                            >
                              Query 0{idx + 1}
                            </button>
                          ))}
                        </div>

                        <div
                          role="group"
                          aria-label="Top K chunks"
                          className="inline-flex border border-[#0D0D0D]/15 dark:border-white/15 bg-[#F5F4F0] dark:bg-[#1E1E1E] p-0.5"
                        >
                          {([2, 3, 5] as const).map((k) => (
                            <button
                              key={k}
                              type="button"
                              onClick={() => setRagTopK(k)}
                              aria-pressed={ragTopK === k}
                              className={`min-h-[36px] px-2.5 py-1 font-mono-tech text-[11px] transition-colors cursor-pointer ${
                                ragTopK === k
                                  ? 'bg-[#DF4B18] text-white'
                                  : 'text-[#4A4741] dark:text-[#B5B0A8] hover:text-[#0D0D0D] dark:hover:text-white'
                              }`}
                            >
                              K={k}
                            </button>
                          ))}
                        </div>
                      </div>

                      {ragResults.length === 0 ? (
                        <div className="border border-[#0D0D0D]/10 dark:border-white/10 bg-[#F5F4F0] dark:bg-[#1B1B1B] p-4 text-xs text-[#4A4741] dark:text-[#B5B0A8]">
                          No passages matched that query. Try selecting Query 01 or Query 02.
                        </div>
                      ) : (
                        <div className="divide-y divide-[#0D0D0D]/10 dark:divide-white/10 border border-[#0D0D0D]/10 dark:border-white/10 bg-[#F5F4F0] dark:bg-[#1B1B1B]">
                          {ragResults.map((hit) => (
                            <div key={hit.id} className="p-3 space-y-1">
                              <div className="flex flex-wrap items-center justify-between gap-2 font-mono-tech text-[11px]">
                                <span className="text-[#C93E0F] dark:text-[#F26430] font-medium">
                                  {hit.source}
                                </span>
                                <span className="text-[#4A4741] dark:text-[#B5B0A8] tabular-nums">
                                  score: {hit.score}
                                </span>
                              </div>
                              <p className="font-sans-body text-xs text-[#0D0D0D] dark:text-[#E2DFD9] leading-relaxed">
                                {hit.text}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Expandable Architecture Decisions */}
                <div className="border-t border-[#0D0D0D]/10 dark:border-white/10 pt-4">
                  <button
                    type="button"
                    onClick={() => toggleTradeOff('rag-engine')}
                    aria-expanded={expandedTradeOffs['rag-engine']}
                    className="w-full flex items-center justify-between text-left font-sans-body text-xs font-semibold uppercase tracking-[0.08em] text-[#0D0D0D] dark:text-white hover:text-[#DF4B18] transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <Gauge className="w-3.5 h-3.5 text-[#DF4B18]" />
                      <span>Architecture Decisions &amp; Real Trade-Offs (3)</span>
                    </span>
                    {expandedTradeOffs['rag-engine'] ? (
                      <ChevronUp className="w-4 h-4 text-[#DF4B18]" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </button>

                  {expandedTradeOffs['rag-engine'] && (
                    <div className="mt-4 pt-4 border-t border-[#0D0D0D]/10 dark:border-white/10 space-y-4">
                      {ARCHITECTURE_TRADE_OFFS['rag-engine'].map((to) => (
                        <div
                          key={to.decision}
                          className="p-3.5 bg-[#F5F4F0] dark:bg-[#1B1B1B] border border-[#0D0D0D]/10 dark:border-white/10 space-y-1.5"
                        >
                          <div className="font-mono-tech text-[11px] font-bold text-[#DF4B18] uppercase">
                            Decision: {to.decision}
                          </div>
                          <div className="font-sans-body text-xs font-semibold text-[#0D0D0D] dark:text-white">
                            Chosen: <span className="font-normal">{to.chosen}</span>
                          </div>
                          <div className="font-sans-body text-xs text-[#5C5952] dark:text-[#9D9890]">
                            Rejected: {to.alternative}
                          </div>
                          <p className="font-sans-body text-xs text-[#0D0D0D] dark:text-[#D1CDC7] leading-relaxed pt-1">
                            {to.rationale}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </article>
            )}

            {/* 03 — NEURALFORGE */}
            {visibleIds.has('neuralforge') && (
              <article className="lg:col-span-6 bg-white dark:bg-[#161616] border border-[#0D0D0D]/12 dark:border-white/12 p-5 sm:p-8 flex flex-col justify-between gap-6 transition-colors shadow-sm min-w-0">
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3 border-b border-[#0D0D0D]/10 dark:border-white/10 pb-4">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-bold text-[#0D0D0D] dark:text-white">✳ NEURALFORGE</span>
                      <span className="text-[#5C5952] dark:text-[#9D9890]">/Visual ML Builder · 2024</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onInspectProject(forgeProject)}
                      className="inline-flex min-h-[38px] items-center gap-1 bg-[#0D0D0D] dark:bg-white px-3 py-1.5 font-sans-body text-xs font-semibold text-white dark:text-[#0D0D0D] hover:bg-[#DF4B18] dark:hover:bg-[#DF4B18] dark:hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>Brief</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div>
                    <h3 className="font-display text-2xl font-extrabold tracking-[-0.03em] text-[#0D0D0D] dark:text-white">
                      <InteractivePixelWord text="NeuralForge" triggerOnView={false} />
                    </h3>
                    <p className="mt-2 font-sans-body text-sm text-[#4A4741] dark:text-[#B5B0A8] leading-relaxed">
                      Visual DAG workflow builder compiling directed stages into
                      reproducible PyTorch LoRA runs and FastAPI serving containers.
                    </p>
                  </div>
                </div>

                {/* 4-Stage Pipeline Switcher */}
                <div className="border-t border-[#0D0D0D]/10 dark:border-white/10 pt-5 space-y-4">
                  <div
                    role="tablist"
                    aria-label="NeuralForge pipeline stages"
                    className="grid grid-cols-2 sm:grid-cols-4 gap-2"
                  >
                    {NEURALFORGE_NODES.map((stage) => {
                      const active = stage.id === activeForgeStepId;
                      return (
                        <button
                          key={stage.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setActiveForgeStepId(stage.id)}
                          className={`p-2.5 text-left transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#DF4B18] text-white'
                              : 'border border-[#0D0D0D]/15 dark:border-white/15 bg-[#F5F4F0] dark:bg-[#1E1E1E] text-[#5C5952] dark:text-[#9D9890] hover:text-[#0D0D0D] dark:hover:text-white'
                          }`}
                        >
                          <div className="font-mono-tech text-[10px] opacity-80">
                            {stage.step}
                          </div>
                          <div className="mt-0.5 font-sans-body text-xs font-semibold truncate">
                            {stage.label}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="bg-[#F5F4F0] dark:bg-[#1B1B1B] border border-[#0D0D0D]/10 dark:border-white/10 p-5 space-y-2.5 transition-colors">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h4 className="font-display text-base font-bold text-[#0D0D0D] dark:text-white">
                        {activeForgeStage.step} · {activeForgeStage.label}
                      </h4>
                      <span className="font-mono-tech text-[11px] text-[#DF4B18]">
                        {activeForgeStage.stage}
                      </span>
                    </div>
                    <p className="font-sans-body text-sm text-[#5C5952] dark:text-[#9D9890] leading-relaxed">
                      {activeForgeStage.summary}
                    </p>
                    <div className="border-t border-[#0D0D0D]/10 dark:border-white/10 pt-2.5 font-mono-tech text-[11px] text-[#0D0D0D] dark:text-white">
                      {activeForgeStage.details}
                    </div>
                  </div>
                </div>

                {/* Expandable Architecture Decisions */}
                <div className="border-t border-[#0D0D0D]/10 dark:border-white/10 pt-4">
                  <button
                    type="button"
                    onClick={() => toggleTradeOff('neuralforge')}
                    aria-expanded={expandedTradeOffs['neuralforge']}
                    className="w-full flex items-center justify-between text-left font-sans-body text-xs font-semibold uppercase tracking-[0.08em] text-[#0D0D0D] dark:text-white hover:text-[#DF4B18] transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <Layers className="w-3.5 h-3.5 text-[#DF4B18]" />
                      <span>Architecture Decisions &amp; Real Trade-Offs (2)</span>
                    </span>
                    {expandedTradeOffs['neuralforge'] ? (
                      <ChevronUp className="w-4 h-4 text-[#DF4B18]" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </button>

                  {expandedTradeOffs['neuralforge'] && (
                    <div className="mt-4 pt-4 border-t border-[#0D0D0D]/10 dark:border-white/10 space-y-3.5">
                      {ARCHITECTURE_TRADE_OFFS['neuralforge'].map((to) => (
                        <div
                          key={to.decision}
                          className="p-3.5 bg-[#F5F4F0] dark:bg-[#1B1B1B] border border-[#0D0D0D]/10 dark:border-white/10 space-y-1.5"
                        >
                          <div className="font-mono-tech text-[11px] font-bold text-[#DF4B18] uppercase">
                            Decision: {to.decision}
                          </div>
                          <div className="font-sans-body text-xs font-semibold text-[#0D0D0D] dark:text-white">
                            Chosen: <span className="font-normal">{to.chosen}</span>
                          </div>
                          <div className="font-sans-body text-xs text-[#5C5952] dark:text-[#9D9890]">
                            Rejected: {to.alternative}
                          </div>
                          <p className="font-sans-body text-xs text-[#0D0D0D] dark:text-[#D1CDC7] leading-relaxed pt-1">
                            {to.rationale}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </article>
            )}

            {/* 04 — ETHIO IMPACT & NOVUS */}
            {visibleIds.has('ethio-impact-novus') && (
              <article className="lg:col-span-6 bg-white dark:bg-[#161616] border border-[#0D0D0D]/12 dark:border-white/12 p-5 sm:p-8 flex flex-col justify-between gap-6 transition-colors shadow-sm min-w-0">
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3 border-b border-[#0D0D0D]/10 dark:border-white/10 pb-4">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-bold text-[#0D0D0D] dark:text-white">✳ WEB PLATFORMS</span>
                      <span className="text-[#5C5952] dark:text-[#9D9890]">/Full-Stack Apps · 2024</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onInspectProject(webProject)}
                      className="inline-flex min-h-[38px] items-center gap-1 bg-[#0D0D0D] dark:bg-white px-3 py-1.5 font-sans-body text-xs font-semibold text-white dark:text-[#0D0D0D] hover:bg-[#DF4B18] dark:hover:bg-[#DF4B18] dark:hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>Brief</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div>
                    <h3 className="font-display text-2xl font-extrabold tracking-[-0.03em] text-[#0D0D0D] dark:text-white">
                      <InteractivePixelWord text="Ethio Impact" triggerOnView={false} /> &amp;{' '}
                      <InteractivePixelWord text="Novus" triggerOnView={false} />
                    </h3>
                    <p className="mt-2 font-sans-body text-sm text-[#4A4741] dark:text-[#B5B0A8] leading-relaxed">
                      Production web platforms engineered with strict TypeScript DTO
                      contracts, PostgreSQL full-text indexing, and server-rendered
                      Next.js delivery.
                    </p>
                  </div>
                </div>

                <div className="border-t border-[#0D0D0D]/10 dark:border-white/10 pt-5 space-y-4">
                  <div
                    role="tablist"
                    aria-label="Full-stack web platforms"
                    className="inline-flex border border-[#0D0D0D]/15 dark:border-white/15 bg-[#F5F4F0] dark:bg-[#1E1E1E] p-1"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={platformTab === 'ethio-impact'}
                      onClick={() => setPlatformTab('ethio-impact')}
                      className={`px-4 py-1.5 font-sans-body text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        platformTab === 'ethio-impact'
                          ? 'bg-[#0D0D0D] dark:bg-white text-white dark:text-[#0D0D0D]'
                          : 'text-[#5C5952] dark:text-[#9D9890] hover:text-[#0D0D0D] dark:hover:text-white'
                      }`}
                    >
                      Ethio Impact
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={platformTab === 'novus'}
                      onClick={() => setPlatformTab('novus')}
                      className={`px-4 py-1.5 font-sans-body text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        platformTab === 'novus'
                          ? 'bg-[#0D0D0D] dark:bg-white text-white dark:text-[#0D0D0D]'
                          : 'text-[#5C5952] dark:text-[#9D9890] hover:text-[#0D0D0D] dark:hover:text-white'
                      }`}
                    >
                      Novus
                    </button>
                  </div>

                  {platformTab === 'ethio-impact' ? (
                    <div className="bg-[#F5F4F0] dark:bg-[#1B1B1B] border border-[#0D0D0D]/10 dark:border-white/10 p-5 space-y-3 transition-colors">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h4 className="font-display text-base font-bold text-[#0D0D0D] dark:text-white">
                          Ethio Impact — Talent &amp; Recruitment Platform
                        </h4>
                        <span className="font-mono-tech text-[11px] text-[#DF4B18]">
                          Next.js · PostgreSQL FTS
                        </span>
                      </div>
                      <p className="font-sans-body text-sm text-[#5C5952] dark:text-[#9D9890] leading-relaxed">
                        Verified talent marketplace connecting engineering cohorts with
                        hiring teams via structured skill profiles and PostgreSQL search.
                      </p>
                      <ul className="space-y-1.5">
                        <li className="flex items-start gap-2 font-sans-body text-xs sm:text-sm text-[#0D0D0D] dark:text-white">
                          <span className="font-mono-tech text-[#DF4B18]">—</span>
                          <span>Role-based candidate screening and employer workflows</span>
                        </li>
                        <li className="flex items-start gap-2 font-sans-body text-xs sm:text-sm text-[#0D0D0D] dark:text-white">
                          <span className="font-mono-tech text-[#DF4B18]">—</span>
                          <span>Indexed PostgreSQL skill taxonomy for rapid matching</span>
                        </li>
                      </ul>
                    </div>
                  ) : (
                    <div className="bg-[#F5F4F0] dark:bg-[#1B1B1B] border border-[#0D0D0D]/10 dark:border-white/10 p-5 space-y-3 transition-colors">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h4 className="font-display text-base font-bold text-[#0D0D0D] dark:text-white">
                          Novus — Modular Web Platform
                        </h4>
                        <span className="font-mono-tech text-[11px] text-[#DF4B18]">
                          Next.js · NestJS · TypeScript
                        </span>
                      </div>
                      <p className="font-sans-body text-sm text-[#5C5952] dark:text-[#9D9890] leading-relaxed">
                        Digital product and agency suite built with shared TypeScript
                        contracts, server-rendered Next.js pages, and clean edge caching.
                      </p>
                      <ul className="space-y-1.5">
                        <li className="flex items-start gap-2 font-sans-body text-xs sm:text-sm text-[#0D0D0D] dark:text-white">
                          <span className="font-mono-tech text-[#DF4B18]">—</span>
                          <span>Shared DTO schemas across NestJS API and Next.js routes</span>
                        </li>
                        <li className="flex items-start gap-2 font-sans-body text-xs sm:text-sm text-[#0D0D0D] dark:text-white">
                          <span className="font-mono-tech text-[#DF4B18]">—</span>
                          <span>Containerized deployment with deterministic cache invalidation</span>
                        </li>
                      </ul>
                    </div>
                  )}
                </div>

                {/* Expandable Architecture Decisions */}
                <div className="border-t border-[#0D0D0D]/10 dark:border-white/10 pt-4">
                  <button
                    type="button"
                    onClick={() => toggleTradeOff('ethio-impact-novus')}
                    aria-expanded={expandedTradeOffs['ethio-impact-novus']}
                    className="w-full flex items-center justify-between text-left font-sans-body text-xs font-semibold uppercase tracking-[0.08em] text-[#0D0D0D] dark:text-white hover:text-[#DF4B18] transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <Layers className="w-3.5 h-3.5 text-[#DF4B18]" />
                      <span>Architecture Decisions &amp; Real Trade-Offs (2)</span>
                    </span>
                    {expandedTradeOffs['ethio-impact-novus'] ? (
                      <ChevronUp className="w-4 h-4 text-[#DF4B18]" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </button>

                  {expandedTradeOffs['ethio-impact-novus'] && (
                    <div className="mt-4 pt-4 border-t border-[#0D0D0D]/10 dark:border-white/10 space-y-3.5">
                      {ARCHITECTURE_TRADE_OFFS['ethio-impact-novus'].map((to) => (
                        <div
                          key={to.decision}
                          className="p-3.5 bg-[#F5F4F0] dark:bg-[#1B1B1B] border border-[#0D0D0D]/10 dark:border-white/10 space-y-1.5"
                        >
                          <div className="font-mono-tech text-[11px] font-bold text-[#DF4B18] uppercase">
                            Decision: {to.decision}
                          </div>
                          <div className="font-sans-body text-xs font-semibold text-[#0D0D0D] dark:text-white">
                            Chosen: <span className="font-normal">{to.chosen}</span>
                          </div>
                          <div className="font-sans-body text-xs text-[#5C5952] dark:text-[#9D9890]">
                            Rejected: {to.alternative}
                          </div>
                          <p className="font-sans-body text-xs text-[#0D0D0D] dark:text-[#D1CDC7] leading-relaxed pt-1">
                            {to.rationale}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </article>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
