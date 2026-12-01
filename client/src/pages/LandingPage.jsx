import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../services/api';
import MapView from '../components/MapView';
import StatusBadge from '../components/StatusBadge';
import { CardSkeleton } from '../components/LoadingSkeleton';
import {
  MapPin,
  ArrowRight,
  Clock,
  FileText,
  CheckCircle2,
  Activity
} from 'lucide-react';
import { Card } from '../components/ui';

const CITY_CENTER = [19.076, 72.8777];

const useAnimatedCount = (targetValue, duration = 900) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (typeof targetValue !== 'number' || isNaN(targetValue)) {
      setCount(targetValue);
      return;
    }

    const end = targetValue;
    if (end === 0) {
      setCount(0);
      return;
    }

    const totalFrames = Math.max(1, Math.round(duration / 16));
    let frame = 0;

    const counter = setInterval(() => {
      frame++;
      const progress = frame / totalFrames;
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

const StatCard = ({
  label,
  value,
  icon: Icon,
  isNumeric = true,
  suffix = '',
  loading = false,
  hasError = false
}) => {
  const animatedNumber = useAnimatedCount(isNumeric ? value : 0);
  return (
    <Card hover className="p-5 space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold uppercase tracking-wider text-[#545454] dark:text-[#A3A3A3]">
          {label}
        </span>
        <div className="w-8 h-8 rounded-[8px] bg-[#F3F3F3] dark:bg-[#1C1C1C] flex items-center justify-center shrink-0">
          <Icon className="w-4 h-4 text-[#000000] dark:text-[#FFFFFF]" />
        </div>
      </div>
      {loading ? (
        <div className="h-8 w-20 rounded-[6px] bg-[#E2E2E2] dark:bg-[#262626] animate-pulse" />
      ) : hasError ? (
        <div className="text-sm font-semibold text-[#545454] dark:text-[#A3A3A3]">
          Unavailable
        </div>
      ) : (
        <div className="text-2xl sm:text-3xl font-extrabold text-[#000000] dark:text-[#FFFFFF] tracking-tight">
          {isNumeric ? `${animatedNumber}${suffix}` : value}
        </div>
      )}
    </Card>
  );
};

const HOW_IT_WORKS_STEPS = [
  {
    num: '01',
    title: '1. Submit Report',
    desc: 'Pick a category, pin the exact Mumbai location on the map, and optionally attach a photo.'
  },
  {
    num: '02',
    title: '2. Verify & Score',
    desc: 'Nearby reports are checked for duplicates and scored transparently by severity and age.'
  },
  {
    num: '03',
    title: '3. Field Dispatch',
    desc: 'Operators assign the work order to a field crew with live public timeline updates.'
  },
  {
    num: '04',
    title: '4. Resolve & Rate',
    desc: 'Field crews post completion notes and photos so citizens can confirm the repair.'
  }
];

const LandingPage = () => {
  const [reports, setReports] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    inProgress: 0,
    resolved: 0,
    avgResolution: '—'
  });
  const [loading, setLoading] = useState(true);
  const [statsError, setStatsError] = useState(false);
  const [mockupStep, setMockupStep] = useState(0);

  useEffect(() => {
    const fetchLandingData = async () => {
      setStatsError(false);
      try {
        const [statsRes, reportsRes] = await Promise.all([
          api.get('/api/reports/statistics'),
          api.get('/api/reports?limit=30')
        ]);

        if (statsRes?.data?.success && statsRes.data.statistics) {
          const s = statsRes.data.statistics;
          setStats({
            total: s.total ?? 0,
            inProgress: s.inProgress ?? 0,
            resolved: s.resolved ?? 0,
            avgResolution: s.avgResolutionHours ? `${s.avgResolutionHours} hrs` : '—'
          });
        } else {
          setStatsError(true);
        }

        if (reportsRes?.data?.success && reportsRes.data.reports) {
          setReports(reportsRes.data.reports);
        }
      } catch (err) {
        console.warn('Landing data fetch error:', err);
        setStatsError(true);
      } finally {
        setLoading(false);
      }
    };

    fetchLandingData();
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setMockupStep((prev) => (prev + 1) % 4);
    }, 2200);
    return () => clearInterval(interval);
  }, []);

  const mockupSteps = [
    { label: 'Submitted', color: '#545454' },
    { label: 'Verified', color: '#276EF1' },
    { label: 'In Progress', color: '#B76E00' },
    { label: 'Resolved', color: '#05944F' }
  ];

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#000000] dark:text-[#FFFFFF] tracking-tight">
            CivicLens Overview
          </h1>
          <p className="text-sm text-[#545454] dark:text-[#A3A3A3] mt-1">
            Public civic issue reporting, transparent priority scoring, and live resolution tracking across Mumbai.
          </p>
        </div>
      </div>

      {/* Black Hero Card */}
      <section
        className="bg-[#000000] text-white rounded-[16px] p-6 sm:p-10 lg:p-12 overflow-hidden relative border border-[#262626]"
        style={{
          backgroundImage:
            'radial-gradient(rgba(255,255,255,0.08) 1px, transparent 1px)',
          backgroundSize: '20px 20px'
        }}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5">
            <span className="inline-block text-xs font-bold uppercase tracking-widest text-[#A3A3A3]">
              Independent Civic Tech Platform
            </span>
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight !text-white leading-[1.1]">
              Building Better Communities, One Report at a Time.
            </h2>
            <p className="text-sm sm:text-base text-[#CFCFCF] max-w-xl leading-relaxed">
              Log neighborhood infrastructure defects with map pins and photos, check duplicate clusters, and follow every repair step in real time.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to="/report"
                className="h-12 px-6 bg-white hover:bg-[#EAEAEA] text-[#000000] rounded-[8px] text-sm font-bold inline-flex items-center gap-2 transition-colors active:scale-[0.98]"
              >
                <span>Report an Issue</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/map"
                className="h-12 px-6 border border-white/40 text-white hover:bg-white/10 rounded-[8px] text-sm font-bold inline-flex items-center gap-2 transition-colors"
              >
                <MapPin className="w-4 h-4" />
                <span>Explore Live Map</span>
              </Link>
            </div>
          </div>

          {/* Floating Phone Mockup */}
          <div className="lg:col-span-5 flex items-center justify-center">
            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
              className="w-[280px] sm:w-[300px] rounded-[34px] p-3 bg-[#1A1A1A] border-4 border-[#333333] shadow-2xl"
            >
              <div className="w-16 h-3.5 bg-[#111111] rounded-full mx-auto mb-2" />
              <div className="bg-white rounded-[24px] p-4 text-[#000000] space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-[#E2E2E2]">
                  <div className="flex items-center gap-1.5">
                    <div className="w-5 h-5 bg-[#000000] rounded flex items-center justify-center">
                      <MapPin className="w-3 h-3 text-white" />
                    </div>
                    <span className="font-bold text-xs text-[#000000]">CivicLens</span>
                  </div>
                  <span className="text-xs font-bold px-2 py-0.5 rounded bg-[#DFF5E8] text-[#05944F]">
                    Live
                  </span>
                </div>

                <div className="h-24 rounded-[10px] bg-gradient-to-br from-[#2A2D34] via-[#17191E] to-[#0B0C0E] overflow-hidden relative flex items-center justify-center">
                  {/* Road / pothole vector illustration */}
                  <svg
                    viewBox="0 0 260 100"
                    className="w-full h-full"
                    aria-hidden="true"
                  >
                    <rect width="260" height="100" fill="none" />
                    <path d="M20 95 L95 10 L165 10 L240 95 Z" fill="#23262D" />
                    <line
                      x1="130"
                      y1="14"
                      x2="130"
                      y2="90"
                      stroke="#F59E0B"
                      strokeWidth="3"
                      strokeDasharray="10 8"
                    />
                    <ellipse cx="105" cy="58" rx="22" ry="9" fill="#0F1115" stroke="#545454" strokeWidth="1.5" />
                    <circle cx="105" cy="48" r="8" fill="#E11900" />
                    <circle cx="105" cy="48" r="3" fill="#FFFFFF" />
                  </svg>
                  <span className="absolute bottom-1.5 left-1.5 bg-black/85 text-white font-mono text-xs px-2 py-0.5 rounded border border-white/15">
                    CVL-2026-4029
                  </span>
                </div>

                <div>
                  <h4 className="font-bold text-xs text-[#000000] leading-snug">
                    Deep Pothole near Khar Exchange
                  </h4>
                  <p className="text-xs text-[#545454] mt-0.5">
                    Bandra West, Mumbai
                  </p>
                </div>

                <div className="pt-2 border-t border-[#E2E2E2] space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-[#545454]">Status</span>
                    <span style={{ color: mockupSteps[mockupStep].color }}>
                      {mockupSteps[mockupStep].label}
                    </span>
                  </div>
                  <div className="grid grid-cols-4 gap-1">
                    {mockupSteps.map((step, idx) => (
                      <div
                        key={step.label}
                        className={`h-1.5 rounded-full transition-colors duration-300 ${
                          idx <= mockupStep ? 'bg-[#000000]' : 'bg-[#E2E2E2]'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Real Stats Row */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Reports" value={stats.total} icon={FileText} loading={loading} hasError={statsError} />
        <StatCard label="Active in Progress" value={stats.inProgress} icon={Activity} loading={loading} hasError={statsError} />
        <StatCard label="Verified Resolved" value={stats.resolved} icon={CheckCircle2} loading={loading} hasError={statsError} />
        <StatCard
          label="Avg. Resolution Time"
          value={stats.avgResolution}
          icon={Clock}
          isNumeric={false}
          loading={loading}
          hasError={statsError}
        />
      </section>

      {/* 4-Step How It Works Row */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-[#000000] dark:text-[#FFFFFF]">
              How it works
            </h2>
            <p className="text-xs text-[#545454] dark:text-[#A3A3A3]">
              Four simple stages from report intake to verified completion.
            </p>
          </div>
          <Link
            to="/how-it-works"
            className="text-xs font-semibold text-[#276EF1] hover:underline inline-flex items-center gap-1"
          >
            <span>Learn more</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {HOW_IT_WORKS_STEPS.map((step, idx) => (
            <motion.div
              key={step.num}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, delay: idx * 0.05 }}
              whileHover={{ y: -2 }}
              className="bg-white dark:bg-[#141414] border border-[#E2E2E2] dark:border-[#262626] rounded-[12px] p-5 space-y-2.5"
            >
              <div className="w-9 h-9 rounded-[8px] bg-[#000000] dark:bg-[#FFFFFF] text-white dark:text-[#000000] text-xs font-bold flex items-center justify-center">
                {step.num}
              </div>
              <h3 className="text-sm font-bold text-[#000000] dark:text-[#FFFFFF]">
                {step.title}
              </h3>
              <p className="text-xs text-[#545454] dark:text-[#A3A3A3] leading-relaxed">
                {step.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Live Map Card + 4 Most Recent Reports */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <Card className="lg:col-span-7 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[#000000] dark:text-[#FFFFFF]">
                Mumbai Live Issue Map
              </h2>
              <p className="text-xs text-[#545454] dark:text-[#A3A3A3]">
                Active civic reports plotted across Mumbai wards.
              </p>
            </div>
            <Link
              to="/map"
              className="text-xs font-semibold text-[#276EF1] hover:underline inline-flex items-center gap-1"
            >
              <span>Open full map</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="h-[380px] w-full">
            <MapView
              reports={reports}
              center={CITY_CENTER}
              zoom={11}
              height="100%"
              showLegend={true}
            />
          </div>
        </Card>

        <Card className="lg:col-span-5 p-5 space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-[#E2E2E2] dark:border-[#262626]">
            <div>
              <h2 className="text-base font-bold text-[#000000] dark:text-[#FFFFFF]">
                Recent Reports
              </h2>
              <p className="text-xs text-[#545454] dark:text-[#A3A3A3]">
                Latest 4 civic submissions
              </p>
            </div>
            <Link to="/map" className="text-xs font-semibold text-[#276EF1] hover:underline">
              Browse all
            </Link>
          </div>

          {loading ? (
            <div className="space-y-3">
              <CardSkeleton />
            </div>
          ) : reports.length === 0 ? (
            <div className="py-8 text-center text-xs text-[#545454]">
              No reports available yet.
            </div>
          ) : (
            <div className="space-y-2.5">
              {reports.slice(0, 4).map((report) => (
                <Link
                  key={report._id}
                  to={`/reports/${report._id}`}
                  className="block p-3.5 rounded-[10px] bg-[#F6F6F6] dark:bg-[#1C1C1C] hover:bg-[#EAEAEA] dark:hover:bg-[#262626] border border-[#E2E2E2] dark:border-[#262626] transition-colors group"
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-mono text-xs font-bold text-[#276EF1]">
                      {report.reportCode}
                    </span>
                    <StatusBadge status={report.status} />
                  </div>
                  <h3 className="text-xs font-bold text-[#000000] dark:text-[#FFFFFF] group-hover:text-[#276EF1] line-clamp-1">
                    {report.title}
                  </h3>
                  <div className="flex items-center justify-between mt-1.5 text-xs text-[#545454] dark:text-[#A3A3A3]">
                    <span className="truncate max-w-[200px]">{report.addressLabel}</span>
                    <span className="font-mono font-bold text-[#000000] dark:text-[#FFFFFF]">
                      {report.priorityScore}/100
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </Card>
      </section>

      {/* Bottom CTA Card */}
      <section className="bg-[#000000] text-white rounded-[16px] p-8 sm:p-10 text-center space-y-4">
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight !text-white">
          Ready to improve your neighbourhood?
        </h2>
        <p className="text-sm text-[#CFCFCF] max-w-md mx-auto">
          Join citizens tracking potholes, lighting, sanitation, and water repairs across Mumbai.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          <Link
            to="/report"
            className="h-11 px-6 bg-white hover:bg-[#EAEAEA] text-[#000000] rounded-[8px] text-xs font-bold inline-flex items-center gap-2 transition-colors"
          >
            <span>Report an Issue</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/register"
            className="h-11 px-6 border border-white/40 text-white hover:bg-white/10 rounded-[8px] text-xs font-bold inline-flex items-center gap-2 transition-colors"
          >
            <span>Create Free Account</span>
          </Link>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
