import React from 'react';

/**
 * LightAuthBackground
 * Sophisticated, subtle light-theme background inspired by Apple/Stripe:
 * - Clean light background (#F3F7FC)
 * - Soft, blurred ambient blue decorative gradient shapes (#DBEAFE, #EFF6FF)
 * - Subtle geometric lines with low opacity
 * - Completely light, elegant, and non-distracting
 */
const LightAuthBackground = () => {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none overflow-hidden z-0 bg-[#F3F7FC]"
    >
      {/* Soft blurred ambient light-blue shapes */}
      <div className="absolute -top-40 -left-40 w-[32rem] h-[32rem] rounded-full bg-[#DBEAFE]/60 blur-3xl" />
      <div className="absolute top-1/4 -right-40 w-[36rem] h-[36rem] rounded-full bg-[#EFF6FF] blur-3xl" />
      <div className="absolute -bottom-40 left-1/4 w-[30rem] h-[30rem] rounded-full bg-[#E0E7FF]/50 blur-3xl" />

      {/* Subtle modern geometric grid overlay with ultra-low opacity */}
      <div
        className="absolute inset-0 opacity-[0.035]"
        style={{
          backgroundImage: `radial-gradient(#2563EB 1px, transparent 1px)`,
          backgroundSize: '24px 24px'
        }}
      />
    </div>
  );
};

export default LightAuthBackground;
