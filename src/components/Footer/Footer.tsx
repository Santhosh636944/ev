import React, { useState } from 'react';
import { ArrowUp, ExternalLink, MapPin } from 'lucide-react';
import { NAV_LINKS } from '../../data/navigation';
import { SCOOTER_MODELS } from '../../data/scooters';
import { scrollToSection, scrollToTop } from '../../lib/scroll';
import { useReducedMotion, useSectionVisible } from '../../lib/visibility';
import { useCart } from '../../store/cartStore';

const EXPERIENCE_CENTRES = [
  {
    city: 'Bengaluru — Indiranagar',
    address: '100 Feet Road, HAL 2nd Stage, Indiranagar, Bengaluru 560038',
    hours: 'Mon–Sun: 10:00 AM – 8:00 PM',
  },
  {
    city: 'Mumbai — Bandra West',
    address: 'Linking Road, Bandra West, Mumbai 400050',
    hours: 'Mon–Sun: 10:00 AM – 8:00 PM',
  },
  {
    city: 'New Delhi — Connaught Place',
    address: 'Outer Circle, Block H, Connaught Place, New Delhi 110001',
    hours: 'Mon–Sun: 10:30 AM – 8:00 PM',
  },
  {
    city: 'Hyderabad — Jubilee Hills',
    address: 'Road No. 36, Jubilee Hills, Hyderabad 500033',
    hours: 'Mon–Sun: 10:00 AM – 8:00 PM',
  },
];

export const Footer: React.FC = () => {
  const [ref, isVisible] = useSectionVisible<HTMLElement>(false);
  const reduced = useReducedMotion();
  const { openTestRide, openModelInConfigurator } = useCart();
  const [activeCentreIdx, setActiveCentreIdx] = useState(0);

  return (
    <footer
      id="contact"
      ref={ref}
      aria-label="ATHER EVILLE Footer and Experience Centre Locator"
      className="bg-[#F7F7F2] text-[#101113] border-t border-[#101113]/12 pt-16 sm:pt-24 pb-10 overflow-hidden"
    >
      <div className="ae-container">
        {/* Top Conversion Banner */}
        <div className="rounded-[12px] bg-[#101113] text-[#F7F7F2] p-7 sm:p-12 lg:p-14 relative overflow-hidden">
          <div className="grid lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <p className="text-xs uppercase tracking-[0.2em] text-[#B5E61D]">
                Visit an Experience Centre
              </p>
              <h2 className="font-display text-4xl sm:text-6xl font-extrabold text-[#F7F7F2]">
                MAKE THE MOVE TO <span className="text-[#B5E61D]">ELECTRIC.</span>
              </h2>
              <p className="text-sm sm:text-base text-[#BFC3C7] max-w-xl leading-relaxed">
                Experience intelligent electric mobility. Visit an Ather experience centre and take your first test ride.
              </p>
              <div className="pt-2 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => openTestRide()}
                  className="px-6 py-3.5 rounded-[4px] bg-[#B5E61D] text-[#101113] text-sm font-bold hover:bg-[#C7F000] transition-colors cursor-pointer"
                >
                  Book a Test Ride
                </button>
                <a
                  href="https://www.atherenergy.com/contact"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-[4px] border border-[#F7F7F2]/25 text-sm font-medium text-[#F7F7F2] hover:border-[#B5E61D] hover:text-[#B5E61D] transition-colors"
                >
                  <span>Official Ather Locator</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            </div>

            {/* Clean Scooter Entrance Vector Graphic (static when reduced motion) */}
            <div className="lg:col-span-5 flex items-center justify-center lg:justify-end">
              <div
                className="w-full max-w-[340px]"
                style={{
                  transform:
                    reduced || isVisible
                      ? 'translate3d(0, 0, 0)'
                      : 'translate3d(60px, 0, 0)',
                  opacity: reduced || isVisible ? 1 : 0,
                  transition: reduced
                    ? 'none'
                    : 'transform 850ms cubic-bezier(0.16, 1, 0.3, 1), opacity 650ms ease',
                }}
              >
                <svg
                  viewBox="0 0 360 200"
                  fill="none"
                  aria-hidden="true"
                  className="w-full h-auto"
                >
                  <ellipse cx="180" cy="176" rx="140" ry="12" fill="rgba(181,230,29,0.12)" />
                  <circle cx="90" cy="144" r="30" fill="#1B1D20" stroke="#B5E61D" strokeWidth="4" />
                  <circle cx="272" cy="144" r="30" fill="#1B1D20" stroke="#B5E61D" strokeWidth="4" />
                  <path
                    d="M72 114L104 72H172L204 118H248L264 46H290L302 98L278 134H186L96 128Z"
                    fill="#1B1D20"
                    stroke="#F7F7F2"
                    strokeWidth="2.5"
                    strokeLinejoin="round"
                  />
                  <path d="M276 68L298 92" stroke="#C7F000" strokeWidth="5" strokeLinecap="round" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation, Models, Experience Centre Locator */}
        <div className="mt-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-[#101113]/12">
          <div className="lg:col-span-3 space-y-3">
            <div className="font-display text-3xl font-extrabold text-[#101113]">
              ATHER <span className="bg-[#B5E61D] px-1.5 py-0.5 rounded-[3px]">EVILLE</span>
            </div>
            <p className="text-xs text-[#1B1D20]/75 leading-relaxed">
              Independent electric mobility showroom concept inspired by Ather Energy India. Verified product specifications sourced from atherenergy.com.
            </p>
            <div className="flex flex-wrap gap-3 pt-2 text-xs font-medium">
              <a
                href="https://www.atherenergy.com"
                target="_blank"
                rel="noreferrer"
                className="underline hover:text-[#4C6B00]"
              >
                atherenergy.com
              </a>
              <a
                href="https://www.instagram.com/atherenergy/"
                target="_blank"
                rel="noreferrer"
                className="underline hover:text-[#4C6B00]"
              >
                Instagram
              </a>
              <a
                href="https://www.youtube.com/@AtherEnergy"
                target="_blank"
                rel="noreferrer"
                className="underline hover:text-[#4C6B00]"
              >
                YouTube
              </a>
            </div>
          </div>

          <div className="lg:col-span-2">
            <div className="text-xs font-bold uppercase tracking-wider text-[#101113] mb-3">
              Navigation
            </div>
            <ul className="space-y-2 text-sm">
              {NAV_LINKS.map((l) => (
                <li key={l.id}>
                  <button
                    type="button"
                    onClick={() => scrollToSection(l.id)}
                    className="text-[#1B1D20]/80 hover:text-[#101113] hover:underline cursor-pointer"
                  >
                    {l.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <div className="text-xs font-bold uppercase tracking-wider text-[#101113] mb-3">
              Scooter Models
            </div>
            <ul className="space-y-2 text-sm">
              {SCOOTER_MODELS.map((m) => (
                <li key={m.id}>
                  <button
                    type="button"
                    onClick={() => openModelInConfigurator(m.id)}
                    className="text-[#1B1D20]/80 hover:text-[#101113] hover:underline cursor-pointer"
                  >
                    {m.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-4">
            <div className="text-xs font-bold uppercase tracking-wider text-[#101113] mb-3">
              Experience Centre Locator
            </div>
            <div className="flex flex-wrap gap-1.5 mb-3">
              {EXPERIENCE_CENTRES.map((c, idx) => (
                <button
                  key={c.city}
                  type="button"
                  onClick={() => setActiveCentreIdx(idx)}
                  className={`px-2.5 py-1 rounded-[4px] text-xs font-medium cursor-pointer transition-colors ${
                    activeCentreIdx === idx
                      ? 'bg-[#101113] text-[#B5E61D]'
                      : 'bg-white border border-[#101113]/15 text-[#101113]'
                  }`}
                >
                  {c.city.split(' — ')[0]}
                </button>
              ))}
            </div>
            <div className="rounded-[8px] bg-white border border-[#101113]/12 p-4 space-y-1.5">
              <div className="flex items-center gap-1.5 text-sm font-semibold text-[#101113]">
                <MapPin className="w-4 h-4 text-[#4C6B00] shrink-0" />
                <span>{EXPERIENCE_CENTRES[activeCentreIdx].city}</span>
              </div>
              <p className="text-xs text-[#1B1D20]/80">
                {EXPERIENCE_CENTRES[activeCentreIdx].address}
              </p>
              <p className="text-xs font-mono-tabular text-[#4C6B00] font-semibold">
                {EXPERIENCE_CENTRES[activeCentreIdx].hours}
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Copyright & Back to Top */}
        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#1B1D20]/75">
          <div>
            © {new Date().getFullYear()} ATHER EVILLE Concept Showroom. Prices shown are indicative pan-India ex-showroom starting figures.
          </div>
          <button
            type="button"
            onClick={scrollToTop}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-[4px] bg-[#101113] text-[#B5E61D] font-semibold hover:bg-[#1B1D20] transition-colors cursor-pointer"
          >
            <span>Back to Top</span>
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </footer>
  );
};
