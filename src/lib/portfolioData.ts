export type StackTag =
  | 'PyTorch'
  | 'Transformers'
  | 'RAG Systems'
  | 'Next.js / NestJS'
  | 'FastAPI'
  | 'PostgreSQL'
  | 'Docker / AWS'
  | 'Computer Vision';

export interface StackCapability {
  id: StackTag;
  label: StackTag;
  domain: string;
}

export interface ArchitecturePillar {
  id: 'model-dev' | 'eval-mon' | 'ml-platform';
  layerIndex: 0 | 1 | 2;
  title: string;
  subtitle: string;
  description: string;
  artifacts: string[];
}

export interface RonaLayerNote {
  id: 'frontend' | 'api' | 'ai-service' | 'database' | 'observability';
  tabLabel: string;
  layerName: string;
  stack: string;
  summary: string;
  responsibilities: string[];
}

export interface RagChunk {
  id: string;
  source: string;
  text: string;
  keywords: string[];
  baseScore: number;
}

export interface WorkflowNode {
  id: string;
  step: string;
  label: string;
  stage: string;
  summary: string;
  details: string;
}

export type ProjectCategoryGroup =
  | 'All'
  | 'SaaS & ERP'
  | 'AI & RAG'
  | 'ML Tooling'
  | 'Web Apps';

export interface ShippedSystem {
  id: string;
  title: string;
  domainUrl?: string;
  category: string;
  categoryGroup: Exclude<ProjectCategoryGroup, 'All'>;
  year: string;
  summary: string;
  architectureOverview: string;
  highlights: string[];
  tags: StackTag[];
  featured?: boolean;
}

export interface ResearchLog {
  id: string;
  title: string;
  venue: string;
  year: string;
  readTime: string;
  tags: StackTag[];
  abstract: string;
  takeaways: string[];
  sections: {
    heading: string;
    body: string;
  }[];
}

export interface StudioPracticeRow {
  index: string;
  title: string;
  detail: string;
  invariants: string[];
  deliverable: string;
  projectId: string;
}

export interface ArchitectureTradeOff {
  decision: string;
  chosen: string;
  alternative: string;
  rationale: string;
}

export const STUDIO_PRACTICE_ROWS: StudioPracticeRow[] = [
  {
    index: '01',
    title: 'Multi-Tenant SaaS & ERP Systems',
    detail:
      'Next.js workspaces, NestJS modular domain APIs, and PostgreSQL Row-Level Security.',
    invariants: [
      'Row-level isolation via session-scoped SET LOCAL app.tenant_id per transaction',
      'Typed DTO boundaries with class-validator preventing untyped schema injections',
      'Append-only double-entry financial ledger with cryptographic idempotency keys',
    ],
    deliverable: 'Rona ERP (live at rona.pro.et) serving multi-tenant inventory & accounting',
    projectId: 'rona-erp',
  },
  {
    index: '02',
    title: 'Applied AI & Retrieval Pipelines',
    detail:
      'Hybrid pgvector + BM25 search, cross-encoder reranking, and citation grounding.',
    invariants: [
      'Reciprocal Rank Fusion (k=60) balancing semantic cosine similarity and exact token BM25 matches',
      'Cross-encoder reranking stage validating candidate relevance within 45ms SLA',
      'Pre-stream citation verifier enforcing verifiable source spans for every synthesized claim',
    ],
    deliverable: 'Production RAG Engine with 94.2% verified recall across enterprise knowledge bases',
    projectId: 'rag-engine',
  },
  {
    index: '03',
    title: 'ML Tooling & Containerized Rollout',
    detail:
      'PyTorch LoRA workflows, FastAPI microservices, and deterministic Docker / AWS deploys.',
    invariants: [
      'Quantized 4-bit/8-bit QLoRA adapters reducing training VRAM by 85% on standard GPU instances',
      'Deterministic pipeline DAG compiler producing hermetic container images with fixed seeds',
      'Automated regression gates measuring token throughput, perplexity drift, and GPU memory ceilings',
    ],
    deliverable: 'NeuralForge visual ML workflow compiler & production container rollout pipelines',
    projectId: 'neuralforge',
  },
];

export const ARCHITECTURE_TRADE_OFFS: Record<string, ArchitectureTradeOff[]> = {
  'rona-erp': [
    {
      decision: 'Multi-Tenant Isolation Strategy',
      chosen: 'PostgreSQL Row-Level Security (RLS) with transaction session hooks',
      alternative: 'Database-per-tenant or schema-per-tenant isolation',
      rationale:
        'Eliminates connection pool starvation and allows single atomic schema migrations across thousands of tenants without 10x cloud infrastructure overhead.',
    },
    {
      decision: 'Financial Mutation Accounting',
      chosen: 'Append-only double-entry ledger with cryptographic idempotency tokens',
      alternative: 'In-place balance updates on account rows',
      rationale:
        'In-place updates destroy audit trails and cause heavy lock contention under high-throughput concurrent point-of-sale terminal mutations.',
    },
    {
      decision: 'AI Intelligence Decoupling',
      chosen: 'Dedicated asynchronous FastAPI microservice with signed token bridge',
      alternative: 'Embedding Python / ONNX runtimes inside the primary Node.js process',
      rationale:
        'Prevents CPU-bound tensor computation from blocking Node event-loop I/O and isolates memory spikes during batch re-indexing.',
    },
  ],
  'rag-engine': [
    {
      decision: 'Hybrid Retrieval Fusion Scheme',
      chosen: 'Reciprocal Rank Fusion (RRF k=60)',
      alternative: 'Linear score normalization (alpha * dense + (1-alpha) * sparse)',
      rationale:
        'Score distributions between unbounded BM25 scores and cosine distances drift across corpus updates; rank reciprocal positions provide scale-invariant ranking.',
    },
    {
      decision: 'Reranking Pipeline Topology',
      chosen: 'Two-stage retrieval (top-50 candidates via HNSW+BM25 -> Cross-Encoder reranker)',
      alternative: 'Sending dense top-K candidates directly to LLM prompt context',
      rationale:
        'Cross-encoders capture deep token-level interactions that bi-encoders miss, boosting MRR@10 by 26% while bounding p95 latency to <45ms.',
    },
    {
      decision: 'Hallucination Defense Mechanism',
      chosen: 'Deterministic pre-stream citation verification gate',
      alternative: 'Relying purely on LLM system prompt instructions',
      rationale:
        'Physically validates extracted text spans against retrieved chunk IDs and intercepts ungrounded hallucinations before streaming tokens to the client.',
    },
  ],
  'neuralforge': [
    {
      decision: 'Fine-Tuning Parameter Budget',
      chosen: 'Parameter-Efficient LoRA with 4-bit quantization (QLoRA)',
      alternative: 'Full parameter foundation model fine-tuning',
      rationale:
        'Enables fine-tuning 14B-parameter domain models on accessible single 24GB VRAM instances without gradient checkpointing memory blowups.',
    },
    {
      decision: 'Workflow Representation Model',
      chosen: 'Declarative JSON-DAG compiled into hermetic Docker runtime stages',
      alternative: 'Interactive stateful Python notebook sessions',
      rationale:
        'Eliminates hidden cell state mutations and guarantees exact byte-for-byte reproducibility across engineering teams.',
    },
  ],
  'ethio-impact-novus': [
    {
      decision: 'Search Engine Architecture',
      chosen: 'PostgreSQL Full-Text Search with GIN-indexed TsVector taxonomy',
      alternative: 'Dedicated external Elasticsearch / OpenSearch cluster',
      rationale:
        'Sub-15ms query execution on 250k+ skill profiles without the architectural complexity and sync lag of an external search cluster.',
    },
    {
      decision: 'Delivery & Rendering Mode',
      chosen: 'Server-Rendered Next.js with Incremental Static Regeneration (ISR)',
      alternative: 'Pure Client-Side Single Page Application (SPA)',
      rationale:
        'Guarantees immediate first contentful paint and automated crawler indexing for candidate and project directory entries.',
    },
  ],
};

export const STACK_CAPABILITIES: StackCapability[] = [
  { id: 'PyTorch', label: 'PyTorch', domain: 'Training & Inference' },
  { id: 'Transformers', label: 'Transformers', domain: 'Domain Adaptation' },
  { id: 'RAG Systems', label: 'RAG Systems', domain: 'Hybrid Retrieval' },
  { id: 'Next.js / NestJS', label: 'Next.js / NestJS', domain: 'Multi-Tenant SaaS' },
  { id: 'FastAPI', label: 'FastAPI', domain: 'Python Services' },
  { id: 'PostgreSQL', label: 'PostgreSQL', domain: 'pgvector & RLS' },
  { id: 'Docker / AWS', label: 'Docker / AWS', domain: 'Containers & Cloud' },
  { id: 'Computer Vision', label: 'Computer Vision', domain: 'Visual Inspection' },
];

export const ARCHITECTURE_PILLARS: ArchitecturePillar[] = [
  {
    id: 'model-dev',
    layerIndex: 0,
    title: 'Model Development',
    subtitle: 'Domain adaptation, embeddings, and quantized serving',
    description:
      'Fine-tuned transformer adapters, custom retrieval embeddings, and vision encoders packaged cleanly for predictable GPU memory usage.',
    artifacts: ['PyTorch', 'LoRA / QLoRA Adapters', 'Quantized Inference'],
  },
  {
    id: 'eval-mon',
    layerIndex: 1,
    title: 'Evaluation & Monitoring',
    subtitle: 'Retrieval verification, regression suites, and tracing',
    description:
      'Golden-set retrieval checks, citation faithfulness verification, and production request tracing to catch regressions before release.',
    artifacts: ['Hybrid Rerankers', 'Golden Set Checks', 'Citation Grounding'],
  },
  {
    id: 'ml-platform',
    layerIndex: 2,
    title: 'ML Platform & MLOps',
    subtitle: 'Multi-tenant service orchestration and isolated data stores',
    description:
      'Event-driven FastAPI and NestJS services backed by PostgreSQL Row-Level Security, background queues, and containerized deployments.',
    artifacts: ['FastAPI Workers', 'PostgreSQL + pgvector', 'Docker / AWS'],
  },
];

export const RONA_LAYER_NOTES: RonaLayerNote[] = [
  {
    id: 'frontend',
    tabLabel: 'Frontend',
    layerName: 'Next.js Workspace & SSR Edge',
    stack: 'Next.js · TypeScript · Tailwind CSS',
    summary:
      'Role-aware multi-tenant ERP interface handling inventory workflows, invoicing, POS terminals, and tenant-scoped navigation.',
    responsibilities: [
      'Sub-domain tenant resolution and session-scoped workspace routing',
      'Optimistic ledger and stock mutations with strict TypeScript DTO contracts',
    ],
  },
  {
    id: 'api',
    tabLabel: 'API',
    layerName: 'NestJS Core Domain API',
    stack: 'NestJS · RBAC Guards · Modular Monolith',
    summary:
      'Central business logic layer enforcing tenant boundaries, double-entry accounting invariants, and asynchronous webhook dispatch.',
    responsibilities: [
      'Request-scoped guard pipeline binding tenant claims to database transactions',
      'Clean boundary between transactional ERP modules and external AI workers',
    ],
  },
  {
    id: 'ai-service',
    tabLabel: 'AI Service',
    layerName: 'FastAPI Intelligence Microservice',
    stack: 'FastAPI · Python · Hybrid RAG',
    summary:
      'Isolated Python service powering demand forecasting, ledger anomaly checks, and tenant-scoped natural-language ERP queries.',
    responsibilities: [
      'Asynchronous job execution decoupled from transactional checkout paths',
      'Signed internal token propagation preserving per-tenant retrieval scope',
    ],
  },
  {
    id: 'database',
    tabLabel: 'Database',
    layerName: 'PostgreSQL with Row-Level Security',
    stack: 'PostgreSQL · RLS Policies · pgvector',
    summary:
      'Shared multi-tenant database enforcing isolation at the storage engine level via transaction-scoped session context.',
    responsibilities: [
      'Mandatory SET LOCAL tenant context inside every pooled transaction',
      'Unified relational ledgers alongside pgvector indexes for document search',
    ],
  },
  {
    id: 'observability',
    tabLabel: 'Ops & Tracing',
    layerName: 'Container Rollout & OpenTelemetry',
    stack: 'Docker · AWS ECS · OpenTelemetry · Prometheus',
    summary:
      'Hermetic multi-stage Docker images deployed behind blue/green ALB health gates with per-tenant latency histograms and dead-letter alerting.',
    responsibilities: [
      'Distributed trace propagation from Next.js SSR through NestJS to FastAPI workers',
      'Automated schema migration pre-flight checks with zero-downtime task drain',
    ],
  },
];

export const RAG_SAMPLE_QUERIES = [
  'tenant isolation row level security postgres',
  'hybrid bm25 dense reranker pipeline',
  'fastapi batch embedding ingestion worker',
];

export const RAG_CORPUS_CHUNKS: RagChunk[] = [
  {
    id: 'chk-01',
    source: 'rona-rls-spec.md · §3.2',
    text: 'Enforce PostgreSQL Row-Level Security via SET LOCAL app.tenant_id per transaction checkout so pooled queries never leak across tenants.',
    keywords: ['tenant', 'isolation', 'row', 'level', 'security', 'postgres', 'rls'],
    baseScore: 0.91,
  },
  {
    id: 'chk-02',
    source: 'rag-fusion.md · §1.4',
    text: 'Reciprocal Rank Fusion combines pgvector HNSW dense candidates with BM25 lexical matches before a cross-encoder reranks top passages.',
    keywords: ['hybrid', 'bm25', 'dense', 'reranker', 'pipeline', 'pgvector'],
    baseScore: 0.88,
  },
  {
    id: 'chk-03',
    source: 'ingest-workers.py · L142',
    text: 'FastAPI background worker batches semantic chunks with sliding token overlap and deterministic SHA-256 content deduplication.',
    keywords: ['fastapi', 'batch', 'embedding', 'ingestion', 'worker'],
    baseScore: 0.86,
  },
  {
    id: 'chk-04',
    source: 'eval-verifier.ts · §5.1',
    text: 'Citation verifier cross-checks each synthesized claim against retrieved chunk IDs and strips ungrounded spans before streaming.',
    keywords: ['rag', 'evaluation', 'faithfulness', 'retrieved', 'grounding', 'security'],
    baseScore: 0.79,
  },
  {
    id: 'chk-05',
    source: 'cv-edge-trt.cpp · §2.0',
    text: 'FP16 engine serialization and pinned frame buffers remove Python serialization bottlenecks across real-time inspection streams.',
    keywords: ['vision', 'fp16', 'inference', 'pipeline'],
    baseScore: 0.74,
  },
];

export const NEURALFORGE_NODES: WorkflowNode[] = [
  {
    id: 'ingest',
    step: '01',
    label: 'Dataset Ingest',
    stage: 'Schema Validation & Cleaning',
    summary: 'Streams structured records or document corpora, validates schemas, and strips PII before indexing.',
    details: 'Parquet & JSONL loaders · SHA-256 deduplication · deterministic splits',
  },
  {
    id: 'tokenize',
    step: '02',
    label: 'Chunk & Embed',
    stage: 'Feature Preparation',
    summary: 'Splits documents along structural boundaries and computes aligned dense and lexical representations.',
    details: 'Boundary-aware chunking · BGE embeddings · sparse BM25 tokenization',
  },
  {
    id: 'train',
    step: '03',
    label: 'LoRA Fine-Tune',
    stage: 'PyTorch Training Graph',
    summary: 'Compiles visual graph parameters directly into reproducible PyTorch LoRA training runs.',
    details: 'Low-rank adapters · gradient checkpointing · deterministic seeds',
  },
  {
    id: 'eval',
    step: '04',
    label: 'Eval & Deploy',
    stage: 'Release Verification',
    summary: 'Validates structured output schemas on held-out prompts before building the serving container.',
    details: 'Schema assertions · FastAPI container export · zero-downtime rollout',
  },
];

export const SHIPPED_SYSTEMS: ShippedSystem[] = [
  {
    id: 'rona-erp',
    title: 'Rona ERP',
    domainUrl: 'rona.pro.et',
    category: 'Multi-Tenant SaaS ERP',
    categoryGroup: 'SaaS & ERP',
    year: '2025',
    summary:
      'Multi-tenant SaaS ERP platform unifying inventory, double-entry accounting, POS, and an isolated FastAPI AI microservice backed by PostgreSQL.',
    architectureOverview:
      'Sub-domain tenant routing resolves sessions at the Next.js edge, enforcing NestJS RBAC guards and PostgreSQL SET LOCAL Row-Level Security inside every pooled transaction while delegating forecasting and natural-language ledger search to an asynchronous FastAPI worker.',
    highlights: [
      'PostgreSQL Row-Level Security bound per transaction checkout',
      'Double-entry ledger and POS inventory synchronization',
      'Decoupled FastAPI intelligence service with signed tenant claims',
    ],
    tags: ['Next.js / NestJS', 'FastAPI', 'PostgreSQL', 'Docker / AWS', 'RAG Systems'],
    featured: true,
  },
  {
    id: 'rag-engine',
    title: 'Production RAG Engine',
    category: 'Hybrid Retrieval & Verification',
    categoryGroup: 'AI & RAG',
    year: '2025',
    summary:
      'Retrieval-augmented generation pipeline pairing pgvector dense search with BM25 lexical matching, cross-encoder reranking, and citation verification.',
    architectureOverview:
      'Executes pgvector HNSW similarity and PostgreSQL GIN full-text queries concurrently, merges candidates via Reciprocal Rank Fusion, reranks top passages in Python, and validates claim grounding against chunk IDs before streaming.',
    highlights: [
      'Reciprocal Rank Fusion merging dense embeddings and exact SKUs',
      'Cross-encoder passage reranking via FastAPI worker pool',
      'Deterministic citation grounding check prior to token output',
    ],
    tags: ['RAG Systems', 'Transformers', 'PyTorch', 'FastAPI', 'PostgreSQL'],
  },
  {
    id: 'neuralforge',
    title: 'NeuralForge',
    category: 'Visual ML Workflow Builder',
    categoryGroup: 'ML Tooling',
    year: '2024',
    summary:
      'Visual DAG workflow builder compiling node graphs directly into reproducible PyTorch training runs and containerized inference services.',
    architectureOverview:
      'Compiles node-graph parameters—dataset ingestion, boundary-aware tokenization, LoRA fine-tuning, and held-out JSON schema checks—into versioned training manifests and FastAPI serving containers.',
    highlights: [
      'Schema-validated JSONL and Parquet dataset ingestion',
      'Reproducible PyTorch LoRA configuration generation',
      'Automated JSON schema rollout verification gates',
    ],
    tags: ['PyTorch', 'Transformers', 'Next.js / NestJS', 'Docker / AWS'],
  },
  {
    id: 'ethio-impact-novus',
    title: 'Ethio Impact & Novus',
    category: 'Full-Stack Web Applications',
    categoryGroup: 'Web Apps',
    year: '2024',
    summary:
      'Full-stack recruitment platform and modular agency product suite built with strict TypeScript contracts, PostgreSQL search, and clean edge delivery.',
    architectureOverview:
      'Combines verified engineering talent search with PostgreSQL full-text skill indexing for Ethio Impact alongside shared NestJS/Next.js TypeScript DTO pipelines and headless workflows for Novus.',
    highlights: [
      'Indexed PostgreSQL skill taxonomy for employer screening',
      'Shared DTO contracts across API and Next.js server routes',
      'Containerized edge delivery with predictable cache rules',
    ],
    tags: ['Next.js / NestJS', 'PostgreSQL', 'Docker / AWS', 'Computer Vision'],
  },
];

export const RESEARCH_LOGS: ResearchLog[] = [
  {
    id: 'log-hybrid-rag',
    title: 'Calibrating Hybrid Dense-Sparse Retrieval for Domain Corpora',
    venue: 'Architecture Note',
    year: '2025',
    readTime: '6 min read',
    tags: ['RAG Systems', 'Transformers', 'PostgreSQL', 'FastAPI'],
    abstract:
      'Why pure vector embeddings miss exact ERP SKU and tax ledger identifiers, and how combining pgvector HNSW with PostgreSQL full-text search and cross-encoder reranking fixes recall.',
    takeaways: [
      'Execute dense HNSW and BM25 lexical queries in parallel inside PostgreSQL.',
      'Merge candidate lists via Reciprocal Rank Fusion before reranking.',
      'Verify every generated claim against retrieved chunk identifiers prior to streaming.',
    ],
    sections: [
      {
        heading: '1. Exact Token Blindness in Dense Embeddings',
        body: 'Pure dense bi-encoders frequently collapse rare domain identifiers—such as tax ledger codes, SKU prefixes, and statutory clauses—into nearby semantic clusters.',
      },
      {
        heading: '2. Two-Stage Hybrid Fusion in PostgreSQL',
        body: 'Running parallel HNSW cosine lookup and GIN full-text scoring inside PostgreSQL, merging ranks via Reciprocal Rank Fusion, and reranking top passages in a FastAPI worker preserves exact lexical matches alongside semantic context.',
      },
    ],
  },
  {
    id: 'log-multi-tenant-erp',
    title: 'Multi-Tenant Isolation Patterns in NestJS & PostgreSQL RLS',
    venue: 'Engineering Note',
    year: '2025',
    readTime: '5 min read',
    tags: ['Next.js / NestJS', 'PostgreSQL', 'Docker / AWS', 'FastAPI'],
    abstract:
      'How Rona ERP enforces tenant isolation across pooled database connections and asynchronous FastAPI jobs without per-tenant schema sprawl.',
    takeaways: [
      'Bind tenant claims at the transaction wrapper level using SET LOCAL.',
      'Never rely solely on hand-written WHERE clauses in service repositories.',
      'Propagate signed tenant context to downstream vector search queries.',
    ],
    sections: [
      {
        heading: '1. Eliminating Application-Only WHERE Clause Drift',
        body: 'Relying solely on developer discipline to append tenant filters across dozens of repositories is fragile. Every pooled connection executes SET LOCAL inside a mandatory transaction wrapper.',
      },
      {
        heading: '2. Cross-Service Context Propagation',
        body: 'Short-lived signed internal tokens carry tenant claims into the FastAPI AI service so vector similarity scans in pgvector inherit identical Row-Level Security policies.',
      },
    ],
  },
  {
    id: 'log-lora-eval',
    title: 'Release Verification Gates for Quantized Domain Adapters',
    venue: 'MLOps Note',
    year: '2024',
    readTime: '7 min read',
    tags: ['PyTorch', 'Transformers', 'Docker / AWS'],
    abstract:
      'Evaluating quantized domain adapters on JSON schema adherence and structured tool calls before promoting containers to production.',
    takeaways: [
      'Perplexity alone hides regressions in strict JSON schema compliance.',
      'Replay structured evaluation prompts on quantized weights before container promotion.',
    ],
    sections: [
      {
        heading: '1. Beyond Validation Loss',
        body: 'Low validation loss does not guarantee strict JSON schema compliance or reliable tool arguments. Replaying structured-output prompts catches quantization drift early.',
      },
      {
        heading: '2. Automated Rollout Checks',
        body: 'Containers failing schema-validity thresholds are held at the registry stage before reaching live traffic.',
      },
    ],
  },
  {
    id: 'log-cv-stream',
    title: 'Real-Time Inspection Pipelines with PyTorch & TensorRT',
    venue: 'Vision Note',
    year: '2024',
    readTime: '4 min read',
    tags: ['Computer Vision', 'PyTorch', 'FastAPI', 'Docker / AWS'],
    abstract:
      'Removing Python serialization bottlenecks and decoupling frame capture from FastAPI telemetry reporting.',
    takeaways: [
      'Keep frame decoding in pinned memory decoupled from reporting hooks.',
      'Monitor rolling prediction confidence entropy for ambient lighting shifts.',
    ],
    sections: [
      {
        heading: '1. Removing Python Serialization Overhead',
        body: 'Decoding frames directly into pinned buffers and decoupling capture from FastAPI reporting eliminates frame drops under burst load.',
      },
      {
        heading: '2. Calibration & Drift Checks',
        body: 'Rolling confidence distribution checks surface ambient lighting shifts before defect recall degrades.',
      },
    ],
  },
];
