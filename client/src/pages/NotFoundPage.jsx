import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, ArrowLeft } from 'lucide-react';

const NotFoundPage = () => {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
      <div className="w-16 h-16 rounded-[12px] bg-[#F3F3F3] dark:bg-[#1C1C1C] text-[#000000] dark:text-[#FFFFFF] flex items-center justify-center mx-auto mb-4">
        <Compass className="w-8 h-8" />
      </div>
      <h1 className="text-4xl font-extrabold text-[#000000] dark:text-[#FFFFFF] tracking-tight">
        404
      </h1>
      <p className="text-sm text-[#545454] dark:text-[#A3A3A3] mt-2 max-w-sm">
        The page or report you are looking for does not exist or has been moved.
      </p>
      <Link
        to="/"
        className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 bg-[#000000] dark:bg-[#FFFFFF] text-white dark:text-[#000000] text-xs font-bold rounded-[8px] hover:opacity-90 transition-opacity"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Home</span>
      </Link>
    </div>
  );
};

export default NotFoundPage;
