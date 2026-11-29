import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import MapView from '../components/MapView';
import {
  MapPin,
  ArrowRight,
  ShieldCheck,
  Clock,
  CheckCircle2,
  Layers,
  Wrench,
  Search,
  Sparkles,
  BarChart2,
  FileCheck2,
  Check,
  Radio,
  FileText,
  AlertCircle
} from 'lucide-react';

const LandingPage = () => {
  const [reports, setReports] = useState([]);
  const [stats, setStats] = useState({
    total: 30,
    resolved: 11,
    inProgress: 11,
    avgResolution: '8.4 hrs'
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = 'CivicLens | Smart Civic Issue Reporting & Resolution';
  }, []);

  useEffect(() => {
    const fetchLandingData = async () => {
      try {
        const [statsRes, reportsRes] = await Promise.all([
          api.get('/api/reports/statistics').catch(() => null),
          api.get('/api/reports?limit=15').catch(() => null)
        ]);

        if (statsRes?.data?.success && statsRes.data.statistics) {
          const s = statsRes.data.statistics;
          setStats({
            total: s.total || 0,
            resolved: s.resolved || 0,
            inProgress: s.inProgress || 0,
            avgResolution: `${s.avgResolutionHours || 8.4} hrs`
          });
        }

        if (reportsRes?.data?.success && reportsRes.data.reports) {
          setReports(reportsRes.data.reports);
        }
      } catch (err) {
        console.warn('Landing data note:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchLandingData();
  }, []);

  return (
    <div className="bg-[#F8FAFC] min-h-screen">
      {/* SECTION 1: HERO WITH SKY GRADIENT AND REAL HTML/CSS PHONE MOCKUP */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#EAF2FF] via-[#F4F8FE] to-[#F8FAFC] pt-12 pb-24 lg:pt-16 lg:pb-32 border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            {/* Left Content */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              {/* Top Pill */}
              <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#DBEAFE]/70 border border-blue-200 text-[#1D4ED8] text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Smart Civic Platform</span>
              </div>

              {/* Main Headline */}
              <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-extrabold text-[#0F2A5C] tracking-tight leading-[1.12]">
                Building Better Communities, <br />
                <span className="text-[#1D4ED8]">One Report at a Time.</span>
              </h1>

              {/* Subtitle */}
              <p className="text-base sm:text-lg text-slate-600 max-w-xl mx-auto lg:mx-0 leading-relaxed font-normal">
                Report civic issues, track real-time progress, and work with your municipality for a cleaner, safer, and smarter city.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3.5 pt-2">
                <Link
                  to="/report"
                  className="btn-primary h-12 px-7 rounded-xl text-sm font-semibold flex items-center gap-2 shadow-sm"
                >
                  <span>Report an Issue</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <Link
                  to="/explore"
                  className="inline-flex items-center gap-2 px-6 h-12 bg-white hover:bg-slate-50 text-[#0F2A5C] border border-slate-300 rounded-xl text-sm font-semibold transition-colors shadow-2xs"
                >
                  <MapPin className="w-4 h-4 text-[#1D4ED8]" />
                  <span>Explore Live Map</span>
                </Link>
              </div>

              {/* Three Check Items under buttons */}
              <div className="pt-3 flex flex-wrap items-center justify-center lg:justify-start gap-6 text-xs text-slate-600 font-medium">
                <div className="flex items-center gap-1.5">
                  <div className="w-4 h-4 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                    <Check className="w-3 h-3 stroke-[2.5]" />
                  </div>
                  <span>Geo-tagged Reports</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-4 h-4 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center">
                    <Check className="w-3 h-3 stroke-[2.5]" />
                  </div>
                  <span>Real-time Tracking</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-4 h-4 rounded-full bg-sky-100 text-sky-600 flex items-center justify-center">
                    <Check className="w-3 h-3 stroke-[2.5]" />
                  </div>
                  <span>Transparent Resolution</span>
                </div>
              </div>
            </div>

            {/* Right Side: Flat Vector Illustration + HTML/CSS Phone Mockup */}
            <div className="lg:col-span-5 relative flex justify-center">
              {/* Background City Skyline & Road SVG */}
              <div className="absolute inset-0 flex items-end justify-center pointer-events-none opacity-90 -z-0">
                <svg
                  viewBox="0 0 500 380"
                  className="w-full h-auto max-w-lg"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  {/* Layered skyline buildings */}
                  <rect x="40" y="160" width="45" height="180" rx="3" fill="#BFDBFE" opacity="0.6" />
                  <rect x="95" y="120" width="55" height="220" rx="4" fill="#93C5FD" opacity="0.7" />
                  <rect x="160" y="80" width="60" height="260" rx="4" fill="#60A5FA" opacity="0.5" />
                  <rect x="230" y="130" width="50" height="210" rx="4" fill="#93C5FD" opacity="0.6" />
                  <rect x="290" y="170" width="65" height="170" rx="4" fill="#BFDBFE" opacity="0.5" />
                  <rect x="365" y="140" width="50" height="200" rx="4" fill="#93C5FD" opacity="0.6" />

                  {/* Windows in background */}
                  <circle cx="120" cy="140" r="3" fill="#FFFFFF" opacity="0.8" />
                  <circle cx="120" cy="160" r="3" fill="#FFFFFF" opacity="0.8" />
                  <circle cx="190" cy="110" r="3" fill="#FFFFFF" opacity="0.8" />
                  <circle cx="190" cy="130" r="3" fill="#FFFFFF" opacity="0.8" />
                  <circle cx="255" cy="155" r="3" fill="#FFFFFF" opacity="0.8" />

                  {/* Trees */}
                  <circle cx="50" cy="310" r="28" fill="#86EFAC" opacity="0.9" />
                  <circle cx="440" cy="305" r="32" fill="#4ADE80" opacity="0.85" />
                  <rect x="437" y="325" width="6" height="25" fill="#B45309" rx="2" />

                  {/* Street lamp */}
                  <line x1="385" y1="230" x2="385" y2="340" stroke="#0F2A5C" strokeWidth="4" />
                  <path d="M 370 230 C 370 215, 400 215, 400 230 Z" fill="#FBBF24" />
                  <circle cx="385" cy="225" r="8" fill="#FEF3C7" opacity="0.8" />

                  {/* Ground road */}
                  <rect x="0" y="335" width="500" height="45" fill="#CBD5E1" rx="6" />
                  <line x1="20" y1="358" x2="480" y2="358" stroke="#FFFFFF" strokeWidth="3" strokeDasharray="16 16" />

                  {/* Traffic cone */}
                  <polygon points="325,360 335,325 345,360" fill="#EA580C" />
                  <rect x="323" y="358" width="24" height="4" fill="#EA580C" rx="1" />
                  <line x1="331" y1="338" x2="339" y2="338" stroke="#FFFFFF" strokeWidth="2.5" />
                  <line x1="329" y1="348" x2="341" y2="348" stroke="#FFFFFF" strokeWidth="2.5" />
                </svg>
              </div>

              {/* Realistic HTML/CSS Phone Mockup */}
              <div className="relative z-10 w-72 sm:w-80 rounded-[38px] bg-slate-900 p-3 shadow-2xl border-4 border-slate-800">
                {/* Phone Notch/Island */}
                <div className="w-24 h-4 bg-slate-800 rounded-full mx-auto mb-2 flex items-center justify-center">
                  <div className="w-2.5 h-2.5 bg-black rounded-full" />
                </div>

                {/* Inner Phone Screen Content */}
                <div className="bg-white rounded-[28px] overflow-hidden p-3.5 space-y-3 border border-slate-100 text-left">
                  {/* App Header Inside Phone */}
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                    <div className="flex items-center gap-1.5">
                      <div className="w-5 h-5 rounded-md bg-[#0F2A5C] flex items-center justify-center text-white">
                        <MapPin className="w-3 h-3" />
                      </div>
                      <span className="font-extrabold text-xs text-[#0F2A5C]">CivicLens</span>
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono">10:42 AM</span>
                  </div>

                  {/* Photo of Pothole inside phone */}
                  <div className="relative rounded-xl overflow-hidden bg-slate-100 border border-slate-200">
                    <img
                      src="https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=500"
                      alt="Pothole on Main Road"
                      className="w-full h-24 object-cover"
                    />
                    <span className="absolute top-2 right-2 bg-amber-500 text-white text-[9px] font-bold px-2 py-0.5 rounded-full shadow-xs">
                      In Progress
                    </span>
                  </div>

                  {/* Defect details */}
                  <div>
                    <h4 className="font-bold text-xs text-slate-900 leading-snug">
                      Pothole on Main Road
                    </h4>
                    <p className="text-[10px] text-slate-500 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                      <span>SV Road, Bandra West, Mumbai</span>
                    </p>
                  </div>

                  {/* 4-Step Vertical Timeline */}
                  <div className="bg-[#F8FAFC] rounded-xl p-2.5 border border-slate-100 space-y-2">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded-full bg-emerald-500 text-white flex items-center justify-center text-[10px] shrink-0">
                        ✓
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="text-[10px] font-bold text-slate-800 block leading-tight">Submitted</span>
                        <span className="text-[9px] text-slate-400">Issue reported successfully</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px] shrink-0">
                        ✓
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="text-[10px] font-bold text-slate-800 block leading-tight">Verified</span>
                        <span className="text-[9px] text-slate-400">Reviewed by municipality</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded-full bg-amber-500 text-white flex items-center justify-center text-[10px] shrink-0 animate-pulse">
                        ●
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="text-[10px] font-bold text-amber-700 block leading-tight">In Progress</span>
                        <span className="text-[9px] text-slate-500">Crew dispatched on-site</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 opacity-50">
                      <div className="w-4 h-4 rounded-full bg-slate-200 text-slate-400 flex items-center justify-center text-[10px] shrink-0">
                        ○
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="text-[10px] font-semibold text-slate-600 block leading-tight">Resolved</span>
                        <span className="text-[9px] text-slate-400">Inspection pending</span>
                      </div>
                    </div>
                  </div>

                  {/* Button inside phone */}
                  <Link
                    to="/explore"
                    className="w-full py-2 bg-[#1D4ED8] text-white text-[10px] font-semibold rounded-lg flex items-center justify-center shadow-xs"
                  >
                    View Real-Time Updates
                  </Link>
                </div>
              </div>

              {/* Floating badges next to phone (desktop only) */}
              <div className="hidden sm:block absolute -right-6 top-8 bg-white/95 backdrop-blur-xs p-2.5 rounded-xl border border-slate-200/90 shadow-card text-left space-y-1 animate-bounce-subtle z-20">
                <div className="flex items-center gap-1.5">
                  <div className="w-4 h-4 rounded-full bg-emerald-500 text-white flex items-center justify-center text-[10px]">
                    ✓
                  </div>
                  <span className="text-xs font-bold text-slate-800">Verified</span>
                </div>
                <p className="text-[10px] text-slate-500">Ward 12 Municipal Review</p>
              </div>

              <div className="hidden sm:block absolute -left-6 bottom-14 bg-white/95 backdrop-blur-xs p-2.5 rounded-xl border border-slate-200/90 shadow-card text-left space-y-1 z-20">
                <div className="flex items-center gap-1.5">
                  <div className="w-4 h-4 rounded-full bg-amber-500 text-white flex items-center justify-center text-[10px]">
                    ●
                  </div>
                  <span className="text-xs font-bold text-slate-800">Field Crew Active</span>
                </div>
                <p className="text-[10px] text-slate-500">Pothole patching underway</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: STATS CARD OVERLAPPING HERO */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 -mt-12 sm:-mt-16 relative z-30">
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-card p-6 sm:p-7">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-0 md:divide-x divide-slate-100">
            {/* Stat 1: Total Reports */}
            <div className="flex items-center gap-3.5 md:px-6">
              <div className="w-12 h-12 rounded-full bg-blue-50 text-[#1D4ED8] flex items-center justify-center shrink-0">
                <FileText className="w-6 h-6" />
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-extrabold text-[#0F2A5C] tracking-tight">
                  {loading ? '...' : stats.total}
                </div>
                <div className="text-xs font-medium text-slate-500">Total Reports</div>
              </div>
            </div>

            {/* Stat 2: In Progress */}
            <div className="flex items-center gap-3.5 md:px-6">
              <div className="w-12 h-12 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                <Clock className="w-6 h-6" />
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-extrabold text-amber-600 tracking-tight">
                  {loading ? '...' : stats.inProgress}
                </div>
                <div className="text-xs font-medium text-slate-500">In Progress</div>
              </div>
            </div>

            {/* Stat 3: Resolved */}
            <div className="flex items-center gap-3.5 md:px-6">
              <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-extrabold text-emerald-600 tracking-tight">
                  {loading ? '...' : stats.resolved}
                </div>
                <div className="text-xs font-medium text-slate-500">Resolved</div>
              </div>
            </div>

            {/* Stat 4: Avg Resolution */}
            <div className="flex items-center gap-3.5 md:px-6">
              <div className="w-12 h-12 rounded-full bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
                <Clock className="w-6 h-6" />
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-extrabold text-sky-600 tracking-tight">
                  {stats.avgResolution}
                </div>
                <div className="text-xs font-medium text-slate-500">Avg. Resolution Time</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: HOW CIVICLENS WORKS */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-12">
        <div>
          <span className="px-3 py-1 rounded-full bg-blue-50 text-[#1D4ED8] text-xs font-bold tracking-wider uppercase border border-blue-200">
            HOW IT WORKS
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F2A5C] tracking-tight mt-3">
            From Report to Resolution
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 max-w-lg mx-auto mt-2">
            A simple, transparent process to get civic issues fixed in your neighborhood.
          </p>
        </div>

        {/* 4 Cards in a row with numbers and arrows */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Step 1 */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-card text-left space-y-3 relative group hover:border-[#1D4ED8] transition-colors">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#1D4ED8] flex items-center justify-center">
                <MapPin className="w-5 h-5" />
              </div>
              <span className="w-6 h-6 rounded-full bg-[#1D4ED8] text-white text-xs font-bold flex items-center justify-center">
                1
              </span>
            </div>
            <h3 className="text-base font-bold text-[#0F2A5C]">Report</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Submit an issue with photo, description, and exact GPS coordinates on the interactive map.
            </p>
          </div>

          {/* Step 2 */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-card text-left space-y-3 relative group hover:border-[#1D4ED8] transition-colors">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#1D4ED8] flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <span className="w-6 h-6 rounded-full bg-[#1D4ED8] text-white text-xs font-bold flex items-center justify-center">
                2
              </span>
            </div>
            <h3 className="text-base font-bold text-[#0F2A5C]">Verify</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Municipal team reviews the complaint, eliminates duplicates, and verifies urgency level.
            </p>
          </div>

          {/* Step 3 */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-card text-left space-y-3 relative group hover:border-[#1D4ED8] transition-colors">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#1D4ED8] flex items-center justify-center">
                <Wrench className="w-5 h-5" />
              </div>
              <span className="w-6 h-6 rounded-full bg-[#1D4ED8] text-white text-xs font-bold flex items-center justify-center">
                3
              </span>
            </div>
            <h3 className="text-base font-bold text-[#0F2A5C]">Act</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Assigned field crew receives the work order, navigates to location, and executes repairs.
            </p>
          </div>

          {/* Step 4 */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-card text-left space-y-3 relative group hover:border-[#1D4ED8] transition-colors">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#1D4ED8] flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <span className="w-6 h-6 rounded-full bg-[#1D4ED8] text-white text-xs font-bold flex items-center justify-center">
                4
              </span>
            </div>
            <h3 className="text-base font-bold text-[#0F2A5C]">Track</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Monitor real-time progress until final resolution with timestamped proof on public timeline.
            </p>
          </div>
        </div>
      </section>

      {/* SECTION 4: KEY FEATURES */}
      <section className="py-16 bg-white border-y border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center">
            <span className="px-3 py-1 rounded-full bg-blue-50 text-[#1D4ED8] text-xs font-bold tracking-wider uppercase border border-blue-200">
              KEY FEATURES
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F2A5C] tracking-tight mt-3">
              A Smarter Way to Manage Civic Issues
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 max-w-lg mx-auto mt-2">
              Structured civic tools built for transparent citizen reporting and efficient municipal governance.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-6 rounded-2xl border border-slate-200/90 bg-[#F8FAFC]/50 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-blue-100/70 text-[#1D4ED8] flex items-center justify-center">
                <MapPin className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-[#0F2A5C]">Geo-Tagged Reports</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Accurate pin-drop location tagging paired with mandatory on-site photo evidence.
              </p>
            </div>

            <div className="p-6 rounded-2xl border border-slate-200/90 bg-[#F8FAFC]/50 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-amber-100/70 text-amber-700 flex items-center justify-center">
                <Layers className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-[#0F2A5C]">Duplicate Detection</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Finds and links similar nearby complaints within 250m to prevent duplicate work orders.
              </p>
            </div>

            <div className="p-6 rounded-2xl border border-slate-200/90 bg-[#F8FAFC]/50 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-100/70 text-emerald-700 flex items-center justify-center">
                <BarChart2 className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-[#0F2A5C]">Priority Scoring</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Explainable, rule-based priority scoring based on hazard severity, age, and corroboration.
              </p>
            </div>

            <div className="p-6 rounded-2xl border border-slate-200/90 bg-[#F8FAFC]/50 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-sky-100/70 text-sky-700 flex items-center justify-center">
                <Clock className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-[#0F2A5C]">Real-Time Tracking</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Track every stage from intake to resolution with public updates and field notes.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5: LIVE CIVIC ISSUES MAP CARD */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-card p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs font-bold text-[#1D4ED8] uppercase tracking-wider">
                COMMUNITY OVERVIEW
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F2A5C] tracking-tight mt-1">
                Live Civic Issues Map
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Explore real-time reports across Mumbai with interactive status pins.
              </p>
            </div>

            <Link
              to="/explore"
              className="btn-primary h-10 px-5 text-xs rounded-xl flex items-center gap-1.5 shadow-2xs self-start sm:self-auto shrink-0"
            >
              <span>Explore Full Map</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="h-[360px] sm:h-[420px] rounded-xl overflow-hidden border border-slate-200">
            <MapView
              reports={reports}
              center={[19.0760, 72.8777]}
              zoom={12}
              height="100%"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500 pt-2 border-t border-slate-100">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Potholes
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-sky-500" /> Water Leaks
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Garbage
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-600" /> Drainage
              </span>
            </div>
            <span className="font-semibold text-slate-700">
              Showing {reports.length} seeded Mumbai reports
            </span>
          </div>
        </div>
      </section>

      {/* SECTION 6: CTA BANNER (DARK NAVY WITH SKYLINE) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="bg-[#0F2A5C] rounded-2xl p-8 sm:p-12 text-white relative overflow-hidden flex flex-col sm:flex-row items-center justify-between gap-6 shadow-elevated">
          {/* Subtle Skyline in banner background */}
          <div className="absolute inset-0 flex items-end justify-center pointer-events-none opacity-15">
            <svg viewBox="0 0 1000 120" className="w-full h-auto" fill="currentColor">
              <rect x="50" y="30" width="40" height="90" />
              <rect x="110" y="10" width="60" height="110" />
              <rect x="190" y="40" width="50" height="80" />
              <rect x="260" y="20" width="55" height="100" />
              <rect x="340" y="50" width="70" height="70" />
              <rect x="430" y="15" width="45" height="105" />
              <rect x="500" y="35" width="60" height="85" />
              <rect x="580" y="10" width="50" height="110" />
              <rect x="650" y="45" width="70" height="75" />
              <rect x="740" y="25" width="55" height="95" />
              <rect x="820" y="40" width="60" height="80" />
            </svg>
          </div>

          <div className="space-y-2 relative z-10 text-center sm:text-left">
            <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Be a Part of a Cleaner, Safer City
            </h3>
            <p className="text-slate-300 text-xs sm:text-sm max-w-lg">
              Spot a hazard in your street? Submit a report on CivicLens and help your community thrive.
            </p>
          </div>

          <Link
            to="/report"
            className="relative z-10 px-7 h-12 bg-white hover:bg-slate-100 text-[#0F2A5C] rounded-xl text-sm font-bold flex items-center gap-2 shrink-0 transition-colors shadow-sm"
          >
            <span>Report an Issue</span>
            <ArrowRight className="w-4 h-4 text-[#1D4ED8]" />
          </Link>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;