import { useEffect, useRef, useState } from 'react';

interface Hero2DRocketProps {
  externalPulse?: number;
  onTriggerSurge?: () => void;
}

interface Particle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rotation: number;
}

export default function Hero2DRocket({
  externalPulse = 0,
  onTriggerSurge,
}: Hero2DRocketProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const rocketLayerRef = useRef<HTMLDivElement | null>(null);
  const flameGroupRef = useRef<HTMLDivElement | null>(null);
  const impactRef = useRef<HTMLDivElement | null>(null);

  const [ignitionActive, setIgnitionActive] = useState(false);
  const [impactActive, setImpactActive] = useState(false);
  const [particles, setParticles] = useState<Particle[]>([]);
  const [launchCycle, setLaunchCycle] = useState(0);

  const pointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const smoothPointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const smoothScrollRef = useRef<number>(
    typeof window !== 'undefined' ? window.scrollY : 0
  );
  const surgeRef = useRef<number>(0);
  const mountTimeRef = useRef<number>(performance.now());

  // Trigger surge or re-launch on external pulse
  useEffect(() => {
    if (externalPulse > 0) {
      surgeRef.current = 1;
    }
  }, [externalPulse]);

  const handleLaunch = () => {
    mountTimeRef.current = performance.now();
    surgeRef.current = 1.2;
    setImpactActive(false);
    setIgnitionActive(true);
    setLaunchCycle((k) => k + 1);
    window.setTimeout(() => setIgnitionActive(false), 800);
    onTriggerSurge?.();
  };

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    const onPointerMove = (e: PointerEvent) => {
      const host = stageRef.current;
      if (!host) return;
      const rect = host.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      pointerRef.current.x = Math.max(-1, Math.min(1, (e.clientX - cx) / 480));
      pointerRef.current.y = Math.max(-1, Math.min(1, (e.clientY - cy) / 360));
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });

    let rafId = 0;
    let lastTime = performance.now();
    let hasTriggeredCrash = false;

    // Generate flat 2D crash explosion debris
    const triggerCrashParticles = () => {
      const newParticles: Particle[] = [];
      const colors = ['#DF4B18', '#FF6B1A', '#FFFFFF', '#0D0D0D', '#E8E6DF'];
      for (let i = 0; i < 20; i++) {
        const angle = (i / 20) * Math.PI * 2 + (Math.random() - 0.5) * 0.4;
        const speed = 4.0 + Math.random() * 6.5;
        newParticles.push({
          id: i,
          x: 0,
          y: 0,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 4 + Math.random() * 8,
          color: colors[i % colors.length],
          rotation: Math.random() * 360,
        });
      }
      setParticles(newParticles);
      setImpactActive(true);
    };

    const applyFrame = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const targetScroll = window.scrollY;
      smoothScrollRef.current +=
        (targetScroll - smoothScrollRef.current) * Math.min(1, dt * 14);

      smoothPointerRef.current.x +=
        (pointerRef.current.x - smoothPointerRef.current.x) *
        Math.min(1, dt * 8);
      smoothPointerRef.current.y +=
        (pointerRef.current.y - smoothPointerRef.current.y) *
        Math.min(1, dt * 8);

      if (surgeRef.current > 0.001) {
        surgeRef.current *= Math.exp(-3.2 * dt);
      } else {
        surgeRef.current = 0;
      }

      const vw = window.innerWidth || 1440;
      const isMobile = vw < 640;

      // =========================================================================
      // 1. PROPER CONTINUOUS LAUNCH FROM THE LEFT:
      // Starts visibly from lower-left launch pad, accelerates upward with high thrust,
      // rotates from 38° climb angle to 0° upright, and smoothly decelerates into center.
      // =========================================================================
      const launchDuration = 1750;
      const elapsed = now - mountTimeRef.current;
      const rawProgress = Math.min(1, Math.max(0, elapsed / launchDuration));

      // Quintic smoothstep for liftoff acceleration and gentle orbital braking:
      // s(p) = p^3 * (p * (p * 6 - 15) + 10)
      const p = rawProgress;
      const launchEase = p * p * p * (p * (p * 6 - 15) + 10);
      const remainingLaunch = 1 - launchEase;

      // Launch start origin on the lower left
      const startLaunchX = isMobile ? -300 : -Math.min(560, vw * 0.44);
      const startLaunchY = isMobile ? 280 : 360;
      const startLaunchAngle = 38; // Tilted toward center during climb

      // Slight upward aerodynamic loft during ascent
      const loftY = -50 * Math.sin(p * Math.PI) * remainingLaunch;

      const launchX = startLaunchX * remainingLaunch;
      const launchY = startLaunchY * remainingLaunch + loftY;
      const launchRotate = startLaunchAngle * remainingLaunch;
      const launchScale = 0.68 + 0.26 * launchEase;

      // =========================================================================
      // 2. STEADY HOVER (AT scrollY === 0):
      // Completely straight upright (0.0°), calm organic 2px buoyancy (zero bouncing).
      // =========================================================================
      const clampedScroll = Math.max(0, smoothScrollRef.current);
      const scrollFlightRange = isMobile ? 360 : 520;
      const scrollProgress = Math.min(1.2, clampedScroll / scrollFlightRange);
      const t = Math.min(1, scrollProgress);

      // Hover micro-buoyancy (2px breath, no jerky bouncing)
      const hoverMix = Math.max(0, 1 - t * 4);
      const gentleFloatY = Math.sin(now * 0.0022) * 2.2 * hoverMix;

      // =========================================================================
      // 3. PROJECTILE ARC & PRECISE CORNER CRASH:
      // Corner target coordinates (bottom-right architectural corner above ticker).
      // =========================================================================
      const cornerTargetX = isMobile ? 120 : Math.min(280, vw * 0.25);
      const cornerTargetY = isMobile ? 310 : 410;

      // Nose pitch directly into the corner crash (0° upright -> 136° nose aimed at corner)
      const pitchAngle = 136 * Math.pow(t, 0.94);

      // Local nose offset when rotated pitchAngle:
      // At pitchAngle = 136°, nose is at +(sin 136° * 182) and +(cos 136° * -182)
      // When scaled, nose is ~88px right and ~92px down from rocket center.
      // So to make the NOSE strike cornerTarget exactly, rocket center targets (cornerTarget - noseOffset).
      const noseOffsetPxX = Math.sin((pitchAngle * Math.PI) / 180) * 110 * 0.8;
      const noseOffsetPxY = -Math.cos((pitchAngle * Math.PI) / 180) * 110 * 0.8;

      const targetCenterX = cornerTargetX - noseOffsetPxX * t;
      const targetCenterY = cornerTargetY - noseOffsetPxY * t;

      // Parabolic projectile kinematics: forward travel + slight initial upward crest + gravity drop
      const projectileX = targetCenterX * Math.pow(t, 1.15) + smoothPointerRef.current.x * 6 * hoverMix;
      const screenArc = -130 * t + (targetCenterY + 130) * Math.pow(t, 1.7);
      const projectileY = screenArc + gentleFloatY + smoothPointerRef.current.y * 6 * hoverMix;

      // Combined position and rotation
      const mobileCenterOffset = isMobile ? -28 : 0;
      const totalX = launchX + projectileX;
      const totalY = launchY + projectileY + mobileCenterOffset;
      const totalRotate = launchRotate + pitchAngle;
      const totalScale = launchScale * (1 - t * 0.28) + surgeRef.current * 0.06;

      // =========================================================================
      // 4. CRASH & DISAPPEARANCE AT THE CORNER:
      // Rocket nose impacts cleanly, body dissolves instantly, explosion erupts.
      // =========================================================================
      let rocketOpacity = 1;
      if (t >= 0.74) {
        // Impact phase: rocket dissolves rapidly as it hits
        const crashT = Math.min(1, (t - 0.74) / 0.16);
        rocketOpacity = Math.max(0, 1 - crashT);

        if (!hasTriggeredCrash && crashT > 0.05) {
          hasTriggeredCrash = true;
          triggerCrashParticles();
        }
      } else {
        if (hasTriggeredCrash && t < 0.55) {
          hasTriggeredCrash = false;
          setImpactActive(false);
        }
      }

      if (rocketLayerRef.current) {
        rocketLayerRef.current.style.transform = `translate3d(${totalX.toFixed(
          2
        )}px, ${totalY.toFixed(2)}px, 0) scale(${totalScale.toFixed(
          3
        )}) rotate(${totalRotate.toFixed(2)}deg)`;
        rocketLayerRef.current.style.opacity = String(rocketOpacity.toFixed(3));
        rocketLayerRef.current.style.pointerEvents =
          rocketOpacity < 0.05 ? 'none' : 'auto';
      }

      // Update impact position directly at the corner target
      if (impactRef.current) {
        impactRef.current.style.transform = `translate3d(${cornerTargetX.toFixed(
          2
        )}px, ${cornerTargetY.toFixed(2)}px, 0)`;
      }

      // =========================================================================
      // 5. 2D FLAT FIRE THRUSTER ANIMATION (Zero Shadows, Pure 2D Vectors):
      // Liftoff boost flame -> steady cruising hover flame -> scroll thrust.
      // =========================================================================
      const launchBoost = remainingLaunch * 0.95;
      const scrollThrust = Math.sin(t * Math.PI) * 0.45;
      const baseThrust = Math.max(
        0.55,
        0.75 + launchBoost + scrollThrust + surgeRef.current * 0.8
      );

      const flicker = prefersReduced
        ? 0
        : Math.sin(now * 0.035) * 0.14 + Math.cos(now * 0.06) * 0.09;
      const flameLength = Math.max(0.65, baseThrust * (1 + flicker));
      const flameWidth = Math.max(0.85, 0.9 + baseThrust * 0.22 + flicker * 0.3);

      if (flameGroupRef.current) {
        flameGroupRef.current.style.transform = `scaleY(${flameLength.toFixed(
          3
        )}) scaleX(${flameWidth.toFixed(3)})`;
        flameGroupRef.current.style.opacity = String(
          Math.min(1, 0.92 + baseThrust * 0.08)
        );
      }

      if (!prefersReduced) {
        rafId = requestAnimationFrame(applyFrame);
      }
    };

    if (prefersReduced) {
      applyFrame(performance.now());
      const onScrollStatic = () => applyFrame(performance.now());
      window.addEventListener('scroll', onScrollStatic, { passive: true });
      return () => {
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('scroll', onScrollStatic);
      };
    }

    rafId = requestAnimationFrame(applyFrame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, [launchCycle]);

  return (
    <div
      ref={stageRef}
      className="relative flex h-full w-full items-center justify-center select-none pointer-events-none"
    >
      {/* 2D Vector Flat Rocket Assembly (Zero Shadows, Zero 3D Perspective) */}
      <div
        ref={rocketLayerRef}
        className="relative z-30 flex w-full items-center justify-center will-change-transform pointer-events-auto"
        style={{
          transform: 'translate3d(-520px, 340px, 0) scale(0.68) rotate(38deg)',
          opacity: 1,
        }}
      >
        <button
          type="button"
          onClick={handleLaunch}
          aria-label="Pure 2D flat rocket. Launches from left, hovers straight, and scroll crashes into corner. Click to re-launch."
          className="group relative flex w-full items-center justify-center cursor-pointer focus:outline-none"
        >
          <div className="relative w-full max-w-[68px] sm:max-w-[120px] lg:max-w-[180px] xl:max-w-[195px] aspect-[140/380]">
            {/* Flat 2D Animated Flame (Pure Flat Colors, Zero Shadows) */}
            <div className="absolute -bottom-12 sm:-bottom-20 left-1/2 -translate-x-1/2 pointer-events-none flex flex-col items-center z-0">
              <div
                ref={flameGroupRef}
                className="origin-top will-change-transform relative z-10"
              >
                <svg
                  width="40"
                  height="80"
                  viewBox="0 0 56 115"
                  className="overflow-visible sm:w-[56px] sm:h-[115px]"
                >
                  {/* Outer Thruster Flame (Signature Burnt Orange #FF6B1A) */}
                  <path
                    d="M 28,0 C 48,32 54,58 42,92 C 36,104 32,112 28,115 C 24,112 20,104 14,92 C 2,58 8,32 28,0 Z"
                    fill="#FF6B1A"
                  />
                  {/* Middle Flame Layer (#FFA834) */}
                  <path
                    d="M 28,6 C 42,36 46,58 36,86 C 32,96 30,102 28,105 C 26,102 24,96 20,86 C 10,58 14,36 28,6 Z"
                    fill="#FFA834"
                  />
                  {/* Inner Pure White Flame Core (#FFFFFF) */}
                  <path
                    d="M 28,12 C 37,38 40,58 32,82 C 29,90 28,96 28,98 C 28,96 27,90 24,82 C 16,58 19,38 28,12 Z"
                    fill="#FFFFFF"
                  />
                </svg>
              </div>
            </div>

            {/* Crisp Pure 2D Flat Vector Rocket (Zero Gradients, Zero Shadows) */}
            <svg
              viewBox="0 0 140 380"
              className={`relative z-20 h-full w-full transition-transform duration-200 ${
                ignitionActive ? 'scale-105' : 'group-hover:scale-[1.02]'
              }`}
              aria-hidden="true"
            >
              {/* Nose Cone (White Flat with Bold Outline) */}
              <path
                d="M 70,8 C 96,8 108,45 108,86 L 32,86 C 32,45 44,8 70,8 Z"
                fill="#FFFFFF"
                stroke="#0D0D0D"
                strokeWidth="3.5"
                strokeLinejoin="round"
              />

              {/* Nose Tip Black Accent */}
              <polygon points="70,8 76,26 64,26" fill="#0D0D0D" />

              {/* Body Cylinder (Clean Light Gray Flat) */}
              <rect
                x="34"
                y="86"
                width="72"
                height="210"
                fill="#E8E6DF"
                stroke="#0D0D0D"
                strokeWidth="3.5"
              />

              {/* Panel Divider Lines (Pure Black Flat) */}
              <line x1="34" y1="135" x2="106" y2="135" stroke="#0D0D0D" strokeWidth="2.5" />
              <line x1="34" y1="184" x2="106" y2="184" stroke="#0D0D0D" strokeWidth="2.5" />
              <line x1="34" y1="233" x2="106" y2="233" stroke="#0D0D0D" strokeWidth="2.5" />

              {/* Center Stripe (Signature Burnt Orange #DF4B18 Accent) */}
              <rect x="63" y="86" width="14" height="210" fill="#DF4B18" />

              {/* Left Wing / Fin (Flat Charcoal #0D0D0D) */}
              <polygon
                points="34,215 6,280 34,265"
                fill="#0D0D0D"
                stroke="#0D0D0D"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />

              {/* Right Wing / Fin (Flat Charcoal #0D0D0D) */}
              <polygon
                points="106,215 134,280 106,265"
                fill="#0D0D0D"
                stroke="#0D0D0D"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />

              {/* Engine Nozzle Base */}
              <rect
                x="46"
                y="296"
                width="48"
                height="24"
                fill="#16181D"
                stroke="#0D0D0D"
                strokeWidth="3.5"
                strokeLinejoin="round"
              />

              {/* 3 Engine Bells (Flat Black) */}
              <rect x="42" y="320" width="16" height="20" fill="#0D0D0D" />
              <rect x="62" y="320" width="16" height="20" fill="#0D0D0D" />
              <rect x="82" y="320" width="16" height="20" fill="#0D0D0D" />
            </svg>
          </div>

          {/* Quiet Unboxed Hover Caption (Zero-Pill Rule) */}
          <span className="pointer-events-none absolute -bottom-10 font-mono-tech text-[10px] uppercase tracking-[0.16em] text-white/90 opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100">
            LAUNCH FROM LEFT · SCROLL TO IMPACT
          </span>
        </button>
      </div>

      {/* 2D Vector Corner Crash Impact Effect (Zero Shadows, High-Craft Editorial Polish) */}
      {impactActive && (
        <div
          ref={impactRef}
          aria-hidden="true"
          className="pointer-events-none absolute z-40 transition-opacity duration-200"
          style={{
            transform: 'translate3d(280px, 410px, 0)',
          }}
        >
          {/* Flat 2D Impact Shockwave Rings & Starburst */}
          <svg width="220" height="220" viewBox="0 0 220 220" className="-translate-x-1/2 -translate-y-1/2 overflow-visible">
            {/* Outer expanding shockwave */}
            <circle cx="110" cy="110" r="64" fill="none" stroke="#DF4B18" strokeWidth="4" className="animate-ping opacity-80" />
            {/* Inner solid impact core */}
            <circle cx="110" cy="110" r="38" fill="#FFFFFF" stroke="#0D0D0D" strokeWidth="3" />
            {/* 8-point geometric starburst */}
            <polygon points="110,48 126,96 172,110 126,124 110,172 94,124 48,110 94,96" fill="#DF4B18" />
            <polygon points="110,70 120,100 150,110 120,120 110,150 100,120 70,110 100,100" fill="#FFA834" />
            {/* Swiss crosshairs aligned with architectural grid */}
            <line x1="110" y1="20" x2="110" y2="200" stroke="#0D0D0D" strokeWidth="2.5" strokeDasharray="6 4" />
            <line x1="20" y1="110" x2="200" y2="110" stroke="#0D0D0D" strokeWidth="2.5" strokeDasharray="6 4" />
          </svg>

          {/* Scattered 2D Geometric Debris Particles */}
          {particles.map((p) => (
            <div
              key={p.id}
              className="absolute h-2 w-2 rounded-none"
              style={{
                backgroundColor: p.color,
                width: `${p.size}px`,
                height: `${p.size}px`,
                transform: `translate3d(${p.vx * 16}px, ${p.vy * 16}px, 0) rotate(${p.rotation}deg)`,
                opacity: 0.95,
              }}
            />
          ))}

          {/* Minimal 2D Impact Badge */}
          <div className="absolute top-10 -left-16 font-mono-tech text-[10px] uppercase font-bold tracking-[0.14em] text-[#0D0D0D] bg-white border border-[#0D0D0D] px-2 py-0.5">
            CORNER IMPACT // 01
          </div>
        </div>
      )}
    </div>
  );
}
