import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import MapView from '../components/MapView';
import {
  PlusCircle,
  Clock,
  CheckCircle2,
  FileText,
  ArrowRight,
  Activity,
  Layers
} from 'lucide-react';
import { Button, Badge, Card, EmptyState } from '../components/ui';

const CitizenDashboard = () => {
  const { user } = useAuth();
  const [myReports, setMyReports] = useState([]);
  const [nearbyReports, setNearbyReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCitizenData = async () => {
      try {
        const [myRes, publicRes] = await Promise.all([
          api.get('/api/reports/user/my'),
          api.get('/api/reports?limit=10')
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
      {/* Welcome Banner */}
      <Card className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#64748B]">
            <span>Citizen Workspace</span>
            <span>•</span>
            <Badge variant="resolved" size="sm">Verified Resident</Badge>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight">
            Welcome back, {user?.name || 'Citizen'}
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B] max-w-xl">
            Track your submitted infrastructure tickets, monitor municipal field crew dispatch, and view civic repair activity.
          </p>
        </div>

        <Link to="/app/report">
          <Button variant="primary" size="md" icon={PlusCircle}>
            Report an Issue
          </Button>
        </Link>
      </Card>

      {/* 4 Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider">
              My Submissions
            </span>
            <FileText className="w-4 h-4 text-[#1D4ED8]" />
          </div>
          <div className="text-2xl font-bold text-[#0F172A] mt-2">{totalSubmitted}</div>
          <p className="text-[11px] text-[#64748B] mt-0.5">Total tickets reported</p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider">
              Pending Review
            </span>
            <Clock className="w-4 h-4 text-[#D97706]" />
          </div>
          <div className="text-2xl font-bold text-[#D97706] mt-2">{pendingCount}</div>
          <p className="text-[11px] text-[#64748B] mt-0.5">Awaiting triage</p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider">
              In Progress
            </span>
            <Activity className="w-4 h-4 text-[#2563EB]" />
          </div>
          <div className="text-2xl font-bold text-[#2563EB] mt-2">{inProgressCount}</div>
          <p className="text-[11px] text-[#64748B] mt-0.5">Assigned to field crews</p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider">
              Resolved
            </span>
            <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />
          </div>
          <div className="text-2xl font-bold text-[#16A34A] mt-2">{resolvedCount}</div>
          <p className="text-[11px] text-[#64748B] mt-0.5">Verified completed</p>
        </Card>
      </div>

      {/* Grid: Recent Submissions & Nearby Issues Map */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent Submissions List */}
        <div className="lg:col-span-7 bg-white rounded-[16px] border border-[#E2E8F0] shadow-sm p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
            <div>
              <h2 className="text-sm font-bold text-[#0F172A]">
                My Recent Submissions
              </h2>
              <p className="text-xs text-[#64748B]">Issues logged from your citizen account.</p>
            </div>
            <Link
              to="/app/my-reports"
              className="text-xs font-semibold text-[#1D4ED8] hover:underline"
            >
              View All ({totalSubmitted}) →
            </Link>
          </div>

          {loading ? (
            <div className="py-8 text-center text-xs text-[#64748B]">Loading submissions...</div>
          ) : myReports.length === 0 ? (
            <EmptyState
              icon={FileText}
              title="No reports submitted yet"
              description="When you report civic defects, they will appear here with live timeline updates."
              actionLabel="Submit your first report"
              onAction={() => window.location.assign('/app/report')}
            />
          ) : (
            <div className="divide-y divide-[#E2E8F0]">
              {myReports.slice(0, 5).map((report) => (
                <div key={report._id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] font-bold text-[#64748B]">
                        {report.reportCode}
                      </span>
                      <Badge variant={report.status} size="sm">
                        {report.status}
                      </Badge>
                    </div>
                    <Link
                      to={`/app/reports/${report._id}`}
                      className="text-xs font-semibold text-[#0F172A] hover:text-[#1D4ED8] hover:underline truncate block mt-0.5"
                    >
                      {report.title}
                    </Link>
                    <div className="flex items-center gap-2 text-[11px] text-[#64748B] mt-0.5">
                      <span className="truncate max-w-[200px]">{report.addressLabel}</span>
                      <span>•</span>
                      <span>{new Date(report.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>

                  <Link
                    to={`/app/reports/${report._id}`}
                    className="p-1.5 rounded-[8px] text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC] shrink-0"
                    title="View Timeline"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Small Map */}
        <div className="lg:col-span-5 bg-white rounded-[16px] border border-[#E2E8F0] shadow-sm p-5 sm:p-6 space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
              <div>
                <h2 className="text-sm font-bold text-[#0F172A]">
                  Active Community Issues
                </h2>
                <p className="text-xs text-[#64748B]">Live reports being triaged.</p>
              </div>
              <Link
                to="/app/map"
                className="text-xs font-semibold text-[#1D4ED8] hover:underline"
              >
                Open Full Map →
              </Link>
            </div>

            <div className="h-64 w-full rounded-[12px] overflow-hidden border border-[#E2E8F0] mt-4 relative">
              <MapView
                reports={nearbyReports}
                center={[19.0760, 72.8777]}
                zoom={12}
                height="100%"
                showLegend={false}
              />
            </div>
          </div>

          <div className="pt-3 border-t border-[#E2E8F0] flex items-center justify-between text-xs text-[#64748B]">
            <span className="flex items-center gap-1.5 font-medium">
              <Layers className="w-3.5 h-3.5 text-[#1D4ED8]" />
              {nearbyReports.length} public reports visible
            </span>
            <Link to="/app/map" className="font-semibold text-[#1D4ED8] hover:underline">
              Inspect Map
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CitizenDashboard;
