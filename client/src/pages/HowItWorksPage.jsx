import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ArrowRight, CheckCircle2, Clock, Wrench, ShieldCheck } from 'lucide-react';
import { Button } from '../components/ui';

const HowItWorksPage = () => {
  useEffect(() => {
    document.title = 'How It Works | CivicLens';
  }, []);

  const [selectedSeverity, setSelectedSeverity] = useState('High');
  const [openDays, setOpenDays] = useState(3);
  const [nearbyDuplicates, setNearbyDuplicates] = useState(1);

  const sevPoints = {
    Low: 15,
    Medium: 30,
    High: 45,
    Critical: 60
  }[selectedSeverity];

  let agePoints = 0;
  if (openDays <= 1) agePoints = 0;
  else if (openDays <= 3) agePoints = 8;
  else if (openDays <= 7) agePoints = 16;
  else agePoints = 25;

  const duplicateBonus = Math.min(nearbyDuplicates, 3) * 5;
  const calculatedScore = Math.min(100, sevPoints + agePoints + duplicateBonus);

  return (
    <div className="min-h-screen bg-[#F6F6F6] text-[#000000] py-12 px-4 sm:px-6 lg:px-8 space-y-12 max-w-7xl mx-auto">
      {/* 48px Clean Header without colored band */}
      <div className="space-y-2">
        <span className="text-xs font-bold uppercase tracking-wider text-[#545454]">
          Operational Lifecycle
        </span>
        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-[#000000] leading-none">
          How CivicLens Operates
        </h1>
        <p className="text-sm sm:text-base text-[#545454] max-w-2xl leading-relaxed">
          From citizen defect submission and geospatial validation to priority triage and verified on-site field resolution.
        </p>
      </div>

      {/* 4-Step Process Cards */}
      <section className="space-y-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#545454]">
            Resolution Stages
          </span>
          <h2 className="text-2xl font-bold text-[#000000] mt-1">
            The 4-Step Resolution Lifecycle
          </h2>
          <p className="text-xs sm:text-sm text-[#545454] mt-1">
            Every submitted ticket advances through four defined operational stages with public audit timestamps.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-6 rounded-[12px] border border-[#E2E2E2] space-y-3 shadow-xs">
            <span className="inline-block px-2.5 py-1 rounded-[6px] text-xs font-bold bg-[#F3F3F3] text-[#000000]">
              STAGE 01
            </span>
            <h3 className="text-base font-bold text-[#000000]">Submitted</h3>
            <p className="text-xs text-[#545454] leading-relaxed">
              Resident logs the defect with verified GPS coordinates and photo evidence. A unique tracking reference code is assigned immediately.
            </p>
          </div>

          <div className="bg-white p-6 rounded-[12px] border border-[#E2E2E2] space-y-3 shadow-xs">
            <span className="inline-block px-2.5 py-1 rounded-[6px] text-xs font-bold bg-[#F3F3F3] text-[#000000]">
              STAGE 02
            </span>
            <h3 className="text-base font-bold text-[#000000]">Verified</h3>
            <p className="text-xs text-[#545454] leading-relaxed">
              Municipal intake staff validates the complaint, checks for proximity duplicates, confirms severity, and admits the issue into the triage queue.
            </p>
          </div>

          <div className="bg-white p-6 rounded-[12px] border border-[#E2E2E2] space-y-3 shadow-xs">
            <span className="inline-block px-2.5 py-1 rounded-[6px] text-xs font-bold bg-[#F3F3F3] text-[#000000]">
              STAGE 03
            </span>
            <h3 className="text-base font-bold text-[#000000]">In Progress</h3>
            <p className="text-xs text-[#545454] leading-relaxed">
              Work order is dispatched to the relevant department and field crew. Officers arrive on-site and post progress observations.
            </p>
          </div>

          <div className="bg-white p-6 rounded-[12px] border border-[#E2E2E2] space-y-3 shadow-xs">
            <span className="inline-block px-2.5 py-1 rounded-[6px] text-xs font-bold bg-[#000000] text-white">
              STAGE 04
            </span>
            <h3 className="text-base font-bold text-[#000000]">Resolved</h3>
            <p className="text-xs text-[#545454] leading-relaxed">
              Repairs are completed and verified on-site with photographic proof uploaded directly to the public timeline for citizen rating.
            </p>
          </div>
        </div>
      </section>

      {/* Explainable Priority Scoring Simulator */}
      <section className="bg-white p-6 sm:p-8 rounded-[12px] border border-[#E2E2E2] shadow-xs space-y-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#545454] block mb-1">
            Explainable Rule-Based Engine
          </span>
          <h2 className="text-xl sm:text-2xl font-bold text-[#000000]">
            Priority Score Calculator
          </h2>
          <p className="text-xs sm:text-sm text-[#545454] mt-1 max-w-xl leading-relaxed">
            CivicLens calculates priorities deterministically using a transparent formula combining hazard severity, ticket age, and neighborhood corroboration.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
          <div>
            <label className="block text-xs font-semibold text-[#000000] mb-2">
              1. Hazard Severity Base
            </label>
            <select
              value={selectedSeverity}
              onChange={(e) => setSelectedSeverity(e.target.value)}
              className="w-full h-11 px-3 rounded-[8px] border border-[#E2E2E2] text-xs text-[#000000] bg-white focus:outline-none focus:border-[#000000]"
            >
              <option value="Low">Low (15 pts) - Cosmetic or non-urgent</option>
              <option value="Medium">Medium (30 pts) - Standard maintenance</option>
              <option value="High">High (45 pts) - Obstructive or hazard risk</option>
              <option value="Critical">Critical (60 pts) - Immediate public danger</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#000000] mb-2">
              2. Days Unresolved: {openDays} day(s)
            </label>
            <input
              type="range"
              min="0"
              max="10"
              value={openDays}
              onChange={(e) => setOpenDays(Number(e.target.value))}
              className="w-full mt-3 accent-[#000000]"
            />
            <div className="flex justify-between text-[10px] text-[#545454] mt-1">
              <span>0d (+0 pts)</span>
              <span>3d (+8 pts)</span>
              <span>7d+ (+25 pts)</span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#000000] mb-2">
              3. Neighbor Corroboration: {nearbyDuplicates} report(s)
            </label>
            <input
              type="range"
              min="0"
              max="5"
              value={nearbyDuplicates}
              onChange={(e) => setNearbyDuplicates(Number(e.target.value))}
              className="w-full mt-3 accent-[#000000]"
            />
            <div className="flex justify-between text-[10px] text-[#545454] mt-1">
              <span>0 reports (+0 pts)</span>
              <span>3+ reports (+15 pts max)</span>
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-[#E2E2E2] flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-xs text-[#545454]">
            Formula:{' '}
            <code className="bg-[#F3F3F3] px-2 py-1 rounded-[6px] text-[#000000] font-mono font-semibold">
              Severity({sevPoints}) + Age({agePoints}) + Corroboration({duplicateBonus}) ={' '}
              {calculatedScore}/100
            </code>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold text-[#545454]">Calculated Priority:</span>
            <span className="text-2xl font-extrabold text-[#000000] bg-[#F3F3F3] px-4 py-1.5 rounded-[8px] border border-[#E2E2E2] font-mono">
              {calculatedScore} / 100
            </span>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <div className="text-center pt-4">
        <Link
          to="/report"
          className="inline-flex items-center gap-2 px-6 py-3 bg-[#000000] hover:bg-[#1F1F1F] text-white text-xs font-semibold rounded-[8px] transition-colors"
        >
          <span>Report an Issue Now</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
};

export default HowItWorksPage;
