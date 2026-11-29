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
    <div className="bg-white p-8 sm:p-12 rounded-2xl border border-slate-200/90 shadow-card text-center space-y-3 max-w-md mx-auto">
      <div className="w-12 h-12 rounded-2xl bg-blue-50 text-[#1D4ED8] flex items-center justify-center mx-auto">
        <Icon className="w-6 h-6" />
      </div>
      <h3 className="text-base font-bold text-[#0F2A5C]">{title}</h3>
      <p className="text-xs text-slate-500 leading-relaxed">{description}</p>

      {(actionLabel && (actionLink || onAction)) && (
        <div className="pt-2">
          {actionLink ? (
            <Link
              to={actionLink}
              className="btn-primary h-10 px-4 text-xs rounded-xl shadow-xs inline-flex items-center gap-1.5"
            >
              {actionLabel}
            </Link>
          ) : (
            <button
              onClick={onAction}
              className="btn-primary h-10 px-4 text-xs rounded-xl shadow-xs inline-flex items-center gap-1.5"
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
    <div className="bg-white p-8 rounded-2xl border border-rose-200 text-center space-y-3 max-w-md mx-auto shadow-card">
      <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
        <AlertCircle className="w-6 h-6" />
      </div>
      <h3 className="text-base font-bold text-slate-900">Unable to load data</h3>
      <p className="text-xs text-slate-500 leading-relaxed">{message}</p>
      {onRetry && (
        <div className="pt-2">
          <button
            onClick={onRetry}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold shadow-xs"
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