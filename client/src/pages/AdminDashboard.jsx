import React, { useEffect, useState } from 'react';
import { useLocation, Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useAlert } from '../context/AlertContext';
import StatusBadge from '../components/StatusBadge';
import PriorityBadge from '../components/PriorityBadge';
import MapView from '../components/MapView';
import { CATEGORIES, STATUSES, SEVERITIES } from '../utils/constants';
import {
  ShieldAlert,
  Users,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Search,
  Wrench,
  X,
  RefreshCw,
  BarChart3,
  TrendingUp,
  MapPin,
  Calendar,
  Layers,
  ChevronLeft,
  ChevronRight,
  Download,
  CheckSquare,
  Square
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  CartesianGrid
} from 'recharts';
import { Button, Drawer, Badge, Card } from '../components/ui';

const CHART_COLORS = ['#1D4ED8', '#2563EB', '#60A5FA', '#93C5FD', '#16A34A', '#D97706'];

const AdminDashboard = () => {
  const { user } = useAuth();
  const { showAlert } = useAlert();

  const [activeTab, setActiveTab] = useState('triage'); // 'triage' | 'analytics' | 'map' | 'users'
  const [analytics, setAnalytics] = useState(null);
  const [reports, setReports] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [fieldOfficers, setFieldOfficers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters for Triage Queue
  const [filterCategory, setFilterCategory] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All');
  const [filterSeverity, setFilterSeverity] = useState('All');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('priorityScore');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Drawer for triage review
  const [selectedReport, setSelectedReport] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [updateStatus, setUpdateStatus] = useState('');
  const [updateSeverity, setUpdateSeverity] = useState('');
  const [assignedTeam, setAssignedTeam] = useState('');
  const [assignedName, setAssignedName] = useState('');
  const [statusNote, setStatusNote] = useState('');
  const [visibility, setVisibility] = useState('public');
  const [isUpdating, setIsUpdating] = useState(false);

  // Bulk actions & Selection state
  const [selectedReportIds, setSelectedReportIds] = useState([]);
  const [bulkStatus, setBulkStatus] = useState('Verified');
  const [isBulking, setIsBulking] = useState(false);

  const location = useLocation();

  // Listen to tab query param (e.g., /app/dashboard?tab=triage or ?tab=users)
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const tab = params.get('tab');
    if (tab && ['triage', 'analytics', 'map', 'users'].includes(tab)) {
      setActiveTab(tab);
    }
  }, [location.search]);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [analyticsRes, reportsRes, usersRes, officersRes] = await Promise.all([
        api.get('/api/admin/analytics'),
        api.get('/api/admin/reports', {
          params: {
            category: filterCategory !== 'All' ? filterCategory : undefined,
            status: filterStatus !== 'All' ? filterStatus : undefined,
            severity: filterSeverity !== 'All' ? filterSeverity : undefined,
            search: search.trim() || undefined,
            sortBy
          }
        }),
        api.get('/api/admin/users').catch(() => ({ data: { users: [] } })),
        api.get('/api/admin/field-officers').catch(() => ({ data: { officers: [] } }))
      ]);

      if (analyticsRes.data.success) {
        setAnalytics(analyticsRes.data);
      }
      if (reportsRes.data.success) {
        setReports(reportsRes.data.reports || []);
      }
      if (usersRes.data.success) {
        setUsersList(usersRes.data.users || []);
      }
      if (officersRes.data.success) {
        setFieldOfficers(officersRes.data.officers || []);
      }
    } catch (err) {
      console.warn('Admin fetch error:', err);
      showAlert('Could not load admin dashboard data.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [filterCategory, filterStatus, filterSeverity, sortBy]);

  const handleOpenDrawer = (report) => {
    setSelectedReport(report);
    setUpdateStatus(report.status);
    setUpdateSeverity(report.severity);
    setAssignedTeam(report.assignedTo?.team || 'Rapid Road Repair Unit 1');
    setAssignedName(report.assignedTo?.name || (fieldOfficers[0]?.name || 'Officer Carlos Diaz'));
    setStatusNote('');
    setVisibility('public');
    setDrawerOpen(true);
  };

  const handleApplyUpdate = async (e) => {
    e.preventDefault();
    if (!statusNote.trim()) {
      showAlert('Please provide an operational update note.', 'error');
      return;
    }

    setIsUpdating(true);
    try {
      const res = await api.patch(`/api/admin/reports/${selectedReport._id}`, {
        status: updateStatus,
        severity: updateSeverity,
        assignedTeam,
        assignedName,
        statusNote,
        visibility
      });

      if (res.data.success) {
        showAlert('Report updated & timeline refreshed!', 'success');
        setDrawerOpen(false);
        setSelectedReport(null);
        fetchDashboardData();
      }
    } catch (err) {
      showAlert(err.response?.data?.message || err.message || 'Update failed', 'error');
    } finally {
      setIsUpdating(false);
    }
  };

  const handlePromoteRole = async (userId, newRole) => {
    try {
      const res = await api.patch(`/api/admin/users/${userId}/role`, { role: newRole });
      if (res.data.success) {
        showAlert(`User role updated to ${newRole}`, 'success');
        fetchDashboardData();
      }
    } catch {
      showAlert('Failed to update user role', 'error');
    }
  };

  const handleBulkUpdate = async () => {
    if (selectedReportIds.length === 0) return;
    setIsBulking(true);
    try {
      const res = await api.patch('/api/admin/reports/bulk', {
        reportIds: selectedReportIds,
        status: bulkStatus
      });
      if (res.data?.success) {
        showAlert(res.data.message || `Updated ${selectedReportIds.length} reports to ${bulkStatus}`, 'success');
        setSelectedReportIds([]);
        fetchDashboardData();
      }
    } catch (err) {
      showAlert(err.response?.data?.message || 'Bulk update failed', 'error');
    } finally {
      setIsBulking(false);
    }
  };

  const handleExportCSV = async () => {
    try {
      const params = new URLSearchParams();
      if (filterCategory !== 'All') params.append('category', filterCategory);
      if (filterStatus !== 'All') params.append('status', filterStatus);
      if (filterSeverity !== 'All') params.append('severity', filterSeverity);

      const res = await api.get(`/api/admin/reports/export?${params.toString()}`, {
        responseType: 'blob'
      });
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'text/csv' }));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `civiclens_triage_${Date.now()}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      showAlert('Filtered triage reports exported to CSV!', 'success');
    } catch {
      showAlert('Failed to export CSV report data.', 'error');
    }
  };

  const toggleSelectAll = (currentPageReports) => {
    const allSelected = currentPageReports.every((r) => selectedReportIds.includes(r._id));
    if (allSelected) {
      setSelectedReportIds((prev) =>
        prev.filter((id) => !currentPageReports.some((r) => r._id === id))
      );
    } else {
      const pageIds = currentPageReports.map((r) => r._id);
      setSelectedReportIds((prev) => Array.from(new Set([...prev, ...pageIds])));
    }
  };

  const toggleSelectReport = (id) => {
    setSelectedReportIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const metrics = analytics?.metrics || {
    totalReports: reports.length,
    pendingReview: reports.filter(r => r.status === 'Submitted' || r.status === 'Under Review').length,
    verifiedReports: reports.filter(r => r.status === 'Verified').length,
    inProgress: reports.filter(r => r.status === 'In Progress').length,
    resolved: reports.filter(r => r.status === 'Resolved').length,
    critical: reports.filter(r => r.severity === 'Critical').length,
  };

  // Pagination for triage table
  const totalPages = Math.ceil(reports.length / itemsPerPage) || 1;
  const paginatedReports = reports.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#1D4ED8] bg-[#EFF6FF] px-2.5 py-1 rounded-[8px] border border-[#BFDBFE] mb-1">
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>Civic Operations Command</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight">
            Municipal Admin Operations Dashboard
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B]">
            Real-time queue triage, GIS defect clustering, field officer dispatch, and user management.
          </p>
        </div>

        <Button
          variant="secondary"
          size="md"
          icon={RefreshCw}
          onClick={fetchDashboardData}
          className="self-start sm:self-auto"
        >
          Refresh Data
        </Button>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
        <Card className="p-4">
          <p className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider">Total Reports</p>
          <p className="text-2xl font-bold text-[#0F172A] mt-1">{metrics.totalReports || 0}</p>
          <span className="text-[10px] text-[#1D4ED8] font-semibold">In municipal DB</span>
        </Card>

        <Card className="p-4">
          <p className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider">Pending Review</p>
          <p className="text-2xl font-bold text-[#D97706] mt-1">{metrics.pendingReview || 0}</p>
          <span className="text-[10px] text-[#D97706] font-semibold">Requires triage</span>
        </Card>

        <Card className="p-4">
          <p className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider">Verified Cases</p>
          <p className="text-2xl font-bold text-[#2563EB] mt-1">{metrics.verifiedReports || 0}</p>
          <span className="text-[10px] text-[#2563EB] font-semibold">Work orders ready</span>
        </Card>

        <Card className="p-4">
          <p className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider">In Progress</p>
          <p className="text-2xl font-bold text-[#D97706] mt-1">{metrics.inProgress || 0}</p>
          <span className="text-[10px] text-[#D97706] font-semibold">Crews active</span>
        </Card>

        <Card className="p-4">
          <p className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider">Resolved Issues</p>
          <p className="text-2xl font-bold text-[#16A34A] mt-1">{metrics.resolved || 0}</p>
          <span className="text-[10px] text-[#16A34A] font-semibold">Verified repaired</span>
        </Card>

        <Card className="p-4">
          <p className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider">Critical Priority</p>
          <p className="text-2xl font-bold text-[#DC2626] mt-1">{metrics.critical || 0}</p>
          <span className="text-[10px] text-[#DC2626] font-semibold">High hazard SLA</span>
        </Card>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 border-b border-[#E2E8F0] pb-2">
        <button
          onClick={() => setActiveTab('triage')}
          className={`px-4 py-2 rounded-[12px] text-xs font-semibold transition-all cursor-pointer ${
            activeTab === 'triage'
              ? 'bg-[#1D4ED8] text-white shadow-xs'
              : 'text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC]'
          }`}
        >
          Reports Triage ({reports.length})
        </button>
        <button
          onClick={() => setActiveTab('analytics')}
          className={`px-4 py-2 rounded-[12px] text-xs font-semibold transition-all cursor-pointer ${
            activeTab === 'analytics'
              ? 'bg-[#1D4ED8] text-white shadow-xs'
              : 'text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC]'
          }`}
        >
          Analytics & Performance
        </button>
        <button
          onClick={() => setActiveTab('map')}
          className={`px-4 py-2 rounded-[12px] text-xs font-semibold transition-all cursor-pointer ${
            activeTab === 'map'
              ? 'bg-[#1D4ED8] text-white shadow-xs'
              : 'text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC]'
          }`}
        >
          Operations GIS Map
        </button>
        <button
          onClick={() => setActiveTab('users')}
          className={`px-4 py-2 rounded-[12px] text-xs font-semibold transition-all cursor-pointer ${
            activeTab === 'users'
              ? 'bg-[#1D4ED8] text-white shadow-xs'
              : 'text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC]'
          }`}
        >
          User Management ({usersList.length})
        </button>
      </div>

      {/* TAB 1: TRIAGE TABLE */}
      {activeTab === 'triage' && (
        <Card className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-[#000000] dark:text-[#FFFFFF]">Incident Triage Queue</h2>
              <p className="text-xs text-[#545454] dark:text-[#888888]">
                Sorted by explainable priority score (Severity + Age + Corroboration + Proximity)
              </p>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="text-xs font-semibold text-[#545454] dark:text-[#888888]">
                Showing {reports.length} report(s)
              </span>
              <Button
                variant="secondary"
                size="sm"
                icon={Download}
                onClick={handleExportCSV}
              >
                Export CSV
              </Button>
            </div>
          </div>

          {/* Bulk Action Bar (Stage 3.5) */}
          {selectedReportIds.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-[#F3F3F3] dark:bg-[#202020] border border-[#E2E2E2] dark:border-[#333333] rounded-[10px] animate-in fade-in">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-[#000000] dark:bg-[#FFFFFF] text-white dark:text-black text-xs font-bold flex items-center justify-center">
                  {selectedReportIds.length}
                </span>
                <span className="text-xs font-semibold text-[#000000] dark:text-[#FFFFFF]">
                  selected report{selectedReportIds.length > 1 ? 's' : ''}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs text-[#545454] dark:text-[#888888]">Set Status:</span>
                <select
                  value={bulkStatus}
                  onChange={(e) => setBulkStatus(e.target.value)}
                  className="px-2.5 py-1 text-xs rounded-[8px] border border-[#E2E2E2] dark:border-[#333333] bg-white dark:bg-[#141414] text-[#000000] dark:text-[#FFFFFF]"
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleBulkUpdate}
                  disabled={isBulking}
                >
                  {isBulking ? 'Updating...' : 'Apply Status'}
                </Button>
                <button
                  onClick={() => setSelectedReportIds([])}
                  className="text-xs text-[#545454] dark:text-[#888888] hover:text-[#000000] dark:hover:text-[#FFFFFF] hover:underline px-2 cursor-pointer"
                >
                  Deselect all
                </button>
              </div>
            </div>
          )}

          {/* Table Filters */}
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-4 h-4 text-[#545454] absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search reference code, title, street..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs rounded-[10px] border border-[#E2E2E2] dark:border-[#333333] bg-white dark:bg-[#141414] text-[#000000] dark:text-[#FFFFFF] focus:outline-none focus:border-[#000000] dark:focus:border-[#FFFFFF]"
              />
            </div>

            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-2.5 py-1.5 text-xs rounded-[10px] border border-[#E2E2E2] dark:border-[#333333] bg-white dark:bg-[#141414] text-[#000000] dark:text-[#FFFFFF]"
            >
              <option value="All">All Statuses</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>

            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="px-2.5 py-1.5 text-xs rounded-[10px] border border-[#E2E2E2] dark:border-[#333333] bg-white dark:bg-[#141414] text-[#000000] dark:text-[#FFFFFF]"
            >
              <option value="All">All Categories</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-2.5 py-1.5 text-xs rounded-[10px] border border-[#E2E2E2] dark:border-[#333333] bg-white dark:bg-[#141414] text-[#000000] dark:text-[#FFFFFF] font-semibold"
            >
              <option value="priorityScore">Sort: Priority Score (High to Low)</option>
              <option value="createdAt">Sort: Submission Date</option>
            </select>
          </div>

          {/* Triage Table */}
          <div className="overflow-x-auto rounded-[12px] border border-[#E2E2E2] dark:border-[#2A2A2A]">
            <table className="w-full text-left text-xs text-[#000000] dark:text-[#FFFFFF]">
              <thead className="bg-[#F8FAFC] dark:bg-[#1A1A1A] text-[11px] font-bold text-[#545454] dark:text-[#888888] uppercase tracking-wider border-b border-[#E2E2E2] dark:border-[#2A2A2A]">
                <tr>
                  <th className="w-10 px-3 py-3 text-center">
                    <input
                      type="checkbox"
                      aria-label="Select all rows on current page"
                      checked={
                        paginatedReports.length > 0 &&
                        paginatedReports.every((r) => selectedReportIds.includes(r._id))
                      }
                      onChange={() => toggleSelectAll(paginatedReports)}
                      className="rounded border-[#E2E2E2] cursor-pointer"
                    />
                  </th>
                  <th className="px-4 py-3">Code / Date</th>
                  <th className="px-4 py-3">Issue Title & Category</th>
                  <th className="px-4 py-3">Location</th>
                  <th className="px-4 py-3">Priority</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Assigned Lead</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E2E2] dark:divide-[#2A2A2A]">
                {loading ? (
                  <tr>
                    <td colSpan="8" className="px-4 py-8 text-center text-[#545454]">
                      Loading reports...
                    </td>
                  </tr>
                ) : paginatedReports.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="px-4 py-8 text-center text-[#545454]">
                      No reports match the current triage filters.
                    </td>
                  </tr>
                ) : (
                  paginatedReports.map((report) => {
                    const isSelected = selectedReportIds.includes(report._id);
                    return (
                      <tr
                        key={report._id}
                        className={`transition-colors ${
                          isSelected
                            ? 'bg-[#F0F5FF] dark:bg-[#1B2230]'
                            : 'hover:bg-[#F9FAFB] dark:hover:bg-[#1A1A1A]'
                        }`}
                      >
                        <td className="w-10 px-3 py-3 text-center">
                          <input
                            type="checkbox"
                            aria-label={`Select report ${report.reportCode}`}
                            checked={isSelected}
                            onChange={() => toggleSelectReport(report._id)}
                            className="rounded border-[#E2E2E2] cursor-pointer"
                          />
                        </td>
                        <td className="px-4 py-3">
                          <Link
                            to={`/app/reports/${report._id}`}
                            className="font-mono font-bold text-[#276EF1] hover:underline"
                          >
                            {report.reportCode}
                          </Link>
                          <div className="text-[10px] text-[#545454] dark:text-[#888888]">
                            {new Date(report.createdAt).toLocaleDateString()}
                          </div>
                        </td>
                        <td className="px-4 py-3 max-w-xs">
                          <Link
                            to={`/app/reports/${report._id}`}
                            className="font-semibold text-[#000000] dark:text-[#FFFFFF] hover:text-[#276EF1] line-clamp-1 block"
                          >
                            {report.title}
                          </Link>
                          <span className="text-[10px] text-[#545454] dark:text-[#888888]">
                            {report.category}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-[#545454] dark:text-[#888888] truncate max-w-[160px]">
                          {report.addressLabel}
                        </td>
                        <td className="px-4 py-3">
                          <PriorityBadge score={report.priorityScore} />
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant={report.status} size="sm">{report.status}</Badge>
                        </td>
                        <td className="px-4 py-3 text-[#545454] dark:text-[#888888]">
                          {report.assignedTo?.name || 'Unassigned'}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            onClick={() => handleOpenDrawer(report)}
                            className="px-3 py-1 bg-[#000000] hover:bg-[#1F1F1F] dark:bg-[#FFFFFF] dark:hover:bg-[#EEEEEE] text-white dark:text-black font-bold rounded-[8px] text-[11px] transition-colors cursor-pointer"
                          >
                            Triage & Dispatch
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Table Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between text-xs text-[#64748B] pt-2">
              <span>Page {currentPage} of {totalPages}</span>
              <div className="flex items-center gap-1">
                <button
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  className="p-1.5 rounded-[8px] border border-[#E2E8F0] disabled:opacity-40 hover:bg-[#F8FAFC]"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  className="p-1.5 rounded-[8px] border border-[#E2E8F0] disabled:opacity-40 hover:bg-[#F8FAFC]"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </Card>
      )}

      {/* TAB 2: ANALYTICS (Recharts bar, line, donut) */}
      {activeTab === 'analytics' && analytics && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Category Distribution Bar Chart */}
          <Card className="p-5 space-y-3">
            <h3 className="text-sm font-bold text-[#0F172A] flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-[#1D4ED8]" />
              Reports by Category
            </h3>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.byCategory || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="_id" tick={{ fontSize: 10, fill: '#64748B' }} />
                  <YAxis tick={{ fontSize: 10, fill: '#64748B' }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#1D4ED8" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {/* Status Breakdown Donut Chart */}
          <Card className="p-5 space-y-3">
            <h3 className="text-sm font-bold text-[#0F172A] flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[#1D4ED8]" />
              Status Breakdown
            </h3>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={analytics.byStatus || []}
                    dataKey="count"
                    nameKey="_id"
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={3}
                  >
                    {(analytics.byStatus || []).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
      )}

      {/* TAB 3: GIS OPERATIONS MAP */}
      {activeTab === 'map' && (
        <Card className="p-4 space-y-3">
          <div className="flex items-center justify-between pb-2">
            <h3 className="text-sm font-bold text-[#0F172A] flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#1D4ED8]" />
              Active Incident GIS Coordinates
            </h3>
            <span className="text-xs text-[#64748B]">{reports.length} plotted</span>
          </div>
          <div className="h-[520px] w-full rounded-[12px] overflow-hidden border border-[#E2E8F0]">
            <MapView
              reports={reports}
              center={[19.0760, 72.8777]}
              zoom={12}
              height="100%"
            />
          </div>
        </Card>
      )}

      {/* TAB 4: USER MANAGEMENT */}
      {activeTab === 'users' && (
        <Card className="space-y-4">
          <div className="flex items-center justify-between pb-2">
            <div>
              <h3 className="text-sm font-bold text-[#0F172A]">Platform Users Directory</h3>
              <p className="text-xs text-[#64748B]">Manage roles across Citizens, Field Officers, and Municipal Admins.</p>
            </div>
            <span className="text-xs font-semibold text-[#64748B]">{usersList.length} registered</span>
          </div>

          <div className="overflow-x-auto rounded-[12px] border border-[#E2E8F0]">
            <table className="w-full text-left text-xs text-[#0F172A]">
              <thead className="bg-[#F8FAFC] text-[11px] font-bold text-[#64748B] uppercase tracking-wider border-b border-[#E2E8F0]">
                <tr>
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Email Address</th>
                  <th className="px-4 py-3">Phone</th>
                  <th className="px-4 py-3">Current Role</th>
                  <th className="px-4 py-3 text-right">Change Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {usersList.map((u) => (
                  <tr key={u._id} className="hover:bg-[#F8FAFC]">
                    <td className="px-4 py-3 font-semibold">{u.name}</td>
                    <td className="px-4 py-3 text-[#64748B]">{u.email}</td>
                    <td className="px-4 py-3 text-[#64748B]">{u.phone || '—'}</td>
                    <td className="px-4 py-3">
                      <span className="capitalize font-bold text-[#1D4ED8] bg-[#EFF6FF] px-2 py-0.5 rounded border border-[#BFDBFE] text-[11px]">
                        {u.role}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <select
                        value={u.role}
                        onChange={(e) => handlePromoteRole(u._id, e.target.value)}
                        className="text-xs border border-[#E2E8F0] rounded-[8px] px-2 py-1 bg-white"
                      >
                        <option value="citizen">Citizen</option>
                        <option value="field">Field Officer</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Side Drawer to change status, severity, officer and notes (as required by Stage 5) */}
      <Drawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="Triage & Case Review"
        subtitle={selectedReport ? `${selectedReport.reportCode} • ${selectedReport.title}` : ''}
        width="max-w-md"
      >
        {selectedReport && (
          <form onSubmit={handleApplyUpdate} className="space-y-4">
            <div className="p-3 bg-[#F8FAFC] rounded-[12px] border border-[#E2E8F0] space-y-1 text-xs">
              <span className="font-bold text-[#0F172A] block">{selectedReport.title}</span>
              <p className="text-[#64748B]">{selectedReport.description}</p>
              <div className="flex items-center justify-between gap-2 pt-1">
                <div className="flex items-center gap-2">
                  <Badge variant={selectedReport.status} size="sm">{selectedReport.status}</Badge>
                  <span className="text-[11px] text-[#64748B]">{selectedReport.category}</span>
                </div>
                <a
                  href={`/app/reports/${selectedReport._id}`}
                  className="text-xs font-semibold text-[#1D4ED8] hover:underline"
                >
                  View Full Details →
                </a>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1 uppercase tracking-wider">
                  Update Status
                </label>
                <select
                  value={updateStatus}
                  onChange={(e) => setUpdateStatus(e.target.value)}
                  className="w-full h-10 px-3 text-xs rounded-[12px] border border-[#E2E8F0] bg-white outline-none focus:border-[#1D4ED8]"
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1 uppercase tracking-wider">
                  Severity
                </label>
                <select
                  value={updateSeverity}
                  onChange={(e) => setUpdateSeverity(e.target.value)}
                  className="w-full h-10 px-3 text-xs rounded-[12px] border border-[#E2E8F0] bg-white outline-none focus:border-[#1D4ED8]"
                >
                  {SEVERITIES.map((sev) => (
                    <option key={sev} value={sev}>{sev}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1 uppercase tracking-wider">
                  Assign Team
                </label>
                <input
                  type="text"
                  value={assignedTeam}
                  onChange={(e) => setAssignedTeam(e.target.value)}
                  placeholder="e.g. Rapid Road Repair Unit 2"
                  className="w-full h-10 px-3 text-xs rounded-[12px] border border-[#E2E8F0] outline-none focus:border-[#1D4ED8]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1 uppercase tracking-wider">
                  Assigned Officer
                </label>
                <select
                  value={assignedName}
                  onChange={(e) => setAssignedName(e.target.value)}
                  className="w-full h-10 px-3 text-xs rounded-[12px] border border-[#E2E8F0] bg-white outline-none focus:border-[#1D4ED8]"
                >
                  {fieldOfficers.map((o) => (
                    <option key={o._id} value={o.name}>
                      {o.name}
                    </option>
                  ))}
                  <option value="Officer Carlos Diaz">Officer Carlos Diaz</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1 uppercase tracking-wider">
                Status Note / Timeline Entry
              </label>
              <textarea
                rows={3}
                required
                value={statusNote}
                onChange={(e) => setStatusNote(e.target.value)}
                placeholder="Enter update note (e.g. 'Field team dispatched. Replacement materials ordered.')..."
                className="w-full p-3 text-xs rounded-[12px] border border-[#E2E8F0] outline-none focus:border-[#1D4ED8] resize-y"
              />
            </div>

            <div className="pt-2 flex items-center justify-between">
              <label className="flex items-center gap-1.5 text-xs text-[#64748B]">
                <span>Visibility:</span>
                <select
                  value={visibility}
                  onChange={(e) => setVisibility(e.target.value)}
                  className="px-2 py-1 text-xs rounded-[8px] border border-[#E2E8F0]"
                >
                  <option value="public">Public</option>
                  <option value="internal">Internal Only</option>
                </select>
              </label>

              <div className="flex gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setDrawerOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  loading={isUpdating}
                  type="submit"
                >
                  Apply Update
                </Button>
              </div>
            </div>
          </form>
        )}
      </Drawer>
    </div>
  );
};

export default AdminDashboard;
