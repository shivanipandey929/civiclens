import React, { useEffect, useState, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../services/api';
import MapView from '../components/MapView';
import ReportCard from '../components/ReportCard';
import { CardSkeleton } from '../components/LoadingSkeleton';
import { CATEGORIES, STATUSES, SEVERITIES } from '../utils/constants';
import { Search, Map as MapIcon, List, RefreshCw, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '../components/ui';

const ITEMS_PER_PAGE = 8;
const CITY_CENTER = [19.0760, 72.8777];

const ExploreMapPage = ({ isDashboard: isDashboardProp = false }) => {
  const location = useLocation();
  const isDashboard = isDashboardProp || location.pathname.startsWith('/app');

  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [selectedSeverity, setSelectedSeverity] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState('split'); // 'split' | 'map' | 'list'
  const [selectedReport, setSelectedReport] = useState(null);
  const [flyToCoord, setFlyToCoord] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);

  const listContainerRef = useRef(null);

  useEffect(() => {
    document.title = 'Live Issue Map | CivicLens';
  }, []);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const params = {};
      if (selectedCategory !== 'All') params.category = selectedCategory;
      if (selectedStatus !== 'All') params.status = selectedStatus;
      if (selectedSeverity !== 'All') params.severity = selectedSeverity;
      if (searchQuery.trim()) params.search = searchQuery.trim();

      const res = await api.get('/api/reports', { params });
      if (res.data?.success) {
        setReports(res.data.reports || []);
        setCurrentPage(1);
      }
    } catch (err) {
      console.warn('Error fetching reports:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, [selectedCategory, selectedStatus, selectedSeverity]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchReports();
  };

  // Click card to fly to pin
  const handleCardClick = (report) => {
    setSelectedReport(report);
    if (report.location?.coordinates) {
      setFlyToCoord([report.location.coordinates[1], report.location.coordinates[0]]);
    }
  };

  // Click pin on map to select and scroll to card
  const handlePinClick = (report) => {
    setSelectedReport(report);
    const cardEl = document.getElementById(`report-card-${report._id}`);
    if (cardEl) {
      cardEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };

  // Pagination slice
  const totalPages = Math.ceil(reports.length / ITEMS_PER_PAGE) || 1;
  const paginatedReports = reports.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const mapAreaHeight = isDashboard ? 'calc(100vh - 195px)' : 'calc(100vh - 240px)';

  return (
    <div className={`max-w-7xl mx-auto ${isDashboard ? 'space-y-4' : 'px-4 sm:px-6 lg:px-8 py-8 space-y-6'}`}>
      {/* Page Header (Rendered only on public layout; hidden on /app/map) */}
      {!isDashboard ? (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">
              Explore Civic Issues Map
            </h1>
            <p className="text-xs sm:text-sm text-[#64748B] mt-0.5">
              Browse public civic defect tickets, monitor municipal repair queues, and inspect geographic clusters.
            </p>
          </div>

          {/* View Mode Switcher */}
          <div className="flex items-center gap-1 bg-white p-1 rounded-[12px] border border-[#E2E8F0] shadow-xs self-start sm:self-auto">
            <button
              onClick={() => setViewMode('split')}
              className={`px-3 py-1.5 rounded-[8px] text-xs font-semibold transition-colors cursor-pointer ${
                viewMode === 'split' ? 'bg-[#1D4ED8] text-white' : 'text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              Split View
            </button>
            <button
              onClick={() => setViewMode('map')}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-[8px] text-xs font-semibold transition-colors cursor-pointer ${
                viewMode === 'map' ? 'bg-[#1D4ED8] text-white' : 'text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              <MapIcon className="w-3.5 h-3.5" />
              <span>Map Only</span>
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-[8px] text-xs font-semibold transition-colors cursor-pointer ${
                viewMode === 'list' ? 'bg-[#1D4ED8] text-white' : 'text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>List Only</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-between gap-3">
          <div className="text-xs font-medium text-[#64748B]">
            Real-time interactive civic defect map across Mumbai.
          </div>
          {/* View Mode Switcher in Dashboard */}
          <div className="flex items-center gap-1 bg-white p-1 rounded-[12px] border border-[#E2E8F0] shadow-xs">
            <button
              onClick={() => setViewMode('split')}
              className={`px-3 py-1.5 rounded-[8px] text-xs font-semibold transition-colors cursor-pointer ${
                viewMode === 'split' ? 'bg-[#1D4ED8] text-white' : 'text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              Split
            </button>
            <button
              onClick={() => setViewMode('map')}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-[8px] text-xs font-semibold transition-colors cursor-pointer ${
                viewMode === 'map' ? 'bg-[#1D4ED8] text-white' : 'text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              <MapIcon className="w-3.5 h-3.5" />
              <span>Map</span>
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-[8px] text-xs font-semibold transition-colors cursor-pointer ${
                viewMode === 'list' ? 'bg-[#1D4ED8] text-white' : 'text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>List</span>
            </button>
          </div>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className={`sticky ${isDashboard ? 'top-16 z-20' : 'top-20 z-30'} bg-white/95 backdrop-blur-xs p-3.5 sm:p-4 rounded-[16px] border border-[#E2E8F0] shadow-sm flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between`}>
        <form onSubmit={handleSearchSubmit} className="relative flex-1">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search by report code, landmark, title..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-10 pl-10 pr-3 rounded-[12px] border border-[#E2E8F0] text-xs text-[#0F172A] bg-white focus:outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#EFF6FF] transition-all"
          />
        </form>

        <div className="flex flex-wrap items-center gap-2">
          {/* Category Filter */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="h-10 px-3 rounded-[12px] border border-[#E2E8F0] text-xs font-semibold bg-white text-[#0F172A] focus:outline-none focus:border-[#1D4ED8] cursor-pointer"
          >
            <option value="All">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          {/* Status Filter */}
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="h-10 px-3 rounded-[12px] border border-[#E2E8F0] text-xs font-semibold bg-white text-[#0F172A] focus:outline-none focus:border-[#1D4ED8] cursor-pointer"
          >
            <option value="All">All Statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          {/* Severity Filter */}
          <select
            value={selectedSeverity}
            onChange={(e) => setSelectedSeverity(e.target.value)}
            className="h-10 px-3 rounded-[12px] border border-[#E2E8F0] text-xs font-semibold bg-white text-[#0F172A] focus:outline-none focus:border-[#1D4ED8] cursor-pointer"
          >
            <option value="All">All Severities</option>
            {SEVERITIES.map((sev) => (
              <option key={sev} value={sev}>
                {sev}
              </option>
            ))}
          </select>

          <button
            onClick={fetchReports}
            className="h-10 px-3 rounded-[12px] border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-[#64748B] hover:text-[#0F172A] text-xs font-semibold flex items-center justify-center transition-colors cursor-pointer"
            title="Refresh issues"
            aria-label="Refresh issues"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Content Area */}
      {viewMode === 'split' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div
            style={{ height: mapAreaHeight }}
            className="lg:col-span-7 sticky top-32 z-10"
          >
            <MapView
              reports={reports}
              center={CITY_CENTER}
              zoom={12}
              height="100%"
              selectedReportId={selectedReport?._id}
              onSelectReport={handlePinClick}
              flyToCoord={flyToCoord}
              showLegend={true}
            />
          </div>

          <div
            ref={listContainerRef}
            style={{ maxHeight: mapAreaHeight }}
            className="lg:col-span-5 space-y-3.5 overflow-y-auto pr-1"
          >
            <div className="flex items-center justify-between text-xs text-[#64748B] font-semibold px-1">
              <span>Showing {reports.length} reports</span>
              {selectedReport && (
                <button
                  onClick={() => setSelectedReport(null)}
                  className="text-[#1D4ED8] hover:underline cursor-pointer"
                >
                  Clear Selection
                </button>
              )}
            </div>

            {loading ? (
              Array.from({ length: 3 }).map((_, i) => <CardSkeleton key={i} />)
            ) : reports.length === 0 ? (
              <div className="bg-white p-8 rounded-[16px] border border-[#E2E8F0] text-center text-[#64748B] text-xs space-y-1">
                <p className="font-semibold text-[#0F172A]">No civic issues match your current filters.</p>
                <p>Try resetting categories, statuses, or search terms.</p>
              </div>
            ) : (
              paginatedReports.map((report) => (
                <ReportCard
                  key={report._id}
                  report={report}
                  isSelected={selectedReport?._id === report._id}
                  onClick={() => handleCardClick(report)}
                />
              ))
            )}

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between pt-2 border-t border-[#E2E8F0] text-xs text-[#64748B]">
                <span>
                  Page {currentPage} of {totalPages}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    className="p-1.5 rounded-[8px] border border-[#E2E8F0] disabled:opacity-40 hover:bg-[#F8FAFC] cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    className="p-1.5 rounded-[8px] border border-[#E2E8F0] disabled:opacity-40 hover:bg-[#F8FAFC] cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {viewMode === 'map' && (
        <div style={{ height: mapAreaHeight }} className="w-full rounded-[16px] overflow-hidden border border-[#E2E8F0] shadow-sm relative">
          <MapView
            reports={reports}
            center={CITY_CENTER}
            zoom={12}
            height="100%"
            selectedReportId={selectedReport?._id}
            onSelectReport={handlePinClick}
            flyToCoord={flyToCoord}
            showLegend={true}
          />
        </div>
      )}

      {viewMode === 'list' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-[#64748B] font-semibold">
            <span>Showing {reports.length} reports</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {loading ? (
              Array.from({ length: 8 }).map((_, i) => <CardSkeleton key={i} />)
            ) : reports.length === 0 ? (
              <div className="col-span-full bg-white p-12 rounded-[16px] border border-[#E2E8F0] text-center text-[#64748B] text-xs">
                No civic issues match your current filters.
              </div>
            ) : (
              paginatedReports.map((report) => (
                <ReportCard
                  key={report._id}
                  report={report}
                  isSelected={selectedReport?._id === report._id}
                  onClick={() => handleCardClick(report)}
                />
              ))
            )}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-4 text-xs text-[#64748B]">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1.5 rounded-[8px] border border-[#E2E8F0] disabled:opacity-40 hover:bg-[#F8FAFC] cursor-pointer"
              >
                Previous
              </button>
              <span>
                Page {currentPage} of {totalPages}
              </span>
              <button
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="px-3 py-1.5 rounded-[8px] border border-[#E2E8F0] disabled:opacity-40 hover:bg-[#F8FAFC] cursor-pointer"
              >
                Next
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ExploreMapPage;
