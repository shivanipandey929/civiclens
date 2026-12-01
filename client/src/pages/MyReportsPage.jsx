import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAlert } from '../context/AlertContext';
import ReportCard from '../components/ReportCard';
import { CardSkeleton } from '../components/LoadingSkeleton';
import { SEVERITIES } from '../utils/constants';
import { Search, FileText, Edit3, Trash2, Star } from 'lucide-react';
import { Button, EmptyState, Card, Modal } from '../components/ui';

const MyReportsPage = () => {
  const { showAlert } = useAlert();
  const navigate = useNavigate();

  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('All');
  const [search, setSearch] = useState('');

  // Edit Modal (while Submitted)
  const [editTarget, setEditTarget] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editSeverity, setEditSeverity] = useState('Medium');
  const [savingEdit, setSavingEdit] = useState(false);

  // Cancel Modal (while Submitted)
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  // Feedback Stars Modal (after Resolved)
  const [feedbackTarget, setFeedbackTarget] = useState(null);
  const [rating, setRating] = useState(5);
  const [feedbackComment, setFeedbackComment] = useState('');
  const [savingFeedback, setSavingFeedback] = useState(false);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const res = await api.get('/api/reports/user/my');
      if (res.data?.success) {
        setReports(res.data.reports || []);
      }
    } catch (err) {
      console.warn('Error fetching reports:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const filteredReports = reports.filter((r) => {
    const matchesStatus = filterStatus === 'All' || r.status === filterStatus;
    const matchesSearch =
      !search.trim() ||
      r.title.toLowerCase().includes(search.toLowerCase()) ||
      r.reportCode.toLowerCase().includes(search.toLowerCase()) ||
      r.addressLabel.toLowerCase().includes(search.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const openEditModal = (report) => {
    setEditTarget(report);
    setEditTitle(report.title);
    setEditDescription(report.description);
    setEditSeverity(report.severity);
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editTarget) return;
    setSavingEdit(true);
    try {
      const res = await api.patch(`/api/reports/${editTarget._id}`, {
        title: editTitle.trim(),
        description: editDescription.trim(),
        severity: editSeverity
      });
      if (res.data?.success) {
        showAlert('Report updated successfully.', 'success');
        setEditTarget(null);
        fetchReports();
      }
    } catch (err) {
      showAlert(err.response?.data?.message || 'Could not update report.', 'error');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      const res = await api.delete(`/api/reports/${cancelTarget._id}`);
      if (res.data?.success) {
        showAlert('Report cancelled.', 'success');
        setCancelTarget(null);
        fetchReports();
      }
    } catch (err) {
      showAlert(err.response?.data?.message || 'Could not cancel report.', 'error');
    } finally {
      setCancelling(false);
    }
  };

  const openFeedbackModal = (report) => {
    setFeedbackTarget(report);
    setRating(5);
    setFeedbackComment('');
  };

  const handleSubmitFeedback = async (e) => {
    e.preventDefault();
    if (!feedbackTarget) return;
    setSavingFeedback(true);
    try {
      const res = await api.post(`/api/reports/${feedbackTarget._id}/feedback`, {
        rating,
        comment: feedbackComment.trim()
      });
      if (res.data?.success) {
        showAlert('Thank you for rating the resolution.', 'success');
        setFeedbackTarget(null);
        fetchReports();
      }
    } catch (err) {
      showAlert(err.response?.data?.message || 'Could not save rating.', 'error');
    } finally {
      setSavingFeedback(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#000000] dark:text-[#FFFFFF] tracking-tight">
          My Submissions
        </h1>
        <p className="text-sm text-[#545454] dark:text-[#A3A3A3] mt-1">
          Filter your submitted reports, edit or cancel pending items, and rate completed repairs.
        </p>
      </div>

      {/* Filter & Search Bar */}
      <Card className="p-4 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#545454] absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search by code, title, or street..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-10 pl-10 pr-3.5 text-xs rounded-[8px] border border-[#E2E2E2] dark:border-[#262626] text-[#000000] dark:text-[#FFFFFF] bg-white dark:bg-[#1C1C1C] focus:outline-none focus:border-[#000000]"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
          {['All', 'Submitted', 'Verified', 'In Progress', 'Resolved', 'Rejected'].map((st) => (
            <button
              key={st}
              onClick={() => setFilterStatus(st)}
              className={`px-3 py-1.5 rounded-[8px] text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                filterStatus === st
                  ? 'bg-[#000000] text-white dark:bg-[#FFFFFF] dark:text-[#000000]'
                  : 'bg-[#F3F3F3] dark:bg-[#1C1C1C] text-[#545454] dark:text-[#A3A3A3] hover:text-[#000000]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </Card>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : filteredReports.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No reports match your filters"
          description="Try adjusting your search terms or status filter."
          actionLabel={reports.length === 0 ? 'Report an Issue' : undefined}
          onAction={reports.length === 0 ? () => navigate('/report') : undefined}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredReports.map((report) => (
            <div key={report._id} className="flex flex-col gap-2">
              <ReportCard report={report} />

              {/* Inline Citizen Actions */}
              {report.status === 'Submitted' && (
                <div className="flex items-center gap-2 px-1">
                  <Button
                    variant="secondary"
                    size="sm"
                    icon={Edit3}
                    onClick={() => openEditModal(report)}
                    className="flex-1"
                  >
                    Edit
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    icon={Trash2}
                    onClick={() => setCancelTarget(report)}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                </div>
              )}

              {report.status === 'Resolved' && (
                <div className="px-1">
                  {report.feedback?.rating ? (
                    <div className="flex items-center justify-between px-3 py-2 rounded-[8px] bg-[#DFF5E8] text-[#05944F] text-xs font-semibold">
                      <span>Your rating</span>
                      <span className="flex items-center gap-1">
                        {Array.from({ length: report.feedback.rating }).map((_, idx) => (
                          <Star key={idx} className="w-3.5 h-3.5 fill-current" />
                        ))}
                      </span>
                    </div>
                  ) : (
                    <Button
                      variant="secondary"
                      size="sm"
                      icon={Star}
                      onClick={() => openFeedbackModal(report)}
                      className="w-full"
                    >
                      Rate Resolution
                    </Button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Edit Submitted Report Modal */}
      <Modal
        isOpen={Boolean(editTarget)}
        onClose={() => setEditTarget(null)}
        title="Edit Submitted Report"
      >
        <form onSubmit={handleSaveEdit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#000000] dark:text-[#FFFFFF] mb-1">
              Title
            </label>
            <input
              type="text"
              required
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              className="w-full h-11 px-3.5 text-xs rounded-[8px] border border-[#E2E2E2] bg-white text-[#000000]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#000000] dark:text-[#FFFFFF] mb-1">
              Severity
            </label>
            <select
              value={editSeverity}
              onChange={(e) => setEditSeverity(e.target.value)}
              className="w-full h-11 px-3.5 text-xs rounded-[8px] border border-[#E2E2E2] bg-white text-[#000000]"
            >
              {SEVERITIES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#000000] dark:text-[#FFFFFF] mb-1">
              Description
            </label>
            <textarea
              rows={3}
              required
              value={editDescription}
              onChange={(e) => setEditDescription(e.target.value)}
              className="w-full p-3 text-xs rounded-[8px] border border-[#E2E2E2] bg-white text-[#000000]"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" size="sm" onClick={() => setEditTarget(null)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" type="submit" loading={savingEdit}>
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>

      {/* Cancel Report Modal */}
      <Modal
        isOpen={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        title="Cancel Report"
      >
        <div className="space-y-4 text-xs text-[#545454]">
          <p>
            Are you sure you want to cancel{' '}
            <strong className="text-[#000000] dark:text-[#FFFFFF]">
              {cancelTarget?.reportCode}
            </strong>
            ? Its status will be marked Rejected.
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={() => setCancelTarget(null)}>
              Keep Report
            </Button>
            <Button
              variant="danger"
              size="sm"
              loading={cancelling}
              onClick={handleConfirmCancel}
            >
              Confirm Cancel
            </Button>
          </div>
        </div>
      </Modal>

      {/* Feedback Stars Modal */}
      <Modal
        isOpen={Boolean(feedbackTarget)}
        onClose={() => setFeedbackTarget(null)}
        title="Rate Resolution"
      >
        <form onSubmit={handleSubmitFeedback} className="space-y-4">
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-[#000000] dark:text-[#FFFFFF]">
              How satisfied are you with the repair?
            </label>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className="p-1.5 rounded-[8px] hover:bg-[#F3F3F3] cursor-pointer"
                  aria-label={`Rate ${star} stars`}
                >
                  <Star
                    className={`w-6 h-6 ${
                      star <= rating
                        ? 'text-[#F59E0B] fill-[#F59E0B]'
                        : 'text-[#E2E2E2]'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#000000] dark:text-[#FFFFFF] mb-1">
              Comment (optional)
            </label>
            <textarea
              rows={3}
              value={feedbackComment}
              onChange={(e) => setFeedbackComment(e.target.value)}
              placeholder="Share feedback on repair quality..."
              className="w-full p-3 text-xs rounded-[8px] border border-[#E2E2E2] bg-white text-[#000000]"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={() => setFeedbackTarget(null)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" type="submit" loading={savingFeedback}>
              Submit Rating
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default MyReportsPage;
