import React, { useEffect, useState } from 'react';
import { useParams, Link, useLocation } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useAlert } from '../context/AlertContext';
import StatusBadge from '../components/StatusBadge';
import PriorityBadge from '../components/PriorityBadge';
import TimelineView from '../components/TimelineView';
import MapView from '../components/MapView';
import { CATEGORY_COLORS, SEVERITY_STYLES, STATUSES, SEVERITIES } from '../utils/constants';
import {
  MapPin,
  Calendar,
  Shield,
  User,
  Wrench,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Sparkles,
  Send,
  Camera,
  Check,
  AlertCircle
} from 'lucide-react';

const ReportDetailPage = ({ isDashboard: isDashboardProp = false }) => {
  const { id } = useParams();
  const location = useLocation();
  const isDashboard = isDashboardProp || location.pathname.startsWith('/app');
  const { user, isAdmin, isField } = useAuth();
  const { showAlert } = useAlert();

  const [report, setReport] = useState(null);
  const [statusUpdates, setStatusUpdates] = useState([]);
  const [loading, setLoading] = useState(true);

  // Admin action state
  const [newStatus, setNewStatus] = useState('');
  const [newSeverity, setNewSeverity] = useState('');
  const [statusNote, setStatusNote] = useState('');
  const [assignedTeam, setAssignedTeam] = useState('');
  const [assignedName, setAssignedName] = useState('');
  const [visibility, setVisibility] = useState('public');
  const [isUpdating, setIsUpdating] = useState(false);

  const fetchReportDetails = async () => {
    try {
      const res = await api.get(`/api/reports/${id}`);
      if (res.data.success) {
        setReport(res.data.report);
        setStatusUpdates(res.data.statusUpdates);
        setNewStatus(res.data.report.status);
        setNewSeverity(res.data.report.severity);
        setAssignedTeam(res.data.report.assignedTo?.team || 'Public Works Rapid Unit');
        setAssignedName(res.data.report.assignedTo?.name || 'Assigned Officer');
        document.title = `${res.data.report.reportCode} - Details | CivicLens`;
      }
    } catch (err) {
      console.warn('Error fetching report detail:', err);
      showAlert('Could not load report details.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReportDetails();
  }, [id]);

  const handleAdminUpdate = async (e) => {
    e.preventDefault();
    if (!statusNote.trim()) {
      showAlert('Please enter an update note explaining this action.', 'error');
      return;
    }

    setIsUpdating(true);
    try {
      const res = await api.patch(`/api/admin/reports/${id}`, {
        status: newStatus,
        severity: newSeverity,
        assignedTeam,
        assignedName,
        statusNote,
        visibility
      });

      if (res.data.success) {
        showAlert('Report status and timeline updated successfully!', 'success');
        setReport(res.data.report);
        setStatusUpdates(res.data.statusUpdates);
        setStatusNote('');
      }
    } catch (err) {
      showAlert(err.response?.data?.message || err.message || 'Update failed', 'error');
    } finally {
      setIsUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-20 text-center text-slate-500 text-xs">
        Loading report details and status timeline...
      </div>
    );
  }

  if (!report) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-xl font-bold text-slate-800">Report Not Found</h2>
        <p className="text-xs text-slate-500">
          The requested report reference could not be located in the database.
        </p>
        <Link
          to="/explore"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8] hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Explore Map</span>
        </Link>
      </div>
    );
  }

  const catStyle = CATEGORY_COLORS[report.category] || CATEGORY_COLORS.Other;
  const severityStyle = SEVERITY_STYLES[report.severity] || SEVERITY_STYLES.Medium;

  // Status Progression Flow (Requirement 8):
  // Submitted -> Verified -> In Progress -> Resolved
  const flowSteps = ['Submitted', 'Verified', 'In Progress', 'Resolved'];
  const getStepStatus = (stepName) => {
    if (report.status === 'Rejected') {
      return stepName === 'Submitted' ? 'completed' : 'inactive';
    }
    const order = { Submitted: 1, 'Under Review': 1, Verified: 2, 'In Progress': 3, Resolved: 4 };
    const currentOrder = order[report.status] || 1;
    const stepOrder = order[stepName] || 1;

    if (currentOrder > stepOrder) return 'completed';
    if (currentOrder === stepOrder) return 'active';
    return 'pending';
  };

  return (
    <div className={`max-w-6xl mx-auto ${isDashboard ? 'space-y-6' : 'px-4 sm:px-6 lg:px-8 py-8 space-y-8'}`}>
      {/* Back button */}
      <div>
        <Link
          to={isDashboard ? '/app/map' : '/explore'}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{isDashboard ? 'Back to Live Issue Map' : 'Back to Public Issues Map'}</span>
        </Link>
      </div>

      {/* Main Header Card */}
      <div className="bg-white p-6 sm:p-8 rounded-[16px] border border-slate-200 shadow-xs space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="font-mono text-sm font-bold bg-[#0F2A5C] text-white px-3 py-1 rounded-[8px]">
              {report.reportCode}
            </span>
            <span className={`px-2.5 py-1 rounded-[8px] border text-xs font-semibold ${catStyle.bg}`}>
              {report.category}
            </span>
            <span className={`px-2 py-0.5 rounded-[8px] border text-xs font-semibold ${severityStyle}`}>
              {report.severity}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <StatusBadge status={report.status} size="lg" />
            <PriorityBadge score={report.priorityScore} breakdown={report.priorityBreakdown} />
          </div>
        </div>

        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight">
          {report.title}
        </h1>

        <div className="flex flex-wrap items-center gap-5 text-xs text-slate-500 pt-1">
          <div className="flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-[#1D4ED8] shrink-0" />
            <span className="font-medium text-slate-800">{report.addressLabel}</span>
          </div>

          <div className="flex items-center gap-1.5">
            <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
            <span>
              Submitted{' '}
              {new Date(report.createdAt).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric'
              })}
            </span>
          </div>

          {report.createdBy?.name && (
            <div className="flex items-center gap-1.5">
              <User className="w-4 h-4 text-slate-400 shrink-0" />
              <span>
                Reported by <strong>{report.createdBy.name}</strong> (Citizen)
              </span>
            </div>
          )}
        </div>

        {/* Status Progression Stepper (Requirement 8) */}
        <div className="pt-4 border-t border-slate-100">
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-3">
            Resolution Workflow Progression:
          </p>
          <div className="grid grid-cols-4 gap-2">
            {flowSteps.map((step, idx) => {
              const state = getStepStatus(step);
              let circleClass = 'bg-slate-100 text-slate-400 border-slate-200';
              let textClass = 'text-slate-400';

              if (state === 'completed') {
                circleClass = 'bg-[#1D4ED8] text-white border-[#1D4ED8] shadow-xs';
                textClass = 'text-[#0F2A5C] font-bold';
              } else if (state === 'active') {
                circleClass = 'bg-amber-500 text-white border-amber-500 shadow-md ring-4 ring-amber-50';
                textClass = 'text-slate-900 font-extrabold';
              }

              return (
                <div key={step} className="flex flex-col items-center text-center space-y-1.5">
                  <div
                    className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-xs font-bold transition-all ${circleClass}`}
                  >
                    {state === 'completed' ? (
                      <Check className="w-4 h-4 stroke-[3]" />
                    ) : (
                      idx + 1
                    )}
                  </div>
                  <span className={`text-[11px] leading-tight ${textClass}`}>{step}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Split Details: Left (Evidence & Map) / Right (Timeline, Priority & Actions) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column (Photo Evidence, Description, Location Map) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Photographic Evidence */}
          <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                <Camera className="w-4 h-4 text-teal-600" />
                <span>Verified Photographic Evidence</span>
              </h3>
              <span className="text-[11px] text-slate-400">Citizen Upload</span>
            </div>
            <div className="h-80 sm:h-96 w-full bg-slate-950 overflow-hidden">
              <img
                src={report.imageUrl}
                alt={report.title}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.target.src =
                    'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=800&auto=format&fit=crop&q=80';
                }}
              />
            </div>
          </div>

          {/* Description */}
          <div className="bg-white p-6 sm:p-7 rounded-3xl border border-slate-200 shadow-xs space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Detailed Issue Description
            </h3>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-normal whitespace-pre-line">
              {report.description}
            </p>
          </div>

          {/* Location Map */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-teal-600" />
              <span>Location Coordinates</span>
            </h3>
            <p className="text-xs text-slate-600 font-mono">
              GPS: [{report.location?.coordinates?.[1]}, {report.location?.coordinates?.[0]}]
            </p>
            <div className="h-64 rounded-2xl overflow-hidden border border-slate-200">
              <MapView reports={[report]} height="100%" zoom={15} />
            </div>
          </div>
        </div>

        {/* Right Column: Priority Breakdown, Field Assignment, Status Timeline & Admin Operations */}
        <div className="lg:col-span-5 space-y-6">
          {/* Explainable Priority Score Breakdown */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-teal-600" />
                <span>Explainable Priority Score</span>
              </h3>
              <span className="font-mono font-bold text-sm text-slate-900 bg-slate-100 px-2 py-0.5 rounded">
                {report.priorityScore}/100
              </span>
            </div>

            <div className="space-y-2 bg-slate-50 p-4 rounded-2xl border border-slate-200/80 text-xs text-slate-700">
              {report.priorityBreakdown?.factors?.length > 0 ? (
                report.priorityBreakdown.factors.map((factor, idx) => (
                  <div key={idx} className="flex items-start gap-2">
                    <span className="text-teal-600 font-bold">•</span>
                    <span>{factor}</span>
                  </div>
                ))
              ) : (
                <p className="text-slate-500">Automated prioritization score: {report.priorityScore} pts</p>
              )}
            </div>
          </div>

          {/* Assigned Officer / Field Team Badge */}
          {report.assignedTo?.team && (
            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                <Wrench className="w-4 h-4 text-teal-600" />
                <span>Assigned Field Officer & Squad</span>
              </h3>
              <div className="text-xs text-slate-600 space-y-1">
                <p>
                  Unit: <strong className="text-slate-900">{report.assignedTo.team}</strong>
                </p>
                <p>
                  Lead: <strong className="text-slate-900">{report.assignedTo.name}</strong>
                </p>
                {report.assignedTo.notes && (
                  <p className="italic text-slate-500 mt-1">"{report.assignedTo.notes}"</p>
                )}
              </div>
            </div>
          )}

          {/* Chronological Status Timeline */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-teal-600" />
              <span>Chronological Status Timeline</span>
            </h3>

            <TimelineView
              statusUpdates={statusUpdates}
              currentStatus={report.status}
            />
          </div>

          {/* Admin Operations Control Panel (For Staff/Admin/Field) */}
          {(isAdmin || isField) && (
            <div className="bg-[#0F2A5C] text-white p-6 rounded-2xl border border-slate-700 shadow-card space-y-4">
              <div className="flex items-center gap-2 pb-2 border-b border-slate-700/80">
                <Shield className="w-5 h-5 text-blue-300" />
                <h3 className="text-xs font-bold tracking-wider uppercase text-blue-200">
                  Municipal Operations Action Panel
                </h3>
              </div>

              <form onSubmit={handleAdminUpdate} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-300 mb-1">
                      Update Status
                    </label>
                    <select
                      value={newStatus}
                      onChange={(e) => setNewStatus(e.target.value)}
                      className="w-full px-2.5 py-1.5 text-xs rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:ring-1 focus:ring-blue-400"
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-300 mb-1">
                      Adjust Severity
                    </label>
                    <select
                      value={newSeverity}
                      onChange={(e) => setNewSeverity(e.target.value)}
                      className="w-full px-2.5 py-1.5 text-xs rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:ring-1 focus:ring-blue-400"
                    >
                      {SEVERITIES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-300 mb-1">
                      Field Unit Squad
                    </label>
                    <input
                      type="text"
                      value={assignedTeam}
                      onChange={(e) => setAssignedTeam(e.target.value)}
                      placeholder="e.g. Rapid Road Repair Unit 2"
                      className="w-full px-2.5 py-1.5 text-xs rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-300 mb-1">
                      Lead Officer Name
                    </label>
                    <input
                      type="text"
                      value={assignedName}
                      onChange={(e) => setAssignedName(e.target.value)}
                      placeholder="e.g. Officer Carlos Diaz"
                      className="w-full px-2.5 py-1.5 text-xs rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1">
                    Timeline Note / Reason
                  </label>
                  <textarea
                    rows={2}
                    value={statusNote}
                    onChange={(e) => setStatusNote(e.target.value)}
                    placeholder="Enter timestamped update note (e.g. 'Field team inspected site. Materials ordered.')..."
                    className="w-full px-2.5 py-1.5 text-xs rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:ring-1 focus:ring-blue-400"
                    required
                  />
                </div>

                <div className="flex items-center justify-between pt-1">
                  <div className="flex items-center gap-2">
                    <label className="text-[11px] text-slate-300">Visibility:</label>
                    <select
                      value={visibility}
                      onChange={(e) => setVisibility(e.target.value)}
                      className="px-2 py-1 text-xs rounded-lg bg-slate-800 border border-slate-700 text-white"
                    >
                      <option value="public">Public</option>
                      <option value="internal">Internal Staff Only</option>
                    </select>
                  </div>

                  <button
                    type="submit"
                    disabled={isUpdating}
                    className="px-4 py-2 bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Apply Update</span>
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ReportDetailPage;
