import React from 'react';
import { motion } from 'framer-motion';

export const Chip = ({
  label,
  selected = false,
  onClick,
  icon: Icon,
  count,
  className = '',
  disabled = false,
  ...props
}) => {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-[8px] border transition-all cursor-pointer select-none ${
        selected
          ? 'bg-[#000000] text-white border-[#000000]'
          : 'bg-[#F3F3F3] text-[#545454] border-transparent hover:text-[#000000]'
      } ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}
      {...props}
    >
      {Icon && <Icon className={`w-3.5 h-3.5 ${selected ? 'text-white' : 'text-[#545454]'}`} />}
      <span>{label}</span>
      {count !== undefined && (
        <span
          className={`ml-1 px-1.5 py-0.5 text-xs font-bold rounded-full leading-none ${
            selected ? 'bg-white text-[#000000]' : 'bg-[#E2E2E2] text-[#545454]'
          }`}
        >
          {count}
        </span>
      )}
    </button>
  );
};

export const Badge = ({
  children,
  variant = 'default',
  size = 'md',
  dot = true,
  className = '',
}) => {
  const variantStyles = {
    submitted: { bg: 'bg-[#EEEEEE]', text: 'text-[#545454]', dot: 'bg-[#545454]' },
    underreview: { bg: 'bg-[#EEEEEE]', text: 'text-[#545454]', dot: 'bg-[#545454]' },
    verified: { bg: 'bg-[#E8F0FE]', text: 'text-[#276EF1]', dot: 'bg-[#276EF1]' },
    inprogress: { bg: 'bg-[#FFF3D6]', text: 'text-[#B76E00]', dot: 'bg-[#B76E00]' },
    in_progress: { bg: 'bg-[#FFF3D6]', text: 'text-[#B76E00]', dot: 'bg-[#B76E00]' },
    resolved: { bg: 'bg-[#DFF5E8]', text: 'text-[#05944F]', dot: 'bg-[#05944F]' },
    rejected: { bg: 'bg-[#FDECEA]', text: 'text-[#E11900]', dot: 'bg-[#E11900]' },
    closed: { bg: 'bg-[#EEEEEE]', text: 'text-[#545454]', dot: 'bg-[#545454]' },

    low: { bg: 'bg-[#EEEEEE]', text: 'text-[#545454]', dot: 'bg-[#545454]' },
    medium: { bg: 'bg-[#FFF3D6]', text: 'text-[#B76E00]', dot: 'bg-[#B76E00]' },
    high: { bg: 'bg-[#FDECEA]', text: 'text-[#E11900]', dot: 'bg-[#E11900]' },
    critical: { bg: 'bg-[#FDECEA]', text: 'text-[#E11900]', dot: 'bg-[#E11900]' },

    default: { bg: 'bg-[#EEEEEE]', text: 'text-[#000000]', dot: 'bg-[#545454]' },
  };

  const key = variant?.toString()?.toLowerCase?.().replace(/[\s-]/g, '') || 'default';
  const current = variantStyles[key] || variantStyles.default;

  const sizeStyles = {
    sm: 'text-xs px-2 py-0.5 gap-1.5',
    md: 'text-xs px-2.5 py-1 gap-1.5',
  };

  return (
    <span
      className={`inline-flex items-center font-medium rounded-full ${current.bg} ${current.text} ${sizeStyles[size]} ${className}`}
    >
      {dot && <span className={`w-1.5 h-1.5 rounded-full ${current.dot} shrink-0`} />}
      <span>{children}</span>
    </span>
  );
};

export const Card = ({
  children,
  className = '',
  padding = 'p-6',
  hover = false,
  onClick,
  ...props
}) => {
  return (
    <motion.div
      onClick={onClick}
      whileHover={hover ? { y: -2 } : undefined}
      transition={{ duration: 0.15, ease: 'easeOut' }}
      className={`bg-white dark:bg-[#141414] border border-[#E2E2E2] dark:border-[#262626] rounded-[12px] shadow-[0_1px_2px_rgba(0,0,0,0.03)] ${padding} ${
        hover ? 'transition-all duration-150 hover:border-[#000000] dark:hover:border-[#FFFFFF] hover:shadow-md cursor-pointer' : ''
      } ${className}`}
      {...props}
    >
      {children}
    </motion.div>
  );
};
