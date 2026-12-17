import React, { useEffect, useState } from 'react';
import { useReducedMotion, useSectionVisible } from '../../lib/visibility';

const OFFER_MESSAGES = [
  'Explore the Ather electric experience',
  'Smart electric mobility starts here',
  'Discover connected riding',
  'Book your Ather test ride',
  'Find genuine Ather accessories',
  'Explore available finance options',
];

export const OffersBand: React.FC = () => {
  const [ref, isVisible] = useSectionVisible<HTMLDivElement>(false);
  const reduced = useReducedMotion();
  const [durationSec, setDurationSec] = useState(28);

  useEffect(() => {
    if (reduced) return;
    let lastScroll = window.scrollY;
    let resetTimer = 0;

    const onScroll = () => {
      if (!isVisible) return;
      const delta = Math.abs(window.scrollY - lastScroll);
      lastScroll = window.scrollY;
      if (delta > 3) {
        setDurationSec(Math.max(12, 28 - Math.min(14, delta * 0.35)));
        window.clearTimeout(resetTimer);
        resetTimer = window.setTimeout(() => setDurationSec(28), 260);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.clearTimeout(resetTimer);
    };
  }, [isVisible, reduced]);

  const items = [...OFFER_MESSAGES, ...OFFER_MESSAGES];

  return (
    <div
      ref={ref}
      aria-label="Ather Mobility Highlights"
      className="relative py-8 bg-[#101113] overflow-hidden select-none"
    >
      <div
        className="w-[104%] -ml-[2%] -rotate-[1.6deg] bg-[#B5E61D] text-[#101113] py-3.5 border-y-2 border-[#C7F000]"
      >
        <div
          className="ae-marquee-track items-center gap-8"
          data-paused={!isVisible || reduced ? 'true' : 'false'}
          style={{ animationDuration: `${durationSec}s` }}
        >
          {items.map((msg, i) => (
            <div key={`${msg}-${i}`} className="flex items-center gap-8 shrink-0">
              <span className="font-display text-2xl sm:text-3xl font-extrabold tracking-wide uppercase whitespace-nowrap">
                {msg}
              </span>
              <span aria-hidden="true" className="text-lg font-bold">
                /
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
