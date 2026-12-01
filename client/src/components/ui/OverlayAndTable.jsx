import React, { useEffect } from 'react';

export const Modal = ({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  maxWidth = 'max-w-md',
  footer,
}) => {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) onClose?.();
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 transition-opacity"
        onClick={onClose}
      />

      {/* Modal Dialog */}
      <div
        className={`relative w-full ${maxWidth} bg-white dark:bg-[#141414] rounded-[16px] border border-[#E2E2E2] dark:border-[#262626] shadow-xl overflow-hidden z-10 animate-in zoom-in-95 duration-150`}
      >
        {/* Header */}
        {(title || subtitle) && (
          <div className="flex items-center justify-between p-6 pb-4 border-b border-[#E2E2E2] dark:border-[#262626]">
            <div>
              {title && <h3 className="text-base font-bold text-[#000000] dark:text-[#FFFFFF]">{title}</h3>}
              {subtitle && <p className="text-xs text-[#545454] dark:text-[#A3A3A3] mt-0.5">{subtitle}</p>}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="text-[#545454] hover:text-[#000000] dark:text-[#A3A3A3] dark:hover:text-[#FFFFFF] p-1.5 rounded-[8px] hover:bg-[#F3F3F3] dark:hover:bg-[#1F1F1F] transition-colors cursor-pointer"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        )}

        {/* Body */}
        <div className="p-6 max-h-[calc(100vh-200px)] overflow-y-auto">{children}</div>

        {/* Footer */}
        {footer && (
          <div className="flex items-center justify-end gap-3 p-4 px-6 border-t border-[#E2E2E2] bg-[#F6F6F6]">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

export const Drawer = ({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  width = 'max-w-md',
  footer,
}) => {
  useEffect(() => {
    if (isOpen) document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = 'unset'; };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 transition-opacity"
        onClick={onClose}
      />

      {/* Drawer Panel */}
      <div
        className={`relative w-full ${width} bg-white dark:bg-[#141414] h-full border-l border-[#E2E2E2] dark:border-[#262626] shadow-2xl flex flex-col z-10 animate-in slide-in-from-right duration-200`}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-[#E2E2E2] dark:border-[#262626]">
          <div>
            {title && <h3 className="text-base font-bold text-[#000000] dark:text-[#FFFFFF]">{title}</h3>}
            {subtitle && <p className="text-xs text-[#545454] dark:text-[#A3A3A3] mt-0.5">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-[#545454] hover:text-[#000000] dark:text-[#A3A3A3] dark:hover:text-[#FFFFFF] p-1.5 rounded-[8px] hover:bg-[#F3F3F3] dark:hover:bg-[#1F1F1F] cursor-pointer"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5">{children}</div>

        {/* Footer */}
        {footer && (
          <div className="p-4 px-5 border-t border-[#E2E2E2] bg-[#F6F6F6] flex items-center justify-end gap-3">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

export const Table = ({ headers = [], children, className = '' }) => {
  return (
    <div className={`w-full overflow-x-auto rounded-[12px] border border-[#E2E2E2] bg-white ${className}`}>
      <table className="w-full text-left text-sm text-[#000000] border-collapse">
        {headers.length > 0 && (
          <thead className="bg-[#F3F3F3] text-xs font-semibold text-[#545454] border-b border-[#E2E2E2] uppercase tracking-wider">
            <tr>
              {headers.map((h, idx) => (
                <th key={idx} className="px-5 py-3.5">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
        )}
        <tbody className="divide-y divide-[#E2E2E2]">{children}</tbody>
      </table>
    </div>
  );
};

export const Tabs = ({ tabs = [], activeTab, onChange, className = '' }) => {
  return (
    <div className={`flex border-b border-[#E2E2E2] gap-1 ${className}`}>
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-semibold border-b-2 -mb-[2px] transition-colors cursor-pointer ${
              isActive
                ? 'border-[#000000] text-[#000000]'
                : 'border-transparent text-[#545454] hover:text-[#000000] hover:border-[#E2E2E2]'
            }`}
          >
            {tab.icon && <tab.icon className="w-4 h-4" />}
            <span>{tab.label}</span>
            {tab.count !== undefined && (
              <span
                className={`ml-1 text-xs px-2 py-0.5 rounded-full ${
                  isActive ? 'bg-[#F3F3F3] text-[#000000]' : 'bg-[#EEEEEE] text-[#545454]'
                }`}
              >
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};
