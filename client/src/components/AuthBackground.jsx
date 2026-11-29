import React, { useState, useEffect } from 'react';
import { MapPin, CheckCircle2, Clock } from 'lucide-react';

export const AuthBackground = () => {
  const [tabHidden, setTabHidden] = useState(false);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const handleVis = () => setTabHidden(document.hidden);
    document.addEventListener('visibilitychange', handleVis);

    const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mql.matches);
    const handleMql = (e) => setReducedMotion(e.matches);
    mql.addEventListener('change', handleMql);

    const handleMouseMove = (e) => {
      if (window.innerWidth < 768 || mql.matches) return;
      const x = ((e.clientX / window.innerWidth) - 0.5) * 16; // Max +/- 8px
      const y = ((e.clientY / window.innerHeight) - 0.5) * 16;
      setOffset({ x, y });
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    return () => {
      document.removeEventListener('visibilitychange', handleVis);
      mql.removeEventListener('change', handleMql);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  // Category pins
  const pins = [
    { id: 1, x: '14%', y: '20%', color: '#EF4444', label: 'Pothole', delay: '0.4s' },
    { id: 2, x: '86%', y: '26%', color: '#06B6D4', label: 'Water Leak', delay: '0.8s' },
    { id: 3, x: '18%', y: '68%', color: '#F59E0B', label: 'Streetlight', delay: '1.2s' },
    { id: 4, x: '82%', y: '72%', color: '#10B981', label: 'Garbage', delay: '1.6s' },
    { id: 5, x: '9%', y: '44%', color: '#6366F1', label: 'Drainage', delay: '2.0s' },
    { id: 6, x: '91%', y: '52%', color: '#EF4444', label: 'Road defect', delay: '2.4s' },
    { id: 7, x: '24%', y: '86%', color: '#10B981', label: 'Sanitation', delay: '2.8s' },
  ];

  return (
    <div
      className={`fixed inset-0 pointer-events-none overflow-hidden z-0 select-none ${
        tabHidden ? 'auth-anim-paused' : ''
      }`}
      aria-hidden="true"
    >
      {/* City Street Map Layer with subtle parallax */}
      <div
        className="absolute inset-0 transition-transform duration-300 ease-out will-change-transform"
        style={{
          transform: reducedMotion ? 'none' : `translate3d(${offset.x}px, ${offset.y}px, 0)`
        }}
      >
        <svg
          className="w-full h-full object-cover"
          viewBox="0 0 1440 900"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="xMidYMid slice"
        >
          {/* Faint street lines (#000 at 6-8% opacity) */}
          <g stroke="rgba(0, 0, 0, 0.07)" strokeWidth="1.5" strokeLinecap="round">
            {/* Major Arterial Roads */}
            <path
              d="M-50 180 C 320 180, 500 240, 850 210 C 1150 180, 1300 230, 1500 220"
              style={{ strokeDasharray: 1600, animation: reducedMotion ? 'none' : 'drawStreet 6s ease-out forwards' }}
            />
            <path
              d="M-50 480 C 350 460, 650 510, 1050 470 C 1300 440, 1420 490, 1500 500"
              style={{ strokeDasharray: 1600, animation: reducedMotion ? 'none' : 'drawStreet 6s ease-out forwards 0.2s' }}
            />
            <path
              d="M-50 720 C 400 700, 700 760, 1100 710 C 1300 680, 1450 730, 1500 740"
              style={{ strokeDasharray: 1600, animation: reducedMotion ? 'none' : 'drawStreet 6s ease-out forwards 0.4s' }}
            />

            {/* Cross Avenues */}
            <path
              d="M 220 -50 C 240 300, 210 600, 230 950"
              style={{ strokeDasharray: 1200, animation: reducedMotion ? 'none' : 'drawStreet 6s ease-out forwards 0.3s' }}
            />
            <path
              d="M 460 -50 C 480 320, 450 620, 470 950"
              style={{ strokeDasharray: 1200, animation: reducedMotion ? 'none' : 'drawStreet 6s ease-out forwards 0.5s' }}
            />
            <path
              d="M 980 -50 C 960 280, 990 600, 970 950"
              style={{ strokeDasharray: 1200, animation: reducedMotion ? 'none' : 'drawStreet 6s ease-out forwards 0.6s' }}
            />
            <path
              d="M 1240 -50 C 1220 300, 1250 620, 1230 950"
              style={{ strokeDasharray: 1200, animation: reducedMotion ? 'none' : 'drawStreet 6s ease-out forwards 0.8s' }}
            />

            {/* Diagonal Connecting Streets */}
            <path
              d="M 120 80 L 380 340 M 180 820 L 450 560 M 1020 120 L 1350 420 M 1060 840 L 1400 520"
              strokeDasharray="4 6"
              style={{ strokeDasharray: 800, animation: reducedMotion ? 'none' : 'drawStreet 5s ease-out forwards 1s' }}
            />
            <path
              d="M 500 120 C 620 180, 820 160, 940 130"
              style={{ strokeDasharray: 600, animation: reducedMotion ? 'none' : 'drawStreet 5s ease-out forwards 1.2s' }}
            />
            <path
              d="M 520 780 C 680 730, 800 770, 920 790"
              style={{ strokeDasharray: 600, animation: reducedMotion ? 'none' : 'drawStreet 5s ease-out forwards 1.4s' }}
            />
          </g>

          {/* Thin dashed route line between Pin 1 (14%, 20% = ~200, 180) and Pin 5 (9%, 44% = ~130, 400) */}
          <path
            d="M 200 180 C 120 260, 180 330, 130 400"
            stroke="#276EF1"
            strokeWidth="1.75"
            strokeDasharray="6 6"
            strokeOpacity="0.45"
            fill="none"
            style={{ animation: reducedMotion ? 'none' : 'dashFlow 3s linear infinite' }}
          />
        </svg>

        {/* 6 to 8 Map Pins in category colors */}
        {pins.map((pin) => (
          <div
            key={pin.id}
            className="absolute -translate-x-1/2 -translate-y-1/2 flex items-center justify-center auth-anim-item"
            style={{
              left: pin.x,
              top: pin.y,
              animation: reducedMotion ? 'none' : `pinDrop 0.8s cubic-bezier(0.34, 1.56, 0.64, 1) ${pin.delay} forwards`,
              opacity: reducedMotion ? 1 : 0
            }}
          >
            {/* Pulse Ring */}
            <span
              className="absolute w-6 h-6 rounded-full"
              style={{
                backgroundColor: pin.color,
                animation: reducedMotion ? 'none' : 'pinPulse 3.5s ease-out infinite',
                animationDelay: pin.delay
              }}
            />

            {/* Pin Head */}
            <div
              className="relative w-4 h-4 rounded-full flex items-center justify-center shadow-xs"
              style={{ backgroundColor: pin.color }}
            >
              <div className="w-1.5 h-1.5 rounded-full bg-white" />
            </div>
          </div>
        ))}

        {/* 3 Floating Status Chips (Desktop only, near edges) */}
        <div
          className="hidden md:flex absolute items-center gap-2 px-3 py-1.5 rounded-[8px] bg-white border border-[#E2E2E2] shadow-xs text-xs font-semibold text-[#000000]"
          style={{
            top: '22%',
            left: '6%',
            animation: reducedMotion ? 'none' : 'floatDrift 7s ease-in-out infinite'
          }}
        >
          <span className="w-2 h-2 rounded-full bg-[#EF4444]" />
          <span>Pothole reported</span>
        </div>

        <div
          className="hidden md:flex absolute items-center gap-2 px-3 py-1.5 rounded-[8px] bg-white border border-[#E2E2E2] shadow-xs text-xs font-semibold text-[#000000]"
          style={{
            top: '64%',
            right: '7%',
            animation: reducedMotion ? 'none' : 'floatDrift 8s ease-in-out infinite 1s'
          }}
        >
          <span className="w-2 h-2 rounded-full bg-[#276EF1]" />
          <span>Verified</span>
        </div>

        <div
          className="hidden md:flex absolute items-center gap-2 px-3 py-1.5 rounded-[8px] bg-white border border-[#E2E2E2] shadow-xs text-xs font-semibold text-[#000000]"
          style={{
            top: '82%',
            left: '8%',
            animation: reducedMotion ? 'none' : 'floatDrift 6.5s ease-in-out infinite 2s'
          }}
        >
          <span className="w-2 h-2 rounded-full bg-[#05944F]" />
          <span>Resolved</span>
        </div>
      </div>
    </div>
  );
};

export default AuthBackground;
