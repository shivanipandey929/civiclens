import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import ReportCard from '../components/ReportCard';
import { CardSkeleton } from '../components/LoadingSkeleton';
import { Search, PlusCircle, FileText } from 'lucide-react';
import { Button, EmptyState, Card } from '../components/ui';

const MyReportsPage = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('All');
  const [search, setSearch] = useState('');

  useEffect(() => {
    document.title = 'My Submissions | CivicLens';
  }, []);

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const res = await api.get('/api/reports/user/my');
        if (res.data.success) {
          setReports(res.data.reports || []);
        }
      } catch (err) {
        console.warn('Error fetching reports:', err);
      } finally {
        setLoading(false);
      }
    };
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight">
            My Civic Submissions
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B] mt-1">
            Search and filter all infrastructure defects submitted through your citizen account.
          </p>
        </div>

        <Link to="/app/report">
          <Button variant="primary" size="md" icon={PlusCircle}>
            New Report
          </Button>
        </Link>
      </div>

      {/* Filter and Search Bar */}
      <Card className="p-4 flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative flex-1 w-full sm:w-auto">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search by code, title, or street..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-10 pl-10 pr-3.5 text-xs rounded-[12px] border border-[#E2E8F0] text-[#0F172A] bg-white focus:outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#EFF6FF] transition-all"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
          {['All', 'Submitted', 'Under Review', 'Verified', 'In Progress', 'Resolved'].map((st) => (
            <button
              key={st}
              onClick={() => setFilterStatus(st)}
              className={`px-3 py-1.5 rounded-[12px] text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                filterStatus === st
                  ? 'bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE]'
                  : 'bg-white text-[#64748B] border border-[#E2E8F0] hover:text-[#0F172A]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </Card>

      {/* Reports Grid */}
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
          description="Try adjusting your search terms or status filters."
          actionLabel={reports.length === 0 ? "Submit a report" : undefined}
          onAction={reports.length === 0 ? () => window.location.assign('/app/report') : undefined}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredReports.map((report) => (
            <ReportCard key={report._id} report={report} />
          ))}
        </div>
      )}
    </div>
  );
};

export default MyReportsPage;
