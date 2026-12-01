import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import MapView from '../components/MapView';
import { TableSkeleton } from '../components/LoadingSkeleton';
import {
  Clock,
  CheckCircle2,
  FileText,
  ArrowRight,
  Activity,
  Layers
} from 'lucide-react';
import { Badge, Card, EmptyState } from '../components/ui';

const CitizenDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [myReports, setMyReports] = useState([]);
  const [nearbyReports, setNearbyReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCitizenData = async () => {
      try {
        const [myRes, publicRes] = await Promise.all([
          api.get('/api/reports/user/my'),
          api.get('/api/reports?limit=20')
        ]);

        if (myRes.data?.success) {
          setMyReports(myRes.data.reports || []);
        }
        if (publicRes.data?.success) {
          setNearbyReports(publicRes.data.reports || []);
        }
      } catch (err) {
        console.warn('Citizen dashboard data fetch error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchCitizenData();
  }, []);

  const totalSubmitted = myReports.length;
  const pendingCount = myReports.filter(
    (r) => r.status === 'Submitted' || r.status === 'Under Review'
  ).length;
  const inProgressCount = myReports.filter(
    (r) => r.status === 'In Progress' || r.status === 'Verified'
  ).length;
  const resolvedCount = myReports.filter((r) => r.status === 'Resolved').length;

  return (
    <div className="space-y-6">
      {/* Consistent Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#000000] dark:text-[#FFFFFF] tracking-tight">
          Welcome back, {user?.name || 'Citizen'}
        </h1>
        <p className="text-sm text-[#545454] dark:text-[#A3A3A3] mt-1">
          Track your submitted issues, follow status updates, and inspect nearby Mumbai reports.
        </p>
      </div>

      {/* 4 Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card hover className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#545454] uppercase tracking-wider">
              My Submissions
            </span>
            <FileText className="w-4 h-4 text-[#000000] dark:text-[#FFFFFF]" />
          </div>
          <div className="text-2xl font-bold text-[#000000] dark:text-[#FFFFFF] mt-2">
            {totalSubmitted}
          </div>
          <p className="text-xs text-[#545454] mt-0.5">Total reported</p>
        </Card>

        <Card hover className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#545454] uppercase tracking-wider">
              Pending
            </span>
            <Clock className="w-4 h-4 text-[#B76E00]" />
          </div>
          <div className="text-2xl font-bold text-[#B76E00] mt-2">{pendingCount}</div>
          <p className="text-xs text-[#545454] mt-0.5">Awaiting verification</p>
        </Card>

        <Card hover className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#545454] uppercase tracking-wider">
              Active
            </span>
            <Activity className="w-4 h-4 text-[#276EF1]" />
          </div>
          <div className="text-2xl font-bold text-[#276EF1] mt-2">{inProgressCount}</div>
          <p className="text-xs text-[#545454] mt-0.5">Verified &amp; in progress</p>
        </Card>

        <Card hover className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#545454] uppercase tracking-wider">
              Resolved
            </span>
            <CheckCircle2 className="w-4 h-4 text-[#05944F]" />
          </div>
          <div className="text-2xl font-bold text-[#05944F] mt-2">{resolvedCount}</div>
          <p className="text-xs text-[#545454] mt-0.5">Completed repairs</p>
        </Card>
      </div>

      {/* Recent Submissions & Small Mumbai Map */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <Card className="lg:col-span-7 p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#E2E2E2] dark:border-[#262626]">
            <div>
              <h2 className="text-base font-bold text-[#000000] dark:text-[#FFFFFF]">
                Recent Submissions
              </h2>
              <p className="text-xs text-[#545454] dark:text-[#A3A3A3]">
                Issues submitted from your account.
              </p>
            </div>
            <Link
              to="/my-reports"
              className="text-xs font-semibold text-[#276EF1] hover:underline"
            >
              View all ({totalSubmitted})
            </Link>
          </div>

          {loading ? (
            <TableSkeleton rows={3} />
          ) : myReports.length === 0 ? (
            <EmptyState
              icon={FileText}
              title="No reports submitted yet"
              description="Reports you create will appear here with live timeline updates."
              actionLabel="Report an Issue"
              onAction={() => navigate('/report')}
            />
          ) : (
            <div className="divide-y divide-[#E2E2E2] dark:divide-[#262626]">
              {myReports.slice(0, 5).map((report) => (
                <div key={report._id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[#545454]">
                        {report.reportCode}
                      </span>
                      <Badge variant={report.status} size="sm">
                        {report.status}
                      </Badge>
                    </div>
                    <Link
                      to={`/reports/${report._id}`}
                      className="text-sm font-semibold text-[#000000] dark:text-[#FFFFFF] hover:text-[#276EF1] hover:underline truncate block mt-0.5"
                    >
                      {report.title}
                    </Link>
                    <div className="flex items-center gap-2 text-xs text-[#545454] dark:text-[#A3A3A3] mt-0.5">
                      <span className="truncate max-w-[220px]">{report.addressLabel}</span>
                      <span>•</span>
                      <span>{new Date(report.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>

                  <Link
                    to={`/reports/${report._id}`}
                    className="p-2 rounded-[8px] text-[#545454] hover:text-[#000000] dark:hover:text-[#FFFFFF] hover:bg-[#F3F3F3] dark:hover:bg-[#1F1F1F] shrink-0"
                    title="View report"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="lg:col-span-5 p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#E2E2E2] dark:border-[#262626]">
            <div>
              <h2 className="text-base font-bold text-[#000000] dark:text-[#FFFFFF]">
                Nearby Mumbai Issues
              </h2>
              <p className="text-xs text-[#545454] dark:text-[#A3A3A3]">
                Live reports across wards.
              </p>
            </div>
            <Link to="/map" className="text-xs font-semibold text-[#276EF1] hover:underline">
              Full map
            </Link>
          </div>

          <div className="h-64 w-full">
            <MapView
              reports={nearbyReports}
              center={[19.076, 72.8777]}
              zoom={11}
              height="100%"
              showLegend={false}
            />
          </div>

          <div className="pt-2 border-t border-[#E2E2E2] dark:border-[#262626] flex items-center justify-between text-xs text-[#545454]">
            <span className="flex items-center gap-1.5 font-medium">
              <Layers className="w-3.5 h-3.5 text-[#000000] dark:text-[#FFFFFF]" />
              {nearbyReports.length} active pins shown
            </span>
            <Link to="/map" className="font-semibold text-[#276EF1] hover:underline">
              Explore Live Map
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default CitizenDashboard;
