import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import StatusBadge from './StatusBadge';
import PriorityBadge from './PriorityBadge';
import {
  MapPin,
  ArrowRight,
  AlertTriangle,
  Droplets,
  Lightbulb,
  Trash2,
  Waves,
  Wrench,
  ThumbsUp
} from 'lucide-react';

const getCategoryIcon = (category) => {
  switch (category) {
    case 'Potholes':
      return AlertTriangle;
    case 'Water Leakage':
      return Droplets;
    case 'Damaged Streetlights':
      return Lightbulb;
    case 'Garbage Accumulation':
      return Trash2;
    case 'Drainage Issues':
      return Waves;
    default:
      return Wrench;
  }
};

const ReportCard = ({ report, isSelected = false, onClick }) => {
  const [imageError, setImageError] = useState(false);
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  const CategoryIcon = getCategoryIcon(report.category);

  const isDashboardContext = location.pathname.startsWith('/app') || isAuthenticated;
  const detailUrl = isDashboardContext ? `/app/reports/${report._id}` : `/reports/${report._id}`;

  const hasPhoto = Boolean(report.imageUrl) && !imageError;
  const upvoteCount = report.upvoteCount || report.upvotes?.length || 0;

  return (
    <div
      id={`report-card-${report._id}`}
      onClick={onClick}
      className={`bg-white dark:bg-[#141414] rounded-[16px] border transition-all duration-150 overflow-hidden flex flex-col justify-between ${
        isSelected
          ? 'border-[#000000] dark:border-[#FFFFFF] ring-2 ring-[#E2E2E2] dark:ring-[#333333] shadow-md'
          : 'border-[#E2E2E2] dark:border-[#222222] hover:border-[#CCCCCC] dark:hover:border-[#444444] hover:shadow-xs'
      }`}
    >
      {/* Photo Header or Category Placeholder */}
      <div className="h-40 w-full bg-[#F6F6F6] dark:bg-[#1E1E1E] border-b border-[#E2E2E2] dark:border-[#222222] overflow-hidden relative">
        {hasPhoto ? (
          <img
            src={report.imageUrl}
            alt={report.title}
            className="w-full h-full object-cover"
            onError={() => setImageError(true)}
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-[#F3F3F3] dark:bg-[#1C1C1C] text-[#545454] dark:text-[#888888]">
            <CategoryIcon className="w-8 h-8 text-[#000000] dark:text-[#FFFFFF] mb-1.5 opacity-80" />
            <span className="text-[11px] font-semibold uppercase tracking-wider">
              {report.category}
            </span>
          </div>
        )}

        {/* Top Badges */}
        <div className="absolute top-2.5 left-2.5">
          <span className="font-mono text-[11px] font-bold bg-[#000000]/80 dark:bg-[#FFFFFF]/90 text-white dark:text-black px-2 py-0.5 rounded-[8px] backdrop-blur-xs">
            {report.reportCode}
          </span>
        </div>
        <div className="absolute top-2.5 right-2.5">
          <StatusBadge status={report.status} />
        </div>
      </div>

      {/* Card Content */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <div className="text-[11px] font-bold text-[#545454] dark:text-[#888888] uppercase tracking-wider mb-1">
            {report.category}
          </div>
          <h3 className="text-sm font-bold text-[#000000] dark:text-[#FFFFFF] line-clamp-1 mb-1 leading-snug">
            {report.title}
          </h3>
          <p className="text-xs text-[#545454] dark:text-[#A0A0A0] line-clamp-2 mb-3 leading-relaxed">
            {report.description}
          </p>
          <div className="flex items-center gap-1.5 text-xs text-[#545454] dark:text-[#888888] mb-3">
            <MapPin className="w-3.5 h-3.5 text-[#888888] shrink-0" />
            <span className="truncate">{report.addressLabel}</span>
          </div>
        </div>

        {/* Card Footer: Priority Score, Upvote Count & View Report Link */}
        <div className="pt-3 border-t border-[#E2E2E2] dark:border-[#222222] flex items-center justify-between mt-auto">
          <div className="flex items-center gap-2">
            <PriorityBadge score={report.priorityScore} />
            {upvoteCount > 0 && (
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] font-medium bg-[#F3F3F3] dark:bg-[#202020] text-[#545454] dark:text-[#A0A0A0]">
                <ThumbsUp className="w-3 h-3" />
                {upvoteCount}
              </span>
            )}
          </div>

          <Link
            to={detailUrl}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#000000] dark:text-[#FFFFFF] hover:text-[#276EF1] dark:hover:text-[#276EF1] hover:underline"
          >
            <span>View report</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ReportCard;
