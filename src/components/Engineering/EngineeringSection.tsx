import React, { useEffect, useRef, useState } from 'react';
import { useReducedMotion, useSectionVisible, useTouchDevice } from '../../lib/visibility';
import { AnimatedHeadline, AnimatedParagraph, OdometerNumber } from '../ui/AnimatedTypography';

const ENGINEERING_CAPTIONS = [
  {
    title: 'Powering Every Journey',
    subtitle: 'Electric performance designed for everyday use.',
  },
  {
    title: 'Smart by Design',
    subtitle: 'Technology that makes every ride more connected.',
  },
  {
    title: 'Built for Confidence',
    subtitle: 'Engineering focused on safety, reliability and convenience.',
  },
];

const RIDE_MODES = [
  { id: 'eco', name: 'Smart Eco', rangeKm: 130, topKmh: 55, powerKw: 3.1, note: 'Maximises battery efficiency in city crawl.' },
  { id: 'ride', name: 'Ride', rangeKm: 112, topKmh: 75, powerKw: 4.8, note: 'Balanced daily throttle map and smooth regen.' },
  { id: 'sport', name: 'Sport', rangeKm: 96, topKmh: 90, powerKw: 6.4, note: 'Sharp acceleration for open arterial flyovers.' },
  { id: 'warp', name: 'Warp+', rangeKm: 84, topKmh: 100, powerKw: 7.0, note: '0–40 km/h in 2.9s on Ather 450 Apex.' },
];

const TOTAL_ENG_FRAMES = 300;

export const EngineeringSection: React.FC = () => {
  const [sectionRef, isVisible] = useSectionVisible<HTMLElement>(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const reduced = useReducedMotion();
  const touch = useTouchDevice();

  const [manualOverride, setManualOverride] = useState<number | null>(null);
  const [scrollFactor, setScrollFactor] = useState(0);
  const [activeModeId, setActiveModeId] = useState('warp');

  const targetFrameRef = useRef(0);
  const currentFrameRef = useRef(0);

  // Compute exploded-view progress (0 -> 1 -> 0 across scroll, or manual slider)
  useEffect(() => {
    const onScroll = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = el.offsetHeight - window.innerHeight;
      if (total <= 0) return;
      const p = Math.min(1, Math.max(0, -rect.top / total));
      setScrollFactor(p);
      if (manualOverride === null) {
        targetFrameRef.current = Math.round(p * (TOTAL_ENG_FRAMES - 1));
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [sectionRef, manualOverride]);

  useEffect(() => {
    if (manualOverride !== null) {
      targetFrameRef.current = manualOverride;
    }
  }, [manualOverride]);

  // 300-frame Exploded EV Engineering Film Renderer
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastDrawn = -1;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, touch ? 1.5 : 2);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (w > 0 && h > 0) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
        lastDrawn = -1;
      }
    };
    resize();
    window.addEventListener('resize', resize);

    const drawExplodedFrame = (frameIdx: number) => {
      const w = canvas.width;
      const h = canvas.height;
      if (w === 0 || h === 0) return;

      const t = frameIdx / (TOTAL_ENG_FRAMES - 1);
      // Separation peaks in middle (assembled -> exploded -> reassembled)
      const explode = Math.sin(t * Math.PI);

      ctx.fillStyle = '#121417';
      ctx.fillRect(0, 0, w, h);

      // Technical grid lines
      ctx.strokeStyle = 'rgba(247, 247, 242, 0.05)';
      ctx.lineWidth = 1;
      const step = Math.max(36, Math.round(w / 18));
      for (let gx = 0; gx < w; gx += step) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, h);
        ctx.stroke();
      }
      for (let gy = 0; gy < h; gy += step) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(w, gy);
        ctx.stroke();
      }

      const cx = w * 0.5;
      const cy = h * 0.54;
      const sc = Math.min(w, h) / 520;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(sc, sc);

      const drawCallout = (x1: number, y1: number, x2: number, y2: number, label: string) => {
        if (explode < 0.18) return;
        ctx.save();
        ctx.globalAlpha = Math.min(1, (explode - 0.18) * 2.2);
        ctx.strokeStyle = '#B5E61D';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        ctx.fillStyle = '#B5E61D';
        ctx.beginPath();
        ctx.arc(x1, y1, 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.font = 'bold 11px monospace';
        ctx.fillStyle = '#F7F7F2';
        ctx.fillText(label, x2 + (x2 >= x1 ? 6 : -120), y2 + 4);
        ctx.restore();
      };

      // 1. Cast Aluminium Chassis Frame (shifts up slightly)
      ctx.save();
      ctx.translate(0, -explode * 56);
      ctx.strokeStyle = '#BFC3C7';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-145, -18);
      ctx.lineTo(-40, -34);
      ctx.lineTo(45, 22);
      ctx.lineTo(105, -75);
      ctx.stroke();
      drawCallout(-20, -34, -85, -108, 'CHASSIS FRAME');
      ctx.restore();

      // 2. IP67 Battery Pack (drops downward from floorboard)
      ctx.save();
      ctx.translate(0, explode * 86);
      ctx.fillStyle = '#1E2226';
      ctx.strokeStyle = '#B5E61D';
      ctx.lineWidth = 2.4;
      ctx.fillRect(-52, 16, 108, 36);
      ctx.strokeRect(-52, 16, 108, 36);
      // Cell array lines
      ctx.fillStyle = '#B5E61D';
      for (let c = -42; c <= 42; c += 12) {
        ctx.fillRect(c, 22, 6, 24);
      }
      drawCallout(0, 52, -70, 104, 'IP67 BATTERY PACK');
      ctx.restore();

      // 3. PMSM Motor & Controller (shifts rear-left)
      ctx.save();
      ctx.translate(-explode * 76, explode * 20);
      ctx.beginPath();
      ctx.arc(-85, 22, 24, 0, Math.PI * 2);
      ctx.fillStyle = '#262A30';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#C7F000';
      ctx.stroke();
      // Controller box
      ctx.fillStyle = '#1B1D20';
      ctx.fillRect(-45, -8, 34, 20);
      ctx.strokeRect(-45, -8, 34, 20);
      drawCallout(-85, 0, -210, -45, 'PMSM MOTOR & CONTROLLER');
      ctx.restore();

      // 4. Suspension & Braking System (front wheel & forks shift forward-right)
      ctx.save();
      ctx.translate(explode * 82, explode * 28);
      ctx.beginPath();
      ctx.arc(135, 38, 36, 0, Math.PI * 2);
      ctx.lineWidth = 6;
      ctx.strokeStyle = '#2B2F36';
      ctx.stroke();
      // Disc brake
      ctx.beginPath();
      ctx.arc(135, 38, 17, 0, Math.PI * 2);
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#BFC3C7';
      ctx.stroke();
      // Telescopic fork
      ctx.beginPath();
      ctx.moveTo(135, 38);
      ctx.lineTo(106, -55);
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#9BA2AA';
      ctx.stroke();
      drawCallout(135, 38, 175, 86, 'BRAKES & SUSPENSION');
      ctx.restore();

      // 5. Rear Wheel & Belt Drive
      ctx.save();
      ctx.translate(-explode * 95, explode * 36);
      ctx.beginPath();
      ctx.arc(-132, 38, 36, 0, Math.PI * 2);
      ctx.lineWidth = 6;
      ctx.strokeStyle = '#2B2F36';
      ctx.stroke();
      ctx.restore();

      // 6. 7" TFT Smart Dashboard & Connectivity Hardware (lifts upward-forward)
      ctx.save();
      ctx.translate(explode * 42, -explode * 88);
      ctx.fillStyle = '#0D1014';
      ctx.strokeStyle = '#B5E61D';
      ctx.lineWidth = 2.2;
      ctx.fillRect(78, -108, 46, 28);
      ctx.strokeRect(78, -108, 46, 28);
      ctx.fillStyle = '#B5E61D';
      ctx.fillRect(84, -102, 34, 4);
      drawCallout(124, -95, 165, -135, '7" SMART DASHBOARD');
      ctx.restore();

      ctx.restore();
    };

    if (reduced) {
      drawExplodedFrame(Math.round(TOTAL_ENG_FRAMES * 0.5));
      return () => window.removeEventListener('resize', resize);
    }

    const loop = () => {
      if (isVisible) {
        const diff = targetFrameRef.current - currentFrameRef.current;
        if (Math.abs(diff) > 0.15) {
          currentFrameRef.current += diff * 0.16;
        } else {
          currentFrameRef.current = targetFrameRef.current;
        }
        const rounded = Math.round(currentFrameRef.current);
        if (rounded !== lastDrawn) {
          drawExplodedFrame(rounded);
          lastDrawn = rounded;
        }
      }
      rafId = requestAnimationFrame(loop);
    };

    drawExplodedFrame(0);
    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [isVisible, reduced, touch]);

  const effectiveFrame =
    manualOverride !== null
      ? manualOverride
      : Math.round(scrollFactor * (TOTAL_ENG_FRAMES - 1));
  const captionIdx = Math.min(
    ENGINEERING_CAPTIONS.length - 1,
    Math.floor((effectiveFrame / TOTAL_ENG_FRAMES) * ENGINEERING_CAPTIONS.length)
  );
  const currentCaption = ENGINEERING_CAPTIONS[captionIdx];
  const activeMode = RIDE_MODES.find((m) => m.id === activeModeId) ?? RIDE_MODES[3];

  return (
    <section
      id="technology"
      ref={sectionRef}
      aria-label="Electric Scooter Engineering and Smart Dashboard"
      className="relative bg-[#101113] border-t border-[#F7F7F2]/10"
      style={{ height: reduced ? 'auto' : touch ? '190vh' : '250vh' }}
    >
      <div className="sticky top-0 min-h-[100svh] w-full flex flex-col justify-center py-16 sm:py-20">
        <div className="ae-container grid lg:grid-cols-12 gap-8 items-center">
          {/* Left: 300-frame Exploded Schematic Film */}
          <div className="lg:col-span-7 flex flex-col gap-3">
            <div className="relative w-full h-[320px] sm:h-[440px] rounded-[10px] border border-[#F7F7F2]/12 bg-[#121417] overflow-hidden">
              <canvas
                ref={canvasRef}
                aria-label="Interactive exploded schematic of electric scooter battery, motor, chassis, suspension, brakes, and dashboard"
                className="w-full h-full block"
              />
              <div className="absolute top-3 left-3 px-2.5 py-1 rounded-[4px] bg-[#101113]/85 border border-[#F7F7F2]/12 font-mono-tabular text-[11px] text-[#B5E61D]">
                ASSEMBLY FRAME {String(effectiveFrame + 1).padStart(3, '0')} / {TOTAL_ENG_FRAMES}
              </div>
            </div>

            {/* Interactive Scrub Control */}
            <div className="flex items-center gap-4 px-2">
              <label htmlFor="eng-scrub" className="text-xs text-[#BFC3C7] whitespace-nowrap">
                Inspect Separation
              </label>
              <input
                id="eng-scrub"
                type="range"
                min={0}
                max={TOTAL_ENG_FRAMES - 1}
                value={effectiveFrame}
                onChange={(e) => setManualOverride(Number(e.target.value))}
                className="w-full accent-[#B5E61D] cursor-pointer"
              />
              {manualOverride !== null && (
                <button
                  type="button"
                  onClick={() => setManualOverride(null)}
                  className="text-xs text-[#B5E61D] hover:underline whitespace-nowrap cursor-pointer"
                >
                  Sync Scroll
                </button>
              )}
            </div>
          </div>

          {/* Right: Engineering Narrative + Smart Dashboard Mode Interactive Preview */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-[#B5E61D] mb-2">
                EV Architecture · AtherStack
              </p>
              <AnimatedHeadline
                key={currentCaption.title}
                as="h2"
                text={currentCaption.title.toUpperCase()}
                highlightWords={['JOURNEY', 'DESIGN', 'CONFIDENCE']}
                className="text-4xl sm:text-5xl font-extrabold text-[#F7F7F2]"
              />
              <AnimatedParagraph
                text={currentCaption.subtitle}
                className="mt-2.5 text-base text-[#BFC3C7]"
              />
            </div>

            {/* Interactive 7" Smart Dashboard Simulation */}
            <div className="rounded-[8px] border border-[#F7F7F2]/14 bg-[#1B1D20] p-5 space-y-4">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#F7F7F2]/10">
                <span className="text-xs uppercase tracking-wider text-[#F7F7F2] font-semibold">
                  7&quot; Smart Dashboard Telemetry
                </span>
                <span className="text-xs font-mono-tabular text-[#B5E61D]">
                  AtherStack OS
                </span>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {RIDE_MODES.map((mode) => {
                  const active = mode.id === activeMode.id;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setActiveModeId(mode.id)}
                      aria-pressed={active}
                      className={`px-3 py-1.5 rounded-[4px] text-xs font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#B5E61D] text-[#101113]'
                          : 'bg-[#101113] text-[#BFC3C7] hover:text-[#F7F7F2]'
                      }`}
                    >
                      {mode.name}
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-3 gap-3 pt-1">
                <div className="rounded-[6px] bg-[#101113] p-3">
                  <div className="text-[11px] text-[#BFC3C7]">Est. Range</div>
                  <div className="font-display text-2xl font-bold text-[#B5E61D] mt-0.5">
                    <OdometerNumber value={activeMode.rangeKm} suffix=" km" />
                  </div>
                </div>
                <div className="rounded-[6px] bg-[#101113] p-3">
                  <div className="text-[11px] text-[#BFC3C7]">Top Speed</div>
                  <div className="font-display text-2xl font-bold text-[#F7F7F2] mt-0.5">
                    <OdometerNumber value={activeMode.topKmh} suffix=" km/h" />
                  </div>
                </div>
                <div className="rounded-[6px] bg-[#101113] p-3">
                  <div className="text-[11px] text-[#BFC3C7]">Output</div>
                  <div className="font-display text-2xl font-bold text-[#F7F7F2] mt-0.5 font-mono-tabular">
                    {activeMode.powerKw.toFixed(1)} kW
                  </div>
                </div>
              </div>

              <p className="text-xs text-[#BFC3C7] leading-relaxed">{activeMode.note}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
