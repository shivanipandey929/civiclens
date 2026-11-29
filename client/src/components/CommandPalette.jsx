import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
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
  Layers,
  ArrowRight,
  X
} from 'lucide-react';

export const CommandPalette = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const [reports, setReports] = useState([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { isDark, toggleTheme } = useTheme();
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  // Search reports when typing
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

  // Static action items
  const staticActions = [
    {
      id: 'action-report',
      title: 'Report an Issue',
      subtitle: 'Open the 4-step municipal reporting wizard',
      icon: PlusCircle,
      action: () => navigate('/app/report')
    },
    {
      id: 'action-map',
      title: 'Go to Live Map',
      subtitle: 'View active civic reports across Mumbai',
      icon: MapPin,
      action: () => navigate('/app/map')
    },
    {
      id: 'action-my-reports',
      title: 'My Submissions',
      subtitle: 'View your reported issues and tracking status',
      icon: FileText,
      action: () => navigate('/app/my-reports')
    },
    {
      id: 'action-notifications',
      title: 'Notifications',
      subtitle: 'Check updates, assignments, and resolution alerts',
      icon: Bell,
      action: () => navigate('/app/notifications')
    },
    {
      id: 'action-activity',
      title: 'Activity Feed',
      subtitle: 'System-wide civic actions and dispatch stream',
      icon: Activity,
      action: () => navigate('/app/activity')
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
      action: () => navigate(`/app/reports/${r._id}`)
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
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 transition-opacity"
        onClick={onClose}
      />

      {/* Palette Dialog */}
      <div
        className="relative w-full max-w-xl bg-white dark:bg-[#141414] rounded-[12px] border border-[#E2E2E2] dark:border-[#262626] shadow-2xl overflow-hidden z-10"
        onKeyDown={handleKeyDown}
      >
        {/* Search Input Bar */}
        <div className="flex items-center px-4 py-3.5 border-b border-[#E2E2E2] dark:border-[#262626] gap-3">
          <Search className="w-5 h-5 text-[#545454] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder="Type a command or search reports (e.g. 'map', 'CVL-2026')..."
            className="flex-1 bg-transparent text-sm text-[#000000] dark:text-white placeholder:text-[#888888] outline-none"
          />
          <kbd className="hidden sm:inline-block px-2 py-0.5 text-[10px] font-mono font-semibold text-[#545454] bg-[#F3F3F3] dark:bg-[#1C1C1C] rounded border border-[#E2E2E2] dark:border-[#262626]">
            ESC
          </kbd>
        </div>

        {/* Results List */}
        <div className="max-h-80 overflow-y-auto p-2 space-y-1">
          {allItems.length > 0 ? (
            allItems.map((item, idx) => {
              const Icon = item.icon;
              const isSelected = selectedIndex === idx;
              return (
                <div
                  key={item.id}
                  onClick={() => {
                    item.action();
                    onClose();
                  }}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`flex items-center justify-between p-2.5 rounded-[8px] cursor-pointer transition-colors ${
                    isSelected
                      ? 'bg-[#F3F3F3] dark:bg-[#1C1C1C] text-[#000000] dark:text-white'
                      : 'text-[#545454] hover:bg-[#F3F3F3] dark:hover:bg-[#1C1C1C]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-8 h-8 rounded-[6px] flex items-center justify-center shrink-0 ${
                        isSelected
                          ? 'bg-[#000000] text-white dark:bg-white dark:text-black'
                          : 'bg-[#F3F3F3] dark:bg-[#262626] text-[#545454]'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#000000] dark:text-white truncate">
                        {item.title}
                      </p>
                      <p className="text-[11px] text-[#545454] truncate">
                        {item.subtitle}
                      </p>
                    </div>
                  </div>

                  {item.kind === 'report' ? (
                    <span className="text-[10px] px-2 py-0.5 rounded bg-[#E8F0FE] text-[#276EF1] font-semibold shrink-0">
                      Report
                    </span>
                  ) : (
                    <ArrowRight className="w-3.5 h-3.5 text-[#888888] shrink-0" />
                  )}
                </div>
              );
            })
          ) : (
            <div className="py-8 text-center text-xs text-[#545454]">
              {loading ? 'Searching reports...' : 'No commands or reports found.'}
            </div>
          )}
        </div>

        {/* Footer shortcuts */}
        <div className="px-4 py-2 bg-[#F6F6F6] dark:bg-[#000000] border-t border-[#E2E2E2] dark:border-[#262626] flex items-center justify-between text-[11px] text-[#545454]">
          <div className="flex items-center gap-3">
            <span>↑↓ to navigate</span>
            <span>↵ to select</span>
          </div>
          <span>CivicLens Command Center</span>
        </div>
      </div>
    </div>
  );
};

export default CommandPalette;
