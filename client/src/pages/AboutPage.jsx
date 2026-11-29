import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Compass, ShieldCheck, Target, Lock, Eye, Layers, MapPin } from 'lucide-react';

const AboutPage = () => {
  useEffect(() => {
    document.title = 'About Us | CivicLens';
  }, []);

  return (
    <div className="space-y-12 pb-16">
      {/* Short light-blue header band */}
      <div className="bg-[#EFF6FF] border-b border-[#E2E8F0] py-10 px-4 sm:px-6 lg:px-8 text-center space-y-2.5">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white text-[#1D4ED8] text-xs font-semibold border border-[#BFDBFE]">
          <Compass className="w-3.5 h-3.5" />
          <span>Civic Technology Vision</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#0F172A] tracking-tight">
          About CivicLens
        </h1>
        <p className="text-xs sm:text-sm text-[#64748B] max-w-xl mx-auto leading-relaxed">
          Open municipal issue reporting and verified resolution platform connecting residents and local administration.
        </p>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Purpose & Problem */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div className="space-y-4">
            <span className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">The Mission</span>
            <h2 className="text-2xl font-bold text-[#0F2A5C]">
              From Fragmented Grievances to Transparent Action
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
              Every day, residents navigate broken roads, overflowing community garbage dumpsters, ruptured drinking water pipes, and unlit streets. Traditionally, municipal complaints are lost across chaotic telephone hotlines, unmonitored social handles, or unread email inboxes with zero visibility into whether work orders were ever created.
            </p>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
              CivicLens changes this. By integrating spatial duplicate protection, photographic evidence capture, explainable priority scoring, and chronological audit timelines, every issue is accounted for from intake to confirmed repair.
            </p>
          </div>

          <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/90 shadow-card space-y-3">
            <h3 className="text-base font-bold text-[#0F2A5C] mb-2">Core Operational Pillars</h3>
            <div className="space-y-3 text-xs">
              <div className="flex items-start gap-3 p-3.5 bg-slate-50 rounded-xl border border-slate-200/70">
                <Eye className="w-5 h-5 text-[#1D4ED8] shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-[#0F2A5C]">Radical Public Visibility</h4>
                  <p className="text-slate-500 mt-0.5">Every defect is plotted on an open Leaflet GIS map with a permanent, publicly shareable tracking code.</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3.5 bg-slate-50 rounded-xl border border-slate-200/70">
                <Target className="w-5 h-5 text-[#1D4ED8] shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-[#0F2A5C]">Explainable Prioritization</h4>
                  <p className="text-slate-500 mt-0.5">Triage is rule-based and data-driven, calculating scores from hazard severity, duration open, and neighborhood reports.</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3.5 bg-slate-50 rounded-xl border border-slate-200/70">
                <ShieldCheck className="w-5 h-5 text-[#16A34A] shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-[#0F2A5C]">Accountable Field Verification</h4>
                  <p className="text-slate-500 mt-0.5">Field officers post on-site status updates and resolution evidence photos directly to the public timeline.</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Technology Architecture */}
        <section className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/90 shadow-card space-y-4">
          <h2 className="text-lg font-bold text-[#0F2A5C]">
            Platform Technology Stack
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-1">
              <span className="font-bold text-[#0F2A5C] block">React.js & Vite</span>
              <p className="text-slate-500">Component architecture with Tailwind CSS.</p>
            </div>
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-1">
              <span className="font-bold text-[#0F2A5C] block">Node.js & Express</span>
              <p className="text-slate-500">REST API with JWT role-based security.</p>
            </div>
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-1">
              <span className="font-bold text-[#0F2A5C] block">MongoDB & Mongoose</span>
              <p className="text-slate-500">2dsphere geospatial indexing for duplicate checking.</p>
            </div>
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-1">
              <span className="font-bold text-[#0F2A5C] block">Leaflet & OpenStreetMap</span>
              <p className="text-slate-500">Zero-API-key open mapping infrastructure.</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default AboutPage;