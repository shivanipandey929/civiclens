import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { TableSkeleton } from '../components/LoadingSkeleton';
import {
  Activity,
  PlusCircle,
  Clock,
  ExternalLink,
  MessageSquare,
  ShieldCheck,
  RefreshCw
} from 'lucide-react';
import { Card, Badge, Button, EmptyState } from '../components/ui';

const ActivityFeedPage = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#000000] dark:text-[#FFFFFF] tracking-tight">
            System Activity Feed
          </h1>
          <p className="text-sm text-[#545454] dark:text-[#A3A3A3] mt-1">
            Audit stream of citizen reports, triage updates, and field actions.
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

      {loading ? (
        <TableSkeleton rows={5} />
      ) : events.length > 0 ? (
        <div className="space-y-3">
          {events.map((ev) => (
            <Card key={ev.id} className="p-4">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-[#F3F3F3] dark:bg-[#1C1C1C] flex items-center justify-center shrink-0 mt-0.5">
                  {getEventIcon(ev.type)}
                </div>

                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <p className="text-sm font-bold text-[#000000] dark:text-[#FFFFFF] truncate">
                        {ev.title}
                      </p>
                      <Badge variant="default" size="sm">
                        {ev.actorRole}
                      </Badge>
                    </div>
                    <span className="text-xs text-[#545454] flex items-center gap-1 shrink-0">
                      <Clock className="w-3.5 h-3.5" />
                      {new Date(ev.timestamp).toLocaleString()}
                    </span>
                  </div>

                  <p className="text-xs text-[#545454] dark:text-[#A3A3A3] leading-relaxed">
                    {ev.detail}
                  </p>

                  <div className="flex items-center gap-3 text-xs text-[#545454] pt-1">
                    <span>
                      By: <strong className="text-[#000000] dark:text-[#FFFFFF]">{ev.actor}</strong>
                    </span>
                    {ev.reportId && (
                      <Link
                        to={`/reports/${ev.reportId}`}
                        className="font-semibold text-[#276EF1] hover:underline flex items-center gap-1"
                      >
                        <span>{ev.reportCode || 'View report'}</span>
                        <ExternalLink className="w-3.5 h-3.5" />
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
          description="System actions will appear here as reports are filed and updated."
        />
      )}
    </div>
  );
};

export default ActivityFeedPage;
