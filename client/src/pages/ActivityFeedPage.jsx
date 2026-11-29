import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import {
  Activity,
  PlusCircle,
  Clock,
  ExternalLink,
  MessageSquare,
  ShieldCheck,
  Wrench,
  CheckCircle2,
  RefreshCw
} from 'lucide-react';
import { Card, Badge, Button, EmptyState } from '../components/ui';

const ActivityFeedPage = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = 'System Activity Feed | CivicLens';
    fetchActivity();
  }, []);

  const fetchActivity = async () => {
    setLoading(true);
    try {
      const res = await api.get('/api/admin/activity');
      if (res.data?.success) {
        setEvents(res.data.events || []);
      }
    } catch (err) {
      console.warn('Failed to fetch activity feed:', err);
    } finally {
      setLoading(false);
    }
  };

  const getEventIcon = (type) => {
    switch (type) {
      case 'report_created':
        return <PlusCircle className="w-4 h-4 text-[#276EF1]" />;
      case 'status_update':
        return <ShieldCheck className="w-4 h-4 text-[#B76E00]" />;
      case 'comment':
        return <MessageSquare className="w-4 h-4 text-[#05944F]" />;
      default:
        return <Activity className="w-4 h-4 text-[#545454]" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-[#E2E2E2]">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#000000]">
            System Activity Feed
          </h1>
          <p className="text-xs text-[#545454] mt-0.5">
            Real-time audit log of citizen reports, municipal triage decisions, and field progress.
          </p>
        </div>

        <Button
          variant="secondary"
          size="sm"
          onClick={fetchActivity}
          loading={loading}
          icon={RefreshCw}
          iconPosition="left"
        >
          Refresh Feed
        </Button>
      </div>

      {/* Activity Timeline */}
      {loading ? (
        <Card className="p-8 text-center text-xs text-[#545454]">
          Loading activity stream...
        </Card>
      ) : events.length > 0 ? (
        <div className="space-y-3">
          {events.map((ev) => (
            <Card key={ev.id} className="p-4 bg-white hover:border-[#888888] transition-colors">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-[#F3F3F3] flex items-center justify-center shrink-0 mt-0.5">
                  {getEventIcon(ev.type)}
                </div>

                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <p className="text-xs font-bold text-[#000000] truncate">
                        {ev.title}
                      </p>
                      <Badge variant="default" size="sm">
                        {ev.actorRole}
                      </Badge>
                    </div>
                    <span className="text-[11px] text-[#888888] flex items-center gap-1 shrink-0">
                      <Clock className="w-3 h-3" />
                      {new Date(ev.timestamp).toLocaleString()}
                    </span>
                  </div>

                  <p className="text-xs text-[#545454] leading-relaxed">
                    {ev.detail}
                  </p>

                  <div className="flex items-center gap-3 text-[11px] text-[#888888] pt-1">
                    <span>By: <strong className="text-[#000000]">{ev.actor}</strong></span>
                    {ev.reportId && (
                      <Link
                        to={`/app/reports/${ev.reportId}`}
                        className="font-semibold text-[#276EF1] hover:underline flex items-center gap-1"
                      >
                        <span>{ev.reportCode || 'View Report'}</span>
                        <ExternalLink className="w-3 h-3" />
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Activity}
          title="No recent activity"
          description="System actions will appear in this timeline as citizens report defects and teams take action."
        />
      )}
    </div>
  );
};

export default ActivityFeedPage;
