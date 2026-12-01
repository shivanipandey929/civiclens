import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAlert } from '../context/AlertContext';
import PriorityBadge from '../components/PriorityBadge';
import { TableSkeleton } from '../components/LoadingSkeleton';
import { CATEGORIES, STATUSES, SEVERITIES } from '../utils/constants';
import {
  Search,
  RefreshCw,
  BarChart3,
  TrendingUp,
  ChevronLeft,
  ChevronRight,
  Download,
  Users as UsersIcon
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
  CartesianGrid,
  Legend
} from 'recharts';
import { Button, Drawer, Badge, Card, EmptyState } from '../components/ui';

const CHART_COLORS = ['#000000', '#276EF1', '#B76E00', '#05944F', '#E11900', '#545454'];

const AdminDashboard = ({ section = 'overview' }) => {
  const { showAlert } = useAlert();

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

  // Users search
  const [userSearch, setUserSearch] = useState('');

  // Triage Drawer state
  const [selectedReport, setSelectedReport] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [updateStatus, setUpdateStatus] = useState('');
  const [updateSeverity, setUpdateSeverity] = useState('');
  const [assignedTeam, setAssignedTeam] = useState('');
  const [assignedName, setAssignedName] = useState('');
  const [statusNote, setStatusNote] = useState('');
  const [visibility, setVisibility] = useState('public');
  const [isUpdating, setIsUpdating] = useState(false);

  // Bulk actions
  const [selectedReportIds, setSelectedReportIds] = useState([]);
  const [bulkStatus, setBulkStatus] = useState('Verified');
  const [isBulking, setIsBulking] = useState(false);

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
            sortBy,
            limit: 100
          }
        }),
        api.get('/api/admin/users', { params: { limit: 100 } }).catch(() => ({ data: { users: [] } })),
        api.get('/api/admin/field-officers').catch(() => ({ data: { officers: [] } }))
      ]);

      if (analyticsRes.data?.success) setAnalytics(analyticsRes.data);
      if (reportsRes.data?.success) {
        setReports(reportsRes.data.reports || []);
        setCurrentPage(1);
      }
      if (usersRes.data?.success) setUsersList(usersRes.data.users || []);
      if (officersRes.data?.success) setFieldOfficers(officersRes.data.officers || []);
    } catch (err) {
      console.warn('Admin fetch error:', err);
      showAlert('Could not load operations data.', 'error');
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
    setAssignedTeam(report.assignedTo?.team || 'Ward Rapid Response Unit');
    setAssignedName(report.assignedTo?.name || fieldOfficers[0]?.name || 'Officer Carlos Diaz');
    setStatusNote('');
    setVisibility('public');
    setDrawerOpen(true);
  };

  const handleApplyUpdate = async (e) => {
    e.preventDefault();
    if (!statusNote.trim()) {
      showAlert('Please enter an update note.', 'error');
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

      if (res.data?.success) {
        showAlert('Report updated and citizen notified.', 'success');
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
      if (res.data?.success) {
        showAlert(`Role updated to ${newRole}.`, 'success');
        fetchDashboardData();
      }
    } catch {
      showAlert('Failed to update user role.', 'error');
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
        showAlert(
          res.data.message || `Updated ${selectedReportIds.length} reports to ${bulkStatus}`,
          'success'
        );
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
      showAlert('CSV exported.', 'success');
    } catch {
      showAlert('Failed to export CSV.', 'error');
    }
  };

  const toggleSelectAll = (pageRows) => {
    const allSelected = pageRows.every((r) => selectedReportIds.includes(r._id));
    if (allSelected) {
      setSelectedReportIds((prev) => prev.filter((id) => !pageRows.some((r) => r._id === id)));
    } else {
      setSelectedReportIds((prev) => Array.from(new Set([...prev, ...pageRows.map((r) => r._id)])));
    }
  };

  const toggleSelectReport = (id) => {
    setSelectedReportIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const metrics = analytics?.metrics || {
    totalReports: reports.length,
    pendingReview: reports.filter((r) => r.status === 'Submitted' || r.status === 'Under Review').length,
    verifiedReports: reports.filter((r) => r.status === 'Verified').length,
    inProgress: reports.filter((r) => r.status === 'In Progress').length,
    resolved: reports.filter((r) => r.status === 'Resolved').length,
    critical: reports.filter((r) => r.severity === 'Critical').length
  };

  const categoryData = analytics?.charts?.categories || [];
  const statusData = analytics?.charts?.statuses || [];
  const monthlyData = analytics?.charts?.monthly || [];

  const totalPages = Math.ceil(reports.length / itemsPerPage) || 1;
  const paginatedReports = reports.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const filteredUsers = usersList.filter((u) => {
    if (!userSearch.trim()) return true;
    const q = userSearch.toLowerCase();
    return (
      u.name?.toLowerCase().includes(q) ||
      u.email?.toLowerCase().includes(q) ||
      u.role?.toLowerCase().includes(q)
    );
  });

  const headerInfo = {
    overview: {
      title: 'Operations Dashboard',
      subtitle: 'Live overview of reports, resolution metrics, and priority triage.'
    },
    triage: {
      title: 'Triage Queue',
      subtitle: 'Search, filter, bulk update, export CSV, and assign field officers.'
    },
    users: {
      title: 'Users & Roles',
      subtitle: 'Search accounts and assign Citizen, Field Officer, or Admin roles.'
    },
    analytics: {
      title: 'Analytics',
      subtitle: 'Category distribution, monthly trends, and status breakdown charts.'
    }
  }[section] || {
    title: 'Operations Dashboard',
    subtitle: 'Manage reports, analytics, and user roles.'
  };

  const showKPIs = section === 'overview' || section === 'analytics';
  const showCharts = section === 'overview' || section === 'analytics';
  const showTriage = section === 'overview' || section === 'triage';
  const showUsers = section === 'users';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#000000] dark:text-[#FFFFFF] tracking-tight">
            {headerInfo.title}
          </h1>
          <p className="text-sm text-[#545454] dark:text-[#A3A3A3] mt-1">
            {headerInfo.subtitle}
          </p>
        </div>

        <Button variant="secondary" size="sm" icon={RefreshCw} onClick={fetchDashboardData}>
          Refresh
        </Button>
      </div>

      {/* KPI Summary Cards */}
      {showKPIs && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
          <Card className="p-4">
            <p className="text-xs font-bold text-[#545454] uppercase tracking-wider">Total</p>
            <p className="text-2xl font-bold text-[#000000] dark:text-[#FFFFFF] mt-1">
              {metrics.totalReports || 0}
            </p>
          </Card>

          <Card className="p-4">
            <p className="text-xs font-bold text-[#545454] uppercase tracking-wider">Pending</p>
            <p className="text-2xl font-bold text-[#B76E00] mt-1">
              {metrics.pendingReview || 0}
            </p>
          </Card>

          <Card className="p-4">
            <p className="text-xs font-bold text-[#545454] uppercase tracking-wider">Verified</p>
            <p className="text-2xl font-bold text-[#276EF1] mt-1">
              {metrics.verifiedReports || 0}
            </p>
          </Card>

          <Card className="p-4">
            <p className="text-xs font-bold text-[#545454] uppercase tracking-wider">In Progress</p>
            <p className="text-2xl font-bold text-[#B76E00] mt-1">
              {metrics.inProgress || 0}
            </p>
          </Card>

          <Card className="p-4">
            <p className="text-xs font-bold text-[#545454] uppercase tracking-wider">Resolved</p>
            <p className="text-2xl font-bold text-[#05944F] mt-1">
              {metrics.resolved || 0}
            </p>
          </Card>

          <Card className="p-4">
            <p className="text-xs font-bold text-[#545454] uppercase tracking-wider">Critical</p>
            <p className="text-2xl font-bold text-[#E11900] mt-1">
              {metrics.critical || 0}
            </p>
          </Card>
        </div>
      )}

      {/* Recharts Analytics: Category Bar, Monthly Line, Status Donut */}
      {showCharts && analytics && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="p-5 space-y-3">
            <h2 className="text-sm font-bold text-[#000000] dark:text-[#FFFFFF] flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-[#000000] dark:text-[#FFFFFF]" />
              <span>Reports by Category</span>
            </h2>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E2E2" />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#545454' }} />
                  <YAxis tick={{ fontSize: 12, fill: '#545454' }} allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#000000" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card className="p-5 space-y-3">
            <h2 className="text-sm font-bold text-[#000000] dark:text-[#FFFFFF] flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[#276EF1]" />
              <span>Monthly Trend</span>
            </h2>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E2E2" />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#545454' }} />
                  <YAxis tick={{ fontSize: 12, fill: '#545454' }} allowDecimals={false} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Line type="monotone" dataKey="reported" stroke="#000000" strokeWidth={2} />
                  <Line type="monotone" dataKey="resolved" stroke="#05944F" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card className="p-5 space-y-3">
            <h2 className="text-sm font-bold text-[#000000] dark:text-[#FFFFFF]">
              Status Breakdown
            </h2>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    dataKey="count"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={75}
                    paddingAngle={3}
                  >
                    {statusData.map((_, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={CHART_COLORS[index % CHART_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
      )}

      {/* Triage Queue Table */}
      {showTriage && (
        <Card className="p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-[#000000] dark:text-[#FFFFFF]">
                Incident Triage Queue
              </h2>
              <p className="text-xs text-[#545454] dark:text-[#A3A3A3]">
                Showing {reports.length} report(s)
              </p>
            </div>
            <Button variant="secondary" size="sm" icon={Download} onClick={handleExportCSV}>
              Export CSV
            </Button>
          </div>

          {selectedReportIds.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-[#F3F3F3] dark:bg-[#1C1C1C] border border-[#E2E2E2] dark:border-[#262626] rounded-[8px]">
              <div className="flex items-center gap-2 text-xs font-semibold">
                <span className="w-6 h-6 rounded-full bg-[#000000] text-white flex items-center justify-center font-bold">
                  {selectedReportIds.length}
                </span>
                <span>selected</span>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={bulkStatus}
                  onChange={(e) => setBulkStatus(e.target.value)}
                  className="h-9 px-2.5 text-xs rounded-[8px] border border-[#E2E2E2] bg-white text-[#000000]"
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleBulkUpdate}
                  loading={isBulking}
                >
                  Apply Status
                </Button>
                <button
                  onClick={() => setSelectedReportIds([])}
                  className="text-xs text-[#545454] hover:text-[#000000] hover:underline px-2 cursor-pointer"
                >
                  Clear
                </button>
              </div>
            </div>
          )}

          {/* Filters */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              fetchDashboardData();
            }}
            className="flex flex-wrap items-center gap-2.5"
          >
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-4 h-4 text-[#545454] absolute left-3 top-3" />
              <input
                type="text"
                placeholder="Search code, title, or street..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full h-10 pl-9 pr-3 text-xs rounded-[8px] border border-[#E2E2E2] dark:border-[#262626] bg-white dark:bg-[#1C1C1C] text-[#000000] dark:text-[#FFFFFF]"
              />
            </div>

            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="h-10 px-3 text-xs rounded-[8px] border border-[#E2E2E2] dark:border-[#262626] bg-white dark:bg-[#1C1C1C] text-[#000000] dark:text-[#FFFFFF]"
            >
              <option value="All">All Statuses</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>

            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="h-10 px-3 text-xs rounded-[8px] border border-[#E2E2E2] dark:border-[#262626] bg-white dark:bg-[#1C1C1C] text-[#000000] dark:text-[#FFFFFF]"
            >
              <option value="All">All Categories</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>

            <select
              value={filterSeverity}
              onChange={(e) => setFilterSeverity(e.target.value)}
              className="h-10 px-3 text-xs rounded-[8px] border border-[#E2E2E2] dark:border-[#262626] bg-white dark:bg-[#1C1C1C] text-[#000000] dark:text-[#FFFFFF]"
            >
              <option value="All">All Severities</option>
              {SEVERITIES.map((sev) => (
                <option key={sev} value={sev}>{sev}</option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="h-10 px-3 text-xs rounded-[8px] border border-[#E2E2E2] dark:border-[#262626] bg-white dark:bg-[#1C1C1C] text-[#000000] dark:text-[#FFFFFF] font-semibold"
            >
              <option value="priorityScore">Sort: Priority Score</option>
              <option value="createdAt">Sort: Newest</option>
            </select>
          </form>

          {loading ? (
            <TableSkeleton rows={5} />
          ) : (
            <div className="overflow-x-auto rounded-[10px] border border-[#E2E2E2] dark:border-[#262626]">
              <table className="w-full text-left text-xs text-[#000000] dark:text-[#FFFFFF]">
                <thead className="bg-[#F6F6F6] dark:bg-[#1C1C1C] text-xs font-bold text-[#545454] uppercase tracking-wider border-b border-[#E2E2E2] dark:border-[#262626]">
                  <tr>
                    <th className="w-10 px-3 py-3 text-center">
                      <input
                        type="checkbox"
                        aria-label="Select all on page"
                        checked={
                          paginatedReports.length > 0 &&
                          paginatedReports.every((r) => selectedReportIds.includes(r._id))
                        }
                        onChange={() => toggleSelectAll(paginatedReports)}
                        className="cursor-pointer"
                      />
                    </th>
                    <th className="px-4 py-3">Code</th>
                    <th className="px-4 py-3">Issue</th>
                    <th className="px-4 py-3">Location</th>
                    <th className="px-4 py-3">Priority</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Officer</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E2E2] dark:divide-[#262626]">
                  {paginatedReports.length === 0 ? (
                    <tr>
                      <td colSpan="8" className="px-4 py-8 text-center text-[#545454]">
                        No reports match current filters.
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
                              ? 'bg-[#E8F0FE]/40 dark:bg-[#1B2230]'
                              : 'hover:bg-[#F6F6F6] dark:hover:bg-[#1C1C1C]'
                          }`}
                        >
                          <td className="w-10 px-3 py-3 text-center">
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => toggleSelectReport(report._id)}
                              className="cursor-pointer"
                            />
                          </td>
                          <td className="px-4 py-3">
                            <Link
                              to={`/reports/${report._id}`}
                              className="font-mono font-bold text-[#276EF1] hover:underline"
                            >
                              {report.reportCode}
                            </Link>
                            <div className="text-xs text-[#545454]">
                              {new Date(report.createdAt).toLocaleDateString()}
                            </div>
                          </td>
                          <td className="px-4 py-3 max-w-xs">
                            <Link
                              to={`/reports/${report._id}`}
                              className="font-semibold text-[#000000] dark:text-[#FFFFFF] hover:text-[#276EF1] line-clamp-1 block"
                            >
                              {report.title}
                            </Link>
                            <span className="text-xs text-[#545454]">{report.category}</span>
                          </td>
                          <td className="px-4 py-3 text-[#545454] truncate max-w-[160px]">
                            {report.addressLabel}
                          </td>
                          <td className="px-4 py-3">
                            <PriorityBadge score={report.priorityScore} />
                          </td>
                          <td className="px-4 py-3">
                            <Badge variant={report.status} size="sm">
                              {report.status}
                            </Badge>
                          </td>
                          <td className="px-4 py-3 text-[#545454]">
                            {report.assignedTo?.name || 'Unassigned'}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <Button
                              variant="primary"
                              size="sm"
                              onClick={() => handleOpenDrawer(report)}
                            >
                              Triage
                            </Button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          )}

          {totalPages > 1 && (
            <div className="flex items-center justify-between text-xs text-[#545454] pt-2">
              <span>
                Page {currentPage} of {totalPages}
              </span>
              <div className="flex items-center gap-1">
                <button
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="p-1.5 rounded-[8px] border border-[#E2E2E2] disabled:opacity-40 hover:bg-[#F3F3F3] cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  className="p-1.5 rounded-[8px] border border-[#E2E2E2] disabled:opacity-40 hover:bg-[#F3F3F3] cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </Card>
      )}

      {/* Users Management Section */}
      {showUsers && (
        <Card className="p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-[#000000] dark:text-[#FFFFFF]">
                Platform Users ({filteredUsers.length})
              </h2>
              <p className="text-xs text-[#545454]">
                Search registered users and change roles.
              </p>
            </div>
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-[#545454] absolute left-3 top-3" />
              <input
                type="text"
                placeholder="Search by name, email, or role..."
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                className="w-full h-10 pl-9 pr-3 text-xs rounded-[8px] border border-[#E2E2E2] dark:border-[#262626] bg-white dark:bg-[#1C1C1C] text-[#000000] dark:text-[#FFFFFF]"
              />
            </div>
          </div>

          {loading ? (
            <TableSkeleton rows={5} />
          ) : filteredUsers.length === 0 ? (
            <EmptyState
              icon={UsersIcon}
              title="No users found"
              description="Try searching another name or email address."
            />
          ) : (
            <div className="overflow-x-auto rounded-[10px] border border-[#E2E2E2] dark:border-[#262626]">
              <table className="w-full text-left text-xs text-[#000000] dark:text-[#FFFFFF]">
                <thead className="bg-[#F6F6F6] dark:bg-[#1C1C1C] text-xs font-bold text-[#545454] uppercase tracking-wider border-b border-[#E2E2E2] dark:border-[#262626]">
                  <tr>
                    <th className="px-4 py-3">User</th>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3">Phone</th>
                    <th className="px-4 py-3">Role</th>
                    <th className="px-4 py-3 text-right">Change Role</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E2E2] dark:divide-[#262626]">
                  {filteredUsers.map((u) => (
                    <tr key={u._id} className="hover:bg-[#F6F6F6] dark:hover:bg-[#1C1C1C]">
                      <td className="px-4 py-3 font-semibold">{u.name}</td>
                      <td className="px-4 py-3 text-[#545454]">{u.email}</td>
                      <td className="px-4 py-3 text-[#545454]">{u.phone || '—'}</td>
                      <td className="px-4 py-3">
                        <span className="capitalize font-bold text-[#000000] dark:text-[#FFFFFF] bg-[#F3F3F3] dark:bg-[#1C1C1C] px-2.5 py-0.5 rounded-full text-xs">
                          {u.role === 'field' ? 'Field Officer' : u.role}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <select
                          value={u.role}
                          onChange={(e) => handlePromoteRole(u._id, e.target.value)}
                          className="text-xs border border-[#E2E2E2] dark:border-[#262626] rounded-[8px] px-2.5 py-1.5 bg-white dark:bg-[#1C1C1C] text-[#000000] dark:text-[#FFFFFF] cursor-pointer"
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
          )}
        </Card>
      )}

      {/* Triage Drawer */}
      <Drawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="Triage & Assignment"
        subtitle={selectedReport ? `${selectedReport.reportCode} • ${selectedReport.title}` : ''}
        width="max-w-md"
      >
        {selectedReport && (
          <form onSubmit={handleApplyUpdate} className="space-y-4">
            <div className="p-3.5 bg-[#F6F6F6] dark:bg-[#1C1C1C] rounded-[10px] border border-[#E2E2E2] dark:border-[#262626] space-y-2 text-xs">
              <span className="font-bold text-[#000000] dark:text-[#FFFFFF] block">
                {selectedReport.title}
              </span>
              <p className="text-[#545454] dark:text-[#A3A3A3]">{selectedReport.description}</p>
              <div className="flex items-center justify-between pt-1">
                <Badge variant={selectedReport.status} size="sm">
                  {selectedReport.status}
                </Badge>
                <Link
                  to={`/reports/${selectedReport._id}`}
                  className="text-xs font-semibold text-[#276EF1] hover:underline"
                >
                  View report
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#000000] dark:text-[#FFFFFF] mb-1 uppercase tracking-wider">
                  Status
                </label>
                <select
                  value={updateStatus}
                  onChange={(e) => setUpdateStatus(e.target.value)}
                  className="w-full h-10 px-3 text-xs rounded-[8px] border border-[#E2E2E2] dark:border-[#262626] bg-white dark:bg-[#1C1C1C] text-[#000000] dark:text-[#FFFFFF]"
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#000000] dark:text-[#FFFFFF] mb-1 uppercase tracking-wider">
                  Severity
                </label>
                <select
                  value={updateSeverity}
                  onChange={(e) => setUpdateSeverity(e.target.value)}
                  className="w-full h-10 px-3 text-xs rounded-[8px] border border-[#E2E2E2] dark:border-[#262626] bg-white dark:bg-[#1C1C1C] text-[#000000] dark:text-[#FFFFFF]"
                >
                  {SEVERITIES.map((sev) => (
                    <option key={sev} value={sev}>{sev}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#000000] dark:text-[#FFFFFF] mb-1 uppercase tracking-wider">
                  Team
                </label>
                <input
                  type="text"
                  value={assignedTeam}
                  onChange={(e) => setAssignedTeam(e.target.value)}
                  className="w-full h-10 px-3 text-xs rounded-[8px] border border-[#E2E2E2] dark:border-[#262626] bg-white dark:bg-[#1C1C1C] text-[#000000] dark:text-[#FFFFFF]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#000000] dark:text-[#FFFFFF] mb-1 uppercase tracking-wider">
                  Officer
                </label>
                <select
                  value={assignedName}
                  onChange={(e) => setAssignedName(e.target.value)}
                  className="w-full h-10 px-3 text-xs rounded-[8px] border border-[#E2E2E2] dark:border-[#262626] bg-white dark:bg-[#1C1C1C] text-[#000000] dark:text-[#FFFFFF]"
                >
                  {fieldOfficers.map((o) => (
                    <option key={o._id} value={o.name}>{o.name}</option>
                  ))}
                  {!fieldOfficers.some((o) => o.name === 'Officer Carlos Diaz') && (
                    <option value="Officer Carlos Diaz">Officer Carlos Diaz</option>
                  )}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#000000] dark:text-[#FFFFFF] mb-1 uppercase tracking-wider">
                Update Note
              </label>
              <textarea
                rows={3}
                required
                value={statusNote}
                onChange={(e) => setStatusNote(e.target.value)}
                placeholder="Explain this status update..."
                className="w-full p-3 text-xs rounded-[8px] border border-[#E2E2E2] dark:border-[#262626] bg-white dark:bg-[#1C1C1C] text-[#000000] dark:text-[#FFFFFF] resize-y"
              />
            </div>

            <div className="pt-2 flex items-center justify-between">
              <label className="flex items-center gap-1.5 text-xs text-[#545454]">
                <span>Visibility:</span>
                <select
                  value={visibility}
                  onChange={(e) => setVisibility(e.target.value)}
                  className="px-2 py-1 text-xs rounded-[8px] border border-[#E2E2E2] bg-white text-[#000000]"
                >
                  <option value="public">Public</option>
                  <option value="internal">Internal Only</option>
                </select>
              </label>

              <div className="flex gap-2">
                <Button variant="ghost" size="sm" onClick={() => setDrawerOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" size="sm" loading={isUpdating} type="submit">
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
