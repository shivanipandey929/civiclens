import React from 'react';
import { FileQuestion, AlertCircle, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';

export const EmptyState = ({
  icon: Icon = FileQuestion,
  title = 'No reports found',
  description = 'There are no active records matching your criteria.',
  actionLabel = null,
  actionLink = null,
  onAction = null
}) => {
  return (
    <div className="bg-white p-8 sm:p-12 rounded-[12px] border border-[#E2E2E2] shadow-xs text-center space-y-3 max-w-md mx-auto">
      <div className="w-12 h-12 rounded-[12px] bg-[#F3F3F3] text-[#000000] flex items-center justify-center mx-auto">
        <Icon className="w-6 h-6" />
      </div>
      <h3 className="text-base font-bold text-[#000000]">{title}</h3>
      <p className="text-xs text-[#545454] leading-relaxed">{description}</p>

      {actionLabel && (actionLink || onAction) && (
        <div className="pt-2">
          {actionLink ? (
            <Link
              to={actionLink}
              className="h-10 px-4 text-xs font-semibold rounded-[8px] bg-[#000000] hover:bg-[#1F1F1F] text-white inline-flex items-center gap-1.5 transition-colors"
            >
              {actionLabel}
            </Link>
          ) : (
            <button
              onClick={onAction}
              className="h-10 px-4 text-xs font-semibold rounded-[8px] bg-[#000000] hover:bg-[#1F1F1F] text-white inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              {actionLabel}
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export const ErrorState = ({
  message = 'An unexpected error occurred while loading data.',
  onRetry = null
}) => {
  return (
    <div className="bg-white p-8 rounded-[12px] border border-[#E2E2E2] text-center space-y-3 max-w-md mx-auto shadow-xs">
      <div className="w-12 h-12 rounded-[12px] bg-[#FDECEA] text-[#E11900] flex items-center justify-center mx-auto">
        <AlertCircle className="w-6 h-6" />
      </div>
      <h3 className="text-base font-bold text-[#000000]">Unable to load data</h3>
      <p className="text-xs text-[#545454] leading-relaxed">{message}</p>
      {onRetry && (
        <div className="pt-2">
          <button
            onClick={onRetry}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[8px] bg-[#000000] hover:bg-[#1F1F1F] text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Retry</span>
          </button>
        </div>
      )}
    </div>
  );
};

export default EmptyState;
