import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useReducedMotion, useSectionVisible, useTouchDevice } from '../../lib/visibility';
import { useCart } from '../../store/cartStore';

interface AnimatedHeadlineProps {
  text: string;
  as?: 'h1' | 'h2' | 'h3' | 'h4';
  className?: string;
  highlightWords?: string[];
  delayMs?: number;
}

export const AnimatedHeadline: React.FC<AnimatedHeadlineProps> = ({
  text,
  as: Tag = 'h2',
  className = '',
  highlightWords = [],
  delayMs = 0,
}) => {
  const [ref, isVisible] = useSectionVisible<HTMLHeadingElement>(false);
  const reduced = useReducedMotion();
  const touch = useTouchDevice();
  const { preloaderDone } = useCart();
  const [hasEntered, setHasEntered] = useState(false);

  useEffect(() => {
    if (isVisible && (preloaderDone || reduced)) {
      setHasEntered(true);
    }
  }, [isVisible, preloaderDone, reduced]);

  const words = useMemo(() => text.split(' '), [text]);

  return (
    <Tag
      ref={ref}
      className={`font-display ${className}`}
      style={{ textWrap: 'balance' }}
      aria-label={text}
    >
      {words.map((word, wIdx) => {
        const isHighlighted = highlightWords.some(
          (hw) => hw.toLowerCase() === word.replace(/[^a-zA-Z0-9+]/g, '').toLowerCase()
        );

        if (touch || reduced) {
          return (
            <span
              key={`${word}-${wIdx}`}
              aria-hidden="true"
              className="inline-block mr-[0.22em]"
              style={{
                color: isHighlighted ? 'var(--ae-green)' : undefined,
                opacity: reduced || hasEntered ? 1 : 0,
                transform: reduced || hasEntered ? 'translate3d(0,0,0)' : 'translate3d(0,18px,0)',
                transition: reduced
                  ? 'none'
                  : `opacity 520ms var(--ease-out-expo) ${delayMs + wIdx * 55}ms, transform 520ms var(--ease-out-expo) ${delayMs + wIdx * 55}ms`,
              }}
            >
              {word}
            </span>
          );
        }

        return (
          <span key={`${word}-${wIdx}`} aria-hidden="true" className="inline-block mr-[0.22em] whitespace-nowrap">
            {word.split('').map((char, cIdx) => {
              const totalIdx = wIdx * 6 + cIdx;
              return (
                <span
                  key={`${char}-${cIdx}`}
                  className="inline-block origin-bottom"
                  style={{
                    color: isHighlighted ? 'var(--ae-green)' : undefined,
                    opacity: hasEntered ? 1 : 0,
                    transform: hasEntered
                      ? 'translate3d(0,0,0) scaleX(1)'
                      : 'translate3d(0,26px,0) scaleX(0.84)',
                    transition: `opacity 560ms var(--ease-out-expo) ${delayMs + totalIdx * 18}ms, transform 620ms var(--ease-out-expo) ${delayMs + totalIdx * 18}ms`,
                  }}
                >
                  {char}
                </span>
              );
            })}
          </span>
        );
      })}
    </Tag>
  );
};

interface AnimatedParagraphProps {
  text: string;
  className?: string;
  delayMs?: number;
}

export const AnimatedParagraph: React.FC<AnimatedParagraphProps> = ({
  text,
  className = '',
  delayMs = 80,
}) => {
  const [ref, isVisible] = useSectionVisible<HTMLParagraphElement>(false);
  const reduced = useReducedMotion();
  const { preloaderDone } = useCart();
  const [hasEntered, setHasEntered] = useState(false);

  useEffect(() => {
    if (isVisible && (preloaderDone || reduced)) {
      setHasEntered(true);
    }
  }, [isVisible, preloaderDone, reduced]);

  return (
    <p
      ref={ref}
      className={className}
      style={{
        opacity: reduced || hasEntered ? 1 : 0,
        transform: reduced || hasEntered ? 'translate3d(0,0,0)' : 'translate3d(0,14px,0)',
        transition: reduced
          ? 'none'
          : `opacity 600ms var(--ease-out-expo) ${delayMs}ms, transform 600ms var(--ease-out-expo) ${delayMs}ms`,
      }}
    >
      {text}
    </p>
  );
};

interface RollingLabelProps {
  text: string;
  className?: string;
  hoverColor?: string;
}

export const RollingLabel: React.FC<RollingLabelProps> = ({
  text,
  className = '',
  hoverColor = 'var(--ae-green)',
}) => {
  const reduced = useReducedMotion();
  const touch = useTouchDevice();

  if (reduced || touch) {
    return <span className={`whitespace-nowrap ${className}`}>{text}</span>;
  }

  return (
    <span className={`relative inline-block overflow-hidden align-middle whitespace-nowrap group/roll ${className}`}>
      <span className="block transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/roll:-translate-y-full">
        {text}
      </span>
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-full block transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/roll:-translate-y-full"
        style={{ color: hoverColor }}
      >
        {text}
      </span>
    </span>
  );
};

interface OdometerNumberProps {
  value: number;
  prefix?: string;
  suffix?: string;
  formatIndian?: boolean;
  className?: string;
  highlightOnChange?: boolean;
}

export const OdometerNumber: React.FC<OdometerNumberProps> = ({
  value,
  prefix = '',
  suffix = '',
  formatIndian = true,
  className = '',
  highlightOnChange = true,
}) => {
  const [ref, isVisible] = useSectionVisible<HTMLSpanElement>(true);
  const reduced = useReducedMotion();
  const [displayVal, setDisplayVal] = useState(value);
  const [flash, setFlash] = useState(false);
  const prevRef = useRef(value);

  useEffect(() => {
    if (reduced) {
      setDisplayVal(value);
      prevRef.current = value;
      return;
    }

    if (!isVisible) return;

    const start = prevRef.current;
    const end = value;
    if (start === end) {
      setDisplayVal(end);
      return;
    }

    if (highlightOnChange) {
      setFlash(true);
    }

    const duration = 540;
    const t0 = performance.now();
    let rafId = 0;

    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplayVal(Math.round(start + (end - start) * eased));
      if (p < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        prevRef.current = end;
        setFlash(false);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [value, isVisible, reduced, highlightOnChange]);

  const formatted = formatIndian
    ? new Intl.NumberFormat('en-IN').format(displayVal)
    : String(displayVal);

  return (
    <span
      ref={ref}
      className={`font-mono-tabular inline-block transition-colors duration-300 ${className}`}
      style={{ color: flash ? 'var(--ae-green)' : undefined }}
    >
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
};
