import test from 'node:test';
import assert from 'node:assert/strict';
import {
  RAG_CORPUS_CHUNKS,
  RESEARCH_LOGS,
  SHIPPED_SYSTEMS,
} from './portfolioData';
import {
  buildInquiryMailtoUrl,
  computeCosineRetrieval,
  computeDropReconstructState,
  computeLetterWave,
  computeMagneticOffset,
  computeMorphCoordinates,
  computePixelWordChar,
  computePlaneArrivalOffsets,
  computePlaneFlightKinematics,
  filterResearchByStack,
  filterSystemsByCategory,
  filterSystemsByStack,
  formatAddisAbabaTime,
  getNextPinkBox,
  HERO_GRID_BOXES,
  resolveStoredTheme,
  searchPortfolioItems,
  toggleStackTag,
  validateInquiryForm,
} from './portfolioLogic';

test('filterSystemsByStack returns all systems when no tags are selected', () => {
  const result = filterSystemsByStack(SHIPPED_SYSTEMS, []);
  assert.equal(result.length, SHIPPED_SYSTEMS.length);
});

test('filterSystemsByStack narrows systems accurately when stack tags are active', () => {
  const visionSystems = filterSystemsByStack(SHIPPED_SYSTEMS, ['Computer Vision']);
  assert.equal(visionSystems.length, 1);
  assert.equal(visionSystems[0].id, 'ethio-impact-novus');

  const ragSystems = filterSystemsByStack(SHIPPED_SYSTEMS, ['RAG Systems']);
  assert.equal(ragSystems.length, 2);
});

test('filterSystemsByCategory returns matching systems by categoryGroup', () => {
  assert.equal(filterSystemsByCategory(SHIPPED_SYSTEMS, 'All').length, 4);
  const ai = filterSystemsByCategory(SHIPPED_SYSTEMS, 'AI & RAG');
  assert.equal(ai.length, 1);
  assert.equal(ai[0].id, 'rag-engine');
});

test('filterResearchByStack filters logs and toggleStackTag adds/removes cleanly', () => {
  let active = toggleStackTag([], 'PyTorch');
  assert.deepEqual(active, ['PyTorch']);
  const logs = filterResearchByStack(RESEARCH_LOGS, active);
  assert.equal(logs.length, 2);

  active = toggleStackTag(active, 'PyTorch');
  assert.deepEqual(active, []);
  assert.equal(filterResearchByStack(RESEARCH_LOGS, active).length, RESEARCH_LOGS.length);
});

test('computeCosineRetrieval ranks matching chunks highest with bounded scores', () => {
  const hits = computeCosineRetrieval(
    'tenant isolation row level security postgres',
    RAG_CORPUS_CHUNKS,
    3,
    0.35
  );
  assert.equal(hits.length, 3);
  assert.equal(hits[0].id, 'chk-01');
  assert.ok(hits[0].score > hits[1].score);
  assert.ok(hits[0].score <= 0.99 && hits[0].score >= 0.7);
});

test('computeMagneticOffset returns zero outside radius and bounded displacement inside', () => {
  const far = computeMagneticOffset(0, 0, 300, 300, 120, 14);
  assert.deepEqual(far, { dx: 0, dy: 0, scale: 1, tiltDeg: 0, energy: 0 });

  const near = computeMagneticOffset(100, 100, 130, 140, 120, 14);
  assert.ok(near.energy > 0 && near.energy <= 1);
  assert.ok(Math.abs(near.dx) <= 14 && Math.abs(near.dy) <= 14);
  assert.ok(near.scale > 1);
});

test('computeMorphCoordinates interpolates cleanly between hero, burst, and neural graph', () => {
  const hero: [number, number, number] = [1, 2, 3];
  const scatter: [number, number, number] = [2, -1, 1.5];
  const neural: [number, number, number] = [-2, 0, 1];

  const start = computeMorphCoordinates(0, hero, scatter, neural);
  assert.deepEqual(start, hero);

  const mid = computeMorphCoordinates(0.5, hero, scatter, neural);
  assert.ok(mid[0] > 0.5);

  const end = computeMorphCoordinates(1, hero, scatter, neural);
  assert.ok(Math.abs(end[0] - neural[0]) < 1e-6);
  assert.ok(Math.abs(end[1] - neural[1]) < 1e-6);
  assert.ok(Math.abs(end[2] - neural[2]) < 1e-6);
});

test('resolveStoredTheme defaults to dark and preserves light', () => {
  assert.equal(resolveStoredTheme(null), 'dark');
  assert.equal(resolveStoredTheme('unknown'), 'dark');
  assert.equal(resolveStoredTheme('light'), 'light');
  assert.equal(resolveStoredTheme('dark'), 'dark');
});

test('formatAddisAbabaTime renders UTC+3 24-hour clock accurately', () => {
  const utcNoon = new Date('2026-12-12T12:00:00.000Z');
  assert.equal(formatAddisAbabaTime(utcNoon), '15:00:00');
});

test('validateInquiryForm rejects empty/invalid inputs and accepts valid inquiry', () => {
  const invalid = validateInquiryForm({
    name: 'A',
    email: 'not-an-email',
    scope: 'AI / RAG Systems',
    message: 'too short',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.name);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.message);

  const valid = validateInquiryForm({
    name: 'Abebe Bikila',
    email: 'abebe@company.com',
    scope: 'Full-Stack SaaS',
    message: 'Looking to architect a multi-tenant ERP with AI forecasting.',
  });
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});

test('computeLetterWave computes smooth center peak and neighbor cascade', () => {
  assert.deepEqual(computeLetterWave(null, 2), {
    liftY: 0,
    scale: 1,
    rotateDeg: 0,
    intensity: 0,
  });

  const center = computeLetterWave(3, 3);
  assert.equal(center.liftY, -10);
  assert.equal(center.intensity, 1);

  const neighbor = computeLetterWave(3, 4);
  assert.ok(neighbor.liftY < 0 && neighbor.liftY > center.liftY);
  assert.ok(neighbor.rotateDeg > 0);

  const far = computeLetterWave(3, 9);
  assert.equal(far.liftY, 0);
});

test('searchPortfolioItems matches systems and notes accurately', () => {
  const all = searchPortfolioItems('', SHIPPED_SYSTEMS, RESEARCH_LOGS);
  assert.equal(all.length, SHIPPED_SYSTEMS.length + RESEARCH_LOGS.length);

  const ronaHits = searchPortfolioItems('rona', SHIPPED_SYSTEMS, RESEARCH_LOGS);
  assert.ok(ronaHits.some((item) => item.id === 'rona-erp'));
  assert.ok(ronaHits.length >= 1);

  const none = searchPortfolioItems('zzzzzz-nonexistent', SHIPPED_SYSTEMS, RESEARCH_LOGS);
  assert.equal(none.length, 0);
});

test('buildInquiryMailtoUrl encodes scope, timeline, and message cleanly', () => {
  const url = buildInquiryMailtoUrl('oliyadabenet@gmail.com', {
    name: 'Sara Tadesse',
    email: 'sara@example.com',
    scope: 'AI / RAG Systems',
    timeline: '1-3 Months',
    message: 'Need hybrid retrieval pipeline.',
  });
  assert.ok(url.startsWith('mailto:oliyadabenet@gmail.com?subject='));
  assert.ok(url.includes('AI%20%2F%20RAG%20Systems'));
  assert.ok(url.includes('1-3%20Months'));
});

test('HERO_GRID_BOXES defines 6 distinct grid rectangles and getNextPinkBox cycles predictably', () => {
  assert.equal(HERO_GRID_BOXES['top-right'].left, '66.6666%');
  assert.equal(HERO_GRID_BOXES['top-right'].top, '14%');
  assert.equal(HERO_GRID_BOXES['top-left'].left, '0%');
  assert.equal(getNextPinkBox('top-right'), 'top-left');
  assert.equal(getNextPinkBox('top-left'), 'top-center');
  assert.equal(getNextPinkBox('bottom-left'), 'top-right');
});

test('computeDropReconstructState drops from above and reconstructs cleanly into solid vector type', () => {
  const suspended = computeDropReconstructState(2, 50, 45, 580);
  assert.equal(suspended.phase, 'suspended');
  assert.equal(suspended.offsetY, -128);
  assert.equal(suspended.opacity, 0);

  const midDrop = computeDropReconstructState(0, 150, 45, 580);
  assert.equal(midDrop.phase, 'pixel');
  assert.ok(midDrop.offsetY < 0 && midDrop.offsetY > -128);
  assert.equal(midDrop.pixelBlend, 1);

  const solid = computeDropReconstructState(2, 900, 45, 580);
  assert.equal(solid.phase, 'solid');
  assert.equal(solid.offsetY, 0);
  assert.equal(solid.opacity, 1);
  assert.equal(solid.pixelBlend, 0);

  // Slow hero drop parameters (145ms stagger, 1950ms drop, -260px origin)
  const slowMid = computeDropReconstructState(5, 1000, 145, 1950, -260);
  assert.notEqual(slowMid.phase, 'solid');
  assert.ok(slowMid.offsetY < -100 && slowMid.offsetY > -260);
  assert.equal(slowMid.pixelBlend, 1);

  const slowDone = computeDropReconstructState(11, 3700, 145, 1950, -260);
  assert.equal(slowDone.phase, 'solid');
  assert.equal(slowDone.offsetY, 0);
});

test('computePixelWordChar steps deterministically from pixel blocks to target character', () => {
  const space = computePixelWordChar(' ', 3, 2, 8);
  assert.equal(space.displayChar, ' ');
  assert.equal(space.isPixelPhase, false);

  const mid = computePixelWordChar('P', 2, 1, 8);
  assert.equal(mid.isPixelPhase, true);
  assert.notEqual(mid.displayChar, 'P');

  const settled = computePixelWordChar('P', 2, 8, 8);
  assert.equal(settled.isPixelPhase, false);
  assert.equal(settled.displayChar, 'P');
});

test('computePlaneArrivalOffsets flies plane onto canvas from left-lower sky and settles smoothly', () => {
  const start = computePlaneArrivalOffsets(0, 1550, 1440, false);
  assert.equal(start.settled, false);
  assert.ok(start.translateX < -400);
  assert.ok(start.translateY > 100);
  assert.ok(start.scale < 0.8);

  const mid = computePlaneArrivalOffsets(750, 1550, 1440, false);
  assert.equal(mid.settled, false);
  assert.ok(mid.translateX > start.translateX && mid.translateX < 0);

  const done = computePlaneArrivalOffsets(1600, 1550, 1440, false);
  assert.equal(done.settled, true);
  assert.equal(done.translateX, 0);
  assert.equal(done.translateY, 0);
  assert.equal(done.scale, 1);
});

test('computePlaneFlightKinematics hovers on initial scroll then climbs and flies off on continued scroll', () => {
  const rest = computePlaneFlightKinematics(0, 900, 1440, 0, 0, false);
  assert.equal(rest.progress, 0);
  assert.equal(rest.phase, 'hover');
  assert.equal(rest.translateX, 0);
  assert.equal(rest.scale, 1);
  assert.equal(rest.contrailOpacity, 0);

  const hoverStage = computePlaneFlightKinematics(140, 900, 1440, 0, 0, false);
  assert.equal(hoverStage.phase, 'hover');
  assert.ok(hoverStage.translateX > 0 && hoverStage.translateX < 80);
  assert.equal(hoverStage.opacity, 1);

  const flyoffStage = computePlaneFlightKinematics(520, 900, 1440, 0, 0, false);
  assert.equal(flyoffStage.phase, 'flyoff');
  assert.ok(flyoffStage.translateX > 250);
  assert.ok(flyoffStage.scale < 1);
  assert.ok(flyoffStage.rotateDeg < hoverStage.rotateDeg);
  assert.ok(flyoffStage.contrailOpacity > 0.3);
  assert.ok(flyoffStage.shadowScale < rest.shadowScale);
  assert.ok(flyoffStage.shadowOpacity < rest.shadowOpacity);

  const reduced = computePlaneFlightKinematics(500, 900, 1440, 0.5, 0.5, true);
  assert.equal(reduced.translateX, 0);
  assert.equal(reduced.translateY, 0);
  assert.equal(reduced.scale, 1);
});






