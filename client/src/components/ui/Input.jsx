import React from 'react';

export const Input = ({
  label,
  error,
  helper,
  icon: Icon,
  className = '',
  required = false,
  id,
  ...props
}) => {
  const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

  return (
    <div className="w-full space-y-1.5 text-left">
      {label && (
        <label htmlFor={inputId} className="block text-xs font-semibold text-[#0F172A] uppercase tracking-wider">
          {label} {required && <span className="text-[#DC2626] normal-case">*</span>}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#64748B]">
            <Icon className="w-4 h-4" />
          </div>
        )}
        <input
          id={inputId}
          className={`w-full h-11 ${Icon ? 'pl-10' : 'pl-4'} pr-4 text-sm text-[#0F172A] bg-white border rounded-[12px] transition-all outline-none placeholder:text-[#94A3B8] disabled:bg-[#F8FAFC] disabled:cursor-not-allowed ${
            error
              ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-2 focus:ring-[#FEE2E2]'
              : 'border-[#E2E8F0] focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#EFF6FF]'
          } ${className}`}
          {...props}
        />
      </div>
      {error && <p className="text-xs text-[#DC2626] font-medium">{error}</p>}
      {helper && !error && <p className="text-xs text-[#64748B]">{helper}</p>}
    </div>
  );
};

export const Select = ({
  label,
  error,
  helper,
  options = [],
  children,
  className = '',
  required = false,
  id,
  ...props
}) => {
  const selectId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

  return (
    <div className="w-full space-y-1.5 text-left">
      {label && (
        <label htmlFor={selectId} className="block text-xs font-semibold text-[#0F172A] uppercase tracking-wider">
          {label} {required && <span className="text-[#DC2626] normal-case">*</span>}
        </label>
      )}
      <div className="relative">
        <select
          id={selectId}
          className={`w-full h-11 px-4 pr-10 text-sm text-[#0F172A] bg-white border rounded-[12px] transition-all outline-none appearance-none disabled:bg-[#F8FAFC] disabled:cursor-not-allowed ${
            error
              ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-2 focus:ring-[#FEE2E2]'
              : 'border-[#E2E8F0] focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#EFF6FF]'
          } ${className}`}
          {...props}
        >
          {children ||
            options.map((opt) => {
              const val = typeof opt === 'object' ? opt.value : opt;
              const lbl = typeof opt === 'object' ? opt.label : opt;
              return (
                <option key={val} value={val}>
                  {lbl}
                </option>
              );
            })}
        </select>
        <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-[#64748B]">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>
      {error && <p className="text-xs text-[#DC2626] font-medium">{error}</p>}
      {helper && !error && <p className="text-xs text-[#64748B]">{helper}</p>}
    </div>
  );
};

export const Textarea = ({
  label,
  error,
  helper,
  className = '',
  required = false,
  rows = 4,
  id,
  ...props
}) => {
  const textareaId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

  return (
    <div className="w-full space-y-1.5 text-left">
      {label && (
        <label htmlFor={textareaId} className="block text-xs font-semibold text-[#0F172A] uppercase tracking-wider">
          {label} {required && <span className="text-[#DC2626] normal-case">*</span>}
        </label>
      )}
      <textarea
        id={textareaId}
        rows={rows}
        className={`w-full p-3.5 text-sm text-[#0F172A] bg-white border rounded-[12px] transition-all outline-none resize-y placeholder:text-[#94A3B8] disabled:bg-[#F8FAFC] disabled:cursor-not-allowed ${
          error
            ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-2 focus:ring-[#FEE2E2]'
            : 'border-[#E2E8F0] focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#EFF6FF]'
        } ${className}`}
        {...props}
      />
      {error && <p className="text-xs text-[#DC2626] font-medium">{error}</p>}
      {helper && !error && <p className="text-xs text-[#64748B]">{helper}</p>}
    </div>
  );
};
