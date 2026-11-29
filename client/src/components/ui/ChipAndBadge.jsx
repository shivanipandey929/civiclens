import React from 'react';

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
      className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-[12px] border transition-all cursor-pointer select-none ${
        selected
          ? 'bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE] shadow-xs ring-1 ring-[#BFDBFE]'
          : 'bg-white text-[#64748B] border-[#E2E8F0] hover:border-[#CBD5E1] hover:text-[#0F172A]'
      } ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}
      {...props}
    >
      {Icon && <Icon className={`w-3.5 h-3.5 ${selected ? 'text-[#1D4ED8]' : 'text-[#64748B]'}`} />}
      <span>{label}</span>
      {count !== undefined && (
        <span
          className={`ml-1 px-1.5 py-0.5 text-[10px] font-bold rounded-full ${
            selected ? 'bg-[#1D4ED8] text-white' : 'bg-[#F1F5F9] text-[#64748B]'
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
  variant = 'default', // 'submitted' | 'verified' | 'inProgress' | 'resolved' | 'low' | 'medium' | 'high' | 'critical' | 'default'
  size = 'md',        // 'sm' | 'md'
  dot = true,
  className = '',
}) => {
  const variantStyles = {
    // Status Badges (as specified: Submitted #64748B on #F1F5F9, Verified #2563EB on #DBEAFE, In Progress #D97706 on #FEF3C7, Resolved #16A34A on #DCFCE7)
    submitted: { bg: 'bg-[#F1F5F9]', text: 'text-[#64748B]', dot: 'bg-[#64748B]' },
    verified: { bg: 'bg-[#DBEAFE]', text: 'text-[#2563EB]', dot: 'bg-[#2563EB]' },
    inProgress: { bg: 'bg-[#FEF3C7]', text: 'text-[#D97706]', dot: 'bg-[#D97706]' },
    resolved: { bg: 'bg-[#DCFCE7]', text: 'text-[#16A34A]', dot: 'bg-[#16A34A]' },

    // Severity Badges (Low grey, Medium amber, High orange, Critical red)
    low: { bg: 'bg-[#F1F5F9]', text: 'text-[#64748B]', dot: 'bg-[#64748B]' },
    medium: { bg: 'bg-[#FEF3C7]', text: 'text-[#D97706]', dot: 'bg-[#D97706]' },
    high: { bg: 'bg-[#FFEDD5]', text: 'text-[#EA580C]', dot: 'bg-[#EA580C]' },
    critical: { bg: 'bg-[#FEE2E2]', text: 'text-[#DC2626]', dot: 'bg-[#DC2626]' },

    default: { bg: 'bg-[#F1F5F9]', text: 'text-[#0F172A]', dot: 'bg-[#64748B]' },
  };

  // Normalise status names (e.g. 'In Progress' -> 'inProgress')
  const key = variant?.toLowerCase?.().includes('progress')
    ? 'inProgress'
    : variant?.toLowerCase?.() || 'default';
  
  const current = variantStyles[key] || variantStyles.default;

  const sizeStyles = {
    sm: 'text-[11px] px-2 py-0.5 gap-1.5',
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
    <div
      onClick={onClick}
      className={`bg-white border border-[#E2E8F0] rounded-[16px] shadow-sm ${padding} ${
        hover ? 'transition-all duration-200 hover:shadow-md hover:border-[#CBD5E1] cursor-pointer' : ''
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};
