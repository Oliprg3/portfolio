import { useEffect, useRef } from 'react';

interface PixelMatrixGridBackdropProps {
  variant: 'light' | 'dark' | 'orange';
}

interface Ripple {
  x: number;
  y: number;
  startTime: number;
}

/**
 * Hardware-light cursor-reactive architectural pixel-grid backdrop.
 * Renders subtle quantized pixel nodes aligned to architectural spacing
 * that illuminate smoothly on pointer hover and emit square click ripples.
 * Stops rendering automatically when idle.
 */
export default function PixelMatrixGridBackdrop({
  variant,
}: PixelMatrixGridBackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: -9999,
    y: -9999,
    active: false,
  });
  const ripplesRef = useRef<Ripple[]>([]);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      width = parent.clientWidth;
      height = parent.clientHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawOnce(performance.now());
    };

    const drawOnce = (now: number) => {
      ctx.clearRect(0, 0, width, height);
      const step = 36;
      const pointer = pointerRef.current;
      const ripples = ripplesRef.current;

      // Filter expired ripples (>950ms)
      ripplesRef.current = ripples.filter((r) => now - r.startTime < 950);

      const isDark =
        variant === 'dark' ||
        (variant === 'light' &&
          document.documentElement.classList.contains('dark'));

      const baseDotColor =
        variant === 'orange'
          ? 'rgba(255, 255, 255, 0.14)'
          : isDark
            ? 'rgba(255, 255, 255, 0.085)'
            : 'rgba(13, 13, 13, 0.085)';

      for (let x = step / 2; x < width; x += step) {
        for (let y = step / 2; y < height; y += step) {
          let energy = 0;

          if (pointer.active) {
            const dist = Math.hypot(x - pointer.x, y - pointer.y);
            if (dist < 210) {
              energy = Math.max(energy, 1 - dist / 210);
            }
          }

          for (const rip of ripplesRef.current) {
            const elapsed = now - rip.startTime;
            const ringRadius = (elapsed / 950) * 340;
            const distToRing = Math.abs(Math.hypot(x - rip.x, y - rip.y) - ringRadius);
            if (distToRing < 44) {
              const fade = 1 - elapsed / 950;
              energy = Math.max(energy, (1 - distToRing / 44) * fade);
            }
          }

          if (energy > 0.05) {
            const size = 3 + energy * 9;
            ctx.fillStyle =
              variant === 'orange'
                ? `rgba(255, 255, 255, ${(0.18 + energy * 0.65).toFixed(2)})`
                : `rgba(223, 75, 24, ${(0.18 + energy * 0.72).toFixed(2)})`;
            ctx.fillRect(x - size / 2, y - size / 2, size, size);
          } else {
            ctx.fillStyle = baseDotColor;
            ctx.fillRect(x - 1.5, y - 1.5, 3, 3);
          }
        }
      }

      if (ripplesRef.current.length > 0) {
        rafRef.current = requestAnimationFrame(drawOnce);
      } else {
        rafRef.current = null;
      }
    };

    const scheduleFrame = () => {
      if (rafRef.current === null) {
        rafRef.current = requestAnimationFrame(drawOnce);
      }
    };

    const parent = canvas.parentElement;
    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointerRef.current = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        active: true,
      };
      scheduleFrame();
    };

    const onPointerLeave = () => {
      pointerRef.current.active = false;
      scheduleFrame();
    };

    const onClick = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      ripplesRef.current.push({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        startTime: performance.now(),
      });
      scheduleFrame();
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });
    parent?.addEventListener('pointermove', onPointerMove, { passive: true });
    parent?.addEventListener('pointerleave', onPointerLeave, { passive: true });
    parent?.addEventListener('click', onClick, { passive: true });

    // Re-render when dark mode class toggles on html
    const themeObserver = new MutationObserver(() => drawOnce(performance.now()));
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      window.removeEventListener('resize', resize);
      parent?.removeEventListener('pointermove', onPointerMove);
      parent?.removeEventListener('pointerleave', onPointerLeave);
      parent?.removeEventListener('click', onClick);
      themeObserver.disconnect();
    };
  }, [variant]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
