import React, { useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, Volume2, VolumeX, X } from 'lucide-react';
import { getScooterById } from '../../data/scooters';
import { useReducedMotion } from '../../lib/visibility';
import { useCart } from '../../store/cartStore';
import { AtherButton } from '../ui/AtherButton';

export interface RiderStoryReel {
  id: string;
  category: string;
  title: string;
  riderName: string;
  city: string;
  story: string;
  modelId: string;
  image: string;
  durationSec: number;
  accentHex: string;
}

interface ReelViewerModalProps {
  reels: RiderStoryReel[];
  activeIndex: number | null;
  onClose: () => void;
  onSelectIndex: (idx: number) => void;
}

export const ReelViewerModal: React.FC<ReelViewerModalProps> = ({
  reels,
  activeIndex,
  onClose,
  onSelectIndex,
}) => {
  const { openModelInConfigurator } = useCart();
  const reduced = useReducedMotion();
  const [paused, setPaused] = React.useState(false);
  const [muted, setMuted] = React.useState(true);
  const [progress, setProgress] = React.useState(0);
  const touchStartX = useRef<number | null>(null);

  const isOpen = activeIndex !== null;
  const currentReel = activeIndex !== null ? reels[activeIndex] : null;
  const relatedModel = currentReel ? getScooterById(currentReel.modelId) : null;

  // Lock background page scroll while viewer is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      setProgress(0);
      setPaused(false);
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen, activeIndex]);

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen || activeIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight') onSelectIndex((activeIndex + 1) % reels.length);
      else if (e.key === 'ArrowLeft')
        onSelectIndex((activeIndex - 1 + reels.length) % reels.length);
      else if (e.key === ' ') {
        e.preventDefault();
        setPaused((p) => !p);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, activeIndex, reels.length, onClose, onSelectIndex]);

  // Shared single-reel playback progress clock
  useEffect(() => {
    if (!isOpen || paused || reduced || activeIndex === null || !currentReel) return;
    const durationMs = currentReel.durationSec * 1000;
    let last = performance.now();
    let elapsed = progress * durationMs;
    let rafId = 0;

    const tick = (now: number) => {
      const dt = now - last;
      last = now;
      elapsed += dt;
      const p = elapsed / durationMs;
      if (p >= 1) {
        onSelectIndex((activeIndex + 1) % reels.length);
        return;
      }
      setProgress(p);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isOpen, paused, reduced, activeIndex, currentReel, reels.length, onSelectIndex]);

  if (!isOpen || activeIndex === null || !currentReel || !relatedModel) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Rider story: ${currentReel.title}`}
      className="fixed inset-0 z-[110] bg-[#101113]/96 flex items-center justify-center p-3 sm:p-6"
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchStartX.current;
        touchStartX.current = null;
        if (dx < -45) onSelectIndex((activeIndex + 1) % reels.length);
        else if (dx > 45) onSelectIndex((activeIndex - 1 + reels.length) % reels.length);
      }}
    >
      <div className="relative w-full max-w-[430px] h-[88svh] max-h-[820px] rounded-[12px] border border-[#F7F7F2]/20 bg-[#1B1D20] overflow-hidden flex flex-col justify-between shadow-2xl">
        {/* Background Media with subtle motion pan */}
        <img
          src={currentReel.image}
          alt={currentReel.title}
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-[6000ms] ease-linear"
          style={{
            transform: !paused && !reduced ? 'scale(1.09)' : 'scale(1)',
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#101113]/85 via-transparent to-[#101113]/95"
        />

        {/* Top Progress Bars & Controls */}
        <div className="relative z-10 p-4 space-y-3">
          <div className="flex gap-1.5" aria-label="Story progress">
            {reels.map((r, i) => {
              const fill = i < activeIndex ? 1 : i === activeIndex ? progress : 0;
              return (
                <button
                  key={r.id}
                  type="button"
                  aria-label={`Jump to story ${i + 1}: ${r.title}`}
                  onClick={() => onSelectIndex(i)}
                  className="h-1 flex-1 rounded-full bg-[#F7F7F2]/25 overflow-hidden cursor-pointer"
                >
                  <div
                    className="h-full bg-[#B5E61D] origin-left"
                    style={{ transform: `scaleX(${fill})` }}
                  />
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-xs font-semibold text-[#B5E61D]">{currentReel.category}</div>
              <div className="text-xs text-[#BFC3C7]">
                {currentReel.riderName} · {currentReel.city}
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label={paused ? 'Play reel' : 'Pause reel'}
                onClick={() => setPaused((p) => !p)}
                className="w-9 h-9 rounded-full bg-[#101113]/80 border border-[#F7F7F2]/20 text-[#F7F7F2] flex items-center justify-center cursor-pointer hover:border-[#B5E61D]"
              >
                {paused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
              </button>
              <button
                type="button"
                aria-label={muted ? 'Unmute ambient audio' : 'Mute ambient audio'}
                onClick={() => setMuted((m) => !m)}
                className="w-9 h-9 rounded-full bg-[#101113]/80 border border-[#F7F7F2]/20 text-[#F7F7F2] flex items-center justify-center cursor-pointer hover:border-[#B5E61D]"
              >
                {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <button
                type="button"
                aria-label="Close reel viewer"
                onClick={onClose}
                className="w-9 h-9 rounded-full bg-[#101113]/80 border border-[#F7F7F2]/20 text-[#F7F7F2] flex items-center justify-center cursor-pointer hover:border-[#B5E61D]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Story Info & CTA */}
        <div className="relative z-10 p-5 space-y-4">
          <div>
            <h3 className="font-display text-3xl font-extrabold text-[#F7F7F2]">
              {currentReel.title}
            </h3>
            <p className="text-sm text-[#F7F7F2]/90 mt-2 leading-relaxed">
              {currentReel.story}
            </p>
          </div>

          <div className="flex items-center justify-between gap-3 pt-3 border-t border-[#F7F7F2]/15">
            <div>
              <div className="text-[11px] text-[#BFC3C7]">Featured Scooter</div>
              <div className="text-sm font-semibold text-[#B5E61D]">{relatedModel.name}</div>
            </div>
            <AtherButton
              variant="primary"
              label="Explore This Scooter"
              className="!py-2.5 !px-4 !text-xs"
              onClick={() => {
                onClose();
                openModelInConfigurator(relatedModel.id);
              }}
            />
          </div>
        </div>
      </div>

      {/* Desktop Left/Right Arrows */}
      <button
        type="button"
        aria-label="Previous story"
        onClick={() => onSelectIndex((activeIndex - 1 + reels.length) % reels.length)}
        className="hidden sm:flex fixed left-6 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-[#1B1D20] border border-[#F7F7F2]/20 text-[#F7F7F2] hover:border-[#B5E61D] hover:text-[#B5E61D] items-center justify-center cursor-pointer"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>
      <button
        type="button"
        aria-label="Next story"
        onClick={() => onSelectIndex((activeIndex + 1) % reels.length)}
        className="hidden sm:flex fixed right-6 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-[#1B1D20] border border-[#F7F7F2]/20 text-[#F7F7F2] hover:border-[#B5E61D] hover:text-[#B5E61D] items-center justify-center cursor-pointer"
      >
        <ChevronRight className="w-5 h-5" />
      </button>
    </div>
  );
};
