import React, { useRef, useState } from 'react';
import { useReducedMotion, useTouchDevice } from '../../lib/visibility';
import { RollingLabel } from './AnimatedTypography';

type AtherButtonVariant = 'primary' | 'outline' | 'dark' | 'icon';

interface AtherButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: AtherButtonVariant;
  label?: string;
  icon?: React.ReactNode;
  magnetic?: boolean;
}

export const AtherButton: React.FC<AtherButtonProps> = ({
  variant = 'primary',
  label,
  icon,
  magnetic = true,
  className = '',
  children,
  onClick,
  ...rest
}) => {
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const reduced = useReducedMotion();
  const touch = useTouchDevice();
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [ripple, setRipple] = useState<{ x: number; y: number; key: number } | null>(null);

  const enableMagnetic = magnetic && !reduced && !touch;

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!enableMagnetic || !btnRef.current) return;
    const rect = btnRef.current.getBoundingClientRect();
    const dx = ((e.clientX - rect.left) / rect.width - 0.5) * 10;
    const dy = ((e.clientY - rect.top) / rect.height - 0.5) * 8;
    setOffset({ x: dx, y: dy });
  };

  const handleMouseLeave = () => {
    if (offset.x !== 0 || offset.y !== 0) {
      setOffset({ x: 0, y: 0 });
    }
  };

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!reduced && btnRef.current) {
      const rect = btnRef.current.getBoundingClientRect();
      setRipple({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        key: Date.now(),
      });
    }
    onClick?.(e);
  };

  const variantClasses: Record<AtherButtonVariant, string> = {
    primary:
      'bg-[#B5E61D] text-[#101113] hover:bg-[#C7F000] font-semibold px-6 py-3 min-h-[44px] rounded-[4px]',
    outline:
      'border border-[#F7F7F2]/35 text-[#F7F7F2] hover:border-[#B5E61D] hover:text-[#B5E61D] font-medium px-6 py-3 min-h-[44px] rounded-[4px]',
    dark:
      'bg-[#1B1D20] text-[#F7F7F2] border border-[#F7F7F2]/12 hover:border-[#B5E61D]/60 hover:text-[#B5E61D] font-medium px-6 py-3 min-h-[44px] rounded-[4px]',
    icon:
      'w-11 h-11 rounded-full border border-[#F7F7F2]/20 bg-[#1B1D20] text-[#F7F7F2] hover:border-[#B5E61D] hover:text-[#B5E61D] flex items-center justify-center p-0',
  };

  const hoverRollColor = variant === 'primary' ? '#101113' : '#B5E61D';

  return (
    <button
      ref={btnRef}
      type="button"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={handleClick}
      className={`relative inline-flex items-center justify-center gap-2.5 overflow-hidden text-sm tracking-wide whitespace-nowrap shrink-0 cursor-pointer select-none active:scale-[0.97] transition-[background-color,border-color,color,transform] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] disabled:opacity-45 disabled:cursor-not-allowed ${variantClasses[variant]} ${className}`}
      style={{
        transform:
          enableMagnetic && (offset.x !== 0 || offset.y !== 0)
            ? `translate3d(${offset.x}px, ${offset.y}px, 0)`
            : undefined,
      }}
      {...rest}
    >
      {ripple && (
        <span
          key={ripple.key}
          aria-hidden="true"
          className="pointer-events-none absolute rounded-full bg-white/30 animate-ping"
          style={{
            width: 24,
            height: 24,
            left: ripple.x - 12,
            top: ripple.y - 12,
            animationDuration: '450ms',
            animationIterationCount: 1,
          }}
        />
      )}
      {label ? <RollingLabel text={label} hoverColor={hoverRollColor} /> : children}
      {icon && <span className="inline-flex items-center shrink-0">{icon}</span>}
    </button>
  );
};
