import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, X } from 'lucide-react';
import { scrollToSection } from '../../lib/scroll';
import { useCart } from '../../store/cartStore';
import { AnimatedHeadline } from '../ui/AnimatedTypography';
import { AtherButton } from '../ui/AtherButton';

export const ExchangeSection: React.FC = () => {
  const { openTestRide } = useCart();
  const [exchangeModalOpen, setExchangeModalOpen] = useState(false);
  const [regNumber, setRegNumber] = useState('');
  const [currentModel, setCurrentModel] = useState('');
  const [city, setCity] = useState('Bengaluru');
  const [submitted, setSubmitted] = useState(false);

  const handleExchangeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentModel.trim()) return;
    setSubmitted(true);
  };

  return (
    <section
      id="exchange"
      aria-label="Scooter Trade and Exchange"
      className="relative bg-[#101113] border-t border-[#F7F7F2]/10 overflow-hidden"
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 min-h-[540px] relative">
        {/* Left Photographic Panel: Exchange */}
        <div className="relative p-8 sm:p-14 lg:p-16 flex flex-col justify-end min-h-[380px] lg:min-h-[560px] overflow-hidden group">
          <img
            src="/src/assets/images/exchange_trade_studio_1797518171206.jpg"
            alt="Electric scooter silhouette on dark studio floor with electric green rim light"
            loading="lazy"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover opacity-55 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#101113] via-[#101113]/65 to-[#101113]/30"
          />

          <div className="relative z-10 max-w-md space-y-4">
            <p className="text-xs uppercase tracking-[0.2em] text-[#B5E61D]">
              Trade-In Program
            </p>
            <AnimatedHeadline
              as="h2"
              text="WANT TO EXCHANGE YOUR SCOOTER?"
              highlightWords={['EXCHANGE']}
              className="text-3xl sm:text-5xl font-extrabold text-[#F7F7F2]"
            />
            <p className="text-sm sm:text-base text-[#BFC3C7] leading-relaxed">
              Explore options for upgrading from your current petrol two-wheeler to an electric scooter at an authorised Ather Experience Centre.
            </p>
            <div className="pt-2">
              <AtherButton
                variant="outline"
                label="Check Exchange Options"
                icon={<ArrowRight className="w-4 h-4" />}
                onClick={() => {
                  setSubmitted(false);
                  setExchangeModalOpen(true);
                }}
              />
            </div>
          </div>
        </div>

        {/* Diagonal Dividing Line (Desktop) */}
        <div
          aria-hidden="true"
          className="hidden lg:block pointer-events-none absolute left-1/2 top-0 bottom-0 w-[2px] bg-[#B5E61D] z-20 -translate-x-1/2 rotate-[6deg] scale-y-110"
        />

        {/* Right Photographic Panel: Explore New Scooters */}
        <div className="relative p-8 sm:p-14 lg:p-16 flex flex-col justify-end min-h-[380px] lg:min-h-[560px] overflow-hidden border-t lg:border-t-0 border-[#F7F7F2]/12 group">
          <img
            src="/src/assets/images/rider_performance_apex_1797518173912.jpg"
            alt="Ather 450 electric scooter riding at twilight"
            loading="lazy"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover opacity-50 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#101113] via-[#101113]/65 to-[#101113]/30"
          />

          <div className="relative z-10 max-w-md space-y-4">
            <p className="text-xs uppercase tracking-[0.2em] text-[#B5E61D]">
              New Electric Lineup
            </p>
            <AnimatedHeadline
              as="h2"
              text="READY TO GO ELECTRIC?"
              highlightWords={['ELECTRIC?']}
              className="text-3xl sm:text-5xl font-extrabold text-[#F7F7F2]"
            />
            <p className="text-sm sm:text-base text-[#BFC3C7] leading-relaxed">
              Explore the Ather scooter range and find the right model across the 450, Rizta, and Konarc lineups.
            </p>
            <div className="pt-2">
              <AtherButton
                variant="primary"
                label="Explore Scooters"
                icon={<ArrowRight className="w-4 h-4" />}
                onClick={() => scrollToSection('scooters')}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Honest Exchange Inquiry Dialog (No fake instant valuation) */}
      {exchangeModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Scooter Exchange Inspection Request"
          className="fixed inset-0 z-[100] bg-black/80 flex items-center justify-center p-4"
        >
          <div className="w-full max-w-lg rounded-[10px] border border-[#F7F7F2]/15 bg-[#101113] p-6 sm:p-8 space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-[#B5E61D]">
                  Physical Inspection Required
                </p>
                <h3 className="font-display text-3xl font-bold text-[#F7F7F2] mt-1">
                  Exchange Eligibility Check
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close exchange dialog"
                onClick={() => setExchangeModalOpen(false)}
                className="w-10 h-10 rounded-[4px] border border-[#F7F7F2]/20 bg-[#1B1D20] text-[#F7F7F2] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {submitted ? (
              <div className="space-y-4 py-4">
                <div className="flex items-center gap-3 text-[#B5E61D]">
                  <CheckCircle2 className="w-6 h-6 shrink-0" />
                  <span className="font-semibold text-base text-[#F7F7F2]">
                    Exchange Inspection Note Recorded (Demo)
                  </span>
                </div>
                <p className="text-sm text-[#BFC3C7] leading-relaxed">
                  Final trade-in value is determined only after an in-person physical inspection at an authorised Ather Experience Centre in {city}. Book a test ride visit to bring your vehicle for evaluation.
                </p>
                <div className="flex flex-wrap gap-3 pt-2">
                  <AtherButton
                    variant="primary"
                    label="Book a Test Ride Visit"
                    onClick={() => {
                      setExchangeModalOpen(false);
                      openTestRide();
                    }}
                  />
                  <AtherButton
                    variant="dark"
                    label="Close"
                    onClick={() => setExchangeModalOpen(false)}
                  />
                </div>
              </div>
            ) : (
              <form onSubmit={handleExchangeSubmit} className="space-y-4">
                <p className="text-xs text-[#BFC3C7] leading-relaxed">
                  Note: ATHER EVILLE is an independent showroom demonstration. Accurate exchange quotes require physical evaluation by an authorised partner.
                </p>
                <div>
                  <label htmlFor="ex-model" className="block text-xs text-[#BFC3C7] mb-1.5">
                    Current Two-Wheeler Model & Year
                  </label>
                  <input
                    id="ex-model"
                    type="text"
                    required
                    placeholder="e.g. Honda Activa 6G (2021)"
                    value={currentModel}
                    onChange={(e) => setCurrentModel(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-[4px] bg-[#1B1D20] border border-[#F7F7F2]/18 text-sm text-[#F7F7F2]"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="ex-reg" className="block text-xs text-[#BFC3C7] mb-1.5">
                      Registration State / Code (Optional)
                    </label>
                    <input
                      id="ex-reg"
                      type="text"
                      placeholder="e.g. KA-01"
                      value={regNumber}
                      onChange={(e) => setRegNumber(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-[4px] bg-[#1B1D20] border border-[#F7F7F2]/18 text-sm text-[#F7F7F2]"
                    />
                  </div>
                  <div>
                    <label htmlFor="ex-city" className="block text-xs text-[#BFC3C7] mb-1.5">
                      Preferred City
                    </label>
                    <select
                      id="ex-city"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-[4px] bg-[#1B1D20] border border-[#F7F7F2]/18 text-sm text-[#F7F7F2]"
                    >
                      <option value="Bengaluru">Bengaluru</option>
                      <option value="Mumbai">Mumbai</option>
                      <option value="Delhi NCR">Delhi NCR</option>
                      <option value="Hyderabad">Hyderabad</option>
                      <option value="Chennai">Chennai</option>
                      <option value="Pune">Pune</option>
                    </select>
                  </div>
                </div>
                <div className="pt-2 flex justify-end gap-3">
                  <AtherButton
                    variant="dark"
                    label="Cancel"
                    onClick={() => setExchangeModalOpen(false)}
                  />
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-[4px] bg-[#B5E61D] text-[#101113] text-sm font-semibold hover:bg-[#C7F000] cursor-pointer"
                  >
                    Continue to Inspection Note
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
