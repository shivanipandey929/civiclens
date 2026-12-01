import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useAlert } from '../context/AlertContext';
import { CardSkeleton } from '../components/LoadingSkeleton';
import {
  Wrench,
  MapPin,
  RefreshCw,
  ExternalLink,
  Camera,
  X
} from 'lucide-react';
import { Button, Drawer, Badge, Card, EmptyState } from '../components/ui';

const resolveImageSrc = (url) => {
  if (!url) return '';
  if (url.startsWith('/uploads/')) {
    const base = import.meta.env.VITE_API_URL || 'http://localhost:5000';
    return `${base}${url}`;
  }
  return url;
};

const FieldDashboard = () => {
  const { user } = useAuth();
  const { showAlert } = useAlert();

  const [assignedReports, setAssignedReports] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedCase, setSelectedCase] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [newStatus, setNewStatus] = useState('In Progress');
  const [completionNotes, setCompletionNotes] = useState('');
  const [completionPhotoFile, setCompletionPhotoFile] = useState(null);
  const [completionPhotoPreview, setCompletionPhotoPreview] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  const fetchFieldTasks = async () => {
    setLoading(true);
    try {
      const res = await api.get('/api/admin/reports?limit=50');
      if (res.data?.success) {
        const activeTasks = res.data.reports.filter(
          (r) =>
            r.status === 'In Progress' ||
            r.status === 'Verified' ||
            r.assignedTo?.name?.toLowerCase().includes('carlos') ||
            r.assignedTo?.name?.toLowerCase().includes(user?.name?.toLowerCase() || '')
        );
        setAssignedReports(activeTasks.length > 0 ? activeTasks : res.data.reports.slice(0, 6));
      }
    } catch (err) {
      console.warn('Field tasks fetch error:', err);
      showAlert('Could not load assigned field queue.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFieldTasks();
  }, []);

  const handleOpenAction = (report) => {
    setSelectedCase(report);
    setNewStatus(report.status === 'Verified' ? 'In Progress' : 'Resolved');
    setCompletionNotes('');
    setCompletionPhotoFile(null);
    setCompletionPhotoPreview('');
    setDrawerOpen(true);
  };

  const handlePhotoFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showAlert('Please upload a valid image (JPEG, PNG, WebP).', 'error');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showAlert('Image must be smaller than 5MB.', 'error');
      return;
    }
    setCompletionPhotoFile(file);
    const reader = new FileReader();
    reader.onloadend = () => setCompletionPhotoPreview(reader.result);
    reader.readAsDataURL(file);
  };

  const handleCompleteUpdate = async (e) => {
    e.preventDefault();
    if (!completionNotes.trim()) {
      showAlert('Please enter an on-site observation note.', 'error');
      return;
    }

    setIsUpdating(true);
    try {
      const formData = new FormData();
      formData.append('status', newStatus);
      formData.append('statusNote', completionNotes.trim());
      formData.append('resolutionNotes', completionNotes.trim());
      formData.append('visibility', 'public');
      if (completionPhotoFile) {
        formData.append('resolutionImage', completionPhotoFile);
      }

      const res = await api.patch(`/api/admin/reports/${selectedCase._id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (res.data?.success) {
        showAlert('Field status updated on timeline.', 'success');
        setDrawerOpen(false);
        setSelectedCase(null);
        fetchFieldTasks();
      }
    } catch (err) {
      showAlert(err.response?.data?.message || err.message || 'Update failed', 'error');
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#000000] dark:text-[#FFFFFF] tracking-tight">
            My Field Jobs
          </h1>
          <p className="text-sm text-[#545454] dark:text-[#A3A3A3] mt-1">
            Update assigned repairs on-site and attach completion proof photos.
          </p>
        </div>

        <Button variant="secondary" size="sm" icon={RefreshCw} onClick={fetchFieldTasks}>
          Refresh Queue
        </Button>
      </div>

      {/* KPI Counters */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-5">
          <span className="text-xs font-bold text-[#545454] uppercase tracking-wider">
            Assigned Tasks
          </span>
          <div className="text-2xl font-bold text-[#000000] dark:text-[#FFFFFF] mt-1.5">
            {assignedReports.length}
          </div>
          <p className="text-xs text-[#545454] mt-0.5">Active in your queue</p>
        </Card>

        <Card className="p-5">
          <span className="text-xs font-bold text-[#545454] uppercase tracking-wider">
            In Progress
          </span>
          <div className="text-2xl font-bold text-[#B76E00] mt-1.5">
            {assignedReports.filter((r) => r.status === 'In Progress').length}
          </div>
          <p className="text-xs text-[#545454] mt-0.5">Work underway</p>
        </Card>

        <Card className="p-5">
          <span className="text-xs font-bold text-[#545454] uppercase tracking-wider">
            Verified &amp; Ready
          </span>
          <div className="text-2xl font-bold text-[#276EF1] mt-1.5">
            {assignedReports.filter((r) => r.status === 'Verified').length}
          </div>
          <p className="text-xs text-[#545454] mt-0.5">Awaiting crew dispatch</p>
        </Card>
      </div>

      {/* Assigned Job Cards */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-[#000000] dark:text-[#FFFFFF]">
            Assigned Work Orders
          </h2>
          <span className="text-xs text-[#545454]">{assignedReports.length} job(s)</span>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <CardSkeleton key={i} />
            ))}
          </div>
        ) : assignedReports.length === 0 ? (
          <EmptyState
            icon={Wrench}
            title="No pending assignments"
            description="All scheduled field repair orders have been completed."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {assignedReports.map((report) => (
              <Card key={report._id} hover className="p-5 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-[#276EF1]">
                      {report.reportCode}
                    </span>
                    <Badge variant={report.status} size="sm">
                      {report.status}
                    </Badge>
                  </div>

                  <h3 className="text-sm font-bold text-[#000000] dark:text-[#FFFFFF] line-clamp-1">
                    {report.title}
                  </h3>

                  <p className="text-xs text-[#545454] dark:text-[#A3A3A3] line-clamp-2">
                    {report.description}
                  </p>

                  <div className="flex items-center gap-1.5 text-xs text-[#545454]">
                    <MapPin className="w-3.5 h-3.5 text-[#000000] dark:text-[#FFFFFF] shrink-0" />
                    <span className="truncate">{report.addressLabel}</span>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#E2E2E2] dark:border-[#262626] flex items-center justify-between gap-2">
                  <Link
                    to={`/reports/${report._id}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#276EF1] hover:underline"
                  >
                    <span>View report</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>

                  <Button variant="primary" size="sm" onClick={() => handleOpenAction(report)}>
                    Update Status
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Action Sheet / Drawer */}
      <Drawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="Field Status Update"
        subtitle={selectedCase ? `${selectedCase.reportCode} • ${selectedCase.title}` : ''}
        width="max-w-md"
      >
        {selectedCase && (
          <form onSubmit={handleCompleteUpdate} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#000000] dark:text-[#FFFFFF] mb-1.5 uppercase tracking-wider">
                New Status
              </label>
              <select
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value)}
                className="w-full h-11 px-3 text-xs rounded-[8px] border border-[#E2E2E2] dark:border-[#262626] bg-white dark:bg-[#1C1C1C] text-[#000000] dark:text-[#FFFFFF]"
              >
                <option value="In Progress">In Progress (Crew On-Site)</option>
                <option value="Resolved">Resolved (Repair Completed)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#000000] dark:text-[#FFFFFF] mb-1.5 uppercase tracking-wider">
                Field Notes
              </label>
              <textarea
                rows={3}
                required
                value={completionNotes}
                onChange={(e) => setCompletionNotes(e.target.value)}
                placeholder="Describe repair steps or site status..."
                className="w-full p-3 text-xs rounded-[8px] border border-[#E2E2E2] dark:border-[#262626] bg-white dark:bg-[#1C1C1C] text-[#000000] dark:text-[#FFFFFF] resize-y"
              />
            </div>

            {/* Before & After Photo section when Resolving */}
            {newStatus === 'Resolved' && (
              <div className="space-y-3 p-3.5 rounded-[10px] bg-[#F6F6F6] dark:bg-[#1C1C1C] border border-[#E2E2E2] dark:border-[#262626]">
                <span className="block text-xs font-bold text-[#000000] dark:text-[#FFFFFF]">
                  Before &amp; After Proof
                </span>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <span className="text-xs text-[#545454] block">Before (Reported)</span>
                    <div className="h-24 rounded-[8px] bg-[#E2E2E2] dark:bg-[#262626] overflow-hidden flex items-center justify-center">
                      {selectedCase.imageUrl ? (
                        <img
                          src={resolveImageSrc(selectedCase.imageUrl)}
                          alt="Before repair"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-xs text-[#545454] px-2 text-center">No photo</span>
                      )}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <span className="text-xs text-[#545454] block">After (Resolved)</span>
                    <div className="h-24 rounded-[8px] bg-white dark:bg-[#141414] border border-dashed border-[#E2E2E2] dark:border-[#333333] overflow-hidden flex items-center justify-center relative">
                      {completionPhotoPreview ? (
                        <>
                          <img
                            src={completionPhotoPreview}
                            alt="After repair"
                            className="w-full h-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              setCompletionPhotoFile(null);
                              setCompletionPhotoPreview('');
                            }}
                            className="absolute top-1 right-1 p-1 rounded-full bg-black/70 text-white cursor-pointer"
                            aria-label="Remove after photo"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </>
                      ) : (
                        <label className="w-full h-full flex flex-col items-center justify-center gap-1 cursor-pointer text-xs text-[#276EF1] font-semibold">
                          <Camera className="w-4 h-4" />
                          <span>Upload photo</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handlePhotoFileChange}
                            className="hidden"
                          />
                        </label>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="pt-2 flex items-center justify-end gap-2">
              <Button variant="ghost" size="sm" onClick={() => setDrawerOpen(false)}>
                Cancel
              </Button>
              <Button variant="primary" size="sm" loading={isUpdating} type="submit">
                Save Update
              </Button>
            </div>
          </form>
        )}
      </Drawer>
    </div>
  );
};

export default FieldDashboard;
