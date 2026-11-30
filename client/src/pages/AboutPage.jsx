import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Compass, ShieldCheck, Target, Eye } from 'lucide-react';

const AboutPage = () => {
  useEffect(() => {
    document.title = 'About Us | CivicLens';
  }, []);

  return (
    <div className="min-h-screen bg-[#F6F6F6] text-[#000000] py-12 px-4 sm:px-6 lg:px-8 space-y-12 max-w-7xl mx-auto">
      {/* 48px Clean Header without colored band */}
      <div className="space-y-2">
        <span className="text-xs font-bold uppercase tracking-wider text-[#545454]">
          Civic Technology Vision
        </span>
        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-[#000000] leading-none">
          About CivicLens
        </h1>
        <p className="text-sm sm:text-base text-[#545454] max-w-2xl leading-relaxed">
          Open municipal issue reporting and verified resolution platform connecting residents directly with local public administration.
        </p>
      </div>

      {/* Purpose & Problem Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
        <div className="space-y-4">
          <span className="text-xs font-bold uppercase tracking-wider text-[#545454]">
            The Mission
          </span>
          <h2 className="text-2xl font-bold text-[#000000]">
            From Fragmented Grievances to Transparent Action
          </h2>
          <p className="text-xs sm:text-sm text-[#545454] leading-relaxed">
            Every day, residents navigate broken roads, overflowing community dumpsters, ruptured drinking water pipes, and unlit streets. Traditionally, municipal complaints are lost across chaotic telephone hotlines, unmonitored social handles, or unread email inboxes with zero visibility into whether work orders were ever created.
          </p>
          <p className="text-xs sm:text-sm text-[#545454] leading-relaxed">
            CivicLens changes this. By integrating spatial duplicate protection, photographic evidence capture, explainable priority scoring, and chronological audit timelines, every issue is accounted for from intake to confirmed repair.
          </p>
        </div>

        <div className="bg-white p-6 sm:p-8 rounded-[12px] border border-[#E2E2E2] shadow-xs space-y-4">
          <h3 className="text-base font-bold text-[#000000]">Core Operational Pillars</h3>
          <div className="space-y-3 text-xs">
            <div className="flex items-start gap-3 p-3.5 bg-[#F3F3F3] rounded-[8px] border border-[#E2E2E2]">
              <Eye className="w-5 h-5 text-[#000000] shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-[#000000]">Radical Public Visibility</h4>
                <p className="text-[#545454] mt-0.5">
                  Every defect is plotted on an open Leaflet GIS map with a permanent, publicly shareable tracking code.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3.5 bg-[#F3F3F3] rounded-[8px] border border-[#E2E2E2]">
              <Target className="w-5 h-5 text-[#000000] shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-[#000000]">Explainable Prioritization</h4>
                <p className="text-[#545454] mt-0.5">
                  Triage is rule-based and data-driven, calculating scores from hazard severity, duration open, and neighborhood reports.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3.5 bg-[#F3F3F3] rounded-[8px] border border-[#E2E2E2]">
              <ShieldCheck className="w-5 h-5 text-[#000000] shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-[#000000]">Accountable Field Verification</h4>
                <p className="text-[#545454] mt-0.5">
                  Field officers post on-site status updates and resolution evidence photos directly to the public timeline.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Technology Architecture */}
      <section className="bg-white p-6 sm:p-8 rounded-[12px] border border-[#E2E2E2] shadow-xs space-y-4">
        <h2 className="text-lg font-bold text-[#000000]">Platform Technology Stack</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
          <div className="p-4 rounded-[8px] border border-[#E2E2E2] bg-[#F3F3F3] space-y-1">
            <span className="font-bold text-[#000000] block">React.js & Vite</span>
            <p className="text-[#545454]">Clean modern component architecture with Tailwind CSS.</p>
          </div>
          <div className="p-4 rounded-[8px] border border-[#E2E2E2] bg-[#F3F3F3] space-y-1">
            <span className="font-bold text-[#000000] block">Node.js & Express</span>
            <p className="text-[#545454]">REST API with JWT role-based security.</p>
          </div>
          <div className="p-4 rounded-[8px] border border-[#E2E2E2] bg-[#F3F3F3] space-y-1">
            <span className="font-bold text-[#000000] block">MongoDB & Mongoose</span>
            <p className="text-[#545454]">2dsphere geospatial indexing for duplicate checking.</p>
          </div>
          <div className="p-4 rounded-[8px] border border-[#E2E2E2] bg-[#F3F3F3] space-y-1">
            <span className="font-bold text-[#000000] block">Leaflet GIS</span>
            <p className="text-[#545454]">OpenStreetMap mapping infrastructure.</p>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <div className="text-center pt-4">
        <Link
          to="/explore"
          className="inline-flex items-center gap-2 px-6 py-3 bg-[#000000] hover:bg-[#1F1F1F] text-white text-xs font-semibold rounded-[8px] transition-colors"
        >
          <span>Explore Live Issues Map</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
};

export default AboutPage;
