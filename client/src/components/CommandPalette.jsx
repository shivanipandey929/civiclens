import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import {
  Search,
  MapPin,
  PlusCircle,
  FileText,
  Moon,
  Sun,
  Bell,
  Activity,
  ArrowRight,
  X,
  LayoutDashboard,
  HelpCircle
} from 'lucide-react';

export const CommandPalette = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const [reports, setReports] = useState([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { isDark, toggleTheme } = useTheme();
  const { isAuthenticated, isAdmin } = useAuth();
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!query.trim()) {
      setReports([]);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await api.get(`/api/reports?search=${encodeURIComponent(query.trim())}&limit=5`);
        if (res.data?.success) {
          setReports(res.data.reports || []);
        }
      } catch {
        setReports([]);
      } finally {
        setLoading(false);
      }
    }, 200);

    return () => clearTimeout(timer);
  }, [query]);

  const staticActions = [
    ...(isAuthenticated
      ? [
          {
            id: 'action-dashboard',
            title: 'Go to Dashboard',
            subtitle: 'Open your workspace overview',
            icon: LayoutDashboard,
            action: () => navigate('/dashboard')
          }
        ]
      : []),
    {
      id: 'action-report',
      title: 'Report an Issue',
      subtitle: 'Open the 4-step municipal reporting wizard',
      icon: PlusCircle,
      action: () => navigate('/report')
    },
    {
      id: 'action-map',
      title: 'Live Issue Map',
      subtitle: 'View active civic reports across Mumbai',
      icon: MapPin,
      action: () => navigate('/map')
    },
    ...(isAuthenticated
      ? [
          {
            id: 'action-my-reports',
            title: 'My Submissions',
            subtitle: 'View your reported issues and tracking status',
            icon: FileText,
            action: () => navigate('/my-reports')
          },
          {
            id: 'action-notifications',
            title: 'Notifications',
            subtitle: 'Check updates, assignments, and resolution alerts',
            icon: Bell,
            action: () => navigate('/notifications')
          }
        ]
      : []),
    ...(isAdmin
      ? [
          {
            id: 'action-activity',
            title: 'Activity Feed',
            subtitle: 'System-wide civic actions and dispatch stream',
            icon: Activity,
            action: () => navigate('/activity')
          }
        ]
      : []),
    {
      id: 'action-how',
      title: 'How it Works',
      subtitle: 'Learn how reports are verified and prioritized',
      icon: HelpCircle,
      action: () => navigate('/how-it-works')
    },
    {
      id: 'action-theme',
      title: isDark ? 'Switch to Light Theme' : 'Switch to Dark Theme',
      subtitle: 'Toggle interface appearance mode',
      icon: isDark ? Sun : Moon,
      action: () => toggleTheme()
    }
  ];

  const filteredActions = staticActions.filter(
    (a) =>
      a.title.toLowerCase().includes(query.toLowerCase()) ||
      a.subtitle.toLowerCase().includes(query.toLowerCase())
  );

  const allItems = [
    ...filteredActions.map((a) => ({ ...a, kind: 'action' })),
    ...reports.map((r) => ({
      id: `report-${r._id}`,
      title: `${r.reportCode} - ${r.title}`,
      subtitle: `${r.category} • ${r.status} • ${r.addressLabel}`,
      icon: MapPin,
      kind: 'report',
      action: () => navigate(`/reports/${r._id}`)
    }))
  ];

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % (allItems.length || 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + (allItems.length || 1)) % (allItems.length || 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const current = allItems[selectedIndex];
      if (current) {
        current.action();
        onClose();
      }
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 p-4">
      <div
        className="fixed inset-0 bg-black/60 transition-opacity"
        onClick={onClose}
      />

      <div className="relative z-10 w-full max-w-xl bg-white dark:bg-[#141414] border border-[#E2E2E2] dark:border-[#262626] rounded-[16px] shadow-2xl overflow-hidden">
        <div className="flex items-center px-4 h-14 border-b border-[#E2E2E2] dark:border-[#262626] gap-3">
          <Search className="w-5 h-5 text-[#545454]" />
          <input
            ref={inputRef}
            type="text"
            placeholder="Search reports by code, street, or jump to page..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleKeyDown}
            className="flex-1 bg-transparent text-sm text-[#000000] dark:text-[#FFFFFF] placeholder:text-[#888888] focus:outline-none"
          />
          <button
            onClick={onClose}
            className="p-1 text-[#545454] hover:text-[#000000] dark:hover:text-[#FFFFFF] rounded-md cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto p-2">
          {loading && (
            <div className="p-4 text-center text-xs text-[#545454]">Searching civic registry...</div>
          )}

          {!loading && allItems.length === 0 ? (
            <div className="p-8 text-center text-xs text-[#545454]">
              No matching pages or reports found for "{query}".
            </div>
          ) : (
            <div className="space-y-1">
              {allItems.map((item, idx) => {
                const Icon = item.icon;
                const active = idx === selectedIndex;

                return (
                  <button
                    key={item.id}
                    onMouseEnter={() => setSelectedIndex(idx)}
                    onClick={() => {
                      item.action();
                      onClose();
                    }}
                    className={`w-full flex items-center justify-between p-3 rounded-[10px] text-left transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#F3F3F3] dark:bg-[#1F1F1F]'
                        : 'hover:bg-[#F3F3F3]/60 dark:hover:bg-[#1F1F1F]/60'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-8 h-8 rounded-[8px] flex items-center justify-center shrink-0 ${
                          item.kind === 'report'
                            ? 'bg-[#E8F0FE] text-[#276EF1]'
                            : 'bg-[#000000] text-white dark:bg-[#FFFFFF] dark:text-[#000000]'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#000000] dark:text-[#FFFFFF] truncate">
                          {item.title}
                        </p>
                        <p className="text-[12px] text-[#545454] dark:text-[#A3A3A3] truncate">
                          {item.subtitle}
                        </p>
                      </div>
                    </div>
                    {active && <ArrowRight className="w-4 h-4 text-[#000000] dark:text-[#FFFFFF] shrink-0" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="px-4 py-2.5 bg-[#F6F6F6] dark:bg-[#1A1A1A] border-t border-[#E2E2E2] dark:border-[#262626] flex items-center justify-between text-xs text-[#545454] dark:text-[#A3A3A3]">
          <span>Use Up/Down arrows and Enter to open</span>
          <span>ESC to close</span>
        </div>
      </div>
    </div>
  );
};
