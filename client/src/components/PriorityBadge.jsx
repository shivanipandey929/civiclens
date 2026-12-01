import React from 'react';

const PriorityBadge = ({ score = 0 }) => {
  return (
    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#F3F3F3] dark:bg-[#1C1C1C] text-[#000000] dark:text-[#FFFFFF] border border-[#E2E2E2] dark:border-[#262626]">
      Priority: <span className="ml-1 font-bold text-[#000000] dark:text-[#FFFFFF]">{score}</span>/100
    </span>
  );
};

export default PriorityBadge;
