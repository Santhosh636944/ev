import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { getScooterById } from '../../data/scooters';
import { useReducedMotion, useSectionVisible } from '../../lib/visibility';
import { AnimatedHeadline, AnimatedParagraph } from '../ui/AnimatedTypography';
import { ReelViewerModal, RiderStoryReel } from './ReelViewerModal';

const RIDER_REELS: RiderStoryReel[] = [
  {
    id: 'story-city',
    category: 'City Rides',
    title: 'Zero-Emission Bengaluru Commute',
    riderName: 'Ananya Rao',
    city: 'Indiranagar, Bengaluru',
    story:
      'Cutting across Silk Board and Outer Ring Road silently every morning while MagicTwist keeps brake pads virtually untouched.',
    modelId: '450x',
    image: '/src/assets/images/rider_urban_commute_1797518168352.jpg',
    durationSec: 7,
    accentHex: '#B5E61D',
  },
  {
    id: 'story-family',
    category: 'Family Rides',
    title: 'Sunday Market & School Runs',
    riderName: 'Rohan & Meera Kapoor',
    city: 'Bandra West, Mumbai',
    story:
      'A 34-litre boot that swallows weekly groceries plus a wide flat floorboard where comfort comes first for both riders.',
    modelId: 'rizta-z',
    image: '/src/assets/images/rider_family_rizta_1797518169148.jpg',
    durationSec: 7,
    accentHex: '#639BB5',
  },
  {
    id: 'story-weekend',
    category: 'Weekend Journeys',
    title: 'Nandi Hills Dawn Climb',
    riderName: 'Vikramjit Singh',
    city: 'Bengaluru North',
    story:
      'Warp+ climbs steep switchbacks effortlessly while translucent Indium Blue panels turn heads at every viewpoint.',
    modelId: '450-apex',
    image: '/src/assets/images/rider_performance_apex_1797518173912.jpg',
    durationSec: 7,
    accentHex: '#1E3C72',
  },
  {
    id: 'story-charging',
    category: 'Charging Experiences',
    title: 'Coffee Break Fast Charge',
    riderName: 'Karthik Menon',
    city: 'Kochi',
    story:
      'Stopping at an Ather Grid pavilion for 25 minutes adds enough TrueRange for the entire evening loop across town.',
    modelId: '450s',
    image: '/src/assets/images/rider_charging_grid_1797518169325.jpg',
    durationSec: 7,
    accentHex: '#C7F000',
  },
  {
    id: 'story-everyday',
    category: 'Electric Mobility',
    title: '161 km IDC Confidence',
    riderName: 'Sandeep Kulkarni',
    city: 'Pune',
    story:
      'Charging just twice a week with an on-board charger and 14-inch front wheel poise over monsoon potholes.',
    modelId: 'konarc',
    image: '/src/assets/images/exchange_trade_studio_1797518171206.jpg',
    durationSec: 7,
    accentHex: '#B5E61D',
  },
  {
    id: 'story-community',
    category: 'Community Events',
    title: 'Ather Experience Night Ride',
    riderName: 'Ather Owners Collective',
    city: 'Hyderabad',
    story:
      'Forty electric scooters rolling silently through Jubilee Hills after sunset, ending at the flagship experience centre.',
    modelId: 'rizta-s',
    image: '/src/assets/images/hero_showroom_backdrop_1797518166143.jpg',
    durationSec: 7,
    accentHex: '#B5E61D',
  },
];

export const RiderStoriesWheel: React.FC = () => {
  const [sectionRef, isVisible] = useSectionVisible<HTMLElement>(false);
  const reduced = useReducedMotion();
  const [centerIndex, setCenterIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);
  const dragStartX = useRef<number | null>(null);

  // Auto-advance only when visible, unpaused, viewer closed, and reduced motion off
  useEffect(() => {
    if (!isVisible || paused || viewerIndex !== null || reduced) return;
    const timer = window.setInterval(() => {
      setCenterIndex((i) => (i + 1) % RIDER_REELS.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [isVisible, paused, viewerIndex, reduced]);

  const handlePrev = () => {
    setCenterIndex((i) => (i - 1 + RIDER_REELS.length) % RIDER_REELS.length);
  };

  const handleNext = () => {
    setCenterIndex((i) => (i + 1) % RIDER_REELS.length);
  };

  return (
    <section
      id="stories"
      ref={sectionRef}
      aria-label="Ather Rider Stories Wheel"
      className="bg-[#F7F7F2] text-[#101113] py-16 sm:py-24 overflow-hidden"
    >
      <div className="ae-container">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#4C6B00] mb-2">
              Community Reels
            </p>
            <AnimatedHeadline
              as="h2"
              text="STORIES THAT MOVE US"
              className="text-4xl sm:text-6xl font-extrabold text-[#101113]"
            />
            <AnimatedParagraph
              text="Discover electric journeys, rider experiences and everyday adventures from the Ather community."
              className="mt-3 text-base text-[#1B1D20]/80"
            />
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              aria-label="Previous rider story"
              onClick={handlePrev}
              className="w-11 h-11 rounded-full border border-[#101113]/20 bg-white text-[#101113] hover:bg-[#101113] hover:text-[#B5E61D] flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              aria-label={paused ? 'Resume story wheel' : 'Pause story wheel'}
              onClick={() => setPaused((p) => !p)}
              className="w-11 h-11 rounded-full border border-[#101113]/20 bg-white text-[#101113] hover:bg-[#101113] hover:text-[#B5E61D] flex items-center justify-center transition-colors cursor-pointer"
            >
              {paused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
            </button>
            <button
              type="button"
              aria-label="Next rider story"
              onClick={handleNext}
              className="w-11 h-11 rounded-full border border-[#101113]/20 bg-white text-[#101113] hover:bg-[#101113] hover:text-[#B5E61D] flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Circular Arc Wheel of Vertical Reel Cards */}
        <div
          className="relative h-[440px] sm:h-[490px] flex items-center justify-center select-none touch-pan-y"
          onPointerDown={(e) => {
            dragStartX.current = e.clientX;
          }}
          onPointerUp={(e) => {
            if (dragStartX.current === null) return;
            const dx = e.clientX - dragStartX.current;
            dragStartX.current = null;
            if (dx < -40) handleNext();
            else if (dx > 40) handlePrev();
          }}
        >
          {RIDER_REELS.map((reel, idx) => {
            const total = RIDER_REELS.length;
            let offset = idx - centerIndex;
            if (offset > total / 2) offset -= total;
            if (offset < -total / 2) offset += total;

            const abs = Math.abs(offset);
            const isNearCenter = abs <= 1;
            const isCenter = offset === 0;
            const translateX = offset * 225;
            const translateY = abs * abs * 22;
            const rotateDeg = offset * 6.5;
            const scale = isCenter ? 1 : Math.max(0.72, 1 - abs * 0.13);
            const opacity = abs > 2 ? 0 : isCenter ? 1 : 0.78 - abs * 0.18;
            const related = getScooterById(reel.modelId);

            return (
              <button
                key={reel.id}
                type="button"
                aria-label={`Open story: ${reel.title} (${related.name})`}
                onClick={() => {
                  if (isCenter) setViewerIndex(idx);
                  else setCenterIndex(idx);
                }}
                className="absolute w-[240px] sm:w-[270px] aspect-[9/15] rounded-[12px] overflow-hidden border-2 text-left cursor-pointer shadow-xl focus-visible:ring-4 focus-visible:ring-[#B5E61D]"
                style={{
                  zIndex: 20 - abs,
                  opacity,
                  borderColor: isCenter ? '#B5E61D' : 'rgba(16,17,19,0.16)',
                  transform: `translate3d(${translateX}px, ${translateY}px, 0) rotate(${rotateDeg}deg) scale(${scale})`,
                  transition: reduced
                    ? 'none'
                    : 'transform 560ms cubic-bezier(0.16, 1, 0.3, 1), opacity 420ms ease, border-color 300ms ease',
                  pointerEvents: abs > 2 ? 'none' : 'auto',
                }}
              >
                <img
                  src={reel.image}
                  alt={reel.title}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-[5000ms] ease-linear"
                  style={{
                    transform:
                      isNearCenter && isVisible && !paused && !reduced ? 'scale(1.07)' : 'scale(1)',
                  }}
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#101113]/92 via-[#101113]/20 to-transparent"
                />

                <div className="relative z-10 h-full p-4 flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#B5E61D] bg-[#101113]/80 px-2 py-0.5 rounded-[3px]">
                      {reel.category}
                    </span>
                    {isCenter && (
                      <span className="w-8 h-8 rounded-full bg-[#B5E61D] text-[#101113] flex items-center justify-center">
                        <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                      </span>
                    )}
                  </div>

                  <div>
                    <div className="text-xs text-[#BFC3C7]">
                      {reel.riderName} · {related.shortName}
                    </div>
                    <h3 className="font-display text-2xl font-bold text-[#F7F7F2] mt-1 leading-tight">
                      {reel.title}
                    </h3>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <ReelViewerModal
        reels={RIDER_REELS}
        activeIndex={viewerIndex}
        onClose={() => setViewerIndex(null)}
        onSelectIndex={(idx) => setViewerIndex(idx)}
      />
    </section>
  );
};
