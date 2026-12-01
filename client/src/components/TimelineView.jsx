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

const TimelineView = ({ statusUpdates = [] }) => {
  const getIcon = (status) => {
    switch (status) {
      case 'Submitted':
        return <Clock className="w-4 h-4 text-[#545454]" />;
      case 'Under Review':
        return <Search className="w-4 h-4 text-[#276EF1]" />;
      case 'Verified':
        return <Check className="w-4 h-4 text-[#276EF1]" />;
      case 'In Progress':
        return <Wrench className="w-4 h-4 text-[#B76E00]" />;
      case 'Resolved':
        return <CheckCircle2 className="w-4 h-4 text-[#05944F]" />;
      case 'Rejected':
        return <XCircle className="w-4 h-4 text-[#E11900]" />;
      default:
        return <Clock className="w-4 h-4 text-[#545454]" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="relative pl-6 before:absolute before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-[#E2E2E2] dark:before:bg-[#262626]">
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
            <div key={update._id || idx} className="relative mb-6 last:mb-0">
              <div
                className={`absolute -left-6 top-0 w-6 h-6 rounded-full border-2 bg-white dark:bg-[#141414] flex items-center justify-center ${
                  isLatest
                    ? 'border-[#000000] dark:border-[#FFFFFF] ring-4 ring-[#F3F3F3] dark:ring-[#262626]'
                    : 'border-[#E2E2E2] dark:border-[#333333]'
                }`}
              >
                {getIcon(update.status)}
              </div>

              <div className="p-4 rounded-[12px] border bg-white dark:bg-[#141414] border-[#E2E2E2] dark:border-[#262626]">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${statusStyle.badge}`}
                    >
                      {update.status}
                    </span>
                    {update.visibility === 'internal' && (
                      <span className="text-xs font-semibold uppercase tracking-wider bg-[#F3F3F3] text-[#545454] px-2 py-0.5 rounded border border-[#E2E2E2]">
                        Internal Note
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-[#545454] font-mono">{dateStr}</span>
                </div>

                <p className="text-sm text-[#000000] dark:text-[#FFFFFF] leading-relaxed font-normal">
                  {update.note}
                </p>

                {update.updatedBy && (
                  <div className="mt-2 pt-2 border-t border-[#E2E2E2] dark:border-[#262626] flex items-center gap-1.5 text-xs text-[#545454]">
                    {update.updatedBy.role === 'admin' ? (
                      <Shield className="w-3.5 h-3.5 text-[#000000] dark:text-[#FFFFFF]" />
                    ) : (
                      <User className="w-3.5 h-3.5 text-[#545454]" />
                    )}
                    <span>
                      Updated by{' '}
                      <strong className="text-[#000000] dark:text-[#FFFFFF]">
                        {update.updatedBy.name || 'Officer'}
                      </strong>
                      {update.updatedBy.role && (
                        <span className="text-xs text-[#545454] ml-1 capitalize">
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
