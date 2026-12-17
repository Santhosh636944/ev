import React, { useEffect, useRef, useState } from 'react';
import { ArrowDown } from 'lucide-react';
import { scrollToSection } from '../../lib/scroll';
import { useReducedMotion, useSectionVisible, useTouchDevice } from '../../lib/visibility';
import { useCart } from '../../store/cartStore';
import { AnimatedHeadline, OdometerNumber } from '../ui/AnimatedTypography';
import { AtherButton } from '../ui/AtherButton';

interface HeroMessage {
  headline: string;
  subline: string;
  kicker?: string;
}

const HERO_MESSAGES: HeroMessage[] = [
  {
    kicker: 'ATHER EVILLE EXPERIENCE CENTRE',
    headline: 'THE FUTURE MOVES ELECTRIC',
    subline: 'Scroll to enter the showroom floor',
  },
  {
    headline: 'DESIGNED FOR TOMORROW',
    subline: 'Intelligent AtherStack technology meets everyday urban mobility.',
  },
  {
    headline: 'BEYOND THE EVERYDAY',
    subline: 'Warp acceleration, spacious family ergonomics, and connected riding.',
  },
  {
    headline: 'MOVE YOUR WAY',
    subline: 'Configure your electric scooter across six verified Ather models.',
  },
];

const TOTAL_FRAMES = 300;

export const HeroSection: React.FC = () => {
  const [sectionRef, isVisible] = useSectionVisible<HTMLElement>(true);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const reduced = useReducedMotion();
  const touch = useTouchDevice();
  const { openTestRide } = useCart();

  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeMsgIdx, setActiveMsgIdx] = useState(0);
  const frameRef = useRef(0);
  const targetFrameRef = useRef(0);

  // Scroll listener calculates normalized progress inside the 4-viewport hero
  useEffect(() => {
    const onScroll = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      const raw = Math.min(1, Math.max(0, -rect.top / scrollable));
      setScrollProgress(raw);
      targetFrameRef.current = Math.round(raw * (TOTAL_FRAMES - 1));

      const msgIdx = Math.min(
        HERO_MESSAGES.length - 1,
        Math.floor(raw * HERO_MESSAGES.length * 0.999)
      );
      setActiveMsgIdx(msgIdx);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [sectionRef]);

  // 300-frame procedural architectural showroom entry film renderer (pauses off-screen)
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

    const drawShowroomFrame = (frameIndex: number) => {
      const w = canvas.width;
      const h = canvas.height;
      if (w === 0 || h === 0) return;

      const t = frameIndex / (TOTAL_FRAMES - 1); // 0 -> 1

      // Deep architectural black gradient
      const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
      bgGrad.addColorStop(0, '#0B0C0E');
      bgGrad.addColorStop(0.54, '#13161A');
      bgGrad.addColorStop(1, '#0D0E10');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      const cx = w * 0.5;
      const horizonY = h * (0.54 - t * 0.04);

      // Subtle atmospheric green radial glow behind focal pedestal
      const glowRadius = Math.max(w, h) * (0.35 + t * 0.28);
      const glow = ctx.createRadialGradient(cx, horizonY, 0, cx, horizonY, glowRadius);
      glow.addColorStop(0, `rgba(181, 230, 29, ${0.14 + t * 0.1})`);
      glow.addColorStop(0.45, 'rgba(181, 230, 29, 0.04)');
      glow.addColorStop(1, 'rgba(16, 17, 19, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      // Glossy floor perspective grid & reflections
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, horizonY, w, h - horizonY);
      ctx.clip();

      const floorGrad = ctx.createLinearGradient(0, horizonY, 0, h);
      floorGrad.addColorStop(0, '#121417');
      floorGrad.addColorStop(1, '#090A0C');
      ctx.fillStyle = floorGrad;
      ctx.fillRect(0, horizonY, w, h - horizonY);

      ctx.strokeStyle = 'rgba(181, 230, 29, 0.12)';
      ctx.lineWidth = Math.max(1, w * 0.001);
      for (let i = -8; i <= 8; i++) {
        ctx.beginPath();
        ctx.moveTo(cx + i * w * 0.03, horizonY);
        ctx.lineTo(cx + i * w * 0.22, h);
        ctx.stroke();
      }
      ctx.restore();

      // 8 Architectural showroom portal arches rushing past as camera enters (300 frames)
      const archCount = 8;
      for (let i = 0; i < archCount; i++) {
        const rawDepth = ((i / archCount) + t * 1.15) % 1;
        const depth = Math.pow(rawDepth, 1.55); // perspective spacing
        const scale = 0.12 + depth * 1.75;
        const archW = w * 0.44 * scale;
        const archH = h * 0.56 * scale;
        const x0 = cx - archW * 0.5;
        const y0 = horizonY - archH * 0.68;
        const alpha = Math.sin(rawDepth * Math.PI) * 0.85;

        ctx.strokeStyle = `rgba(181, 230, 29, ${alpha * 0.65})`;
        ctx.lineWidth = Math.max(1.2, 3.2 * scale);
        ctx.strokeRect(x0, y0, archW, archH);

        // Ceiling strip reflection on floor
        ctx.fillStyle = `rgba(181, 230, 29, ${alpha * 0.07})`;
        ctx.fillRect(x0, horizonY + 4, archW, Math.max(2, 6 * scale));
      }

      // Hero Centrepiece Electric Scooter Silhouette on Pedestal (scales as camera approaches)
      const bikeScale = (Math.min(w, h) / 720) * (0.58 + t * 0.62);
      ctx.save();
      ctx.translate(cx, horizonY + h * 0.11 * (0.7 + t * 0.5));
      ctx.scale(bikeScale, bikeScale);

      // Circular glowing turntable ring
      ctx.beginPath();
      ctx.ellipse(0, 82, 235, 34, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(27, 29, 32, 0.9)';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#B5E61D';
      ctx.stroke();

      // Rear & front wheels
      const drawWheel = (wx: number, wy: number, r: number) => {
        ctx.beginPath();
        ctx.arc(wx, wy, r, 0, Math.PI * 2);
        ctx.fillStyle = '#0D0E10';
        ctx.fill();
        ctx.lineWidth = 7;
        ctx.strokeStyle = '#25282D';
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(wx, wy, r * 0.62, 0, Math.PI * 2);
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#B5E61D';
        ctx.stroke();
      };

      drawWheel(-118, 44, 40);
      drawWheel(124, 44, 40);

      // Sleek Ather 450 angular silhouette body
      ctx.beginPath();
      ctx.moveTo(-140, 12);
      ctx.lineTo(-105, -42);
      ctx.lineTo(-22, -48);
      ctx.lineTo(18, 8);
      ctx.lineTo(74, 10);
      ctx.lineTo(95, -96);
      ctx.lineTo(128, -98);
      ctx.lineTo(148, -32);
      ctx.lineTo(115, 22);
      ctx.lineTo(15, 30);
      ctx.lineTo(-92, 24);
      ctx.closePath();
      ctx.fillStyle = '#1B1D20';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(247, 247, 242, 0.25)';
      ctx.stroke();

      // Signature Ather LED front DRL + handlebar cowl
      ctx.beginPath();
      ctx.moveTo(126, -74);
      ctx.lineTo(146, -42);
      ctx.strokeStyle = '#C7F000';
      ctx.lineWidth = 4;
      ctx.stroke();

      // Subtle headlight beam cone
      const beam = ctx.createLinearGradient(145, -55, 360, 10);
      beam.addColorStop(0, 'rgba(199, 240, 0, 0.35)');
      beam.addColorStop(1, 'rgba(199, 240, 0, 0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(145, -62);
      ctx.lineTo(360, -20);
      ctx.lineTo(360, 48);
      ctx.lineTo(145, -42);
      ctx.closePath();
      ctx.fill();

      ctx.restore();
    };

    if (reduced) {
      drawShowroomFrame(180);
      return () => window.removeEventListener('resize', resize);
    }

    const renderLoop = () => {
      if (isVisible) {
        const diff = targetFrameRef.current - frameRef.current;
        if (Math.abs(diff) > 0.1) {
          frameRef.current += diff * 0.16;
        } else {
          frameRef.current = targetFrameRef.current;
        }
        const rounded = Math.round(frameRef.current);
        if (rounded !== lastDrawn) {
          drawShowroomFrame(rounded);
          lastDrawn = rounded;
        }
      }
      rafId = requestAnimationFrame(renderLoop);
    };

    drawShowroomFrame(0);
    rafId = requestAnimationFrame(renderLoop);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [isVisible, reduced, touch]);

  const currentMsg = HERO_MESSAGES[activeMsgIdx];
  const currentFrame = Math.min(TOTAL_FRAMES, Math.round(scrollProgress * (TOTAL_FRAMES - 1)) + 1);

  return (
    <section
      id="home"
      ref={sectionRef}
      aria-label="ATHER EVILLE Cinematic Showroom Film"
      className="relative w-full bg-[#101113]"
      style={{ height: reduced ? '100svh' : touch ? '240vh' : '380vh' }}
    >
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden flex flex-col justify-between">
        {/* Background 300-frame film canvas */}
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="absolute inset-0 w-full h-full block"
        />

        {/* Measured scrim for 4.5:1+ text contrast */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#101113]/75 via-transparent to-[#101113]/92 pointer-events-none"
        />

        {/* Top Spacer for Fixed Header */}
        <div className="h-20" />

        {/* Central / Lower Narrative Overlay */}
        <div className="relative z-10 ae-container pb-8 sm:pb-12 flex flex-col gap-8">
          <div className="max-w-3xl">
            {currentMsg.kicker && (
              <p className="text-xs font-medium tracking-[0.22em] text-[#B5E61D] uppercase mb-3">
                {currentMsg.kicker}
              </p>
            )}
            <AnimatedHeadline
              key={currentMsg.headline}
              as="h1"
              text={currentMsg.headline}
              highlightWords={['ELECTRIC', 'TOMORROW', 'EVERYDAY', 'WAY']}
              className="text-5xl sm:text-7xl lg:text-[5.5rem] font-extrabold text-[#F7F7F2]"
            />
            <p className="mt-4 text-base sm:text-xl text-[#BFC3C7] max-w-xl leading-relaxed">
              {currentMsg.subline}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <AtherButton
                variant="primary"
                label="Explore Scooters"
                onClick={() => scrollToSection('scooters')}
              />
              <AtherButton
                variant="outline"
                label="Book a Test Ride"
                onClick={() => openTestRide()}
              />
            </div>
          </div>

          {/* Bottom Strip: 3 Verified Statistics + Film Frame Readout */}
          <div className="pt-5 border-t border-[#F7F7F2]/12 flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="grid grid-cols-3 gap-4 sm:gap-10 max-w-2xl">
              <div>
                <div className="font-display text-2xl sm:text-4xl font-bold text-[#F7F7F2]">
                  <OdometerNumber value={6} suffix="" /> Models
                </div>
                <div className="text-xs text-[#BFC3C7] mt-0.5">Verified Electric Lineup</div>
              </div>
              <div>
                <div className="font-display text-2xl sm:text-4xl font-bold text-[#B5E61D]">
                  <OdometerNumber value={3000} suffix="+" />
                </div>
                <div className="text-xs text-[#BFC3C7] mt-0.5">Ather Grid Fast Chargers</div>
              </div>
              <div>
                <div className="font-display text-2xl sm:text-4xl font-bold text-[#F7F7F2]">
                  <OdometerNumber value={161} suffix=" km" />
                </div>
                <div className="text-xs text-[#BFC3C7] mt-0.5">Peak IDC Certified Range</div>
              </div>
            </div>

            <div className="flex items-center gap-4 text-xs text-[#BFC3C7] font-mono-tabular">
              <span>
                SEQ {String(currentFrame).padStart(3, '0')} / {TOTAL_FRAMES}
              </span>
              <button
                type="button"
                onClick={() => scrollToSection('scooters')}
                className="inline-flex items-center gap-1.5 text-[#B5E61D] hover:text-[#C7F000] cursor-pointer"
              >
                <span>Enter Showroom</span>
                <ArrowDown className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
