import React, { useEffect, useState } from 'react';
import { useReducedMotion } from '../../lib/visibility';
import { useCart } from '../../store/cartStore';

export const Preloader: React.FC = () => {
  const { setPreloaderDone } = useCart();
  const reduced = useReducedMotion();
  const [phase, setPhase] = useState<'enter' | 'fading' | 'gone'>(() =>
    reduced ? 'gone' : 'enter'
  );

  useEffect(() => {
    if (reduced) {
      setPreloaderDone(true);
      setPhase('gone');
      return;
    }

    // Never block longer than 2.0s active + 480ms fade (guaranteed removal well under 3.2s)
    const fadeTimer = window.setTimeout(() => {
      setPhase('fading');
      setPreloaderDone(true);
    }, 1750);

    const removeTimer = window.setTimeout(() => {
      setPhase('gone');
      setPreloaderDone(true);
    }, 2350);

    // Hard safety guarantee at 3.1s
    const hardStop = window.setTimeout(() => {
      setPhase('gone');
      setPreloaderDone(true);
    }, 3100);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(removeTimer);
      window.clearTimeout(hardStop);
    };
  }, [reduced, setPreloaderDone]);

  if (phase === 'gone') return null;

  return (
    <div
      role="status"
      aria-label="Loading ATHER EVILLE showroom"
      onClick={() => {
        setPhase('fading');
        setPreloaderDone(true);
        window.setTimeout(() => setPhase('gone'), 300);
      }}
      className="fixed inset-0 z-[150] flex flex-col items-center justify-center bg-[#101113] select-none cursor-pointer"
      style={{
        opacity: phase === 'fading' ? 0 : 1,
        pointerEvents: phase === 'fading' ? 'none' : 'auto',
        transition: 'opacity 520ms cubic-bezier(0.16, 1, 0.3, 1)',
      }}
    >
      <div className="flex flex-col items-center gap-6 px-6">
        {/* Ather-inspired angular electric mark */}
        <svg
          width="76"
          height="76"
          viewBox="0 0 80 80"
          fill="none"
          aria-hidden="true"
          className="overflow-visible"
        >
          <path
            d="M40 8L68 68H54L40 36L26 68H12L40 8Z"
            stroke="#B5E61D"
            strokeWidth="2.5"
            strokeLinejoin="miter"
            style={{
              strokeDasharray: 260,
              strokeDashoffset: 0,
              animation: 'ae-draw-logo 1.3s cubic-bezier(0.16, 1, 0.3, 1) forwards',
            }}
          />
          <path
            d="M28 53H52"
            stroke="#F7F7F2"
            strokeWidth="2.5"
            style={{
              strokeDasharray: 40,
              animation: 'ae-draw-bar 0.9s cubic-bezier(0.16, 1, 0.3, 1) 0.45s backwards',
            }}
          />
        </svg>

        <div className="flex flex-col items-center gap-2 text-center">
          <span className="font-display text-3xl sm:text-4xl font-extrabold tracking-[0.14em] text-[#F7F7F2]">
            ATHER <span className="text-[#B5E61D]">EVILLE</span>
          </span>
          <span className="text-xs tracking-[0.22em] uppercase text-[#BFC3C7]">
            Electric Mobility Experience
          </span>
        </div>

        {/* Thin electric green progress track */}
        <div className="w-48 h-[2px] bg-[#1B1D20] overflow-hidden rounded-full">
          <div
            className="h-full bg-[#B5E61D] origin-left"
            style={{
              animation: 'ae-progress-fill 1.7s cubic-bezier(0.16, 1, 0.3, 1) forwards',
            }}
          />
        </div>
      </div>

      <style>{`
        @keyframes ae-draw-logo {
          from { stroke-dashoffset: 260; }
          to { stroke-dashoffset: 0; }
        }
        @keyframes ae-draw-bar {
          from { stroke-dashoffset: 40; opacity: 0; }
          to { stroke-dashoffset: 0; opacity: 1; }
        }
        @keyframes ae-progress-fill {
          from { transform: scaleX(0); }
          to { transform: scaleX(1); }
        }
      `}</style>
    </div>
  );
};
