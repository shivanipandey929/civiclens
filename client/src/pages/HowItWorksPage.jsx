import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle, HelpCircle, ArrowRight, CheckCircle2, Clock, Wrench, ShieldCheck, Sparkles, MapPin } from 'lucide-react';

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
    <div className="space-y-12 pb-16">
      {/* Short light-blue header band */}
      <div className="bg-[#EFF6FF] border-b border-[#E2E8F0] py-10 px-4 sm:px-6 lg:px-8 text-center space-y-2.5">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white text-[#1D4ED8] text-xs font-semibold border border-[#BFDBFE]">
          <HelpCircle className="w-3.5 h-3.5" />
          <span>Operational Lifecycle</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#0F172A] tracking-tight">
          How CivicLens Operates
        </h1>
        <p className="text-xs sm:text-sm text-[#64748B] max-w-xl mx-auto leading-relaxed">
          From initial citizen reporting and geospatial verification to priority triage and confirmed field resolution.
        </p>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* 4-Step Process Cards */}
        <section className="space-y-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">Step-by-Step</span>
            <h2 className="text-2xl font-bold text-[#0F2A5C] mt-1">
              The Report Resolution Lifecycle
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Every submitted ticket advances through four defined operational stages with public audit timestamps.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-6 rounded-2xl border border-slate-200/90 space-y-3 shadow-card">
              <span className="inline-block px-2.5 py-1 rounded-md text-xs font-bold bg-slate-100 text-[#0F2A5C]">
                STAGE 01
              </span>
              <h3 className="text-base font-bold text-[#0F2A5C]">Submitted</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Resident logs the defect with mandatory GPS location and photograph. A unique code is immediately assigned.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200/90 space-y-3 shadow-card">
              <span className="inline-block px-2.5 py-1 rounded-md text-xs font-bold bg-blue-100 text-[#1D4ED8]">
                STAGE 02
              </span>
              <h3 className="text-base font-bold text-[#0F2A5C]">Verified</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Municipal intake staff inspects the complaint, verifies the location, checks for duplicates, and confirms severity.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200/90 space-y-3 shadow-card">
              <span className="inline-block px-2.5 py-1 rounded-md text-xs font-bold bg-amber-100 text-amber-800">
                STAGE 03
              </span>
              <h3 className="text-base font-bold text-[#0F2A5C]">In Progress</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Work order is dispatched to the field unit. Field officers navigate to coordinates and deploy on-site repair crews.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200/90 space-y-3 shadow-card">
              <span className="inline-block px-2.5 py-1 rounded-md text-xs font-bold bg-emerald-100 text-emerald-800">
                STAGE 04
              </span>
              <h3 className="text-base font-bold text-[#0F2A5C]">Resolved</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Repairs are verified complete with photographic evidence uploaded directly to the public timeline.
              </p>
            </div>
          </div>
        </section>

        {/* Explainable Priority Scoring Simulator */}
        <section className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/90 shadow-card space-y-6">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#1D4ED8] mb-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Explainable Rule-Based Engine</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#0F2A5C]">
              Priority Score Calculator
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-xl">
              CivicLens calculates priorities deterministically using a transparent formula combining hazard severity, ticket age, and corroboration.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-2">
                1. Hazard Severity Base
              </label>
              <select
                value={selectedSeverity}
                onChange={(e) => setSelectedSeverity(e.target.value)}
                className="w-full h-11 px-3 rounded-xl border border-slate-300 text-xs text-[#0F172A] bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20"
              >
                <option value="Low">Low (15 pts) - Cosmetic or non-urgent</option>
                <option value="Medium">Medium (30 pts) - Standard maintenance</option>
                <option value="High">High (45 pts) - Obstructive or hazard risk</option>
                <option value="Critical">Critical (60 pts) - Immediate public danger</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-2">
                2. Days Unresolved: {openDays} day(s)
              </label>
              <input
                type="range"
                min="0"
                max="10"
                value={openDays}
                onChange={(e) => setOpenDays(Number(e.target.value))}
                className="w-full mt-3 accent-[#1D4ED8]"
              />
              <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                <span>0d (+0 pts)</span>
                <span>3d (+8 pts)</span>
                <span>7d+ (+25 pts)</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-2">
                3. Neighbor Corroboration: {nearbyDuplicates} report(s)
              </label>
              <input
                type="range"
                min="0"
                max="5"
                value={nearbyDuplicates}
                onChange={(e) => setNearbyDuplicates(Number(e.target.value))}
                className="w-full mt-3 accent-[#1D4ED8]"
              />
              <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                <span>0 reports (+0 pts)</span>
                <span>3+ reports (+15 pts max)</span>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-xs text-slate-600">
              Formula: <code className="bg-slate-100 px-2 py-0.5 rounded text-[#0F2A5C] font-semibold">Severity({sevPoints}) + Age({agePoints}) + Corroboration({duplicateBonus}) = {calculatedScore}/100</code>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold text-slate-500">Calculated Priority:</span>
              <span className="text-2xl font-extrabold text-[#1D4ED8] bg-blue-50 px-4 py-1 rounded-xl border border-blue-200">
                {calculatedScore} / 100
              </span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default HowItWorksPage;