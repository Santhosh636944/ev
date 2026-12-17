import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, Menu, ShoppingBag, X } from 'lucide-react';
import { NAV_LINKS } from '../../data/navigation';
import { formatInr, SCOOTER_MODELS } from '../../data/scooters';
import { scrollToSection } from '../../lib/scroll';
import { useCart } from '../../store/cartStore';
import { RollingLabel } from '../ui/AnimatedTypography';
import { AtherButton } from '../ui/AtherButton';

export const Header: React.FC = () => {
  const { items, openCart, openTestRide, openModelInConfigurator } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [progress, setProgress] = useState(0);
  const [activeId, setActiveId] = useState('home');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const lastYRef = useRef(0);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let rafPending = false;

    const updateScrollState = () => {
      rafPending = false;
      const y = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const p = docHeight > 0 ? Math.min(1, Math.max(0, y / docHeight)) : 0;

      setProgress(p);
      setScrolled(y > 48);

      if (y > 160 && y > lastYRef.current + 6 && !dropdownOpen && !mobileMenuOpen) {
        setHidden(true);
      } else if (y < lastYRef.current - 4 || y <= 120) {
        setHidden(false);
      }
      lastYRef.current = y;

      // Active section check
      for (let i = NAV_LINKS.length - 1; i >= 0; i--) {
        const el = document.getElementById(NAV_LINKS[i].id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= window.innerHeight * 0.38) {
            setActiveId(NAV_LINKS[i].id);
            break;
          }
        }
      }
    };

    const onScroll = () => {
      if (!rafPending) {
        rafPending = true;
        requestAnimationFrame(updateScrollState);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    updateScrollState();
    return () => window.removeEventListener('scroll', onScroll);
  }, [dropdownOpen, mobileMenuOpen]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDropdownOpen(false);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  const handleNavClick = (id: string) => {
    setDropdownOpen(false);
    setMobileMenuOpen(false);
    scrollToSection(id);
  };

  return (
    <>
      <header
        className="fixed top-0 inset-x-0 z-50 px-3 sm:px-6 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
        style={{
          paddingTop: scrolled ? '8px' : '14px',
          transform: hidden ? 'translate3d(0, -120%, 0)' : 'translate3d(0, 0, 0)',
        }}
      >
        <div
          className={`mx-auto max-w-[1360px] rounded-[8px] border border-[#F7F7F2]/12 bg-[#101113]/92 backdrop-blur-md transition-[padding] duration-300 ${
            scrolled ? 'px-4 py-2' : 'px-4 sm:px-6 py-2.5 sm:py-3'
          }`}
        >
          <div className="flex items-center justify-between gap-4 lg:gap-8">
            {/* Zone 1: Brand Wordmark */}
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('home');
              }}
              className="flex items-center gap-2.5 whitespace-nowrap shrink-0 group"
              aria-label="ATHER EVILLE Home"
            >
              <svg width="24" height="24" viewBox="0 0 80 80" fill="none" aria-hidden="true">
                <path
                  d="M40 8L68 68H54L40 36L26 68H12L40 8Z"
                  stroke="#B5E61D"
                  strokeWidth="6"
                  strokeLinejoin="miter"
                />
                <path d="M28 54H52" stroke="#F7F7F2" strokeWidth="6" />
              </svg>
              <span className="font-display text-xl sm:text-2xl font-extrabold tracking-[0.06em] text-[#F7F7F2]">
                ATHER <span className="text-[#B5E61D]">EVILLE</span>
              </span>
            </a>

            {/* Zone 2: Desktop Navigation Links */}
            <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-5 xl:gap-7">
              {NAV_LINKS.map((link) => {
                const isActive = activeId === link.id;
                if (link.id === 'scooters') {
                  return (
                    <div key={link.id} ref={dropdownRef} className="relative">
                      <button
                        type="button"
                        aria-expanded={dropdownOpen}
                        aria-haspopup="true"
                        onClick={() => setDropdownOpen((o) => !o)}
                        className={`inline-flex items-center gap-1 text-[13px] font-medium tracking-wide whitespace-nowrap shrink-0 py-1 cursor-pointer transition-colors ${
                          isActive || dropdownOpen
                            ? 'text-[#B5E61D]'
                            : 'text-[#BFC3C7] hover:text-[#F7F7F2]'
                        }`}
                      >
                        <RollingLabel text={link.label} />
                        <ChevronDown
                          className={`w-3.5 h-3.5 transition-transform duration-200 ${
                            dropdownOpen ? 'rotate-180 text-[#B5E61D]' : ''
                          }`}
                        />
                      </button>

                      {/* Scooters 6-model Dropdown */}
                      {dropdownOpen && (
                        <div
                          role="menu"
                          className="absolute left-1/2 -translate-x-1/2 top-full mt-4 w-[580px] rounded-[8px] border border-[#F7F7F2]/15 bg-[#101113] p-4 shadow-2xl"
                        >
                          <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#F7F7F2]/10">
                            <span className="text-xs uppercase tracking-[0.16em] text-[#BFC3C7]">
                              Official Ather Electric Range
                            </span>
                            <button
                              type="button"
                              onClick={() => handleNavClick('scooters')}
                              className="text-xs font-semibold text-[#B5E61D] hover:underline cursor-pointer"
                            >
                              Enter 3D Showroom
                            </button>
                          </div>
                          <div className="grid grid-cols-2 gap-2.5">
                            {SCOOTER_MODELS.map((model) => (
                              <button
                                key={model.id}
                                type="button"
                                role="menuitem"
                                onClick={() => {
                                  setDropdownOpen(false);
                                  openModelInConfigurator(model.id);
                                }}
                                className="flex items-center justify-between gap-3 rounded-[6px] border border-[#F7F7F2]/8 bg-[#1B1D20] p-3 text-left hover:border-[#B5E61D]/60 transition-colors cursor-pointer group"
                              >
                                <div className="min-w-0">
                                  <div className="text-sm font-semibold text-[#F7F7F2] group-hover:text-[#B5E61D] truncate">
                                    {model.name}
                                  </div>
                                  <div className="text-xs text-[#BFC3C7] font-mono-tabular">
                                    {formatInr(model.startingPriceInr)} · {model.idcRangeKm}
                                  </div>
                                </div>
                                <span
                                  aria-hidden="true"
                                  className="w-3 h-3 rounded-full shrink-0 border border-white/20"
                                  style={{ backgroundColor: model.colours[0].hex }}
                                />
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                }

                return (
                  <a
                    key={link.id}
                    href={link.href}
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavClick(link.id);
                    }}
                    className={`relative text-[13px] font-medium tracking-wide whitespace-nowrap shrink-0 py-1 transition-colors ${
                      isActive ? 'text-[#B5E61D]' : 'text-[#BFC3C7] hover:text-[#F7F7F2]'
                    }`}
                  >
                    <RollingLabel text={link.label} />
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 -bottom-0.5 h-[2px] bg-[#B5E61D]"
                      />
                    )}
                  </a>
                );
              })}
            </nav>

            {/* Zone 3: Cart & Primary CTA */}
            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={openCart}
                aria-label={`Open saved configurations cart (${items.length} saved)`}
                className="relative inline-flex items-center justify-center w-10 h-10 rounded-[4px] border border-[#F7F7F2]/15 bg-[#1B1D20] text-[#F7F7F2] hover:border-[#B5E61D] hover:text-[#B5E61D] transition-colors cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                {items.length > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#B5E61D] text-[#101113] text-[10px] font-bold font-mono-tabular flex items-center justify-center">
                    {items.length}
                  </span>
                )}
              </button>

              <div className="hidden sm:block">
                <AtherButton
                  variant="primary"
                  label="Book a Test Ride"
                  className="!py-2 !px-4 !min-h-[40px] !text-xs"
                  onClick={() => openTestRide()}
                />
              </div>

              <button
                type="button"
                aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                aria-expanded={mobileMenuOpen}
                onClick={() => setMobileMenuOpen((o) => !o)}
                className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-[4px] border border-[#F7F7F2]/15 bg-[#1B1D20] text-[#F7F7F2] hover:border-[#B5E61D] cursor-pointer"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Scroll Progress Line */}
          <div className="mt-2 h-[1.5px] w-full bg-[#F7F7F2]/8 overflow-hidden rounded-full">
            <div
              className="h-full bg-[#B5E61D] origin-left transition-transform duration-100"
              style={{ transform: `scaleX(${progress})` }}
            />
          </div>
        </div>
      </header>

      {/* Mobile Numbered Navigation Sheet */}
      {mobileMenuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
          className="fixed inset-0 z-[70] bg-[#101113] flex flex-col justify-between p-6 pt-24 pb-8 overflow-y-auto lg:hidden"
        >
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={() => setMobileMenuOpen(false)}
            className="fixed top-5 right-5 w-11 h-11 rounded-[4px] border border-[#F7F7F2]/20 bg-[#1B1D20] text-[#F7F7F2] flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <nav aria-label="Mobile Sections" className="flex flex-col gap-3">
            {NAV_LINKS.map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => handleNavClick(link.id)}
                className="flex items-baseline justify-between py-2.5 border-b border-[#F7F7F2]/10 text-left group cursor-pointer"
              >
                <span className="font-display text-3xl font-bold text-[#F7F7F2] group-hover:text-[#B5E61D] transition-colors">
                  {link.label}
                </span>
                <span className="font-mono-tabular text-xs text-[#B5E61D]">{link.index}</span>
              </button>
            ))}
          </nav>

          <div className="pt-6 flex flex-col gap-3">
            <AtherButton
              variant="primary"
              label="Book a Test Ride"
              className="w-full"
              onClick={() => {
                setMobileMenuOpen(false);
                openTestRide();
              }}
            />
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                openCart();
              }}
              className="w-full py-3 rounded-[4px] border border-[#F7F7F2]/20 text-sm text-[#F7F7F2] cursor-pointer"
            >
              Saved Configurations ({items.length})
            </button>
          </div>
        </div>
      )}
    </>
  );
};
