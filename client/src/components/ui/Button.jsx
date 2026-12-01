import React from 'react';
import { motion } from 'framer-motion';

export const Button = ({
  children,
  variant = 'primary', // 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger'
  size = 'md',        // 'sm' (40px) | 'md' (48px) | 'lg' (48px)
  type = 'button',
  disabled = false,
  loading = false,
  icon: Icon,
  iconPosition = 'left',
  onClick,
  className = '',
  ...props
}) => {
  const baseStyles =
    'inline-flex items-center justify-center font-semibold rounded-[8px] transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-[#276EF1] focus:ring-offset-1 disabled:opacity-50 disabled:cursor-not-allowed select-none cursor-pointer';

  const sizeStyles = {
    sm: 'h-[40px] px-4 text-xs gap-1.5',
    md: 'h-[48px] px-5 text-sm gap-2',
    lg: 'h-[48px] px-6 text-base gap-2.5',
  };

  const variantStyles = {
    primary: 'bg-[#000000] hover:bg-[#1F1F1F] dark:bg-[#FFFFFF] dark:hover:bg-[#EAEAEA] text-white dark:text-[#000000]',
    secondary: 'bg-[#F3F3F3] hover:bg-[#E2E2E2] dark:bg-[#1C1C1C] dark:hover:bg-[#262626] text-[#000000] dark:text-[#FFFFFF]',
    outline: 'bg-transparent border border-[#000000] dark:border-[#FFFFFF] hover:bg-[#F3F3F3] dark:hover:bg-[#1F1F1F] text-[#000000] dark:text-[#FFFFFF]',
    ghost: 'bg-transparent text-[#545454] dark:text-[#A3A3A3] hover:text-[#000000] dark:hover:text-[#FFFFFF] hover:bg-[#F3F3F3] dark:hover:bg-[#1F1F1F]',
    danger: 'bg-[#E11900] hover:bg-[#C21500] text-white',
  };

  return (
    <motion.button
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      whileTap={disabled || loading ? undefined : { scale: 0.98 }}
      transition={{ duration: 0.1 }}
      className={`${baseStyles} ${sizeStyles[size] || sizeStyles.md} ${variantStyles[variant] || variantStyles.primary} ${className}`}
      {...props}
    >
      {loading ? (
        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-current" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
        </svg>
      ) : Icon && iconPosition === 'left' ? (
        <Icon className="w-4 h-4 shrink-0" />
      ) : null}

      <span>{children}</span>

      {!loading && Icon && iconPosition === 'right' && (
        <Icon className="w-4 h-4 shrink-0" />
      )}
    </motion.button>
  );
};

export default Button;
