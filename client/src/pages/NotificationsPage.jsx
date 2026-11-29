import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAlert } from '../context/AlertContext';
import {
  Bell,
  CheckCircle2,
  AlertCircle,
  Clock,
  Check,
  ExternalLink,
  MessageSquare,
  ShieldCheck,
  Wrench
} from 'lucide-react';
import { Card, Badge, Button, EmptyState } from '../components/ui';

const NotificationsPage = () => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const { showAlert } = useAlert();

  useEffect(() => {
    document.title = 'Notifications | CivicLens';
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      const res = await api.get('/api/notifications');
      if (res.data?.success) {
        setNotifications(res.data.notifications || []);
        setUnreadCount(res.data.unreadCount || 0);
      }
    } catch (err) {
      console.warn('Failed to fetch notifications:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (id) => {
    try {
      const res = await api.patch(`/api/notifications/${id}/read`);
      if (res.data?.success) {
        setNotifications((prev) =>
          prev.map((n) => (n._id === id ? { ...n, read: true } : n))
        );
        setUnreadCount((prev) => Math.max(prev - 1, 0));
      }
    } catch {
      showAlert('Could not update notification status', 'error');
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      const res = await api.patch('/api/notifications/read-all');
      if (res.data?.success) {
        setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
        setUnreadCount(0);
        showAlert('All notifications marked as read', 'success');
      }
    } catch {
      showAlert('Failed to update notifications', 'error');
    }
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'resolved':
        return <CheckCircle2 className="w-4 h-4 text-[#05944F]" />;
      case 'assignment':
        return <Wrench className="w-4 h-4 text-[#276EF1]" />;
      case 'comment':
        return <MessageSquare className="w-4 h-4 text-[#B76E00]" />;
      default:
        return <ShieldCheck className="w-4 h-4 text-[#276EF1]" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-[#E2E2E2]">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#000000]">
            Notifications
          </h1>
          <p className="text-xs text-[#545454] mt-0.5">
            Real-time updates on your civic reports, municipal triage, and field assignments.
          </p>
        </div>

        {unreadCount > 0 && (
          <Button
            variant="secondary"
            size="sm"
            onClick={handleMarkAllAsRead}
            icon={Check}
            iconPosition="left"
          >
            Mark all as read
          </Button>
        )}
      </div>

      {/* Notifications List */}
      {loading ? (
        <Card className="p-8 text-center text-xs text-[#545454]">
          Loading notifications...
        </Card>
      ) : notifications.length > 0 ? (
        <div className="space-y-3">
          {notifications.map((n) => (
            <Card
              key={n._id}
              className={`p-4 transition-colors ${
                !n.read ? 'bg-white border-l-4 border-l-[#276EF1]' : 'bg-[#F6F6F6]'
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#F3F3F3] flex items-center justify-center shrink-0 mt-0.5">
                    {getNotificationIcon(n.type)}
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <p className="text-xs font-bold text-[#000000]">{n.title}</p>
                      {!n.read && (
                        <span className="w-2 h-2 rounded-full bg-[#276EF1]" />
                      )}
                    </div>
                    <p className="text-xs text-[#545454] leading-relaxed">
                      {n.message}
                    </p>
                    <div className="flex items-center gap-3 text-[11px] text-[#888888] pt-1">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {new Date(n.createdAt).toLocaleString()}
                      </span>

                      {n.report?._id && (
                        <Link
                          to={`/app/reports/${n.report._id}`}
                          className="font-semibold text-[#276EF1] hover:underline flex items-center gap-1"
                        >
                          <span>View Report</span>
                          <ExternalLink className="w-3 h-3" />
                        </Link>
                      )}
                    </div>
                  </div>
                </div>

                {!n.read && (
                  <button
                    onClick={() => handleMarkAsRead(n._id)}
                    className="text-[11px] font-semibold text-[#545454] hover:text-[#000000] p-1.5 rounded-[6px] hover:bg-[#E2E2E2] shrink-0"
                    title="Mark as read"
                  >
                    Mark read
                  </button>
                )}
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Bell}
          title="All caught up!"
          description="You don't have any notifications right now. Updates on your reports will appear here."
        />
      )}
    </div>
  );
};

export default NotificationsPage;
