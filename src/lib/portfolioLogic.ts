import {
  ProjectCategoryGroup,
  RagChunk,
  ResearchLog,
  ShippedSystem,
  StackTag,
} from './portfolioData';

export type ThemeMode = 'dark' | 'light';

export interface ScoredRagChunk extends RagChunk {
  score: number;
  matchedTerms: string[];
}

export interface MagneticOffset {
  dx: number;
  dy: number;
  scale: number;
  tiltDeg: number;
  energy: number;
}

export type InquiryScope = 'AI / RAG Systems' | 'Full-Stack SaaS' | 'Advisory';

export interface InquiryFormInput {
  name: string;
  email: string;
  scope: InquiryScope;
  message: string;
}

export interface InquiryValidationResult {
  valid: boolean;
  errors: {
    name?: string;
    email?: string;
    message?: string;
  };
}

/**
 * Resolve persisted theme safely, defaulting to 'dark'.
 */
export function resolveStoredTheme(raw: string | null | undefined): ThemeMode {
  return raw === 'light' ? 'light' : 'dark';
}

/**
 * Format current instant in Addis Ababa (EAT / UTC+3).
 */
export function formatAddisAbabaTime(date: Date): string {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Africa/Addis_Ababa',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(date);
}

/**
 * Strict validation for the architectural footer quick-inquiry form.
 */
export function validateInquiryForm(
  input: InquiryFormInput
): InquiryValidationResult {
  const errors: InquiryValidationResult['errors'] = {};
  const trimmedName = input.name.trim();
  const trimmedEmail = input.email.trim();
  const trimmedMessage = input.message.trim();

  if (trimmedName.length < 2) {
    errors.name = 'Enter your name (at least 2 characters).';
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
    errors.email = 'Enter a valid email address.';
  }

  if (trimmedMessage.length < 10) {
    errors.message = 'Share a brief project summary (at least 10 characters).';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Filter shipped systems by active stack tags.
 */
export function filterSystemsByStack(
  systems: ShippedSystem[],
  activeTags: StackTag[]
): ShippedSystem[] {
  if (activeTags.length === 0) return systems;
  return systems.filter((sys) => activeTags.some((tag) => sys.tags.includes(tag)));
}

/**
 * Filter shipped systems by top-level work category group.
 */
export function filterSystemsByCategory(
  systems: ShippedSystem[],
  category: ProjectCategoryGroup
): ShippedSystem[] {
  if (category === 'All') return systems;
  return systems.filter((sys) => sys.categoryGroup === category);
}

/**
 * Filter engineering & research logs by active stack tags.
 */
export function filterResearchByStack(
  logs: ResearchLog[],
  activeTags: StackTag[]
): ResearchLog[] {
  if (activeTags.length === 0) return logs;
  return logs.filter((log) => activeTags.some((tag) => log.tags.includes(tag)));
}

/**
 * Toggle a stack tag cleanly in an immutable array.
 */
export function toggleStackTag(current: StackTag[], tag: StackTag): StackTag[] {
  return current.includes(tag)
    ? current.filter((item) => item !== tag)
    : [...current, tag];
}

/**
 * Deterministic hybrid cosine + lexical overlap retrieval scoring for the
 * Production RAG Engine live visualizer.
 */
export function computeCosineRetrieval(
  query: string,
  chunks: RagChunk[],
  topK = 3,
  minScore = 0.35
): ScoredRagChunk[] {
  const tokens = query
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length >= 2);

  const scored = chunks.map((chunk) => {
    if (tokens.length === 0) {
      return {
        ...chunk,
        score: Number(chunk.baseScore.toFixed(2)),
        matchedTerms: [],
      };
    }

    const haystack = `${chunk.text} ${chunk.keywords.join(' ')}`.toLowerCase();
    const matchedTerms: string[] = [];
    let keywordHits = 0;

    for (const token of tokens) {
      if (chunk.keywords.some((kw) => kw.includes(token) || token.includes(kw))) {
        keywordHits += 1.0;
        if (!matchedTerms.includes(token)) matchedTerms.push(token);
      } else if (haystack.includes(token)) {
        keywordHits += 0.55;
        if (!matchedTerms.includes(token)) matchedTerms.push(token);
      }
    }

    const lexicalRatio = Math.min(
      1,
      keywordHits / Math.max(1, Math.sqrt(tokens.length * 2.2))
    );
    const blended = Math.min(0.99, chunk.baseScore * 0.46 + lexicalRatio * 0.53);

    return {
      ...chunk,
      score: Number(blended.toFixed(2)),
      matchedTerms,
    };
  });

  return scored
    .filter((item) => item.score >= minScore)
    .sort((a, b) => b.score - a.score)
    .slice(0, Math.max(1, topK));
}

/**
 * Pure magnetic hover distortion math for the Hero voxel block typography.
 */
export function computeMagneticOffset(
  cursorX: number,
  cursorY: number,
  cellX: number,
  cellY: number,
  radius = 135,
  maxDisplacement = 14
): MagneticOffset {
  const vx = cellX - cursorX;
  const vy = cellY - cursorY;
  const dist = Math.hypot(vx, vy);

  if (dist >= radius || radius <= 0) {
    return { dx: 0, dy: 0, scale: 1, tiltDeg: 0, energy: 0 };
  }

  const falloff = 1 - dist / radius;
  const smooth = falloff * falloff * (3 - 2 * falloff);
  const safeDist = Math.max(dist, 0.0001);
  const nx = vx / safeDist;
  const ny = vy / safeDist;

  return {
    dx: Number((nx * smooth * maxDisplacement).toFixed(2)),
    dy: Number((ny * smooth * maxDisplacement).toFixed(2)),
    scale: Number((1 + smooth * 0.16).toFixed(3)),
    tiltDeg: Number(((nx - ny) * smooth * 10).toFixed(2)),
    energy: Number(smooth.toFixed(3)),
  };
}

/**
 * Smoothly interpolates a 3D node position between Hero, Burst, and Neural Graph.
 */
export function computeMorphCoordinates(
  progress: number,
  heroPos: [number, number, number],
  scatterDir: [number, number, number],
  neuralPos: [number, number, number]
): [number, number, number] {
  const t = Math.max(0, Math.min(1, progress));
  const ease = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const explosion = Math.sin(Math.PI * Math.pow(t, 0.85));

  const x =
    heroPos[0] + (neuralPos[0] - heroPos[0]) * ease + scatterDir[0] * explosion;
  const y =
    heroPos[1] + (neuralPos[1] - heroPos[1]) * ease + scatterDir[1] * explosion;
  const z =
    heroPos[2] + (neuralPos[2] - heroPos[2]) * ease + scatterDir[2] * explosion;

  return [x, y, z];
}

export interface LetterWaveState {
  liftY: number;
  scale: number;
  rotateDeg: number;
  intensity: number;
}

/**
 * Pure spring-wave displacement calculation for interactive per-letter hero typography.
 */
export function computeLetterWave(
  activeIndex: number | null,
  letterIndex: number,
  spread = 2.6
): LetterWaveState {
  if (activeIndex === null || activeIndex < 0) {
    return { liftY: 0, scale: 1, rotateDeg: 0, intensity: 0 };
  }
  const dist = Math.abs(letterIndex - activeIndex);
  if (dist > spread) {
    return { liftY: 0, scale: 1, rotateDeg: 0, intensity: 0 };
  }
  const normalized = 1 - dist / spread;
  const smooth = normalized * normalized * (3 - 2 * normalized);
  const sign = letterIndex === activeIndex ? 0 : letterIndex < activeIndex ? -1 : 1;

  return {
    liftY: Number((-smooth * 10).toFixed(2)),
    scale: Number((1 + smooth * 0.08).toFixed(3)),
    rotateDeg: Number((sign * smooth * 4).toFixed(2)),
    intensity: Number(smooth.toFixed(3)),
  };
}

export interface PortfolioSearchResult {
  kind: 'system' | 'note';
  id: string;
  title: string;
  subtitle: string;
  tags: StackTag[];
}

/**
 * Deterministic instant search across shipped systems and engineering notes
 * for the Command Palette and Work quick-search.
 */
export function searchPortfolioItems(
  query: string,
  systems: ShippedSystem[],
  logs: ResearchLog[]
): PortfolioSearchResult[] {
  const q = query.trim().toLowerCase();

  const systemItems: PortfolioSearchResult[] = systems.map((sys) => ({
    kind: 'system',
    id: sys.id,
    title: sys.title,
    subtitle: `${sys.category} · ${sys.year}`,
    tags: sys.tags,
  }));

  const noteItems: PortfolioSearchResult[] = logs.map((log) => ({
    kind: 'note',
    id: log.id,
    title: log.title,
    subtitle: `${log.venue} · ${log.readTime}`,
    tags: log.tags,
  }));

  const combined = [...systemItems, ...noteItems];
  if (!q) return combined;

  return combined.filter((item) => {
    const haystack = `${item.title} ${item.subtitle} ${item.tags.join(' ')}`.toLowerCase();
    return haystack.includes(q);
  });
}

export function buildInquiryMailtoUrl(
  recipient: string,
  input: InquiryFormInput & { timeline?: string }
): string {
  const subject = `[${input.scope}] Project Inquiry${
    input.name.trim() ? ` from ${input.name.trim()}` : ''
  }`;
  const lines = [
    `Scope: ${input.scope}`,
    input.timeline ? `Timeline: ${input.timeline}` : null,
    input.name.trim() ? `Name: ${input.name.trim()}` : null,
    input.email.trim() ? `Reply-To: ${input.email.trim()}` : null,
    '',
    input.message.trim() || 'Hello Oliyad, I would like to discuss an engineering engagement.',
  ].filter((line): line is string => line !== null);

  return `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\n'))}`;
}

export type GridBoxKey =
  | 'top-left'
  | 'top-center'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-center'
  | 'bottom-right';

export interface GridBoxRect {
  top: string;
  left: string;
  width: string;
  height: string;
}

export const HERO_GRID_BOXES: Record<GridBoxKey, GridBoxRect> = {
  'top-left': { top: '14%', left: '0%', width: '33.3333%', height: '38%' },
  'top-center': { top: '14%', left: '33.3333%', width: '33.3333%', height: '38%' },
  'top-right': { top: '14%', left: '66.6666%', width: '33.3334%', height: '38%' },
  'bottom-left': { top: '52%', left: '0%', width: '33.3333%', height: '36%' },
  'bottom-center': { top: '52%', left: '33.3333%', width: '33.3333%', height: '36%' },
  'bottom-right': { top: '52%', left: '66.6666%', width: '33.3334%', height: '36%' },
};

export function getNextPinkBox(current: GridBoxKey): GridBoxKey {
  const keys: GridBoxKey[] = [
    'top-right',
    'top-left',
    'top-center',
    'bottom-right',
    'bottom-center',
    'bottom-left',
  ];
  const idx = keys.indexOf(current);
  return keys[(idx + 1) % keys.length];
}

export const getNextContrastBox = getNextPinkBox;

export interface DropReconstructState {
  offsetY: number;
  opacity: number;
  scale: number;
  pixelBlend: number; // 1 = full pixel blocks, 0 = crisp vector font
  phase: 'suspended' | 'pixel' | 'settling' | 'solid';
}

/**
 * Pure deterministic kinematics for Hero display typography dropping from above
 * and reconstructing from quantized pixel blocks into sharp vector letterforms.
 */
export function computeDropReconstructState(
  letterIndex: number,
  elapsedMs: number,
  staggerMs = 45,
  dropDurationMs = 580,
  startOffsetY = -128
): DropReconstructState {
  const localMs = elapsedMs - letterIndex * staggerMs;
  if (localMs <= 0) {
    return {
      offsetY: startOffsetY,
      opacity: 0,
      scale: 0.88,
      pixelBlend: 1,
      phase: 'suspended',
    };
  }

  const rawT = Math.min(1, localMs / dropDurationMs);
  // Crisp quartic deceleration curve
  const ease = 1 - Math.pow(1 - rawT, 4);
  const offsetY = Number((startOffsetY * (1 - ease)).toFixed(2));
  const opacity = Number(Math.min(1, rawT * 2.4).toFixed(3));
  const scale = Number((0.88 + 0.12 * ease).toFixed(3));

  if (rawT < 0.55) {
    return { offsetY, opacity, scale, pixelBlend: 1, phase: 'pixel' };
  }
  if (rawT < 0.92) {
    const settleT = (rawT - 0.55) / 0.37;
    return {
      offsetY,
      opacity,
      scale,
      pixelBlend: Number((1 - settleT).toFixed(3)),
      phase: 'settling',
    };
  }

  return {
    offsetY: 0,
    opacity: 1,
    scale: 1,
    pixelBlend: 0,
    phase: 'solid',
  };
}

const PIXEL_BLOCK_GLYPHS = ['▓', '▒', '░', '▛', '▟', '▙', '▜', '▪'] as const;

/**
 * Computes a deterministic quantized glyph frame for interactive pixelated words
 * in post-hero sections.
 */
export function computePixelWordChar(
  targetChar: string,
  charIndex: number,
  step: number,
  totalSteps = 8
): { displayChar: string; isPixelPhase: boolean } {
  if (targetChar === ' ' || targetChar === '\n') {
    return { displayChar: targetChar, isPixelPhase: false };
  }
  const threshold = Math.floor((charIndex * 0.65) + 2);
  if (step >= threshold + totalSteps / 2 || step >= totalSteps) {
    return { displayChar: targetChar, isPixelPhase: false };
  }
  if (step < charIndex * 0.35) {
    return {
      displayChar: PIXEL_BLOCK_GLYPHS[(charIndex + step) % PIXEL_BLOCK_GLYPHS.length],
      isPixelPhase: true,
    };
  }
  return {
    displayChar: PIXEL_BLOCK_GLYPHS[(charIndex * 3 + step) % PIXEL_BLOCK_GLYPHS.length],
    isPixelPhase: true,
  };
}

export interface PlaneArrivalOffsets {
  translateX: number;
  translateY: number;
  scale: number;
  rotateDelta: number;
  opacity: number;
  contrailBoost: number;
  settled: boolean;
}

/**
 * Computes smooth entrance flight trajectory when the site opens so the plane
 * flies onto the canvas instead of starting static.
 */
export function computePlaneArrivalOffsets(
  elapsedMs: number,
  durationMs = 1550,
  viewportWidth = 1440,
  reducedMotion = false
): PlaneArrivalOffsets {
  if (reducedMotion || elapsedMs >= durationMs) {
    return {
      translateX: 0,
      translateY: 0,
      scale: 1,
      rotateDelta: 0,
      opacity: 1,
      contrailBoost: 0,
      settled: true,
    };
  }

  const raw = Math.max(0, elapsedMs) / Math.max(durationMs, 1);
  // Smooth quartic deceleration landing into center hover
  const ease = 1 - Math.pow(1 - raw, 4);
  const remaining = 1 - ease;

  const entrySpanX = Math.min(620, Math.max(260, viewportWidth * 0.44));
  const translateX = Number((-entrySpanX * remaining).toFixed(2));
  const translateY = Number((175 * remaining).toFixed(2));
  const scale = Number((0.68 + 0.32 * ease).toFixed(3));
  const rotateDelta = Number((-12 * remaining).toFixed(2));
  const opacity = Number(Math.min(1, raw * 4.2).toFixed(3));
  const contrailBoost = Number((0.72 * remaining).toFixed(3));

  return {
    translateX,
    translateY,
    scale,
    rotateDelta,
    opacity,
    contrailBoost,
    settled: false,
  };
}

export interface PlaneFlightKinematics {
  progress: number;
  phase: 'hover' | 'flyoff';
  translateX: number;
  translateY: number;
  scale: number;
  rotateDeg: number;
  bankXDeg: number;
  bankYDeg: number;
  opacity: number;
  contrailOpacity: number;
  shadowOffsetX: number;
  shadowOffsetY: number;
  shadowScale: number;
  shadowOpacity: number;
}

/**
 * Pure two-stage scroll-driven flight physics:
 * Stage 1 (initial scroll): plane hovers buoyantly and banks wings.
 * Stage 2 (continued scroll): plane pitches nose up and flies off upper-right.
 */
export function computePlaneFlightKinematics(
  scrollY: number,
  heroHeight = 900,
  viewportWidth = 1440,
  pointerX = 0,
  pointerY = 0,
  reducedMotion = false
): PlaneFlightKinematics {
  if (reducedMotion) {
    return {
      progress: 0,
      phase: 'hover',
      translateX: 0,
      translateY: 0,
      scale: 1,
      rotateDeg: -16,
      bankXDeg: 0,
      bankYDeg: 0,
      opacity: 1,
      contrailOpacity: 0,
      shadowOffsetX: -12,
      shadowOffsetY: 56,
      shadowScale: 1,
      shadowOpacity: 0.34,
    };
  }

  const safeHeight = Math.max(heroHeight, 560);
  const clampedScroll = Math.max(0, scrollY);
  const flightRange = safeHeight * 0.92;
  const progress = Math.min(1.35, clampedScroll / flightRange);
  const hoverSplit = 0.28;

  const horizontalSpan = Math.max(320, viewportWidth * 0.58);
  const idleFactor = Math.max(0, 1 - progress * 1.35);

  if (progress <= hoverSplit) {
    // Stage 1: Buoyant aerodynamic hover while initial scroll begins
    const hoverT = progress / hoverSplit;
    const hoverEase = hoverT * hoverT * (3 - 2 * hoverT);

    const translateX = Number(
      (hoverEase * 54 + pointerX * 18 * idleFactor).toFixed(2)
    );
    const translateY = Number(
      (
        clampedScroll * 0.72 -
        Math.sin(hoverEase * Math.PI) * 18 +
        pointerY * 12 * idleFactor
      ).toFixed(2)
    );
    const scale = Number((1 + hoverEase * 0.035).toFixed(3));
    const rotateDeg = Number(
      (-16 - hoverEase * 5.5 + pointerY * 4.2 * idleFactor).toFixed(2)
    );
    const bankXDeg = Number(
      (pointerY * -7 * idleFactor - hoverEase * 5).toFixed(2)
    );
    const bankYDeg = Number(
      (pointerX * 9 * idleFactor + hoverEase * 6).toFixed(2)
    );

    return {
      progress: Number(progress.toFixed(4)),
      phase: 'hover',
      translateX,
      translateY,
      scale,
      rotateDeg,
      bankXDeg,
      bankYDeg,
      opacity: 1,
      contrailOpacity: Number((hoverEase * 0.32).toFixed(3)),
      shadowOffsetX: Number((-14 - hoverEase * 10).toFixed(2)),
      shadowOffsetY: Number((58 + hoverEase * 18).toFixed(2)),
      shadowScale: Number((1 - hoverEase * 0.12).toFixed(3)),
      shadowOpacity: Number((0.34 - hoverEase * 0.06).toFixed(3)),
    };
  }

  // Stage 2: Full takeoff acceleration & climb off upper-right horizon
  const flyRaw = (progress - hoverSplit) / (1 - hoverSplit);
  const flyEase = Math.pow(flyRaw, 1.42);
  const hoverEndScroll = hoverSplit * flightRange;

  const translateX = Number(
    (54 + flyEase * horizontalSpan + pointerX * 14 * idleFactor).toFixed(2)
  );
  const translateY = Number(
    (
      hoverEndScroll * 0.72 +
      (clampedScroll - hoverEndScroll) * 0.24 -
      flyEase * 310 +
      pointerY * 10 * idleFactor
    ).toFixed(2)
  );

  const scale = Number(Math.max(0.52, 1.035 - flyEase * 0.44).toFixed(3));
  const rotateDeg = Number((-21.5 - flyEase * 17.5).toFixed(2));
  const bankXDeg = Number((-5 - flyEase * 9).toFixed(2));
  const bankYDeg = Number((6 + flyEase * 12).toFixed(2));

  const opacity =
    progress > 0.94
      ? Number(Math.max(0, 1 - (progress - 0.94) / 0.35).toFixed(3))
      : 1;

  const contrailOpacity = Number(
    (Math.min(0.76, 0.32 + flyRaw * 0.45) * opacity).toFixed(3)
  );

  const shadowScale = Number(Math.max(0.26, 0.88 - flyEase * 0.56).toFixed(3));
  const shadowOpacity = Number(
    Math.max(0, 0.28 * (1 - flyEase * 0.9)).toFixed(3)
  );
  const shadowOffsetX = Number((-24 - flyEase * 36).toFixed(2));
  const shadowOffsetY = Number((76 + flyEase * 56).toFixed(2));

  return {
    progress: Number(progress.toFixed(4)),
    phase: 'flyoff',
    translateX,
    translateY,
    scale,
    rotateDeg,
    bankXDeg,
    bankYDeg,
    opacity,
    contrailOpacity,
    shadowOffsetX,
    shadowOffsetY,
    shadowScale,
    shadowOpacity,
  };
}



