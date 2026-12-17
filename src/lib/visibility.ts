import { useEffect, useRef, useState } from 'react';
import { isTouchDevice, prefersReducedMotion } from './scroll';

type VisibilityListener = (isVisible: boolean) => void;

class SharedVisibilityObserver {
  private observer: IntersectionObserver | null = null;
  private listeners = new Map<Element, Set<VisibilityListener>>();

  private ensureObserver(): IntersectionObserver | null {
    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) return null;
    if (!this.observer) {
      this.observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            const set = this.listeners.get(entry.target);
            if (set) {
              const visible = entry.isIntersecting;
              set.forEach((cb) => cb(visible));
            }
          }
        },
        {
          rootMargin: '120px 0px 120px 0px',
          threshold: 0.01,
        }
      );
    }
    return this.observer;
  }

  observe(el: Element, cb: VisibilityListener): () => void {
    const obs = this.ensureObserver();
    if (!obs) {
      cb(true);
      return () => {};
    }
    let set = this.listeners.get(el);
    if (!set) {
      set = new Set();
      this.listeners.set(el, set);
      obs.observe(el);
    }
    set.add(cb);

    return () => {
      const current = this.listeners.get(el);
      if (!current) return;
      current.delete(cb);
      if (current.size === 0) {
        this.listeners.delete(el);
        obs.unobserve(el);
      }
    };
  }
}

export const sharedVisibilityObserver = new SharedVisibilityObserver();

export function useSectionVisible<T extends HTMLElement = HTMLElement>(
  initiallyVisible = false
): [React.RefObject<T | null>, boolean] {
  const ref = useRef<T | null>(null);
  const [isVisible, setIsVisible] = useState(initiallyVisible);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    return sharedVisibilityObserver.observe(node, setIsVisible);
  }, []);

  return [ref, isVisible];
}

export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() => prefersReducedMotion());

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return reduced;
}

export function useTouchDevice(): boolean {
  const [touch, setTouch] = useState(() => isTouchDevice());

  useEffect(() => {
    const mq = window.matchMedia('(pointer: coarse)');
    const onChange = () => setTouch(mq.matches || 'ontouchstart' in window);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return touch;
}
