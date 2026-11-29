import React from 'react';
import {
  Clock,
  CheckCircle2,
  Search,
  Wrench,
  XCircle,
  Shield,
  User,
  Check
} from 'lucide-react';
import { STATUS_STYLES } from '../utils/constants';

const TimelineView = ({ statusUpdates = [], currentStatus = 'Submitted' }) => {
  const getIcon = (status) => {
    switch (status) {
      case 'Submitted':
        return <Clock className="w-4 h-4 text-slate-600" />;
      case 'Under Review':
        return <Search className="w-4 h-4 text-blue-600" />;
      case 'Verified':
        return <Check className="w-4 h-4 text-indigo-600" />;
      case 'In Progress':
        return <Wrench className="w-4 h-4 text-amber-600" />;
      case 'Resolved':
        return <CheckCircle2 className="w-4 h-4 text-emerald-600" />;
      case 'Rejected':
        return <XCircle className="w-4 h-4 text-rose-600" />;
      default:
        return <Clock className="w-4 h-4 text-slate-600" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="relative pl-6 before:absolute before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
        {statusUpdates.map((update, idx) => {
          const isLatest = idx === statusUpdates.length - 1;
          const statusStyle = STATUS_STYLES[update.status] || STATUS_STYLES.Submitted;

          const dateStr = new Date(update.createdAt).toLocaleString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          });

          return (
            <div key={update._id || idx} className="relative mb-6 last:mb-0 group">
              {/* Dot Icon */}
              <div
                className={`absolute -left-6 top-0 w-6 h-6 rounded-full border-2 bg-white flex items-center justify-center shadow-xs transition-transform ${
                  isLatest
                    ? 'border-primary ring-4 ring-blue-50'
                    : 'border-slate-300'
                }`}
              >
                {getIcon(update.status)}
              </div>

              {/* Card Body */}
              <div
                className="p-4 rounded-xl border bg-white border-slate-200"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-xs font-bold px-2 py-0.5 rounded-md border ${statusStyle.badge}`}
                    >
                      {update.status}
                    </span>
                    {update.visibility === 'internal' && (
                      <span className="text-[10px] font-semibold uppercase tracking-wider bg-purple-100 text-purple-700 px-1.5 py-0.2 rounded border border-purple-200">
                        Internal Admin Note
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-slate-400 font-mono">{dateStr}</span>
                </div>

                <p className="text-sm text-slate-700 leading-relaxed font-normal">
                  {update.note}
                </p>

                {update.updatedBy && (
                  <div className="mt-2 pt-2 border-t border-slate-100/80 flex items-center gap-1.5 text-xs text-slate-500">
                    {update.updatedBy.role === 'admin' ? (
                      <Shield className="w-3.5 h-3.5 text-teal-600" />
                    ) : (
                      <User className="w-3.5 h-3.5 text-slate-400" />
                    )}
                    <span>
                      Updated by{' '}
                      <strong className="text-slate-700">
                        {update.updatedBy.name || 'Municipal Officer'}
                      </strong>
                      {update.updatedBy.role && (
                        <span className="text-[11px] text-slate-400 ml-1">
                          ({update.updatedBy.role})
                        </span>
                      )}
                    </span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default TimelineView;
