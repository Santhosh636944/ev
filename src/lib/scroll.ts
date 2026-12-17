import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

let lenisInstance: Lenis | null = null;
let rafTickerCallback: ((time: number) => void) | null = null;

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function isTouchDevice(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
}

export function initSmoothScrolling(): () => void {
  if (typeof window === 'undefined') return () => {};

  const reduced = prefersReducedMotion();
  const touch = isTouchDevice();

  // Do not override native scrolling on touch devices or when reduced motion is enabled
  if (touch || reduced) {
    ScrollTrigger.refresh();
    return () => {};
  }

  if (lenisInstance) {
    return () => {};
  }

  const lenis = new Lenis({
    lerp: 0.11,
    smoothWheel: true,
    syncTouch: false,
  });

  lenisInstance = lenis;

  lenis.on('scroll', ScrollTrigger.update);

  const tick = (time: number) => {
    lenis.raf(time * 1000);
  };
  rafTickerCallback = tick;
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);

  return () => {
    if (rafTickerCallback) {
      gsap.ticker.remove(rafTickerCallback);
      rafTickerCallback = null;
    }
    lenis.destroy();
    lenisInstance = null;
  };
}

export function scrollToSection(targetIdOrElement: string | HTMLElement, offsetPx = 0): void {
  if (typeof window === 'undefined') return;

  const target =
    typeof targetIdOrElement === 'string'
      ? document.getElementById(targetIdOrElement.replace(/^#/, ''))
      : targetIdOrElement;

  if (!target) return;

  const reduced = prefersReducedMotion();
  if (lenisInstance && !reduced) {
    lenisInstance.scrollTo(target, {
      offset: offsetPx,
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    });
  } else {
    const top = target.getBoundingClientRect().top + window.scrollY + offsetPx;
    window.scrollTo({
      top,
      behavior: reduced ? 'auto' : 'smooth',
    });
  }
}

export function scrollToTop(): void {
  if (typeof window === 'undefined') return;
  const reduced = prefersReducedMotion();
  if (lenisInstance && !reduced) {
    lenisInstance.scrollTo(0, { duration: 1.0 });
  } else {
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  }
}
