import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useAlert } from '../context/AlertContext';
import {
  Wrench,
  CheckCircle2,
  Clock,
  MapPin,
  RefreshCw,
  ArrowRight,
  ExternalLink,
  X
} from 'lucide-react';
import { Button, Drawer, Badge, Card, EmptyState } from '../components/ui';

const FieldDashboard = () => {
  const { user } = useAuth();
  const { showAlert } = useAlert();

  const [assignedReports, setAssignedReports] = useState([]);
  const [loading, setLoading] = useState(true);

  // Bottom Sheet / Action Drawer state
  const [selectedCase, setSelectedCase] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [newStatus, setNewStatus] = useState('In Progress');
  const [completionNotes, setCompletionNotes] = useState('');
  const [completionPhoto, setCompletionPhoto] = useState('');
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
        setAssignedReports(activeTasks.length > 0 ? activeTasks : res.data.reports.slice(0, 5));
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
    setCompletionPhoto('');
    setDrawerOpen(true);
  };

  const handleCompleteUpdate = async (e) => {
    e.preventDefault();
    if (!completionNotes.trim()) {
      showAlert('Please enter an on-site field observation note.', 'error');
      return;
    }

    setIsUpdating(true);
    try {
      const res = await api.patch(`/api/admin/reports/${selectedCase._id}`, {
        status: newStatus,
        statusNote: completionNotes,
        resolutionNotes: completionNotes,
        resolutionImageUrl: completionPhoto,
        visibility: 'public'
      });

      if (res.data?.success) {
        showAlert('Field status updated on live tracking timeline!', 'success');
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
      {/* Field Ops Banner */}
      <Card className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#64748B]">
            <span>Municipal Field Crew</span>
            <span>•</span>
            <span className="text-[#16A34A] font-medium">On-Duty</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight">
            Field Operations Queue
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B] max-w-xl">
            Receive assigned work orders, update repair progress on-site, and log resolution proof.
          </p>
        </div>

        <Button
          variant="secondary"
          size="md"
          icon={RefreshCw}
          onClick={fetchFieldTasks}
        >
          Refresh Queue
        </Button>
      </Card>

      {/* KPI Counters */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <Card className="p-4">
          <span className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider">
            Assigned Tasks
          </span>
          <div className="text-2xl font-bold text-[#0F172A] mt-1.5">
            {assignedReports.length}
          </div>
          <p className="text-[11px] text-[#64748B] mt-0.5">Assigned to your unit</p>
        </Card>

        <Card className="p-4">
          <span className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider">
            In Progress
          </span>
          <div className="text-2xl font-bold text-[#D97706] mt-1.5">
            {assignedReports.filter((r) => r.status === 'In Progress').length}
          </div>
          <p className="text-[11px] text-[#64748B] mt-0.5">Active on-site repair</p>
        </Card>

        <Card className="p-4">
          <span className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider">
            Ready for Verification
          </span>
          <div className="text-2xl font-bold text-[#2563EB] mt-1.5">
            {assignedReports.filter((r) => r.status === 'Verified').length}
          </div>
          <p className="text-[11px] text-[#64748B] mt-0.5">Pending crew arrival</p>
        </Card>
      </div>

      {/* Assigned Job Cards */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-[#0F172A]">Assigned Job Orders</h2>
          <span className="text-xs text-[#64748B]">{assignedReports.length} order(s)</span>
        </div>

        {loading ? (
          <div className="py-12 text-center text-xs text-[#64748B]">Loading field assignments...</div>
        ) : assignedReports.length === 0 ? (
          <EmptyState
            icon={Wrench}
            title="No pending assignments"
            description="All scheduled field repair orders have been completed. Great work!"
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {assignedReports.map((report) => (
              <Card key={report._id} className="p-5 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-[#1D4ED8]">
                      {report.reportCode}
                    </span>
                    <Badge variant={report.status} size="sm">{report.status}</Badge>
                  </div>

                  <h3 className="text-sm font-bold text-[#0F172A] line-clamp-1">
                    {report.title}
                  </h3>

                  <p className="text-xs text-[#64748B] line-clamp-2">
                    {report.description}
                  </p>

                  <div className="flex items-center gap-1.5 text-xs text-[#64748B]">
                    <MapPin className="w-3.5 h-3.5 text-[#1D4ED8] shrink-0" />
                    <span className="truncate">{report.addressLabel}</span>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#E2E8F0] flex items-center justify-between gap-2">
                  <Link
                    to={`/app/reports/${report._id}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D4ED8] hover:underline"
                  >
                    <span>View Report</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>

                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => handleOpenAction(report)}
                  >
                    Update Status
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Bottom Sheet / Action Drawer to update status & notes */}
      <Drawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="Field Crew Status Update"
        subtitle={selectedCase ? `${selectedCase.reportCode} • ${selectedCase.title}` : ''}
        width="max-w-md"
      >
        {selectedCase && (
          <form onSubmit={handleCompleteUpdate} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1.5 uppercase tracking-wider">
                Action Status
              </label>
              <select
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value)}
                className="w-full h-11 px-3 text-xs rounded-[12px] border border-[#E2E8F0] bg-white text-[#0F172A] outline-none focus:border-[#1D4ED8]"
              >
                <option value="In Progress">In Progress (Crews Mobilized On-Site)</option>
                <option value="Resolved">Resolved (Repairs Verified Complete)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1.5 uppercase tracking-wider">
                On-Site Field Observation / Notes
              </label>
              <textarea
                rows={3}
                required
                value={completionNotes}
                onChange={(e) => setCompletionNotes(e.target.value)}
                placeholder="E.g., Deployed asphalt cold-patch crew. Road surface leveled and compacted."
                className="w-full p-3 text-xs rounded-[12px] border border-[#E2E8F0] outline-none focus:border-[#1D4ED8] resize-y text-[#0F172A]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1.5 uppercase tracking-wider">
                Completion Photo URL (Optional)
              </label>
              <input
                type="url"
                value={completionPhoto}
                onChange={(e) => setCompletionPhoto(e.target.value)}
                placeholder="https://... photo link of completed repair"
                className="w-full h-11 px-3 text-xs rounded-[12px] border border-[#E2E8F0] outline-none focus:border-[#1D4ED8] text-[#0F172A]"
              />
            </div>

            <div className="pt-2 flex items-center justify-end gap-2">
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
                Post Update
              </Button>
            </div>
          </form>
        )}
      </Drawer>
    </div>
  );
};

export default FieldDashboard;
