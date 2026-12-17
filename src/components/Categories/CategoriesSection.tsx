import React, { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { formatInr, getScooterById, ScooterCategory } from '../../data/scooters';
import { useTouchDevice } from '../../lib/visibility';
import { useCart } from '../../store/cartStore';
import { AnimatedHeadline, AnimatedParagraph } from '../ui/AnimatedTypography';
import { AtherButton } from '../ui/AtherButton';

interface CategoryPanelData {
  id: string;
  category: ScooterCategory;
  description: string;
  modelIds: string[];
  featuredModelId: string;
  image: string;
  alt: string;
}

const CATEGORY_PANELS: CategoryPanelData[] = [
  {
    id: 'cat-performance',
    category: 'Performance',
    description:
      'Warp acceleration, cast aluminium monocoque handling, and instant 26 Nm electric torque.',
    modelIds: ['450x', '450-apex'],
    featuredModelId: '450x',
    image: '/src/assets/images/rider_performance_apex_1797518173912.jpg',
    alt: 'Ather 450 performance electric scooter leaning into a curve',
  },
  {
    id: 'cat-family',
    category: 'Family',
    description:
      'Built for two-up daily errands with 34L under-seat boot, wide flat floorboard, and SkidControl.',
    modelIds: ['rizta-s', 'rizta-z'],
    featuredModelId: 'rizta-z',
    image: '/src/assets/images/rider_family_rizta_1797518169148.jpg',
    alt: 'Ather Rizta family scooter parked outside a sunlit cafe',
  },
  {
    id: 'cat-urban',
    category: 'Urban',
    description:
      'Lightweight 108 kg agility, nimble city range, and seamless Ather Grid fast-charging coverage.',
    modelIds: ['450s', 'konarc'],
    featuredModelId: '450s',
    image: '/src/assets/images/rider_urban_commute_1797518168352.jpg',
    alt: 'Urban commuter riding an Ather scooter at dusk',
  },
  {
    id: 'cat-premium',
    category: 'Premium',
    description:
      'Translucent bodywork, 7" TFT navigation, AtherStack Pro intelligence, and flagship finishes.',
    modelIds: ['450-apex', '450x', 'rizta-z'],
    featuredModelId: '450-apex',
    image: '/src/assets/images/exchange_trade_studio_1797518171206.jpg',
    alt: 'Premium electric scooter profile under electric green studio rim light',
  },
  {
    id: 'cat-everyday',
    category: 'Everyday Mobility',
    description:
      'Rugged EL platform engineering, up to 161 km IDC range, and accessible everyday ownership.',
    modelIds: ['konarc', 'rizta-s'],
    featuredModelId: 'konarc',
    image: '/src/assets/images/rider_charging_grid_1797518169325.jpg',
    alt: 'Electric scooter charging at a clean urban charging pillar',
  },
];

export const CategoriesSection: React.FC = () => {
  const [activeIdx, setActiveIdx] = useState(0);
  const touch = useTouchDevice();
  const { openModelInConfigurator } = useCart();

  return (
    <section
      id="categories"
      aria-label="Scooter Categories"
      className="bg-[#101113] py-16 sm:py-24 border-t border-[#F7F7F2]/10"
    >
      <div className="ae-container">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[#B5E61D] mb-2">
              Find Your Ride Archetype
            </p>
            <AnimatedHeadline
              as="h2"
              text="FIVE WAYS TO MOVE ELECTRIC"
              highlightWords={['ELECTRIC']}
              className="text-4xl sm:text-6xl font-extrabold text-[#F7F7F2]"
            />
          </div>
          <AnimatedParagraph
            text={
              touch
                ? 'Tap any category panel to expand models and configure.'
                : 'Hover or select any category panel to compare official Ather models.'
            }
            className="text-sm text-[#BFC3C7] max-w-sm"
          />
        </div>

        {/* 5 Expanding Panels */}
        <div className="flex flex-col lg:flex-row gap-3 lg:h-[520px]">
          {CATEGORY_PANELS.map((panel, idx) => {
            const isExpanded = activeIdx === idx;
            const models = panel.modelIds.map(getScooterById);
            const lowestPrice = Math.min(...models.map((m) => m.startingPriceInr));

            return (
              <div
                key={panel.id}
                role="region"
                aria-label={panel.category}
                onMouseEnter={() => {
                  if (!touch) setActiveIdx(idx);
                }}
                onClick={() => setActiveIdx(idx)}
                className={`relative rounded-[8px] border overflow-hidden cursor-pointer transition-[flex-grow,border-color] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] flex flex-col justify-end ${
                  isExpanded
                    ? 'lg:flex-[2.8] border-[#B5E61D] min-h-[340px] lg:min-h-0'
                    : 'lg:flex-[1] border-[#F7F7F2]/12 min-h-[120px] lg:min-h-0'
                }`}
              >
                <img
                  src={panel.image}
                  alt={panel.alt}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className={`absolute inset-0 w-full h-full object-cover transition-transform duration-700 ${
                    isExpanded ? 'scale-105 opacity-70' : 'scale-100 opacity-35'
                  }`}
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#101113] via-[#101113]/75 to-[#101113]/30"
                />

                <div className="relative z-10 p-5 sm:p-6 flex flex-col justify-between h-full">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-tabular text-xs text-[#B5E61D]">
                      0{idx + 1}
                    </span>
                    <span className="font-mono-tabular text-xs text-[#BFC3C7]">
                      From {formatInr(lowestPrice)}
                    </span>
                  </div>

                  <div className="mt-auto pt-4">
                    <h3 className="font-display text-3xl sm:text-4xl font-extrabold text-[#F7F7F2]">
                      {panel.category}
                    </h3>

                    {isExpanded && (
                      <div className="mt-3 space-y-4">
                        <p className="text-sm text-[#BFC3C7] max-w-md leading-relaxed">
                          {panel.description}
                        </p>

                        <div className="flex flex-wrap gap-2">
                          {models.map((m) => (
                            <button
                              key={m.id}
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                openModelInConfigurator(m.id);
                              }}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[4px] bg-[#1B1D20] border border-[#F7F7F2]/18 text-xs font-medium text-[#F7F7F2] hover:border-[#B5E61D] hover:text-[#B5E61D] cursor-pointer"
                            >
                              <span>{m.name}</span>
                              <span className="font-mono-tabular text-[#B5E61D]">
                                {formatInr(m.startingPriceInr)}
                              </span>
                            </button>
                          ))}
                        </div>

                        <div>
                          <AtherButton
                            variant="primary"
                            label={`Configure ${getScooterById(panel.featuredModelId).shortName}`}
                            icon={<ArrowUpRight className="w-4 h-4" />}
                            onClick={(e) => {
                              e.stopPropagation();
                              openModelInConfigurator(panel.featuredModelId);
                            }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
