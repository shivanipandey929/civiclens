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
  Sparkles,
  BarChart2,
  Check,
  FileText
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
    <div className="bg-[#F6F6F6] min-h-screen text-[#000000]">
      {/* SECTION 1: HERO */}
      <section className="relative overflow-hidden bg-white pt-12 pb-24 lg:pt-16 lg:pb-32 border-b border-[#E2E2E2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            {/* Left Content */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              {/* Top Pill */}
              <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#F3F3F3] text-[#000000] text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Smart Civic Platform</span>
              </div>

              {/* Main Headline */}
              <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-bold text-[#000000] tracking-[-0.02em] leading-[1.12]">
                Building Better Communities, <br />
                <span className="text-[#000000]">One Report at a Time.</span>
              </h1>

              {/* Subtitle */}
              <p className="text-base sm:text-lg text-[#545454] max-w-xl mx-auto lg:mx-0 leading-relaxed font-normal">
                Report civic issues, track real-time progress, and collaborate with your municipality for a cleaner, safer, and smarter city.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3.5 pt-2">
                <Link
                  to="/report"
                  className="h-[48px] px-6 bg-[#000000] hover:bg-[#1F1F1F] text-white rounded-[8px] text-sm font-semibold flex items-center gap-2 transition-colors"
                >
                  <span>Report an Issue</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <Link
                  to="/explore"
                  className="inline-flex items-center gap-2 px-6 h-[48px] bg-[#F3F3F3] hover:bg-[#EAEAEA] text-[#000000] rounded-[8px] text-sm font-semibold transition-colors"
                >
                  <MapPin className="w-4 h-4 text-[#000000]" />
                  <span>Explore Live Map</span>
                </Link>
              </div>

              {/* Three Check Items under buttons */}
              <div className="pt-3 flex flex-wrap items-center justify-center lg:justify-start gap-6 text-xs text-[#545454] font-medium">
                <div className="flex items-center gap-1.5">
                  <div className="w-4 h-4 rounded-full bg-[#DFF5E8] text-[#05944F] flex items-center justify-center">
                    <Check className="w-3 h-3 stroke-[2.5]" />
                  </div>
                  <span>Geo-tagged Reports</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-4 h-4 rounded-full bg-[#E8F0FE] text-[#276EF1] flex items-center justify-center">
                    <Check className="w-3 h-3 stroke-[2.5]" />
                  </div>
                  <span>Real-time Tracking</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-4 h-4 rounded-full bg-[#F3F3F3] text-[#000000] flex items-center justify-center">
                    <Check className="w-3 h-3 stroke-[2.5]" />
                  </div>
                  <span>Transparent Resolution</span>
                </div>
              </div>
            </div>

            {/* Right Side: Flat Vector Illustration + HTML/CSS Phone Mockup */}
            <div className="lg:col-span-5 relative flex justify-center">
              {/* Background City Skyline & Road SVG */}
              <div className="absolute inset-0 flex items-end justify-center pointer-events-none opacity-40 -z-0">
                <svg
                  viewBox="0 0 500 380"
                  className="w-full h-auto max-w-lg"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <rect x="40" y="160" width="45" height="180" rx="3" fill="#E2E2E2" />
                  <rect x="95" y="120" width="55" height="220" rx="4" fill="#D4D4D4" />
                  <rect x="160" y="80" width="60" height="260" rx="4" fill="#E2E2E2" />
                  <rect x="230" y="130" width="50" height="210" rx="4" fill="#D4D4D4" />
                  <rect x="290" y="170" width="65" height="170" rx="4" fill="#E2E2E2" />
                  <rect x="365" y="140" width="50" height="200" rx="4" fill="#D4D4D4" />
                  <rect x="0" y="335" width="500" height="45" fill="#E2E2E2" rx="6" />
                </svg>
              </div>

              {/* Phone Mockup recolored to Uber theme */}
              <div className="relative z-10 w-72 sm:w-80 rounded-[36px] bg-[#000000] p-3 shadow-xl border-4 border-[#1F1F1F]">
                {/* Phone Notch/Island */}
                <div className="w-24 h-4 bg-[#1F1F1F] rounded-full mx-auto mb-2 flex items-center justify-center">
                  <div className="w-2.5 h-2.5 bg-[#000000] rounded-full" />
                </div>

                {/* Inner Phone Screen Content */}
                <div className="bg-white rounded-[24px] overflow-hidden p-3.5 space-y-3 border border-[#E2E2E2] text-left">
                  {/* App Header Inside Phone */}
                  <div className="flex items-center justify-between pb-2 border-b border-[#E2E2E2]">
                    <div className="flex items-center gap-1.5">
                      <div className="w-5 h-5 rounded-[4px] bg-[#000000] flex items-center justify-center text-white">
                        <MapPin className="w-3 h-3" />
                      </div>
                      <span className="font-bold text-xs text-[#000000]">CivicLens</span>
                    </div>
                    <span className="text-[10px] text-[#545454] font-mono">10:42 AM</span>
                  </div>

                  {/* Photo of Pothole inside phone */}
                  <div className="relative rounded-[8px] overflow-hidden bg-[#F3F3F3] border border-[#E2E2E2]">
                    <img
                      src="https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=500"
                      alt="Pothole on Main Road"
                      className="w-full h-24 object-cover"
                    />
                    <span className="absolute top-2 right-2 bg-[#FFF3D6] text-[#B76E00] text-[9px] font-bold px-2 py-0.5 rounded-full">
                      In Progress
                    </span>
                  </div>

                  {/* Defect details */}
                  <div>
                    <h4 className="font-bold text-xs text-[#000000] leading-snug">
                      Pothole on Main Road
                    </h4>
                    <p className="text-[10px] text-[#545454] flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3 text-[#545454] shrink-0" />
                      <span>SV Road, Bandra West, Mumbai</span>
                    </p>
                  </div>

                  {/* 4-Step Vertical Timeline */}
                  <div className="bg-[#F6F6F6] rounded-[8px] p-2.5 border border-[#E2E2E2] space-y-2">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded-full bg-[#05944F] text-white flex items-center justify-center text-[10px] shrink-0">
                        ✓
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="text-[10px] font-bold text-[#000000] block leading-tight">Submitted</span>
                        <span className="text-[9px] text-[#545454]">Issue reported successfully</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded-full bg-[#276EF1] text-white flex items-center justify-center text-[10px] shrink-0">
                        ✓
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="text-[10px] font-bold text-[#000000] block leading-tight">Verified</span>
                        <span className="text-[9px] text-[#545454]">Reviewed by municipality</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded-full bg-[#B76E00] text-white flex items-center justify-center text-[10px] shrink-0">
                        ●
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="text-[10px] font-bold text-[#B76E00] block leading-tight">In Progress</span>
                        <span className="text-[9px] text-[#545454]">Crew dispatched on-site</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 opacity-50">
                      <div className="w-4 h-4 rounded-full bg-[#E2E2E2] text-[#545454] flex items-center justify-center text-[10px] shrink-0">
                        ○
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="text-[10px] font-semibold text-[#545454] block leading-tight">Resolved</span>
                        <span className="text-[9px] text-[#545454]">Inspection pending</span>
                      </div>
                    </div>
                  </div>

                  {/* Button inside phone */}
                  <Link
                    to="/explore"
                    className="w-full py-2 bg-[#000000] text-white text-[10px] font-semibold rounded-[8px] flex items-center justify-center"
                  >
                    View Real-Time Updates
                  </Link>
                </div>
              </div>

              {/* Floating badges next to phone */}
              <div className="hidden sm:block absolute -right-6 top-8 bg-white p-2.5 rounded-[12px] border border-[#E2E2E2] text-left space-y-1 z-20">
                <div className="flex items-center gap-1.5">
                  <div className="w-4 h-4 rounded-full bg-[#DFF5E8] text-[#05944F] flex items-center justify-center text-[10px]">
                    ✓
                  </div>
                  <span className="text-xs font-bold text-[#000000]">Verified</span>
                </div>
                <p className="text-[10px] text-[#545454]">Ward 12 Municipal Review</p>
              </div>

              <div className="hidden sm:block absolute -left-6 bottom-14 bg-white p-2.5 rounded-[12px] border border-[#E2E2E2] text-left space-y-1 z-20">
                <div className="flex items-center gap-1.5">
                  <div className="w-4 h-4 rounded-full bg-[#FFF3D6] text-[#B76E00] flex items-center justify-center text-[10px]">
                    ●
                  </div>
                  <span className="text-xs font-bold text-[#000000]">Field Crew Active</span>
                </div>
                <p className="text-[10px] text-[#545454]">Pothole patching underway</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: STATS CARD OVERLAPPING HERO */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 -mt-12 sm:-mt-16 relative z-30">
        <div className="bg-white rounded-[12px] border border-[#E2E2E2] p-6 sm:p-7">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-0 md:divide-x divide-[#E2E2E2]">
            {/* Stat 1: Total Reports */}
            <div className="flex items-center gap-3.5 md:px-6">
              <div className="w-12 h-12 rounded-full bg-[#F3F3F3] text-[#000000] flex items-center justify-center shrink-0">
                <FileText className="w-6 h-6" />
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-bold text-[#000000] tracking-tight">
                  {loading ? '...' : stats.total}
                </div>
                <div className="text-xs font-medium text-[#545454]">Total Reports</div>
              </div>
            </div>

            {/* Stat 2: In Progress */}
            <div className="flex items-center gap-3.5 md:px-6">
              <div className="w-12 h-12 rounded-full bg-[#FFF3D6] text-[#B76E00] flex items-center justify-center shrink-0">
                <Clock className="w-6 h-6" />
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-bold text-[#B76E00] tracking-tight">
                  {loading ? '...' : stats.inProgress}
                </div>
                <div className="text-xs font-medium text-[#545454]">In Progress</div>
              </div>
            </div>

            {/* Stat 3: Resolved */}
            <div className="flex items-center gap-3.5 md:px-6">
              <div className="w-12 h-12 rounded-full bg-[#DFF5E8] text-[#05944F] flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-bold text-[#05944F] tracking-tight">
                  {loading ? '...' : stats.resolved}
                </div>
                <div className="text-xs font-medium text-[#545454]">Resolved</div>
              </div>
            </div>

            {/* Stat 4: Avg Resolution */}
            <div className="flex items-center gap-3.5 md:px-6">
              <div className="w-12 h-12 rounded-full bg-[#F3F3F3] text-[#000000] flex items-center justify-center shrink-0">
                <Clock className="w-6 h-6" />
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-bold text-[#000000] tracking-tight">
                  {stats.avgResolution}
                </div>
                <div className="text-xs font-medium text-[#545454]">Avg. Resolution Time</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: HOW CIVICLENS WORKS */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-12">
        <div>
          <span className="px-3 py-1 rounded-full bg-[#F3F3F3] text-[#000000] text-xs font-bold tracking-wider uppercase">
            HOW IT WORKS
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#000000] tracking-tight mt-3">
            From Report to Resolution
          </h2>
          <p className="text-xs sm:text-sm text-[#545454] max-w-lg mx-auto mt-2">
            A simple, transparent process to get civic issues fixed in your neighborhood.
          </p>
        </div>

        {/* 4 Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-[12px] border border-[#E2E2E2] text-left space-y-3">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-[8px] bg-[#F3F3F3] text-[#000000] flex items-center justify-center">
                <MapPin className="w-5 h-5" />
              </div>
              <span className="w-6 h-6 rounded-full bg-[#000000] text-white text-xs font-bold flex items-center justify-center">
                1
              </span>
            </div>
            <h3 className="text-base font-bold text-[#000000]">Report</h3>
            <p className="text-xs text-[#545454] leading-relaxed">
              Submit an issue with photo, description, and exact GPS coordinates on the interactive map.
            </p>
          </div>

          <div className="bg-white p-6 rounded-[12px] border border-[#E2E2E2] text-left space-y-3">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-[8px] bg-[#F3F3F3] text-[#000000] flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <span className="w-6 h-6 rounded-full bg-[#000000] text-white text-xs font-bold flex items-center justify-center">
                2
              </span>
            </div>
            <h3 className="text-base font-bold text-[#000000]">Verify</h3>
            <p className="text-xs text-[#545454] leading-relaxed">
              Municipal team reviews the complaint, eliminates duplicates, and verifies urgency level.
            </p>
          </div>

          <div className="bg-white p-6 rounded-[12px] border border-[#E2E2E2] text-left space-y-3">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-[8px] bg-[#F3F3F3] text-[#000000] flex items-center justify-center">
                <Wrench className="w-5 h-5" />
              </div>
              <span className="w-6 h-6 rounded-full bg-[#000000] text-white text-xs font-bold flex items-center justify-center">
                3
              </span>
            </div>
            <h3 className="text-base font-bold text-[#000000]">Act</h3>
            <p className="text-xs text-[#545454] leading-relaxed">
              Assigned field crew receives the work order, navigates to location, and executes repairs.
            </p>
          </div>

          <div className="bg-white p-6 rounded-[12px] border border-[#E2E2E2] text-left space-y-3">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-[8px] bg-[#F3F3F3] text-[#000000] flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <span className="w-6 h-6 rounded-full bg-[#000000] text-white text-xs font-bold flex items-center justify-center">
                4
              </span>
            </div>
            <h3 className="text-base font-bold text-[#000000]">Track</h3>
            <p className="text-xs text-[#545454] leading-relaxed">
              Monitor real-time progress until final resolution with timestamped proof on public timeline.
            </p>
          </div>
        </div>
      </section>

      {/* SECTION 4: KEY FEATURES */}
      <section className="py-16 bg-white border-y border-[#E2E2E2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center">
            <span className="px-3 py-1 rounded-full bg-[#F3F3F3] text-[#000000] text-xs font-bold tracking-wider uppercase">
              KEY FEATURES
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#000000] tracking-tight mt-3">
              A Smarter Way to Manage Civic Issues
            </h2>
            <p className="text-xs sm:text-sm text-[#545454] max-w-lg mx-auto mt-2">
              Structured civic tools built for transparent citizen reporting and efficient municipal governance.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-6 rounded-[12px] border border-[#E2E2E2] bg-[#F6F6F6] space-y-3">
              <div className="w-10 h-10 rounded-[8px] bg-white text-[#000000] border border-[#E2E2E2] flex items-center justify-center">
                <MapPin className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-[#000000]">Geo-Tagged Reports</h3>
              <p className="text-xs text-[#545454] leading-relaxed">
                Accurate pin-drop location tagging paired with mandatory on-site photo evidence.
              </p>
            </div>

            <div className="p-6 rounded-[12px] border border-[#E2E2E2] bg-[#F6F6F6] space-y-3">
              <div className="w-10 h-10 rounded-[8px] bg-white text-[#000000] border border-[#E2E2E2] flex items-center justify-center">
                <Layers className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-[#000000]">Duplicate Detection</h3>
              <p className="text-xs text-[#545454] leading-relaxed">
                Finds and links similar nearby complaints within 250m to prevent duplicate work orders.
              </p>
            </div>

            <div className="p-6 rounded-[12px] border border-[#E2E2E2] bg-[#F6F6F6] space-y-3">
              <div className="w-10 h-10 rounded-[8px] bg-white text-[#000000] border border-[#E2E2E2] flex items-center justify-center">
                <BarChart2 className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-[#000000]">Priority Scoring</h3>
              <p className="text-xs text-[#545454] leading-relaxed">
                Explainable, rule-based priority scoring based on hazard severity, age, and corroboration.
              </p>
            </div>

            <div className="p-6 rounded-[12px] border border-[#E2E2E2] bg-[#F6F6F6] space-y-3">
              <div className="w-10 h-10 rounded-[8px] bg-white text-[#000000] border border-[#E2E2E2] flex items-center justify-center">
                <Clock className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-[#000000]">Real-Time Tracking</h3>
              <p className="text-xs text-[#545454] leading-relaxed">
                Track every stage from intake to resolution with public updates and field notes.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5: LIVE CIVIC ISSUES MAP CARD */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="bg-white rounded-[12px] border border-[#E2E2E2] p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs font-bold text-[#276EF1] uppercase tracking-wider">
                COMMUNITY OVERVIEW
              </span>
              <h2 className="text-xl sm:text-2xl font-bold text-[#000000] tracking-tight mt-1">
                Live Civic Issues Map
              </h2>
              <p className="text-xs sm:text-sm text-[#545454] mt-1">
                Explore real-time reports across Mumbai with interactive status pins.
              </p>
            </div>

            <Link
              to="/explore"
              className="h-[40px] px-5 text-xs bg-[#000000] hover:bg-[#1F1F1F] text-white font-semibold rounded-[8px] flex items-center gap-1.5 self-start sm:self-auto shrink-0 transition-colors"
            >
              <span>Explore Full Map</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="h-[360px] sm:h-[420px] rounded-[8px] overflow-hidden border border-[#E2E2E2]">
            <MapView
              reports={reports}
              center={[19.0760, 72.8777]}
              zoom={12}
              height="100%"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 text-xs text-[#545454] pt-2 border-t border-[#E2E2E2]">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#EF4444]" /> Potholes
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#06B6D4]" /> Water Leaks
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#10B981]" /> Garbage
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#6366F1]" /> Drainage
              </span>
            </div>
            <span className="font-semibold text-[#000000]">
              Showing {reports.length} seeded Mumbai reports
            </span>
          </div>
        </div>
      </section>

      {/* SECTION 6: CTA BANNER (SOLID BLACK WITH WHITE BUTTON) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="bg-[#000000] rounded-[12px] p-8 sm:p-12 text-white relative overflow-hidden flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="space-y-2 relative z-10 text-center sm:text-left">
            <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Be a Part of a Cleaner, Safer City
            </h3>
            <p className="text-[#A0A0A0] text-xs sm:text-sm max-w-lg">
              Spot a hazard in your street? Submit a report on CivicLens and help your community thrive.
            </p>
          </div>

          <Link
            to="/report"
            className="relative z-10 px-6 h-[48px] bg-white hover:bg-[#F3F3F3] text-[#000000] rounded-[8px] text-sm font-bold flex items-center gap-2 shrink-0 transition-colors"
          >
            <span>Report an Issue</span>
            <ArrowRight className="w-4 h-4 text-[#000000]" />
          </Link>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
