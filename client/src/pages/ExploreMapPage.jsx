import React, { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import MapView from '../components/MapView';
import ReportCard from '../components/ReportCard';
import { CardSkeleton } from '../components/LoadingSkeleton';
import { CATEGORIES, STATUSES, SEVERITIES } from '../utils/constants';
import {
  Search,
  Map as MapIcon,
  List,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Columns2,
  LayoutGrid,
  ArrowRight,
  MapPin,
  AlertCircle
} from 'lucide-react';
import { EmptyState, Button } from '../components/ui';

const ITEMS_PER_PAGE = 9;
const CITY_CENTER = [19.076, 72.8777];

const ExploreMapPage = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [selectedSeverity, setSelectedSeverity] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState('stacked'); // 'stacked' | 'split' | 'map' | 'list'
  const [selectedReport, setSelectedReport] = useState(null);
  const [flyToCoord, setFlyToCoord] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);

  const mapSectionRef = useRef(null);
  const cardsSectionRef = useRef(null);
  const splitScrollRef = useRef(null);
  const listContainerRef = useRef(null);

  const fetchReports = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = { limit: 100 };
      if (selectedCategory !== 'All') params.category = selectedCategory;
      if (selectedStatus !== 'All') params.status = selectedStatus;
      if (selectedSeverity !== 'All') params.severity = selectedSeverity;
      if (searchQuery.trim()) params.search = searchQuery.trim();

      const res = await api.get('/api/reports', { params });
      if (res.data?.success) {
        setReports(res.data.reports || []);
        setCurrentPage(1);
      } else {
        setError("Couldn't load reports.");
      }
    } catch (err) {
      console.warn('Error fetching reports:', err);
      setError(err.customMessage || "Couldn't load reports.");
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

  const handleResetFilters = () => {
    setSelectedCategory('All');
    setSelectedStatus('All');
    setSelectedSeverity('All');
    setSearchQuery('');
    setSelectedReport(null);
  };

  const handleCardClick = (report) => {
    setSelectedReport(report);
    if (report.location?.coordinates) {
      setFlyToCoord([report.location.coordinates[1], report.location.coordinates[0]]);
    }
    if (viewMode === 'stacked' && mapSectionRef.current) {
      mapSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };

  const handlePinClick = (report) => {
    setSelectedReport(report);
    const idx = reports.findIndex((r) => r._id === report._id);
    if (idx !== -1) {
      const targetPage = Math.floor(idx / ITEMS_PER_PAGE) + 1;
      setCurrentPage(targetPage);
    }
    if (viewMode === 'split') {
      setTimeout(() => {
        const cardEl = document.getElementById(`report-card-${report._id}`);
        if (cardEl) {
          cardEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      }, 60);
    }
  };

  const totalPages = Math.ceil(reports.length / ITEMS_PER_PAGE) || 1;
  const paginatedReports = reports.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const goToPage = (nextPage) => {
    const clamped = Math.max(1, Math.min(totalPages, nextPage));
    if (clamped === currentPage) return;
    setCurrentPage(clamped);
    // Clear active selection & close any open Leaflet popup belonging to another page
    setSelectedReport(null);
    setFlyToCoord(null);

    requestAnimationFrame(() => {
      if (viewMode === 'split' && splitScrollRef.current) {
        splitScrollRef.current.scrollTo({ top: 0, behavior: 'smooth' });
      } else if (cardsSectionRef.current) {
        cardsSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  };

  const selectedIndex = selectedReport
    ? reports.findIndex((r) => r._id === selectedReport._id)
    : -1;

  const stepSelectedReport = (delta) => {
    if (reports.length === 0) return;
    const nextIdx =
      selectedIndex === -1
        ? 0
        : Math.max(0, Math.min(reports.length - 1, selectedIndex + delta));
    const target = reports[nextIdx];
    if (!target) return;
    setSelectedReport(target);
    setCurrentPage(Math.floor(nextIdx / ITEMS_PER_PAGE) + 1);
    if (target.location?.coordinates) {
      setFlyToCoord([target.location.coordinates[1], target.location.coordinates[0]]);
    }
  };

  const renderPagination = (compact = false) => {
    if (loading || error || totalPages <= 1) return null;
    const startItem = (currentPage - 1) * ITEMS_PER_PAGE + 1;
    const endItem = Math.min(currentPage * ITEMS_PER_PAGE, reports.length);

    return (
      <div
        className={`flex flex-wrap items-center justify-between gap-3 text-xs text-[#545454] dark:text-[#A3A3A3] ${
          compact ? 'pt-3 mt-2 border-t border-[#E2E2E2] dark:border-[#262626] shrink-0' : 'pt-2'
        }`}
      >
        <span>
          Showing <strong className="text-[#000000] dark:text-[#FFFFFF]">{startItem}-{endItem}</strong>{' '}
          of <strong className="text-[#000000] dark:text-[#FFFFFF]">{reports.length}</strong> (Page{' '}
          {currentPage} of {totalPages})
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={currentPage === 1}
            onClick={() => goToPage(currentPage - 1)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-[8px] border border-[#E2E2E2] dark:border-[#262626] bg-white dark:bg-[#141414] text-[#000000] dark:text-[#FFFFFF] font-semibold disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#F3F3F3] dark:hover:bg-[#1F1F1F] transition-colors cursor-pointer"
            aria-label="Previous page"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            {!compact && <span>Previous</span>}
          </button>

          {!compact &&
            Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
              <button
                key={pageNum}
                type="button"
                onClick={() => goToPage(pageNum)}
                className={`w-8 h-8 rounded-[8px] text-xs font-semibold transition-colors cursor-pointer ${
                  pageNum === currentPage
                    ? 'bg-[#000000] text-white dark:bg-[#FFFFFF] dark:text-[#000000]'
                    : 'border border-[#E2E2E2] dark:border-[#262626] bg-white dark:bg-[#141414] text-[#545454] dark:text-[#A3A3A3] hover:text-[#000000] dark:hover:text-[#FFFFFF] hover:bg-[#F3F3F3] dark:hover:bg-[#1F1F1F]'
                }`}
                aria-label={`Page ${pageNum}`}
              >
                {pageNum}
              </button>
            ))}

          <button
            type="button"
            disabled={currentPage === totalPages}
            onClick={() => goToPage(currentPage + 1)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-[8px] border border-[#E2E2E2] dark:border-[#262626] bg-white dark:bg-[#141414] text-[#000000] dark:text-[#FFFFFF] font-semibold disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#F3F3F3] dark:hover:bg-[#1F1F1F] transition-colors cursor-pointer"
            aria-label="Next page"
          >
            {!compact && <span>Next</span>}
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* Consistent Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#000000] dark:text-[#FFFFFF] tracking-tight">
            Live Issue Map
          </h1>
          <p className="text-xs sm:text-sm text-[#545454] dark:text-[#A3A3A3] mt-1">
            Filter active civic reports across Mumbai and click any pin or card to inspect details.
          </p>
        </div>

        {/* View Toggle: Map & Grid (Default), Split, Map, List */}
        <div className="flex flex-wrap items-center gap-1 bg-white dark:bg-[#141414] p-1 rounded-[10px] border border-[#E2E2E2] dark:border-[#262626] self-start sm:self-auto">
          <button
            onClick={() => setViewMode('stacked')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] text-xs font-semibold transition-colors cursor-pointer ${
              viewMode === 'stacked'
                ? 'bg-[#000000] text-white dark:bg-[#FFFFFF] dark:text-[#000000]'
                : 'text-[#545454] dark:text-[#A3A3A3] hover:text-[#000000] dark:hover:text-[#FFFFFF] hover:bg-[#F3F3F3] dark:hover:bg-[#1F1F1F]'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>Map &amp; Cards</span>
          </button>
          <button
            onClick={() => setViewMode('split')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] text-xs font-semibold transition-colors cursor-pointer ${
              viewMode === 'split'
                ? 'bg-[#000000] text-white dark:bg-[#FFFFFF] dark:text-[#000000]'
                : 'text-[#545454] dark:text-[#A3A3A3] hover:text-[#000000] dark:hover:text-[#FFFFFF] hover:bg-[#F3F3F3] dark:hover:bg-[#1F1F1F]'
            }`}
          >
            <Columns2 className="w-3.5 h-3.5" />
            <span>Split</span>
          </button>
          <button
            onClick={() => setViewMode('map')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] text-xs font-semibold transition-colors cursor-pointer ${
              viewMode === 'map'
                ? 'bg-[#000000] text-white dark:bg-[#FFFFFF] dark:text-[#000000]'
                : 'text-[#545454] dark:text-[#A3A3A3] hover:text-[#000000] dark:hover:text-[#FFFFFF] hover:bg-[#F3F3F3] dark:hover:bg-[#1F1F1F]'
            }`}
          >
            <MapIcon className="w-3.5 h-3.5" />
            <span>Map</span>
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] text-xs font-semibold transition-colors cursor-pointer ${
              viewMode === 'list'
                ? 'bg-[#000000] text-white dark:bg-[#FFFFFF] dark:text-[#000000]'
                : 'text-[#545454] dark:text-[#A3A3A3] hover:text-[#000000] dark:hover:text-[#FFFFFF] hover:bg-[#F3F3F3] dark:hover:bg-[#1F1F1F]'
            }`}
          >
            <List className="w-3.5 h-3.5" />
            <span>List</span>
          </button>
        </div>
      </div>

      {/* Filter Bar in its OWN non-overlapping row */}
      <div className="bg-white dark:bg-[#141414] p-3.5 sm:p-4 rounded-[12px] border border-[#E2E2E2] dark:border-[#262626] flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <form onSubmit={handleSearchSubmit} className="relative flex-1">
          <Search className="w-4 h-4 text-[#545454] absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search by report code, area, or title..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-10 pl-10 pr-3 rounded-[8px] border border-[#E2E2E2] dark:border-[#262626] text-xs text-[#000000] dark:text-[#FFFFFF] bg-white dark:bg-[#1C1C1C] focus:outline-none focus:border-[#000000]"
          />
        </form>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            aria-label="Filter by category"
            className="h-10 px-3 rounded-[8px] border border-[#E2E2E2] dark:border-[#262626] text-xs font-semibold bg-white dark:bg-[#1C1C1C] text-[#000000] dark:text-[#FFFFFF] cursor-pointer"
          >
            <option value="All">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>

          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            aria-label="Filter by status"
            className="h-10 px-3 rounded-[8px] border border-[#E2E2E2] dark:border-[#262626] text-xs font-semibold bg-white dark:bg-[#1C1C1C] text-[#000000] dark:text-[#FFFFFF] cursor-pointer"
          >
            <option value="All">All Statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>

          <select
            value={selectedSeverity}
            onChange={(e) => setSelectedSeverity(e.target.value)}
            aria-label="Filter by severity"
            className="h-10 px-3 rounded-[8px] border border-[#E2E2E2] dark:border-[#262626] text-xs font-semibold bg-white dark:bg-[#1C1C1C] text-[#000000] dark:text-[#FFFFFF] cursor-pointer"
          >
            <option value="All">All Severities</option>
            {SEVERITIES.map((sev) => (
              <option key={sev} value={sev}>{sev}</option>
            ))}
          </select>

          <button
            onClick={fetchReports}
            className="h-10 px-3 rounded-[8px] border border-[#E2E2E2] dark:border-[#262626] bg-white dark:bg-[#1C1C1C] hover:bg-[#F3F3F3] text-[#545454] hover:text-[#000000] text-xs font-semibold flex items-center justify-center transition-colors cursor-pointer"
            title="Refresh issues"
            aria-label="Refresh issues"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Count Row */}
      <div className="flex items-center justify-between text-xs text-[#545454] dark:text-[#A3A3A3] font-semibold px-1">
        <span>Showing {reports.length} reports</span>
        {selectedReport && (
          <button
            onClick={() => setSelectedReport(null)}
            className="text-[#276EF1] hover:underline cursor-pointer"
          >
            Clear selection
          </button>
        )}
      </div>

      {/* Stacked View (Default): Full-width Map on top, Clean Report Cards Grid below */}
      {viewMode === 'stacked' && (
        <div className="space-y-5">
          {error ? (
            <div className="bg-white dark:bg-[#141414] border border-[#E2E2E2] dark:border-[#262626] rounded-[12px] p-10 text-center space-y-3">
              <div className="w-11 h-11 rounded-full bg-[#FDECEA] text-[#E11900] flex items-center justify-center mx-auto">
                <AlertCircle className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-[#000000] dark:text-[#FFFFFF]">
                Couldn&apos;t load reports
              </h3>
              <p className="text-xs text-[#545454] dark:text-[#A3A3A3]">{error}</p>
              <Button variant="primary" size="sm" icon={RefreshCw} onClick={fetchReports}>
                Retry
              </Button>
            </div>
          ) : (
            <div ref={mapSectionRef} className="h-[380px] sm:h-[430px] w-full scroll-mt-20">
              <MapView
                reports={reports}
                center={CITY_CENTER}
                zoom={11}
                height="100%"
                selectedReportId={selectedReport?._id}
                onSelectReport={handlePinClick}
                flyToCoord={flyToCoord}
                showLegend={true}
              />
            </div>
          )}

          {selectedReport && (
            <div className="bg-white dark:bg-[#141414] border border-[#000000] dark:border-[#FFFFFF] rounded-[12px] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start sm:items-center gap-3 min-w-0">
                <span className="font-mono text-xs font-bold bg-[#000000] dark:bg-[#FFFFFF] text-white dark:text-black px-2 py-0.5 rounded-[6px] shrink-0">
                  {selectedReport.reportCode}
                </span>
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-bold text-[#000000] dark:text-[#FFFFFF] truncate">
                    {selectedReport.title}
                  </p>
                  <p className="text-xs text-[#545454] dark:text-[#A3A3A3] truncate flex items-center gap-1">
                    <MapPin className="w-3 h-3 shrink-0" />
                    <span className="truncate">{selectedReport.addressLabel}</span>
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  disabled={selectedIndex <= 0}
                  onClick={() => stepSelectedReport(-1)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[8px] border border-[#E2E2E2] dark:border-[#262626] text-xs font-semibold text-[#000000] dark:text-[#FFFFFF] disabled:opacity-40 hover:bg-[#F3F3F3] dark:hover:bg-[#1F1F1F] cursor-pointer"
                  title="Previous pin popup"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>Prev</span>
                </button>
                <button
                  type="button"
                  disabled={selectedIndex === -1 || selectedIndex >= reports.length - 1}
                  onClick={() => stepSelectedReport(1)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[8px] border border-[#E2E2E2] dark:border-[#262626] text-xs font-semibold text-[#000000] dark:text-[#FFFFFF] disabled:opacity-40 hover:bg-[#F3F3F3] dark:hover:bg-[#1F1F1F] cursor-pointer"
                  title="Next pin popup"
                >
                  <span>Next</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
                <Link
                  to={`/reports/${selectedReport._id}`}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#276EF1] hover:underline ml-1"
                >
                  <span>Inspect details</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          )}

          {/* Report Cards Grid cleanly below the map */}
          <div
            ref={cardsSectionRef}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 scroll-mt-20"
          >
            {loading ? (
              Array.from({ length: 6 }).map((_, i) => <CardSkeleton key={i} />)
            ) : !error && reports.length === 0 ? (
              <div className="col-span-full">
                <EmptyState
                  icon={MapIcon}
                  title="No reports match filters"
                  description="Try clearing filters or searching another Mumbai neighborhood."
                  actionLabel="Reset filters"
                  onAction={handleResetFilters}
                />
              </div>
            ) : (
              !error &&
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

          {renderPagination(false)}
        </div>
      )}

      {/* Split View: Independent scrolling side by side */}
      {viewMode === 'split' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-7 h-[420px] lg:h-[calc(100vh-300px)] min-h-[460px]">
            <MapView
              reports={reports}
              center={CITY_CENTER}
              zoom={11}
              height="100%"
              selectedReportId={selectedReport?._id}
              onSelectReport={handlePinClick}
              flyToCoord={flyToCoord}
              showLegend={true}
            />
          </div>

          <div
            ref={listContainerRef}
            className="lg:col-span-5 lg:h-[calc(100vh-300px)] min-h-[460px] flex flex-col"
          >
            <div ref={splitScrollRef} className="flex-1 overflow-y-auto space-y-3 pr-1">
              {loading ? (
                Array.from({ length: 3 }).map((_, i) => <CardSkeleton key={i} />)
              ) : error ? (
                <div className="bg-white dark:bg-[#141414] border border-[#E2E2E2] dark:border-[#262626] rounded-[12px] p-8 text-center space-y-3">
                  <div className="w-11 h-11 rounded-full bg-[#FDECEA] text-[#E11900] flex items-center justify-center mx-auto">
                    <AlertCircle className="w-5 h-5" />
                  </div>
                  <h3 className="text-sm font-bold text-[#000000] dark:text-[#FFFFFF]">
                    Couldn&apos;t load reports
                  </h3>
                  <p className="text-xs text-[#545454] dark:text-[#A3A3A3]">{error}</p>
                  <Button variant="primary" size="sm" icon={RefreshCw} onClick={fetchReports}>
                    Retry
                  </Button>
                </div>
              ) : reports.length === 0 ? (
                <EmptyState
                  icon={MapIcon}
                  title="No reports match filters"
                  description="Try clearing filters or searching another Mumbai neighborhood."
                  actionLabel="Reset filters"
                  onAction={handleResetFilters}
                />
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

            {renderPagination(true)}
          </div>
        </div>
      )}

      {/* Map Only View */}
      {viewMode === 'map' && (
        error ? (
          <div className="bg-white dark:bg-[#141414] border border-[#E2E2E2] dark:border-[#262626] rounded-[12px] p-12 text-center space-y-3">
            <div className="w-11 h-11 rounded-full bg-[#FDECEA] text-[#E11900] flex items-center justify-center mx-auto">
              <AlertCircle className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-[#000000] dark:text-[#FFFFFF]">
              Couldn&apos;t load reports
            </h3>
            <p className="text-xs text-[#545454] dark:text-[#A3A3A3]">{error}</p>
            <Button variant="primary" size="sm" icon={RefreshCw} onClick={fetchReports}>
              Retry
            </Button>
          </div>
        ) : (
          <div className="h-[calc(100vh-300px)] min-h-[500px] w-full">
            <MapView
              reports={reports}
              center={CITY_CENTER}
              zoom={11}
              height="100%"
              selectedReportId={selectedReport?._id}
              onSelectReport={handlePinClick}
              flyToCoord={flyToCoord}
              showLegend={true}
            />
          </div>
        )
      )}

      {/* List Only View */}
      {viewMode === 'list' && (
        <div ref={cardsSectionRef} className="space-y-4 scroll-mt-20">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {loading ? (
              Array.from({ length: 6 }).map((_, i) => <CardSkeleton key={i} />)
            ) : error ? (
              <div className="col-span-full bg-white dark:bg-[#141414] border border-[#E2E2E2] dark:border-[#262626] rounded-[12px] p-10 text-center space-y-3">
                <div className="w-11 h-11 rounded-full bg-[#FDECEA] text-[#E11900] flex items-center justify-center mx-auto">
                  <AlertCircle className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-bold text-[#000000] dark:text-[#FFFFFF]">
                  Couldn&apos;t load reports
                </h3>
                <p className="text-xs text-[#545454] dark:text-[#A3A3A3]">{error}</p>
                <Button variant="primary" size="sm" icon={RefreshCw} onClick={fetchReports}>
                  Retry
                </Button>
              </div>
            ) : reports.length === 0 ? (
              <div className="col-span-full">
                <EmptyState
                  icon={MapIcon}
                  title="No reports match filters"
                  description="Try clearing filters or searching another Mumbai neighborhood."
                  actionLabel="Reset filters"
                  onAction={handleResetFilters}
                />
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

          {renderPagination(false)}
        </div>
      )}
    </div>
  );
};

export default ExploreMapPage;
