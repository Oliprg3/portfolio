import { GridBoxKey, HERO_GRID_BOXES } from '../lib/portfolioLogic';

interface ArchitecturalGridProps {
  variant: 'orange' | 'light' | 'dark';
  mode?: 'full' | 'columns';
  contrastBox?: GridBoxKey | 'none';
  onCycleContrastBox?: () => void;
}

export default function ArchitecturalGrid({
  variant,
  mode = 'full',
  contrastBox = 'none',
  onCycleContrastBox,
}: ArchitecturalGridProps) {
  const lineColor =
    variant === 'orange'
      ? 'bg-white/14'
      : variant === 'dark'
        ? 'bg-white/8'
        : 'bg-[#0D0D0D]/8 dark:bg-white/8';

  const crossColor =
    variant === 'orange'
      ? 'text-white/55'
      : variant === 'dark'
        ? 'text-white/30'
        : 'text-[#0D0D0D]/30 dark:text-white/30';

  const columns = [0, 33.3333, 66.6666, 100];
  const rows = mode === 'full' ? [14, 52, 88] : [0, 100];
  const boxCoords =
    contrastBox && contrastBox !== 'none' ? HERO_GRID_BOXES[contrastBox] : null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 mx-auto max-w-[1360px] px-6 sm:px-10"
    >
      <div className="relative h-full w-full">
        {/* Optional background contrast box (none by default for pure orange) */}
        {variant === 'orange' && mode === 'full' && boxCoords && (
          <div
            data-testid="hero-contrast-grid-box"
            style={{
              top: boxCoords.top,
              left: boxCoords.left,
              width: boxCoords.width,
              height: boxCoords.height,
            }}
            onClick={onCycleContrastBox}
            className={`absolute bg-white/5 max-md:left-3 max-md:right-3 max-md:w-auto max-md:top-[43%] max-md:h-[285px] transition-all duration-300 ${
              onCycleContrastBox ? 'pointer-events-auto cursor-pointer' : ''
            }`}
          />
        )}
        {/* Vertical structural hairlines */}
        {columns.map((leftPct) => (
          <div
            key={`v-${leftPct}`}
            style={{ left: `${leftPct}%` }}
            className={`absolute top-0 bottom-0 w-px ${lineColor} ${
              leftPct === 33.3333 || leftPct === 66.6666 ? 'hidden md:block' : ''
            }`}
          />
        ))}

        {/* Horizontal alignment lines */}
        {mode === 'full' &&
          rows.map((topPct) => (
            <div
              key={`h-${topPct}`}
              style={{ top: `${topPct}%` }}
              className={`absolute left-0 right-0 h-px ${lineColor}`}
            />
          ))}

        {/* Precision '+' registration crosshairs at intersections */}
        {rows.map((topPct) =>
          columns.map((leftPct) => (
            <span
              key={`c-${topPct}-${leftPct}`}
              style={{ top: `${topPct}%`, left: `${leftPct}%` }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 select-none font-mono-tech text-[12px] leading-none ${crossColor} ${
                leftPct === 33.3333 || leftPct === 66.6666 ? 'hidden md:block' : ''
              }`}
            >
              +
            </span>
          ))
        )}
      </div>
    </div>
  );
}
