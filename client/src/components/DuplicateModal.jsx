import React from 'react';
import { AlertTriangle, MapPin, CheckCircle, ArrowRight, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge';

const DuplicateModal = ({
  isOpen,
  duplicates = [],
  onProceedAnyway,
  onCancel,
  category = ''
}) => {
  if (!isOpen || duplicates.length === 0) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
      <div className="bg-white rounded-2xl max-w-xl w-full border border-slate-200 shadow-2xl overflow-hidden animate-scale-up">
        {/* Header */}
        <div className="bg-amber-50 border-b border-amber-200/80 p-5 flex items-start justify-between">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-sm">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-amber-950">
                Possible Duplicate Report Detected
              </h3>
              <p className="text-xs text-amber-800 mt-0.5 leading-relaxed">
                We found <strong>{duplicates.length}</strong> open{' '}
                <strong>{category || 'civic'}</strong> report(s) nearby. To avoid redundant municipal work orders, please check if your issue is already listed below.
              </p>
            </div>
          </div>
          <button
            onClick={onCancel}
            className="text-amber-800/60 hover:text-amber-950 p-1 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Duplicate Candidate List */}
        <div className="p-5 max-h-80 overflow-y-auto space-y-3 bg-slate-50/50">
          {duplicates.map((item) => (
            <div
              key={item._id}
              className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs flex items-center gap-3.5 hover:border-slate-300 transition-colors"
            >
              <img
                src={item.imageUrl}
                alt={item.title}
                className="w-16 h-16 rounded-lg object-cover bg-slate-100 shrink-0"
                onError={(e) => {
                  e.target.src =
                    'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=800&auto=format&fit=crop&q=80';
                }}
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-mono text-[10px] font-bold bg-slate-100 text-slate-700 px-1.5 py-0.2 rounded border">
                    {item.reportCode}
                  </span>
                  <StatusBadge status={item.status} size="sm" />
                </div>
                <h4 className="text-xs font-bold text-slate-900 truncate">{item.title}</h4>
                <div className="flex items-center gap-1 text-[11px] text-slate-500 mt-1">
                  <MapPin className="w-3 h-3 text-primary shrink-0" />
                  <span className="truncate">{item.addressLabel}</span>
                </div>
              </div>

              <Link
                to={`/reports/${item._id}`}
                target="_blank"
                rel="noreferrer"
                className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold shrink-0 transition-colors inline-flex items-center gap-1"
              >
                <span>View</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          ))}
        </div>

        {/* Modal Actions */}
        <div className="p-4 bg-white border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-[11px] text-slate-500">
            If your problem is genuinely distinct, you may continue submitting.
          </p>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 sm:flex-initial px-4 py-2 border border-slate-300 text-slate-700 text-xs font-semibold rounded-lg hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={onProceedAnyway}
              className="btn-primary h-10 px-4 text-xs font-semibold"
            >
              Continue Submitting
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DuplicateModal;
