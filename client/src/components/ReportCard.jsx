import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import StatusBadge from './StatusBadge';
import PriorityBadge from './PriorityBadge';
import {
  SEVERITY_STYLES,
  getCategoryFallbackImage,
  resolveReportImage
} from '../utils/constants';
import { MapPin, ArrowRight, ThumbsUp, Image as ImageIcon } from 'lucide-react';

const ReportCard = ({ report, isSelected = false, onClick }) => {
  const [failedImageUrl, setFailedImageUrl] = useState(null);

  const detailUrl = `/reports/${report._id}`;
  const imageError = Boolean(report.imageUrl) && failedImageUrl === report.imageUrl;
  const customImageSrc = report.imageUrl && !imageError ? resolveReportImage(report.imageUrl) : '';
  const fallbackSrc = getCategoryFallbackImage(report.category);
  const displaySrc = customImageSrc || fallbackSrc;
  const isFallback = !customImageSrc;
  const upvoteCount = report.upvoteCount || report.upvotes?.length || 0;
  const severityStyle = SEVERITY_STYLES[report.severity] || SEVERITY_STYLES.Medium;

  return (
    <motion.div
      id={`report-card-${report._id}`}
      onClick={onClick}
      whileHover={{ y: -2 }}
      transition={{ duration: 0.15, ease: 'easeOut' }}
      className={`bg-white dark:bg-[#141414] rounded-[12px] border shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-all duration-150 overflow-hidden flex flex-col justify-between cursor-pointer ${
        isSelected
          ? 'border-[#000000] dark:border-[#FFFFFF] ring-2 ring-[#000000]/15 dark:ring-[#FFFFFF]/20'
          : 'border-[#E2E2E2] dark:border-[#262626] hover:border-[#000000]/40 dark:hover:border-[#444444] hover:shadow-md'
      }`}
    >
      <div className="h-44 w-full bg-[#F3F3F3] dark:bg-[#1C1C1C] border-b border-[#E2E2E2] dark:border-[#262626] overflow-hidden relative">
        <img
          src={displaySrc}
          alt={report.title}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-300 hover:scale-[1.03]"
          onError={() => {
            if (report.imageUrl && failedImageUrl !== report.imageUrl) {
              setFailedImageUrl(report.imageUrl);
            }
          }}
        />

        {/* Subtle gradient scrim for legible corner badges */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/45 via-transparent to-black/30" />

        <div className="absolute top-2.5 left-2.5">
          <span className="font-mono text-xs font-bold bg-[#000000]/85 dark:bg-[#FFFFFF]/90 text-white dark:text-black px-2 py-0.5 rounded-[6px]">
            {report.reportCode}
          </span>
        </div>
        <div className="absolute top-2.5 right-2.5">
          <StatusBadge status={report.status} />
        </div>

        {isFallback && (
          <div className="absolute bottom-2 left-2.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-[6px] bg-black/60 text-white text-[11px] font-medium backdrop-blur-xs">
            <ImageIcon className="w-3 h-3 opacity-80" />
            <span>Category Preview</span>
          </div>
        )}
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold text-[#545454] dark:text-[#A3A3A3] uppercase tracking-wider truncate">
              {report.category}
            </span>
            {report.severity && (
              <span
                className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold shrink-0 ${severityStyle}`}
              >
                {report.severity}
              </span>
            )}
          </div>

          <h3 className="text-[15px] font-bold text-[#000000] dark:text-[#FFFFFF] line-clamp-2 leading-snug">
            {report.title}
          </h3>

          <p className="text-xs sm:text-[13px] text-[#4A4A4A] dark:text-[#B3B3B3] line-clamp-3 leading-relaxed">
            {report.description}
          </p>

          <div className="flex items-center gap-1.5 text-xs text-[#545454] dark:text-[#A3A3A3] pt-0.5">
            <MapPin className="w-3.5 h-3.5 shrink-0 text-[#000000]/60 dark:text-[#FFFFFF]/60" />
            <span className="truncate font-medium">{report.addressLabel}</span>
          </div>
        </div>

        <div className="pt-3 border-t border-[#E2E2E2] dark:border-[#262626] flex items-center justify-between mt-auto">
          <div className="flex items-center gap-2">
            <PriorityBadge score={report.priorityScore} />
            {upvoteCount > 0 && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium bg-[#F3F3F3] dark:bg-[#1C1C1C] text-[#545454] dark:text-[#A3A3A3]">
                <ThumbsUp className="w-3 h-3" />
                {upvoteCount}
              </span>
            )}
          </div>

          <Link
            to={detailUrl}
            onClick={(e) => e.stopPropagation()}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#276EF1] hover:underline shrink-0"
          >
            <span>View report</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </motion.div>
  );
};

export default ReportCard;
