import React, { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import MapView from '../components/MapView';
import PriorityBadge from '../components/PriorityBadge';
import StatusBadge from '../components/StatusBadge';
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
  FileText,
  AlertTriangle,
  Search,
  Eye,
  Sliders,
  RefreshCw,
  Plus
} from 'lucide-react';
import { Button, Card, Badge } from '../components/ui';

const CITY_CENTER = [19.0760, 72.8777];

// Animated Number Counter Hook for Live Stats
const useAnimatedCount = (targetValue, duration = 1200) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (typeof targetValue !== 'number' || isNaN(targetValue)) {
      setCount(targetValue);
      return;
    }

    let start = 0;
    const end = targetValue;
    const totalFrames = Math.round(duration / 16);
    let frame = 0;

    const counter = setInterval(() => {
      frame++;
      const progress = frame / totalFrames;
      // ease-out cubic
      const current = Math.round(end * (1 - Math.pow(1 - progress, 3)));

      if (frame >= totalFrames) {
        setCount(end);
        clearInterval(counter);
      } else {
        setCount(current);
      }
    }, 16);

    return () => clearInterval(counter);
  }, [targetValue, duration]);

  return count;
};

const StatItem = ({ label, value, isNumeric = true, suffix = '' }) => {
  const animatedNumber = useAnimatedCount(isNumeric ? value : 0);
  return (
    <div className="space-y-1">
      <div className="text-3xl sm:text-4xl font-extrabold text-[#000000] tracking-tight">
        {isNumeric ? `${animatedNumber}${suffix}` : value}
      </div>
      <div className="text-xs font-semibold text-[#545454] uppercase tracking-wider">
        {label}
      </div>
    </div>
  );
};

const LandingPage = () => {
  const [reports, setReports] = useState([]);
  const [stats, setStats] = useState({
    total: 30,
    resolved: 11,
    inProgress: 11,
    avgResolution: '8.4 hrs'
  });
  const [loading, setLoading] = useState(true);

  // Phone Mockup Active Timeline Step (ticks 0 -> 1 -> 2 -> 3)
  const [mockupStep, setMockupStep] = useState(0);

  // Interactive Priority Score Demo State
  const [demoSeverity, setDemoSeverity] = useState('High');
  const [demoDays, setDemoDays] = useState(3);
  const [demoNearby, setDemoNearby] = useState(1);

  useEffect(() => {
    document.title = 'CivicLens | Building Better Communities';
  }, []);

  // Fetch real statistics & reports from the API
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
        console.warn('Landing data fetch note:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchLandingData();
  }, []);

  // Phone Mockup Timeline Loop
  useEffect(() => {
    const interval = setInterval(() => {
      setMockupStep((prev) => (prev + 1) % 4);
    }, 2400);
    return () => clearInterval(interval);
  }, []);

  // Demo Priority Score Calculation Formula
  const sevPoints = {
    Low: 15,
    Medium: 30,
    High: 45,
    Critical: 60
  }[demoSeverity];

  let agePoints = 0;
  if (demoDays <= 1) agePoints = 0;
  else if (demoDays <= 3) agePoints = 8;
  else if (demoDays <= 7) agePoints = 16;
  else agePoints = 25;

  const corroborationPoints = Math.min(demoNearby, 3) * 5;
  const demoTotalScore = Math.min(100, sevPoints + agePoints + corroborationPoints);

  const mockupSteps = [
    { label: 'Submitted', color: '#545454' },
    { label: 'Verified', color: '#276EF1' },
    { label: 'In Progress', color: '#B76E00' },
    { label: 'Resolved', color: '#05944F' }
  ];

  return (
    <div className="bg-[#F6F6F6] min-h-screen text-[#000000]">
      {/* ============================================================== */}
      {/* 1. HERO SECTION (Black #000 background, white text, 64px font) */}
      {/* ============================================================== */}
      <section className="bg-[#000000] text-white pt-14 pb-28 sm:pt-20 sm:pb-36 lg:pt-24 lg:pb-40 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            {/* Left Content */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <span className="inline-block text-xs font-bold uppercase tracking-widest text-[#A0A0A0]">
                Smart Municipal Infrastructure
              </span>

              {/* 64px Desktop / 40px Mobile Headline */}
              <h1 className="text-[40px] sm:text-[64px] font-extrabold tracking-tight text-white leading-[1.08]">
                Building Better Communities, One Report at a Time.
              </h1>

              {/* One-line subtitle in #CFCFCF */}
              <p className="text-base sm:text-lg text-[#CFCFCF] max-w-xl mx-auto lg:mx-0 leading-relaxed font-normal">
                Report civic issues, track real-time resolution, and hold public works accountable for a cleaner, safer city.
              </p>

              {/* Action Buttons: Solid White & Outline White */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3.5 pt-2">
                <Link
                  to="/report"
                  className="h-[48px] px-6 bg-white hover:bg-[#EEEEEE] text-[#000000] rounded-[8px] text-sm font-bold flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <span>Report an Issue</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <Link
                  to="/explore"
                  className="h-[48px] px-6 border border-white text-white hover:bg-white/10 rounded-[8px] text-sm font-bold flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <MapPin className="w-4 h-4" />
                  <span>Explore Live Map</span>
                </Link>
              </div>
            </div>

            {/* Right Phone Mockup (HTML/CSS, 6s gentle float, ticking timeline) */}
            <div className="lg:col-span-5 relative flex items-center justify-center">
              {/* Floating Status Chips */}
              <div className="hidden sm:block absolute -top-4 -left-6 z-20 px-3.5 py-1.5 rounded-[8px] bg-white text-[#000000] shadow-xl text-xs font-bold border border-[#E2E2E2] animate-bounce">
                ⚡ Pothole Reported
              </div>
              <div className="hidden sm:block absolute top-1/2 -right-8 z-20 px-3.5 py-1.5 rounded-[8px] bg-[#DFF5E8] text-[#05944F] shadow-xl text-xs font-bold border border-[#05944F]/20">
                ✓ Repair Verified
              </div>
              <div className="hidden sm:block absolute -bottom-6 -left-4 z-20 px-3.5 py-1.5 rounded-[8px] bg-white text-[#000000] shadow-xl text-xs font-bold border border-[#E2E2E2]">
                📍 Mumbai Ward H-West
              </div>

              {/* Phone Chassis */}
              <div className="w-[300px] sm:w-[320px] rounded-[38px] p-3 bg-[#1A1A1A] border-4 border-[#333333] shadow-2xl float-phone relative">
                {/* Speaker Notch */}
                <div className="w-20 h-4 bg-[#111111] rounded-full mx-auto mb-2 flex items-center justify-center">
                  <div className="w-3 h-1 bg-[#333333] rounded-full" />
                </div>

                {/* Inner Screen */}
                <div className="bg-white rounded-[26px] p-4 text-[#000000] space-y-3.5 overflow-hidden">
                  <div className="flex items-center justify-between pb-2 border-b border-[#E2E2E2]">
                    <div className="flex items-center gap-1.5">
                      <div className="w-4 h-4 bg-[#000000] rounded flex items-center justify-center text-white">
                        <MapPin className="w-2.5 h-2.5 text-white" />
                      </div>
                      <span className="font-bold text-xs">CivicLens</span>
                    </div>
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#DFF5E8] text-[#05944F]">
                      Live Sync
                    </span>
                  </div>

                  {/* Photo Evidence in Phone */}
                  <div className="h-28 rounded-[10px] bg-black overflow-hidden relative">
                    <img
                      src="https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=500&auto=format&fit=crop&q=80"
                      alt="Pothole issue"
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute bottom-1.5 left-1.5 bg-black/80 text-white font-mono text-[9px] px-1.5 py-0.5 rounded">
                      CVL-2026-4029
                    </span>
                  </div>

                  <div>
                    <h4 className="font-bold text-xs text-[#000000] leading-snug">
                      Deep Pothole at Linking Rd
                    </h4>
                    <p className="text-[10px] text-[#545454] mt-0.5">
                      Bandra West • Priority Score: 85/100
                    </p>
                  </div>

                  {/* Ticking 4-Step Progression */}
                  <div className="pt-2 border-t border-[#E2E2E2]">
                    <div className="flex items-center justify-between text-[9px] font-bold uppercase tracking-wider text-[#545454] mb-1.5">
                      <span>Status Flow</span>
                      <span style={{ color: mockupSteps[mockupStep].color }}>
                        {mockupSteps[mockupStep].label}
                      </span>
                    </div>

                    <div className="grid grid-cols-4 gap-1">
                      {mockupSteps.map((step, idx) => (
                        <div
                          key={step.label}
                          className={`h-1.5 rounded-full transition-all duration-300 ${
                            idx <= mockupStep ? 'bg-[#000000]' : 'bg-[#E2E2E2]'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================== */}
      {/* 2. LIVE STATS CARD (White card overlapping the hero's edge)   */}
      {/* ============================================================== */}
      <section className="-mt-14 sm:-mt-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-20">
        <div className="bg-white rounded-[16px] border border-[#E2E2E2] shadow-lg p-6 sm:p-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 divide-y sm:divide-y-0 sm:divide-x divide-[#E2E2E2]">
            <div className="pt-2 sm:pt-0">
              <StatItem label="Total Reports Logged" value={stats.total} />
            </div>
            <div className="pt-4 sm:pt-0 sm:pl-8">
              <StatItem label="Active in Progress" value={stats.inProgress} />
            </div>
            <div className="pt-4 sm:pt-0 sm:pl-8">
              <StatItem label="Verified Resolved" value={stats.resolved} />
            </div>
            <div className="pt-4 sm:pt-0 sm:pl-8">
              <StatItem
                label="Avg. Resolution Time"
                value={stats.avgResolution}
                isNumeric={false}
              />
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================== */}
      {/* 3. HOW IT WORKS (4 steps, connector line, hover lift)         */}
      {/* ============================================================== */}
      <section className="py-20 sm:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="text-center space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-[#545454]">
            Transparent Operational Pipeline
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#000000] tracking-tight">
            How It Works
          </h2>
          <p className="text-sm text-[#545454] max-w-xl mx-auto">
            From resident submission to confirmed municipal resolution in four accountable stages.
          </p>
        </div>

        <div className="relative">
          {/* Connector Line across cards */}
          <div className="hidden lg:block absolute top-1/2 left-8 right-8 h-[2px] bg-[#E2E2E2] -translate-y-6 z-0" />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 relative z-10">
            {/* Step 1 */}
            <div className="bg-white p-6 rounded-[12px] border border-[#E2E2E2] shadow-xs space-y-3 hover:-translate-y-1.5 hover:shadow-md transition-all duration-200">
              <div className="w-10 h-10 rounded-[8px] bg-[#000000] text-white font-bold flex items-center justify-center text-sm">
                01
              </div>
              <h3 className="text-base font-bold text-[#000000]">1. Report</h3>
              <p className="text-xs text-[#545454] leading-relaxed">
                Take a quick photo and mark the defect location. GPS coordinates and category are captured instantly.
              </p>
            </div>

            {/* Step 2 */}
            <div className="bg-white p-6 rounded-[12px] border border-[#E2E2E2] shadow-xs space-y-3 hover:-translate-y-1.5 hover:shadow-md transition-all duration-200">
              <div className="w-10 h-10 rounded-[8px] bg-[#000000] text-white font-bold flex items-center justify-center text-sm">
                02
              </div>
              <h3 className="text-base font-bold text-[#000000]">2. Verify</h3>
              <p className="text-xs text-[#545454] leading-relaxed">
                Municipal intake staff verifies defect details, clusters duplicate reports within 500m, and validates urgency.
              </p>
            </div>

            {/* Step 3 */}
            <div className="bg-white p-6 rounded-[12px] border border-[#E2E2E2] shadow-xs space-y-3 hover:-translate-y-1.5 hover:shadow-md transition-all duration-200">
              <div className="w-10 h-10 rounded-[8px] bg-[#000000] text-white font-bold flex items-center justify-center text-sm">
                03
              </div>
              <h3 className="text-base font-bold text-[#000000]">3. Act</h3>
              <p className="text-xs text-[#545454] leading-relaxed">
                Automated triage assigns the repair to the appropriate field squad, updating live dispatch status.
              </p>
            </div>

            {/* Step 4 */}
            <div className="bg-white p-6 rounded-[12px] border border-[#E2E2E2] shadow-xs space-y-3 hover:-translate-y-1.5 hover:shadow-md transition-all duration-200">
              <div className="w-10 h-10 rounded-[8px] bg-[#000000] text-white font-bold flex items-center justify-center text-sm">
                04
              </div>
              <h3 className="text-base font-bold text-[#000000]">4. Resolve</h3>
              <p className="text-xs text-[#545454] leading-relaxed">
                Field officers upload before/after proof photos. Citizens are notified and submit star ratings.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================== */}
      {/* 4. FEATURES as a BENTO GRID (2 rows, mix white & black cards) */}
      {/* ============================================================== */}
      <section className="py-16 sm:py-20 bg-white border-y border-[#E2E2E2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="text-center space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#545454]">
              Platform Architecture
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#000000] tracking-tight">
              Built for Speed, Transparency, and Scale
            </h2>
            <p className="text-sm text-[#545454] max-w-xl mx-auto">
              Every feature exists to eliminate municipal delays and empower citizen oversight.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Bento Row 1 - Card 1 (Span 2) */}
            <div className="md:col-span-2 bg-[#000000] text-white p-8 rounded-[16px] space-y-4 flex flex-col justify-between">
              <div className="w-10 h-10 rounded-[8px] bg-white/10 flex items-center justify-center">
                <MapPin className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white mb-2">
                  Geo-Tagged Reports with Zero API Keys
                </h3>
                <p className="text-xs sm:text-sm text-[#CFCFCF] leading-relaxed">
                  Pinpoint road defects, leaking mains, and broken lights on open Leaflet tiles without third-party proprietary mapping fees.
                </p>
              </div>
            </div>

            {/* Bento Row 1 - Card 2 */}
            <div className="bg-white p-8 rounded-[16px] border border-[#E2E2E2] space-y-4 shadow-xs flex flex-col justify-between">
              <div className="w-10 h-10 rounded-[8px] bg-[#F3F3F3] flex items-center justify-center">
                <Layers className="w-5 h-5 text-[#000000]" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#000000] mb-1.5">
                  Spatial Duplicate Detection
                </h3>
                <p className="text-xs text-[#545454] leading-relaxed">
                  Clusters reports within a 500m radius into corroboration points rather than filing duplicate tickets.
                </p>
              </div>
            </div>

            {/* Bento Row 2 - Card 3 */}
            <div className="bg-white p-8 rounded-[16px] border border-[#E2E2E2] space-y-4 shadow-xs flex flex-col justify-between">
              <div className="w-10 h-10 rounded-[8px] bg-[#F3F3F3] flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-[#000000]" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#000000] mb-1.5">
                  Explainable Priority Score
                </h3>
                <p className="text-xs text-[#545454] leading-relaxed">
                  Calculates a clear 0-100 score from hazard severity, duration open, and community corroborations.
                </p>
              </div>
            </div>

            {/* Bento Row 2 - Card 4 */}
            <div className="bg-white p-8 rounded-[16px] border border-[#E2E2E2] space-y-4 shadow-xs flex flex-col justify-between">
              <div className="w-10 h-10 rounded-[8px] bg-[#F3F3F3] flex items-center justify-center">
                <Clock className="w-5 h-5 text-[#000000]" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#000000] mb-1.5">
                  Real-Time Audit Timeline
                </h3>
                <p className="text-xs text-[#545454] leading-relaxed">
                  Chronological timestamps and field worker notes provide radical public accountability on every issue.
                </p>
              </div>
            </div>

            {/* Bento Row 2 - Card 5 (Span 1) */}
            <div className="bg-[#000000] text-white p-8 rounded-[16px] space-y-4 flex flex-col justify-between">
              <div className="w-10 h-10 rounded-[8px] bg-white/10 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white mb-1.5">
                  Role-Based Operations
                </h3>
                <p className="text-xs text-[#CFCFCF] leading-relaxed">
                  Dedicated interfaces for citizens, triage operators, and on-duty field officers with CSV exports.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================== */}
      {/* 5. INTERACTIVE PRIORITY SCORE DEMO                            */}
      {/* ============================================================== */}
      <section className="py-20 sm:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white p-6 sm:p-10 rounded-[16px] border border-[#E2E2E2] shadow-sm space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E2E2E2]">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#545454]">
                Interactive Simulator
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#000000] mt-1">
                Deterministic Priority Scoring
              </h2>
              <p className="text-xs sm:text-sm text-[#545454] mt-1 max-w-xl">
                Test the exact algorithm that ranks the triage queue. No hidden bias, no black box.
              </p>
            </div>

            <div className="flex items-center gap-3 self-start sm:self-auto">
              <span className="text-xs font-bold text-[#545454]">Live Score:</span>
              <span className="text-2xl font-black text-[#000000] bg-[#F3F3F3] px-4 py-1 rounded-[8px] border border-[#E2E2E2] font-mono">
                {demoTotalScore} / 100
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            {/* Control 1: Severity */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-[#000000] uppercase tracking-wider">
                1. Hazard Severity Base
              </label>
              <select
                value={demoSeverity}
                onChange={(e) => setDemoSeverity(e.target.value)}
                className="w-full h-11 px-3 text-xs rounded-[8px] border border-[#E2E2E2] bg-white text-[#000000] font-semibold focus:outline-none focus:border-[#000000] cursor-pointer"
              >
                <option value="Low">Low Severity (15 pts)</option>
                <option value="Medium">Medium Severity (30 pts)</option>
                <option value="High">High Severity (45 pts)</option>
                <option value="Critical">Critical Hazard (60 pts)</option>
              </select>
              <span className="text-[11px] text-[#545454] block">
                Selected: {demoSeverity} ({sevPoints} pts)
              </span>
            </div>

            {/* Control 2: Days Open */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs font-bold text-[#000000] uppercase tracking-wider">
                <span>2. Days Open</span>
                <span className="font-mono text-[#000000]">{demoDays} Days</span>
              </div>
              <input
                type="range"
                min="0"
                max="10"
                value={demoDays}
                onChange={(e) => setDemoDays(Number(e.target.value))}
                className="w-full h-2 bg-[#E2E2E2] rounded-lg appearance-none cursor-pointer accent-[#000000]"
              />
              <span className="text-[11px] text-[#545454] block">
                Age Weight: +{agePoints} pts (caps at 25)
              </span>
            </div>

            {/* Control 3: Neighbor Reports */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs font-bold text-[#000000] uppercase tracking-wider">
                <span>3. Corroborations</span>
                <span className="font-mono text-[#000000]">{demoNearby} Reports</span>
              </div>
              <input
                type="range"
                min="0"
                max="5"
                value={demoNearby}
                onChange={(e) => setDemoNearby(Number(e.target.value))}
                className="w-full h-2 bg-[#E2E2E2] rounded-lg appearance-none cursor-pointer accent-[#000000]"
              />
              <span className="text-[11px] text-[#545454] block">
                Bonus: +{corroborationPoints} pts (max +15)
              </span>
            </div>
          </div>

          {/* Formula Breakdown Footer */}
          <div className="pt-4 border-t border-[#E2E2E2] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
            <div className="text-[#545454]">
              Exact Math:{' '}
              <code className="bg-[#F3F3F3] px-2.5 py-1 rounded-[6px] text-[#000000] font-mono font-semibold">
                Severity({sevPoints}) + Age({agePoints}) + Corroboration({corroborationPoints}) ={' '}
                {demoTotalScore} / 100
              </code>
            </div>

            <Link
              to="/how-it-works"
              className="text-[#276EF1] font-semibold hover:underline flex items-center gap-1"
            >
              <span>Learn about prioritization</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* ============================================================== */}
      {/* 6. LIVE MAP & RECENT ISSUES                                   */}
      {/* ============================================================== */}
      <section className="py-16 sm:py-20 bg-white border-t border-[#E2E2E2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#545454]">
                Municipal GIS Overview
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#000000] tracking-tight">
                Live Defect Map & Recent Submissions
              </h2>
              <p className="text-xs sm:text-sm text-[#545454] mt-1">
                Explore real-time municipal tickets currently active across Greater Mumbai.
              </p>
            </div>

            <Link
              to="/explore"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#000000] hover:text-[#276EF1] transition-colors"
            >
              <span>View full screen map</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Map on the Left */}
            <div className="lg:col-span-7 h-[420px] rounded-[12px] overflow-hidden border border-[#E2E2E2] shadow-xs">
              <MapView
                reports={reports}
                center={CITY_CENTER}
                zoom={12}
                height="100%"
                showLegend={true}
              />
            </div>

            {/* 4 Most Recent Reports on the Right */}
            <div className="lg:col-span-5 space-y-3">
              <div className="text-xs font-bold uppercase tracking-wider text-[#545454] px-1">
                Recent Incident Tickets
              </div>

              {reports.slice(0, 4).map((report) => (
                <Link
                  key={report._id}
                  to={`/reports/${report._id}`}
                  className="block p-3.5 rounded-[12px] bg-[#F9FAFB] hover:bg-[#F3F3F3] border border-[#E2E2E2] transition-colors group"
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-mono text-[11px] font-bold text-[#276EF1]">
                      {report.reportCode}
                    </span>
                    <StatusBadge status={report.status} size="sm" />
                  </div>
                  <h4 className="text-xs font-bold text-[#000000] group-hover:text-[#276EF1] line-clamp-1 transition-colors">
                    {report.title}
                  </h4>
                  <div className="flex items-center justify-between mt-1 text-[11px] text-[#545454]">
                    <span className="truncate max-w-[200px]">{report.addressLabel}</span>
                    <span className="font-mono font-bold text-[#000000]">
                      {report.priorityScore} pts
                    </span>
                  </div>
                </Link>
              ))}

              {/* Prompt to report */}
              <div className="pt-2">
                <Link
                  to="/report"
                  className="w-full h-11 flex items-center justify-center gap-2 bg-[#000000] hover:bg-[#1F1F1F] text-white text-xs font-bold rounded-[8px] transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>Report an Issue in Your Neighborhood</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================== */}
      {/* FINAL BOTTOM CALL TO ACTION                                    */}
      {/* ============================================================== */}
      <section className="bg-[#000000] text-white py-16 px-4 text-center space-y-5">
        <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
          Ready to Make Your Neighborhood Better?
        </h2>
        <p className="text-xs sm:text-sm text-[#CFCFCF] max-w-md mx-auto">
          Join thousands of citizens improving municipal roads, lighting, and sanitation every day.
        </p>
        <div className="pt-2">
          <Link
            to="/register"
            className="inline-flex items-center gap-2 px-8 py-3.5 bg-white text-black font-bold text-xs rounded-[8px] hover:bg-[#EEEEEE] transition-colors"
          >
            <span>Create a Free Citizen Account</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
