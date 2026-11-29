import React from 'react';
import { Button } from './Button';

export const EmptyState = ({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
  className = '',
}) => {
  return (
    <div
      className={`flex flex-col items-center justify-center p-8 text-center bg-white border border-[#E2E8F0] rounded-[16px] ${className}`}
    >
      <div className="w-12 h-12 mb-3.5 flex items-center justify-center rounded-full bg-[#EFF6FF] text-[#1D4ED8]">
        {Icon ? (
          <Icon className="w-6 h-6" />
        ) : (
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
          </svg>
        )}
      </div>
      <h4 className="text-base font-bold text-[#0F172A] mb-1">{title}</h4>
      {description && <p className="text-sm text-[#64748B] max-w-sm mb-5">{description}</p>}
      {actionLabel && onAction && (
        <Button variant="primary" size="md" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
};

export const Skeleton = ({
  className = '',
  variant = 'text', // 'text' | 'card' | 'circle'
}) => {
  const variantStyles = {
    text: 'h-4 w-full rounded-[6px]',
    card: 'h-32 w-full rounded-[16px]',
    circle: 'w-10 h-10 rounded-full',
  };

  return (
    <div
      className={`animate-pulse bg-[#E2E8F0] ${variantStyles[variant] || ''} ${className}`}
    />
  );
};

export const Avatar = ({
  name = 'User',
  src,
  size = 'md', // 'sm' | 'md' | 'lg'
  role,
  className = '',
}) => {
  const sizeMap = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-12 h-12 text-base',
  };

  const initials = name
    ?.split(' ')
    ?.map((n) => n[0])
    ?.join('')
    ?.toUpperCase()
    ?.slice(0, 2) || 'CL';

  return (
    <div className={`relative inline-flex items-center justify-center shrink-0 ${className}`}>
      {src ? (
        <img
          src={src}
          alt={name}
          className={`${sizeMap[size] || sizeMap.md} rounded-full object-cover border border-[#E2E8F0]`}
        />
      ) : (
        <div
          className={`${sizeMap[size] || sizeMap.md} rounded-full bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE] font-bold flex items-center justify-center select-none`}
        >
          {initials}
        </div>
      )}
      {role && (
        <span
          title={role}
          className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-[#16A34A] border-2 border-white rounded-full"
        />
      )}
    </div>
  );
};

export const Stepper = ({ steps = [], currentStep = 1, onStepClick }) => {
  return (
    <div className="w-full">
      <div className="flex items-center justify-between">
        {steps.map((step, idx) => {
          const stepNum = idx + 1;
          const isDone = currentStep > stepNum;
          const isCurrent = currentStep === stepNum;

          return (
            <React.Fragment key={step.id || stepNum}>
              <div
                onClick={() => isDone && onStepClick?.(stepNum)}
                className={`flex items-center gap-2.5 ${isDone ? 'cursor-pointer' : ''}`}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                    isDone
                      ? 'bg-[#1D4ED8] text-white shadow-xs'
                      : isCurrent
                      ? 'bg-[#EFF6FF] text-[#1D4ED8] border-2 border-[#1D4ED8] ring-4 ring-[#EFF6FF]'
                      : 'bg-[#F1F5F9] text-[#64748B] border border-[#E2E8F0]'
                  }`}
                >
                  {isDone ? (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    stepNum
                  )}
                </div>
                <div className="hidden sm:block text-left">
                  <p
                    className={`text-xs font-semibold ${
                      isCurrent ? 'text-[#1D4ED8]' : isDone ? 'text-[#0F172A]' : 'text-[#64748B]'
                    }`}
                  >
                    {step.title}
                  </p>
                  {step.subtitle && (
                    <p className="text-[11px] text-[#64748B]">{step.subtitle}</p>
                  )}
                </div>
              </div>

              {idx < steps.length - 1 && (
                <div
                  className={`flex-1 mx-3 h-0.5 transition-colors ${
                    stepNum < currentStep ? 'bg-[#1D4ED8]' : 'bg-[#E2E8F0]'
                  }`}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};
