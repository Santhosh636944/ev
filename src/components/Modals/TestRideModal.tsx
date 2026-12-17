import React, { useEffect, useState } from 'react';
import { CheckCircle2, ExternalLink, X } from 'lucide-react';
import { SCOOTER_MODELS } from '../../data/scooters';
import { useCart } from '../../store/cartStore';
import { AtherButton } from '../ui/AtherButton';

export const TestRideModal: React.FC = () => {
  const { isTestRideOpen, closeTestRide, testRideDefaultModelId } = useCart();
  const [modelId, setModelId] = useState(testRideDefaultModelId);
  const [city, setCity] = useState('Bengaluru — Indiranagar');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [date, setDate] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (isTestRideOpen) {
      setModelId(testRideDefaultModelId);
      setSubmitted(false);
      setErrorMsg('');
    }
  }, [isTestRideOpen, testRideDefaultModelId]);

  if (!isTestRideOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (!/^[6-9]\d{9}$/.test(phone.trim())) {
      setErrorMsg('Please enter a valid 10-digit Indian mobile number.');
      return;
    }
    setErrorMsg('');
    setSubmitted(true);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Test Ride Request Demonstration"
      className="fixed inset-0 z-[115] bg-black/80 flex items-center justify-center p-4"
      onClick={closeTestRide}
    >
      <div
        className="w-full max-w-lg rounded-[10px] border border-[#F7F7F2]/15 bg-[#101113] p-6 sm:p-8 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-[#B5E61D]">
              Experience Centre Visit
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#F7F7F2] mt-1">
              Book a Test Ride
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close test ride modal"
            onClick={closeTestRide}
            className="w-10 h-10 rounded-[4px] border border-[#F7F7F2]/20 bg-[#1B1D20] text-[#F7F7F2] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {submitted ? (
          <div className="space-y-4 py-3">
            <div className="flex items-center gap-3 text-[#B5E61D]">
              <CheckCircle2 className="w-6 h-6 shrink-0" />
              <span className="font-semibold text-base text-[#F7F7F2]">
                Demo Request Prepared for {name}
              </span>
            </div>
            <p className="text-sm text-[#BFC3C7] leading-relaxed">
              ATHER EVILLE is an independent frontend showroom demonstration and is not connected to Ather Energy’s live dealer booking system. To confirm an actual test ride slot at {city}, please complete your booking on Ather’s official portal.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href="https://www.atherenergy.com/test-ride"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-[4px] bg-[#B5E61D] text-[#101113] text-sm font-bold hover:bg-[#C7F000]"
              >
                <span>Open Official Ather Test Ride</span>
                <ExternalLink className="w-4 h-4" />
              </a>
              <AtherButton variant="dark" label="Done" onClick={closeTestRide} />
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <p className="text-xs text-[#BFC3C7]">
              Preview your test ride request below. Actual dealer scheduling takes place on atherenergy.com.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="tr-model" className="block text-xs text-[#BFC3C7] mb-1.5">
                  Preferred Model
                </label>
                <select
                  id="tr-model"
                  value={modelId}
                  onChange={(e) => setModelId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-[4px] bg-[#1B1D20] border border-[#F7F7F2]/18 text-sm text-[#F7F7F2]"
                >
                  {SCOOTER_MODELS.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="tr-city" className="block text-xs text-[#BFC3C7] mb-1.5">
                  Experience Centre
                </label>
                <select
                  id="tr-city"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-[4px] bg-[#1B1D20] border border-[#F7F7F2]/18 text-sm text-[#F7F7F2]"
                >
                  <option value="Bengaluru — Indiranagar">Bengaluru — Indiranagar</option>
                  <option value="Mumbai — Bandra West">Mumbai — Bandra West</option>
                  <option value="New Delhi — Connaught Place">New Delhi — Connaught Place</option>
                  <option value="Hyderabad — Jubilee Hills">Hyderabad — Jubilee Hills</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="tr-name" className="block text-xs text-[#BFC3C7] mb-1.5">
                Full Name
              </label>
              <input
                id="tr-name"
                type="text"
                required
                placeholder="Your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-[4px] bg-[#1B1D20] border border-[#F7F7F2]/18 text-sm text-[#F7F7F2]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="tr-phone" className="block text-xs text-[#BFC3C7] mb-1.5">
                  10-Digit Mobile Number
                </label>
                <input
                  id="tr-phone"
                  type="tel"
                  required
                  placeholder="98XXXXXXXX"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-[4px] bg-[#1B1D20] border border-[#F7F7F2]/18 text-sm text-[#F7F7F2]"
                />
              </div>
              <div>
                <label htmlFor="tr-date" className="block text-xs text-[#BFC3C7] mb-1.5">
                  Preferred Date
                </label>
                <input
                  id="tr-date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-[4px] bg-[#1B1D20] border border-[#F7F7F2]/18 text-sm text-[#F7F7F2]"
                />
              </div>
            </div>

            {errorMsg && (
              <p role="alert" className="text-xs text-red-400">
                {errorMsg}
              </p>
            )}

            <div className="pt-2 flex justify-end gap-3">
              <AtherButton variant="dark" label="Cancel" onClick={closeTestRide} />
              <button
                type="submit"
                className="px-5 py-2.5 rounded-[4px] bg-[#B5E61D] text-[#101113] text-sm font-semibold hover:bg-[#C7F000] cursor-pointer"
              >
                Prepare Request
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
