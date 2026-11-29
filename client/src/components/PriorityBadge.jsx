import React from 'react';

const PriorityBadge = ({ score = 0 }) => {
  return (
    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#F1F5F9] text-[#0F172A] border border-[#E2E8F0]">
      Priority: <span className="ml-1 font-bold text-[#1D4ED8]">{score}</span>/100
    </span>
  );
};

export default PriorityBadge;
