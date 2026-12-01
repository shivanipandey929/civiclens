import React, { useEffect, useState } from 'react';
import { useParams, Link, useLocation, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useAlert } from '../context/AlertContext';
import StatusBadge from '../components/StatusBadge';
import PriorityBadge from '../components/PriorityBadge';
import TimelineView from '../components/TimelineView';
import MapView from '../components/MapView';
import {
  CATEGORY_COLORS,
  SEVERITY_STYLES,
  STATUSES,
  SEVERITIES,
  getCategoryFallbackImage,
  resolveReportImage
} from '../utils/constants';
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
  AlertCircle,
  ThumbsUp,
  MessageSquare,
  Share2,
  Printer,
  Trash2,
  Edit3,
  Star,
  RotateCcw,
  Copy,
  ExternalLink,
  X
} from 'lucide-react';
import { Button, Card, Badge, Modal } from '../components/ui';

const ReportDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAdmin, isField } = useAuth();
  const { showAlert } = useAlert();

  const [report, setReport] = useState(null);
  const [statusUpdates, setStatusUpdates] = useState([]);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);

  // Upvote state
  const [hasUpvoted, setHasUpvoted] = useState(false);
  const [upvoteCount, setUpvoteCount] = useState(0);
  const [isUpvoting, setIsUpvoting] = useState(false);

  // Comment state
  const [newComment, setNewComment] = useState('');
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);

  // Citizen Edit Modal
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editSeverity, setEditSeverity] = useState('Medium');
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  // Citizen Cancel Modal
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);

  // Citizen Feedback state (for Resolved reports)
  const [rating, setRating] = useState(5);
  const [feedbackComment, setFeedbackComment] = useState('');
  const [isSubmittingFeedback, setIsSubmittingFeedback] = useState(false);

  // Citizen Reopen Modal
  const [reopenModalOpen, setReopenModalOpen] = useState(false);
  const [reopenReason, setReopenReason] = useState('');
  const [isReopening, setIsReopening] = useState(false);

  // Share dropdown state
  const [shareOpen, setShareOpen] = useState(false);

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
      const [reportRes, commentsRes] = await Promise.all([
        api.get(`/api/reports/${id}`),
        api.get(`/api/reports/${id}/comments`).catch(() => ({ data: { comments: [] } }))
      ]);

      if (reportRes.data.success) {
        const rep = reportRes.data.report;
        setReport(rep);
        setStatusUpdates(reportRes.data.statusUpdates || []);
        setUpvoteCount(rep.upvoteCount || rep.upvotes?.length || 0);

        const currentUserId = user?._id || user?.id;
        const userHasUpvoted =
          currentUserId &&
          rep.upvotes?.some((u) => (typeof u === 'string' ? u === currentUserId : u._id === currentUserId));
        setHasUpvoted(!!userHasUpvoted);

        setNewStatus(rep.status);
        setNewSeverity(rep.severity);
        setAssignedTeam(rep.assignedTo?.team || 'Public Works Rapid Unit');
        setAssignedName(rep.assignedTo?.name || 'Assigned Officer');

        setEditTitle(rep.title);
        setEditDescription(rep.description);
        setEditSeverity(rep.severity);

        document.title = `${rep.reportCode} - Details | CivicLens`;
      }

      if (commentsRes.data?.success) {
        setComments(commentsRes.data.comments || []);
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
  }, [id, user]);

  // "Me too" Upvote toggle
  const handleToggleUpvote = async () => {
    if (!user) {
      showAlert('Please log in to upvote and corroborate this report.', 'info');
      return;
    }
    setIsUpvoting(true);
    try {
      const res = await api.post(`/api/reports/${id}/upvote`);
      if (res.data?.success) {
        setHasUpvoted(res.data.upvoted);
        setUpvoteCount(res.data.upvoteCount);
        if (res.data.priorityScore && report) {
          setReport((prev) => ({
            ...prev,
            priorityScore: res.data.priorityScore,
            priorityBreakdown: res.data.priorityBreakdown || prev.priorityBreakdown
          }));
        }
        showAlert(
          res.data.upvoted
            ? 'Thank you! Corroboration recorded (+5 Priority pts).'
            : 'Upvote removed.',
          'success'
        );
      }
    } catch (err) {
      showAlert(err.response?.data?.message || 'Failed to toggle upvote.', 'error');
    } finally {
      setIsUpvoting(false);
    }
  };

  // Add Comment
  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    if (!user) {
      showAlert('Please log in to leave a comment.', 'info');
      return;
    }

    setIsSubmittingComment(true);
    try {
      const res = await api.post(`/api/reports/${id}/comments`, { text: newComment.trim() });
      if (res.data?.success) {
        setComments((prev) => [...prev, res.data.comment]);
        setNewComment('');
        showAlert('Comment posted successfully!', 'success');
      }
    } catch (err) {
      showAlert(err.response?.data?.message || 'Failed to post comment.', 'error');
    } finally {
      setIsSubmittingComment(false);
    }
  };

  // Delete Comment
  const handleDeleteComment = async (commentId) => {
    try {
      const res = await api.delete(`/api/reports/${id}/comments/${commentId}`);
      if (res.data?.success) {
        setComments((prev) => prev.filter((c) => c._id !== commentId));
        showAlert('Comment deleted.', 'success');
      }
    } catch (err) {
      showAlert(err.response?.data?.message || 'Failed to delete comment.', 'error');
    }
  };

  // Citizen Edit Report
  const handleSaveCitizenEdit = async (e) => {
    e.preventDefault();
    setIsSavingEdit(true);
    try {
      const res = await api.patch(`/api/reports/${id}`, {
        title: editTitle,
        description: editDescription,
        severity: editSeverity
      });
      if (res.data?.success) {
        setReport(res.data.report);
        setEditModalOpen(false);
        showAlert('Report updated successfully!', 'success');
      }
    } catch (err) {
      showAlert(err.response?.data?.message || 'Failed to update report.', 'error');
    } finally {
      setIsSavingEdit(false);
    }
  };

  // Citizen Cancel Report
  const handleConfirmCancel = async () => {
    setIsCancelling(true);
    try {
      const res = await api.delete(`/api/reports/${id}`);
      if (res.data?.success) {
        showAlert('Report has been cancelled and removed.', 'success');
        navigate('/my-reports');
      }
    } catch (err) {
      showAlert(err.response?.data?.message || 'Failed to cancel report.', 'error');
    } finally {
      setIsCancelling(false);
    }
  };

  // Citizen Submit Feedback
  const handleSubmitFeedback = async (e) => {
    e.preventDefault();
    setIsSubmittingFeedback(true);
    try {
      const res = await api.post(`/api/reports/${id}/feedback`, {
        rating,
        comment: feedbackComment
      });
      if (res.data?.success) {
        setReport((prev) => ({
          ...prev,
          feedback: { rating, comment: feedbackComment, submittedAt: new Date() }
        }));
        showAlert('Thank you! Your resolution feedback was submitted.', 'success');
      }
    } catch (err) {
      showAlert(err.response?.data?.message || 'Failed to submit feedback.', 'error');
    } finally {
      setIsSubmittingFeedback(false);
    }
  };

  // Citizen Reopen Report
  const handleReopenReport = async (e) => {
    e.preventDefault();
    if (!reopenReason.trim()) {
      showAlert('Please enter a reason for reopening this report.', 'error');
      return;
    }
    setIsReopening(true);
    try {
      const res = await api.post(`/api/reports/${id}/reopen`, { reason: reopenReason });
      if (res.data?.success) {
        setReport(res.data.report);
        setReopenModalOpen(false);
        setReopenReason('');
        showAlert('Report reopened and sent back to triage.', 'success');
        fetchReportDetails();
      }
    } catch (err) {
      showAlert(err.response?.data?.message || 'Failed to reopen report.', 'error');
    } finally {
      setIsReopening(false);
    }
  };

  // Share link handlers
  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    showAlert('Report link copied to clipboard!', 'success');
    setShareOpen(false);
  };

  const handleWhatsAppShare = () => {
    const text = `CivicLens Report ${report?.reportCode}: "${report?.title}" at ${report?.addressLabel}. Check it out: ${window.location.href}`;
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, '_blank');
    setShareOpen(false);
  };

  // Admin update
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
      <div className="max-w-5xl mx-auto px-4 py-20 text-center text-[#545454] text-xs">
        Loading report details and status timeline...
      </div>
    );
  }

  if (!report) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-xl font-bold text-[#000000] dark:text-[#FFFFFF]">Report Not Found</h2>
        <p className="text-xs text-[#545454] dark:text-[#888888]">
          The requested report reference could not be located in the database.
        </p>
        <Link
          to="/map"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#276EF1] hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Live Issue Map</span>
        </Link>
      </div>
    );
  }

  const currentUserId = user?._id || user?.id;
  const isAuthor =
    currentUserId &&
    (report.createdBy?._id === currentUserId || report.createdBy === currentUserId);

  const catStyle = CATEGORY_COLORS[report.category] || CATEGORY_COLORS.Other;
  const severityStyle = SEVERITY_STYLES[report.severity] || SEVERITY_STYLES.Medium;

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
    <div className="space-y-6">
      {/* Page Header with Back Button and Utilities */}
      <div className="flex flex-wrap items-center justify-between gap-4 print:hidden">
        <button
          type="button"
          onClick={() => (window.history.length > 2 ? navigate(-1) : navigate('/map'))}
          className="inline-flex items-center gap-2 px-3 py-2 rounded-[8px] bg-white dark:bg-[#141414] border border-[#E2E2E2] dark:border-[#262626] text-xs font-bold text-[#000000] dark:text-[#FFFFFF] hover:bg-[#F3F3F3] dark:hover:bg-[#1F1F1F] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>

        <div className="flex items-center gap-2">
          {/* Share Dropdown */}
          <div className="relative">
            <Button
              variant="secondary"
              size="sm"
              icon={Share2}
              onClick={() => setShareOpen(!shareOpen)}
            >
              Share
            </Button>
            {shareOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-[#141414] rounded-[10px] shadow-lg border border-[#E2E2E2] dark:border-[#333333] py-1.5 z-40">
                <button
                  onClick={handleCopyLink}
                  className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-[#000000] dark:text-[#FFFFFF] hover:bg-[#F3F3F3] dark:hover:bg-[#202020] text-left cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5 text-[#545454]" />
                  <span>Copy Link</span>
                </button>
                <button
                  onClick={handleWhatsAppShare}
                  className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-[#000000] dark:text-[#FFFFFF] hover:bg-[#F3F3F3] dark:hover:bg-[#202020] text-left cursor-pointer"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-[#05944F]" />
                  <span>Share on WhatsApp</span>
                </button>
              </div>
            )}
          </div>

          {/* Print Button */}
          <Button
            variant="secondary"
            size="sm"
            icon={Printer}
            onClick={() => window.print()}
          >
            Print
          </Button>
        </div>
      </div>

      {/* Main Header Card */}
      <Card className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="font-mono text-sm font-bold bg-[#000000] dark:bg-[#FFFFFF] text-white dark:text-black px-3 py-1 rounded-[8px]">
              {report.reportCode}
            </span>
            <span className={`px-2.5 py-1 rounded-[8px] border text-xs font-semibold ${catStyle.bg}`}>
              {report.category}
            </span>
            <span className={`px-2 py-0.5 rounded-[8px] border text-xs font-semibold ${severityStyle}`}>
              {report.severity}
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <StatusBadge status={report.status} size="lg" />
            <PriorityBadge score={report.priorityScore} breakdown={report.priorityBreakdown} />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#000000] dark:text-[#FFFFFF] leading-tight">
            {report.title}
          </h1>

          {/* "Me Too" Upvote Button (Stage 3.3) */}
          <div className="shrink-0 flex items-center gap-2 print:hidden">
            <button
              onClick={handleToggleUpvote}
              disabled={isUpvoting}
              className={`flex items-center gap-2 px-4 py-2 rounded-[10px] text-xs font-bold transition-all cursor-pointer border ${
                hasUpvoted
                  ? 'bg-[#E8F0FE] text-[#276EF1] border-[#276EF1]'
                  : 'bg-[#F3F3F3] dark:bg-[#1E1E1E] text-[#545454] dark:text-[#A0A0A0] border-[#E2E2E2] dark:border-[#333333] hover:text-[#000000] dark:hover:text-[#FFFFFF]'
              }`}
              title="Corroborate this issue (+5 Priority Score)"
            >
              <ThumbsUp
                className={`w-4 h-4 ${hasUpvoted ? 'fill-[#276EF1] text-[#276EF1]' : ''}`}
              />
              <span>{hasUpvoted ? 'Supported' : 'Me Too'}</span>
              <span className="px-2 py-0.5 rounded-full bg-white dark:bg-[#141414] text-xs font-mono border border-current">
                {upvoteCount}
              </span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-xs text-[#545454] dark:text-[#888888] pt-1">
          <div className="flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-[#276EF1] shrink-0" />
            <span className="font-medium text-[#000000] dark:text-[#FFFFFF]">
              {report.addressLabel}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <Calendar className="w-4 h-4 text-[#545454] shrink-0" />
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
              <User className="w-4 h-4 text-[#545454] shrink-0" />
              <span>
                Reported by <strong>{report.createdBy.name}</strong> (Citizen)
              </span>
            </div>
          )}
        </div>

        {/* Citizen Actions: Edit / Cancel if Submitted (Stage 3.4) */}
        {isAuthor && report.status === 'Submitted' && (
          <div className="p-3 bg-[#F9FAFB] dark:bg-[#1A1A1A] border border-[#E2E2E2] dark:border-[#333333] rounded-[10px] flex items-center justify-between gap-3 print:hidden">
            <div className="flex items-center gap-2 text-xs text-[#545454] dark:text-[#888888]">
              <AlertCircle className="w-4 h-4 text-[#276EF1]" />
              <span>This report is awaiting dispatch. You can still modify details or cancel.</span>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                icon={Edit3}
                onClick={() => setEditModalOpen(true)}
              >
                Edit
              </Button>
              <Button
                variant="danger"
                size="sm"
                icon={Trash2}
                onClick={() => setCancelModalOpen(true)}
              >
                Cancel Report
              </Button>
            </div>
          </div>
        )}

        {/* Status Progression Stepper */}
        <div className="pt-4 border-t border-[#E2E2E2] dark:border-[#222222]">
          <p className="text-xs font-bold text-[#545454] dark:text-[#888888] uppercase tracking-wider mb-3">
            Resolution Workflow Progression:
          </p>
          <div className="grid grid-cols-4 gap-2">
            {flowSteps.map((step, idx) => {
              const state = getStepStatus(step);
              let circleClass = 'bg-[#F3F3F3] dark:bg-[#1E1E1E] text-[#545454] border-[#E2E2E2] dark:border-[#333333]';
              let textClass = 'text-[#545454] dark:text-[#888888]';

              if (state === 'completed') {
                circleClass = 'bg-[#000000] dark:bg-[#FFFFFF] text-white dark:text-black border-[#000000] dark:border-[#FFFFFF]';
                textClass = 'text-[#000000] dark:text-[#FFFFFF] font-bold';
              } else if (state === 'active') {
                circleClass = 'bg-[#276EF1] text-white border-[#276EF1] ring-4 ring-[#E8F0FE] dark:ring-[#1E293B]';
                textClass = 'text-[#276EF1] font-extrabold';
              }

              return (
                <div key={step} className="flex flex-col items-center text-center space-y-1.5">
                  <div
                    className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-xs font-bold transition-all ${circleClass}`}
                  >
                    {state === 'completed' ? <Check className="w-4 h-4 stroke-[3]" /> : idx + 1}
                  </div>
                  <span className={`text-xs leading-tight ${textClass}`}>{step}</span>
                </div>
              );
            })}
          </div>

          <div className="mt-4 p-3 rounded-[8px] bg-[#F6F6F6] dark:bg-[#1C1C1C] border border-[#E2E2E2] dark:border-[#262626] flex items-center gap-2 text-xs text-[#545454] dark:text-[#A3A3A3]">
            <Clock className="w-4 h-4 text-[#000000] dark:text-[#FFFFFF] shrink-0" />
            <span>
              <strong className="text-[#000000] dark:text-[#FFFFFF]">Current Stage ({report.status}):</strong>{' '}
              {report.status === 'Submitted' || report.status === 'Under Review'
                ? 'Awaiting moderator review and photo check (typical response: within 24 hours). You will be notified when verified.'
                : report.status === 'Verified'
                ? 'Issue verified by intake moderators. Queued for field crew dispatch.'
                : report.status === 'In Progress'
                ? 'Field crew is assigned and actively working on this location.'
                : report.status === 'Resolved'
                ? 'Repairs completed and closed. Thank you for reporting!'
                : 'This report was closed/cancelled.'}
            </span>
          </div>
        </div>
      </Card>

      {/* Citizen Feedback & Reopen banner when Resolved (Stage 3.4) */}
      {report.status === 'Resolved' && (
        <Card className="space-y-4 border-l-4 border-l-[#05944F] print:hidden">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-[#05944F]" />
                <h3 className="text-base font-bold text-[#000000] dark:text-[#FFFFFF]">
                  Work Order Marked as Resolved
                </h3>
              </div>
              <p className="text-xs text-[#545454] dark:text-[#888888] mt-0.5">
                Repairs have been marked complete by the municipal field crew.
              </p>
            </div>

            {isAuthor && (
              <Button
                variant="secondary"
                size="sm"
                icon={RotateCcw}
                onClick={() => setReopenModalOpen(true)}
              >
                Reopen Issue
              </Button>
            )}
          </div>

          {/* Feedback Form / Display */}
          {report.feedback?.rating ? (
            <div className="p-3 bg-[#F0FDF4] dark:bg-[#142A1E] border border-[#DCFCE7] dark:border-[#1E4D2B] rounded-[10px]">
              <div className="flex items-center gap-2">
                <div className="flex">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      className={`w-4 h-4 ${
                        s <= report.feedback.rating
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-[#E2E2E2]'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-xs font-bold text-[#000000] dark:text-[#FFFFFF]">
                  Citizen Resolution Rating ({report.feedback.rating}/5)
                </span>
              </div>
              {report.feedback.comment && (
                <p className="text-xs text-[#545454] dark:text-[#A0A0A0] mt-1 italic">
                  "{report.feedback.comment}"
                </p>
              )}
            </div>
          ) : isAuthor ? (
            <form onSubmit={handleSubmitFeedback} className="pt-2 space-y-3">
              <label className="block text-xs font-semibold text-[#000000] dark:text-[#FFFFFF]">
                Rate your satisfaction with this civic resolution:
              </label>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    type="button"
                    key={star}
                    onClick={() => setRating(star)}
                    className="p-1 hover:scale-110 transition-transform cursor-pointer"
                  >
                    <Star
                      className={`w-5 h-5 ${
                        star <= rating
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-[#E2E2E2] dark:text-[#333333]'
                      }`}
                    />
                  </button>
                ))}
                <span className="text-xs font-bold text-[#545454] ml-2">{rating} Star{rating > 1 ? 's' : ''}</span>
              </div>
              <input
                type="text"
                value={feedbackComment}
                onChange={(e) => setFeedbackComment(e.target.value)}
                placeholder="Optional comments regarding the repair quality..."
                className="w-full px-3 py-2 text-xs rounded-[10px] border border-[#E2E2E2] dark:border-[#333333] bg-white dark:bg-[#141414] text-[#000000] dark:text-[#FFFFFF]"
              />
              <Button
                variant="primary"
                size="sm"
                type="submit"
                loading={isSubmittingFeedback}
              >
                Submit Feedback
              </Button>
            </form>
          ) : null}
        </Card>
      )}

      {/* Split Details: Left (Evidence & Map) / Right (Timeline, Priority & Comments) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column (Photo Evidence, Description, Location Map, Comments) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Photographic Evidence: Before & After (Stage 3.6) */}
          <Card className="overflow-hidden p-0">
            <div className="p-4 border-b border-[#E2E2E2] dark:border-[#222222] flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#000000] dark:text-[#FFFFFF] flex items-center gap-1.5">
                <Camera className="w-4 h-4 text-[#276EF1]" />
                <span>Photographic Evidence</span>
              </h3>
              <span className="text-xs text-[#545454]">
                {report.resolutionImageUrl ? 'Before & After Proof' : 'Initial Citizen Upload'}
              </span>
            </div>

            {report.resolutionImageUrl ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-[#E2E2E2] dark:divide-[#262626]">
                <div className="space-y-1">
                  <div className="bg-[#F3F3F3] dark:bg-[#1C1C1C] px-3 py-2 text-xs font-bold text-[#545454] uppercase tracking-wider">
                    Before Repair (Submitted)
                  </div>
                  <div className="h-64 bg-[#F3F3F3] dark:bg-[#1C1C1C] overflow-hidden flex items-center justify-center">
                    <img
                      src={
                        report.imageUrl
                          ? resolveReportImage(report.imageUrl)
                          : getCategoryFallbackImage(report.category)
                      }
                      alt="Before Repair"
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = getCategoryFallbackImage(report.category);
                      }}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="bg-[#DFF5E8] dark:bg-[#153322] px-3 py-2 text-xs font-bold text-[#05944F] uppercase tracking-wider">
                    After Repair (Resolved)
                  </div>
                  <div className="h-64 bg-[#F3F3F3] dark:bg-[#1C1C1C] overflow-hidden">
                    <img
                      src={resolveReportImage(report.resolutionImageUrl)}
                      alt="After Repair"
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = getCategoryFallbackImage(report.category);
                      }}
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="h-80 sm:h-96 w-full bg-[#F3F3F3] dark:bg-[#1C1C1C] overflow-hidden">
                <img
                  src={
                    report.imageUrl
                      ? resolveReportImage(report.imageUrl)
                      : getCategoryFallbackImage(report.category)
                  }
                  alt={report.title}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = getCategoryFallbackImage(report.category);
                  }}
                />
              </div>
            )}
          </Card>

          {/* Description */}
          <Card className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#000000] dark:text-[#FFFFFF]">
              Detailed Issue Description
            </h3>
            <p className="text-xs sm:text-sm text-[#000000] dark:text-[#FFFFFF] leading-relaxed font-normal whitespace-pre-line">
              {report.description}
            </p>
          </Card>

          {/* Location Map */}
          <Card className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#000000] dark:text-[#FFFFFF] flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-[#276EF1]" />
              <span>Location Coordinates</span>
            </h3>
            <p className="text-xs text-[#545454] font-mono">
              GPS: [{report.location?.coordinates?.[1]}, {report.location?.coordinates?.[0]}]
            </p>
            <div className="h-64 rounded-[12px] overflow-hidden border border-[#E2E2E2] dark:border-[#333333]">
              <MapView reports={[report]} height="100%" zoom={15} />
            </div>
          </Card>

          {/* Public Comments Thread (Stage 3.2) */}
          <Card className="space-y-4 print:hidden">
            <div className="flex items-center justify-between pb-2 border-b border-[#E2E2E2] dark:border-[#222222]">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#000000] dark:text-[#FFFFFF] flex items-center gap-1.5">
                <MessageSquare className="w-4 h-4 text-[#276EF1]" />
                <span>Public Discussion Thread ({comments.length})</span>
              </h3>
            </div>

            {/* Comments List */}
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {comments.length === 0 ? (
                <p className="text-xs text-[#545454] dark:text-[#888888] italic">
                  No comments yet. Have more information? Post below.
                </p>
              ) : (
                comments.map((comment) => {
                  const isCommentAuthor =
                    currentUserId &&
                    (comment.author === currentUserId || comment.author?._id === currentUserId);

                  return (
                    <div
                      key={comment._id}
                      className="p-3 rounded-[10px] bg-[#F9FAFB] dark:bg-[#1A1A1A] border border-[#E2E2E2] dark:border-[#2A2A2A] space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-[#000000] dark:text-[#FFFFFF]">
                            {comment.authorName}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded text-xs font-semibold uppercase tracking-wider ${
                              comment.authorRole === 'admin'
                                ? 'bg-[#E8F0FE] text-[#276EF1]'
                                : comment.authorRole === 'field'
                                ? 'bg-[#FEF3C7] text-[#B76E00]'
                                : 'bg-[#EEEEEE] text-[#545454]'
                            }`}
                          >
                            {comment.authorRole}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-[#888888]">
                            {new Date(comment.createdAt).toLocaleDateString()}
                          </span>
                          {isCommentAuthor && (
                            <button
                              onClick={() => handleDeleteComment(comment._id)}
                              className="text-[#E11900] hover:opacity-80 p-0.5 cursor-pointer"
                              title="Delete comment"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                      <p className="text-xs text-[#000000] dark:text-[#FFFFFF] whitespace-pre-wrap leading-relaxed">
                        {comment.text}
                      </p>
                    </div>
                  );
                })
              )}
            </div>

            {/* Post Comment Input */}
            <form onSubmit={handleAddComment} className="pt-2 space-y-2">
              <div className="relative">
                <textarea
                  rows={2}
                  maxLength={500}
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Add an observation or question about this report (max 500 characters)..."
                  className="w-full p-2.5 text-xs rounded-[10px] border border-[#E2E2E2] dark:border-[#333333] bg-white dark:bg-[#141414] text-[#000000] dark:text-[#FFFFFF] focus:outline-none focus:border-[#000000]"
                />
                <span className="absolute bottom-2 right-2 text-xs text-[#888888]">
                  {500 - newComment.length}
                </span>
              </div>
              <div className="flex justify-end">
                <Button
                  variant="primary"
                  size="sm"
                  type="submit"
                  disabled={!newComment.trim() || isSubmittingComment}
                  loading={isSubmittingComment}
                >
                  Post Comment
                </Button>
              </div>
            </form>
          </Card>
        </div>

        {/* Right Column: Priority Breakdown, Field Assignment, Status Timeline & Staff Operations */}
        <div className="lg:col-span-5 space-y-6">
          {/* Explainable Priority Score Breakdown */}
          <Card className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#000000] dark:text-[#FFFFFF] flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-[#276EF1]" />
                <span>Priority Score Breakdown</span>
              </h3>
              <span className="font-mono font-bold text-sm text-[#000000] dark:text-[#FFFFFF] bg-[#F3F3F3] dark:bg-[#1C1C1C] px-2.5 py-0.5 rounded-[6px]">
                {report.priorityScore}/100
              </span>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <div className="flex justify-between font-semibold mb-1">
                  <span className="text-[#545454]">Severity (max 60)</span>
                  <span className="font-mono text-[#000000] dark:text-[#FFFFFF]">
                    {report.priorityBreakdown?.severityPoints ?? 0} / 60
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-[#EEEEEE] dark:bg-[#262626] overflow-hidden">
                  <div
                    className="h-full bg-[#000000] dark:bg-[#FFFFFF]"
                    style={{ width: `${Math.min(100, ((report.priorityBreakdown?.severityPoints ?? 0) / 60) * 100)}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between font-semibold mb-1">
                  <span className="text-[#545454]">Age Open (max 25)</span>
                  <span className="font-mono text-[#000000] dark:text-[#FFFFFF]">
                    {report.priorityBreakdown?.agePoints ?? 0} / 25
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-[#EEEEEE] dark:bg-[#262626] overflow-hidden">
                  <div
                    className="h-full bg-[#276EF1]"
                    style={{ width: `${Math.min(100, ((report.priorityBreakdown?.agePoints ?? 0) / 25) * 100)}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between font-semibold mb-1">
                  <span className="text-[#545454]">Corroboration (max 15)</span>
                  <span className="font-mono text-[#000000] dark:text-[#FFFFFF]">
                    {report.priorityBreakdown?.corroborationBonus ?? 0} / 15
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-[#EEEEEE] dark:bg-[#262626] overflow-hidden">
                  <div
                    className="h-full bg-[#05944F]"
                    style={{ width: `${Math.min(100, ((report.priorityBreakdown?.corroborationBonus ?? 0) / 15) * 100)}%` }}
                  />
                </div>
              </div>
            </div>

            {report.priorityBreakdown?.factors?.length > 0 && (
              <div className="space-y-1.5 bg-[#F6F6F6] dark:bg-[#1C1C1C] p-3 rounded-[8px] border border-[#E2E2E2] dark:border-[#262626] text-xs text-[#000000] dark:text-[#FFFFFF]">
                {report.priorityBreakdown.factors.map((factor, idx) => (
                  <div key={idx} className="flex items-start gap-2">
                    <span className="text-[#276EF1] font-bold">•</span>
                    <span>{factor}</span>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Assigned Officer / Field Team Badge */}
          {report.assignedTo?.team && (
            <Card className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#000000] dark:text-[#FFFFFF] flex items-center gap-1.5">
                <Wrench className="w-4 h-4 text-[#276EF1]" />
                <span>Assigned Field Officer & Squad</span>
              </h3>
              <div className="text-xs text-[#545454] dark:text-[#888888] space-y-1">
                <p>
                  Unit: <strong className="text-[#000000] dark:text-[#FFFFFF]">{report.assignedTo.team}</strong>
                </p>
                <p>
                  Lead: <strong className="text-[#000000] dark:text-[#FFFFFF]">{report.assignedTo.name}</strong>
                </p>
                {report.assignedTo.notes && (
                  <p className="italic text-[#888888] mt-1">"{report.assignedTo.notes}"</p>
                )}
              </div>
            </Card>
          )}

          {/* Chronological Status Timeline */}
          <Card className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#000000] dark:text-[#FFFFFF] flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-[#276EF1]" />
              <span>Chronological Status Timeline</span>
            </h3>

            <TimelineView statusUpdates={statusUpdates} currentStatus={report.status} />
          </Card>

          {/* Admin / Field Operations Control Panel */}
          {(isAdmin || isField) && (
            <Card className="bg-[#000000] text-white border-none space-y-4 print:hidden">
              <div className="flex items-center gap-2 pb-2 border-b border-[#333333]">
                <Shield className="w-5 h-5 text-[#276EF1]" />
                <h3 className="text-xs font-bold tracking-wider uppercase text-white">
                  Municipal Operations Action Panel
                </h3>
              </div>

              <form onSubmit={handleAdminUpdate} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-[#A0A0A0] mb-1">
                      Update Status
                    </label>
                    <select
                      value={newStatus}
                      onChange={(e) => setNewStatus(e.target.value)}
                      className="w-full px-2.5 py-1.5 text-xs rounded-[8px] bg-[#1E1E1E] border border-[#333333] text-white focus:outline-none"
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#A0A0A0] mb-1">
                      Adjust Severity
                    </label>
                    <select
                      value={newSeverity}
                      onChange={(e) => setNewSeverity(e.target.value)}
                      className="w-full px-2.5 py-1.5 text-xs rounded-[8px] bg-[#1E1E1E] border border-[#333333] text-white focus:outline-none"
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
                    <label className="block text-xs font-bold text-[#A0A0A0] mb-1">
                      Field Unit Squad
                    </label>
                    <input
                      type="text"
                      value={assignedTeam}
                      onChange={(e) => setAssignedTeam(e.target.value)}
                      placeholder="e.g. Rapid Road Repair Unit 2"
                      className="w-full px-2.5 py-1.5 text-xs rounded-[8px] bg-[#1E1E1E] border border-[#333333] text-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#A0A0A0] mb-1">
                      Lead Officer Name
                    </label>
                    <input
                      type="text"
                      value={assignedName}
                      onChange={(e) => setAssignedName(e.target.value)}
                      placeholder="e.g. Officer Carlos Diaz"
                      className="w-full px-2.5 py-1.5 text-xs rounded-[8px] bg-[#1E1E1E] border border-[#333333] text-white focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#A0A0A0] mb-1">
                    Timeline Note / Reason
                  </label>
                  <textarea
                    rows={2}
                    value={statusNote}
                    onChange={(e) => setStatusNote(e.target.value)}
                    placeholder="Enter timestamped update note (e.g. 'Field team inspected site. Materials ordered.')..."
                    className="w-full px-2.5 py-1.5 text-xs rounded-[8px] bg-[#1E1E1E] border border-[#333333] text-white focus:outline-none"
                    required
                  />
                </div>

                <div className="flex items-center justify-between pt-1">
                  <div className="flex items-center gap-2">
                    <label className="text-xs text-[#A0A0A0]">Visibility:</label>
                    <select
                      value={visibility}
                      onChange={(e) => setVisibility(e.target.value)}
                      className="px-2 py-1 text-xs rounded-[8px] bg-[#1E1E1E] border border-[#333333] text-white"
                    >
                      <option value="public">Public</option>
                      <option value="internal">Internal Staff Only</option>
                    </select>
                  </div>

                  <button
                    type="submit"
                    disabled={isUpdating}
                    className="px-4 py-2 bg-white hover:bg-[#EEEEEE] text-black font-bold text-xs rounded-[8px] shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Apply Update</span>
                  </button>
                </div>
              </form>
            </Card>
          )}
        </div>
      </div>

      {/* Citizen Edit Modal (Stage 3.4) */}
      <Modal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        title="Edit Incident Report"
        subtitle="You can edit details while the report status is Submitted."
      >
        <form onSubmit={handleSaveCitizenEdit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#000000] dark:text-[#FFFFFF] mb-1">
              Issue Title
            </label>
            <input
              type="text"
              required
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-[8px] border border-[#E2E2E2] dark:border-[#333333] bg-white dark:bg-[#141414] text-[#000000] dark:text-[#FFFFFF]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#000000] dark:text-[#FFFFFF] mb-1">
              Detailed Description
            </label>
            <textarea
              rows={4}
              required
              value={editDescription}
              onChange={(e) => setEditDescription(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-[8px] border border-[#E2E2E2] dark:border-[#333333] bg-white dark:bg-[#141414] text-[#000000] dark:text-[#FFFFFF]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#000000] dark:text-[#FFFFFF] mb-1">
              Estimated Severity
            </label>
            <select
              value={editSeverity}
              onChange={(e) => setEditSeverity(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-[8px] border border-[#E2E2E2] dark:border-[#333333] bg-white dark:bg-[#141414] text-[#000000] dark:text-[#FFFFFF]"
            >
              {SEVERITIES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setEditModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              type="submit"
              loading={isSavingEdit}
            >
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>

      {/* Citizen Cancel Confirm Modal */}
      <Modal
        isOpen={cancelModalOpen}
        onClose={() => setCancelModalOpen(false)}
        title="Cancel Incident Report?"
        subtitle="This will permanently delete this report from the triage queue."
      >
        <div className="space-y-4">
          <p className="text-xs text-[#545454] leading-relaxed">
            Are you sure you want to cancel report <strong>{report.reportCode}</strong>? This action
            cannot be undone.
          </p>
          <div className="flex justify-end gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setCancelModalOpen(false)}
            >
              Keep Report
            </Button>
            <Button
              variant="danger"
              size="sm"
              onClick={handleConfirmCancel}
              loading={isCancelling}
            >
              Yes, Cancel Report
            </Button>
          </div>
        </div>
      </Modal>

      {/* Citizen Reopen Modal */}
      <Modal
        isOpen={reopenModalOpen}
        onClose={() => setReopenModalOpen(false)}
        title="Reopen Incident Report"
        subtitle="Explain why the issue has recurred or needs further municipal attention."
      >
        <form onSubmit={handleReopenReport} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#000000] dark:text-[#FFFFFF] mb-1">
              Reason for Reopening
            </label>
            <textarea
              rows={3}
              required
              value={reopenReason}
              onChange={(e) => setReopenReason(e.target.value)}
              placeholder="E.g., The pothole repair deteriorated after heavy rain..."
              className="w-full px-3 py-2 text-xs rounded-[8px] border border-[#E2E2E2] dark:border-[#333333] bg-white dark:bg-[#141414] text-[#000000] dark:text-[#FFFFFF]"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setReopenModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              type="submit"
              loading={isReopening}
            >
              Reopen Case
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ReportDetailPage;
