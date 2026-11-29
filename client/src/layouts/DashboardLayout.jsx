import React, { useState, useEffect } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import api from '../services/api';
import {
  LayoutDashboard,
  PlusCircle,
  FileText,
  ShieldAlert,
  Wrench,
  MapPin,
  Settings,
  Bell,
  LogOut,
  Menu,
  X,
  ChevronDown,
  User,
  CheckCircle2,
  ExternalLink,
  Search,
  Moon,
  Sun,
  Activity,
  Download,
  Users,
  Check
} from 'lucide-react';
import { Avatar, Badge } from '../components/ui';
import { CommandPalette } from '../components/CommandPalette';

const DashboardLayout = () => {
  const { user, isAdmin, isField, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  // Keyboard shortcut for Command Palette (Ctrl+K or Cmd+K)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Fetch notifications and unread count
  const fetchNotifications = async () => {
    try {
      const res = await api.get('/api/notifications');
      if (res.data?.success) {
        setNotifications(res.data.notifications || []);
        setUnreadCount(res.data.unreadCount || 0);
      }
    } catch {
      // Graceful fallback
    }
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 20000); // Poll every 20s
    return () => clearInterval(interval);
  }, [location.pathname]);

  const handleMarkAsRead = async (id, e) => {
    e?.stopPropagation();
    try {
      const res = await api.patch(`/api/notifications/${id}/read`);
      if (res.data?.success) {
        setNotifications((prev) =>
          prev.map((n) => (n._id === id ? { ...n, read: true } : n))
        );
        setUnreadCount((prev) => Math.max(prev - 1, 0));
      }
    } catch {
      // Graceful error
    }
  };

  const handleMarkAllRead = async () => {
    try {
      const res = await api.patch('/api/notifications/read-all');
      if (res.data?.success) {
        setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
        setUnreadCount(0);
      }
    } catch {
      // Graceful error
    }
  };

  const handleExportCSV = async () => {
    try {
      const res = await api.get('/api/admin/reports/export', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'text/csv' }));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `civiclens_reports_${Date.now()}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      console.warn('CSV export error:', err);
    }
  };

  const isActive = (path) => {
    if (path === '/app/dashboard') {
      return (
        (location.pathname === '/app/dashboard' || location.pathname === '/app') &&
        !location.search.includes('tab=')
      );
    }
    if (path.includes('?tab=')) {
      const tabParam = path.split('?tab=')[1];
      return location.pathname === '/app/dashboard' && location.search.includes(`tab=${tabParam}`);
    }
    return location.pathname.startsWith(path);
  };

  // Nav items based strictly on role (Stage 4 requirements)
  const getNavItems = () => {
    if (isAdmin) {
      return [
        { label: 'Admin Command Center', path: '/app/dashboard', icon: ShieldAlert },
        { label: 'Triage Queue', path: '/app/dashboard?tab=triage', icon: LayoutDashboard },
        { label: 'Live Issue Map', path: '/app/map', icon: MapPin },
        { label: 'Users', path: '/app/dashboard?tab=users', icon: Users },
        { label: 'Activity Feed', path: '/app/activity', icon: Activity },
        {
          label: 'Reports Export',
          path: '#export',
          icon: Download,
          onClick: (e) => {
            e.preventDefault();
            handleExportCSV();
          }
        },
        { label: 'Notifications', path: '/app/notifications', icon: Bell, badge: unreadCount },
        { label: 'Profile & Settings', path: '/app/profile', icon: Settings }
      ];
    }

    if (isField) {
      return [
        { label: 'My Jobs', path: '/app/dashboard', icon: Wrench },
        { label: 'Live Issue Map', path: '/app/map', icon: MapPin },
        { label: 'Notifications', path: '/app/notifications', icon: Bell, badge: unreadCount },
        { label: 'Profile & Settings', path: '/app/profile', icon: Settings }
      ];
    }

    // Citizen
    return [
      { label: 'Citizen Dashboard', path: '/app/dashboard', icon: LayoutDashboard },
      { label: 'Report an Issue', path: '/app/report', icon: PlusCircle },
      { label: 'My Submissions', path: '/app/my-reports', icon: FileText },
      { label: 'Live Issue Map', path: '/app/map', icon: MapPin },
      { label: 'Notifications', path: '/app/notifications', icon: Bell, badge: unreadCount },
      { label: 'Profile & Settings', path: '/app/profile', icon: Settings }
    ];
  };

  const navItems = getNavItems();

  const getPageTitle = () => {
    const p = location.pathname;
    if (p.includes('/app/map')) return 'Live Issue Map';
    if (p.includes('/app/report')) return 'Report an Issue';
    if (p.includes('/app/my-reports')) return 'My Submissions';
    if (p.includes('/app/reports/')) return 'Report Details';
    if (p.includes('/app/notifications')) return 'Notifications';
    if (p.includes('/app/activity')) return 'System Activity';
    if (p.includes('/app/profile')) return 'Profile & Settings';
    if (p.includes('/app/dashboard') || p === '/app') {
      if (isAdmin) return 'Admin Command Center';
      if (isField) return 'Field Operations';
      return 'Citizen Dashboard';
    }
    return 'Dashboard';
  };

  useEffect(() => {
    document.title = `${getPageTitle()} | CivicLens`;
  }, [location.pathname, location.search]);

  return (
    <div className="min-h-screen bg-[#F6F6F6] dark:bg-[#000000] flex text-[#000000] dark:text-[#FFFFFF] transition-colors">
      {/* Command Palette Modal */}
      <CommandPalette
        isOpen={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
      />

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 transition-opacity lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Light/Dark Theme Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white dark:bg-[#141414] border-r border-[#E2E2E2] dark:border-[#222222] flex flex-col transition-transform duration-200 ease-in-out lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header: Logo points to /app/dashboard */}
        <div className="h-16 flex items-center justify-between px-6 border-b border-[#E2E2E2] dark:border-[#222222]">
          <Link to="/app/dashboard" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-[8px] bg-[#000000] dark:bg-[#FFFFFF] flex items-center justify-center text-white dark:text-black shrink-0">
              <MapPin className="w-4 h-4 text-white dark:text-black" />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-base tracking-tight text-[#000000] dark:text-[#FFFFFF] leading-none">
                CivicLens
              </span>
              <span className="text-[10px] text-[#545454] dark:text-[#888888] font-medium tracking-tight mt-0.5">
                Smart Civic Workspace
              </span>
            </div>
          </Link>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-[#545454] hover:text-[#000000] p-1 rounded-[6px]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* User Card */}
        <div className="p-3.5 mx-3 my-3 bg-[#F3F3F3] dark:bg-[#1C1C1C] border border-[#E2E2E2] dark:border-[#2A2A2A] rounded-[8px]">
          <div className="flex items-center gap-3">
            <Avatar name={user?.name || 'Citizen'} size="sm" />
            <div className="min-w-0 flex-1">
              <div className="text-xs font-bold text-[#000000] dark:text-[#FFFFFF] truncate">
                {user?.name || 'Citizen Account'}
              </div>
              <div className="text-[11px] text-[#545454] dark:text-[#888888] truncate capitalize">
                {user?.role === 'field' ? 'Field Officer' : user?.role || 'Citizen'}
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 overflow-y-auto px-3 py-2 space-y-1">
          <div className="px-3 pb-2 text-[10px] font-bold tracking-wider text-[#545454] dark:text-[#888888] uppercase">
            Workspace
          </div>
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);

            if (item.onClick) {
              return (
                <button
                  key={item.label}
                  onClick={(e) => {
                    item.onClick(e);
                    setSidebarOpen(false);
                  }}
                  className="w-full flex items-center justify-between px-3 py-2.5 rounded-[8px] text-xs font-semibold text-[#545454] dark:text-[#A0A0A0] hover:bg-[#F3F3F3] dark:hover:bg-[#202020] hover:text-[#000000] dark:hover:text-[#FFFFFF] transition-all cursor-pointer text-left"
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-4 h-4 shrink-0 text-[#545454] dark:text-[#888888]" />
                    <span className="truncate">{item.label}</span>
                  </div>
                </button>
              );
            }

            return (
              <Link
                key={item.path + item.label}
                to={item.path}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center justify-between px-3 py-2.5 rounded-[8px] text-xs font-semibold transition-all ${
                  active
                    ? 'bg-[#F3F3F3] dark:bg-[#202020] text-[#000000] dark:text-[#FFFFFF] font-bold'
                    : 'text-[#545454] dark:text-[#A0A0A0] hover:bg-[#F3F3F3] dark:hover:bg-[#202020] hover:text-[#000000] dark:hover:text-[#FFFFFF]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      active ? 'text-[#000000] dark:text-[#FFFFFF]' : 'text-[#545454] dark:text-[#888888]'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </div>
                {item.badge > 0 && (
                  <span className="ml-2 px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-[#E11900] text-white">
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Footer Actions: Back to website link and Sign out */}
        <div className="p-3 border-t border-[#E2E2E2] dark:border-[#222222] space-y-1">
          <Link
            to="/"
            className="flex items-center justify-between px-3 py-2 rounded-[8px] text-xs font-medium text-[#545454] dark:text-[#888888] hover:text-[#000000] dark:hover:text-[#FFFFFF] hover:bg-[#F3F3F3] dark:hover:bg-[#202020] transition-colors"
          >
            <span>Back to website</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-[8px] text-xs font-medium text-[#E11900] hover:bg-[#FDECEA] dark:hover:bg-[#331111] transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 pb-16 lg:pb-0">
        {/* Top Header */}
        <header className="h-16 bg-white dark:bg-[#141414] border-b border-[#E2E2E2] dark:border-[#222222] px-4 sm:px-6 lg:px-8 flex items-center justify-between sticky top-0 z-30 transition-colors">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-[8px] text-[#545454] dark:text-[#888888] hover:bg-[#F3F3F3] dark:hover:bg-[#202020] focus:outline-none"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-xs">
              <span className="text-[#545454] dark:text-[#888888]">CivicLens</span>
              <span className="text-[#E2E2E2] dark:text-[#333333]">/</span>
              <span className="font-bold text-[#000000] dark:text-[#FFFFFF] text-sm">
                {getPageTitle()}
              </span>
            </div>
          </div>

          {/* Right Header Utilities */}
          <div className="flex items-center gap-2.5">
            {/* Command Palette Trigger */}
            <button
              onClick={() => setCommandPaletteOpen(true)}
              className="hidden sm:flex items-center gap-2 h-[38px] px-3 rounded-[8px] bg-[#F3F3F3] dark:bg-[#202020] text-[#545454] dark:text-[#888888] hover:text-[#000000] dark:hover:text-[#FFFFFF] text-xs font-medium transition-colors cursor-pointer border border-transparent hover:border-[#E2E2E2] dark:hover:border-[#333333]"
              title="Search and actions (Ctrl+K)"
            >
              <Search className="w-3.5 h-3.5" />
              <span>Search...</span>
              <kbd className="text-[10px] bg-white dark:bg-[#141414] border border-[#E2E2E2] dark:border-[#333333] px-1.5 py-0.5 rounded font-mono text-[#545454] dark:text-[#888888]">
                Ctrl K
              </kbd>
            </button>

            {location.pathname !== '/app/report' &&
              location.pathname !== '/app/dashboard' &&
              location.pathname !== '/app' && (
                <Link
                  to="/app/report"
                  className="hidden sm:inline-flex items-center gap-1.5 h-[38px] px-3.5 bg-[#000000] hover:bg-[#1F1F1F] dark:bg-[#FFFFFF] dark:hover:bg-[#EEEEEE] text-white dark:text-black text-xs font-semibold rounded-[8px] transition-colors"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  <span>New Report</span>
                </Link>
              )}

            {/* Notification Bell */}
            <div className="relative">
              <button
                onClick={() => setNotificationsOpen(!notificationsOpen)}
                className="p-2 rounded-[8px] text-[#545454] dark:text-[#888888] hover:text-[#000000] dark:hover:text-[#FFFFFF] hover:bg-[#F3F3F3] dark:hover:bg-[#202020] relative transition-colors cursor-pointer"
                title="Notifications"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 bg-[#E11900] text-white text-[10px] font-bold rounded-full flex items-center justify-center ring-2 ring-white dark:ring-[#141414]">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {notificationsOpen && (
                <div className="absolute right-0 mt-2 w-84 bg-white dark:bg-[#141414] rounded-[12px] shadow-lg border border-[#E2E2E2] dark:border-[#222222] py-2 z-50 animate-in fade-in zoom-in-95 duration-100">
                  <div className="px-4 py-2 border-b border-[#E2E2E2] dark:border-[#222222] flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-[#000000] dark:text-[#FFFFFF]">
                        Notifications
                      </span>
                      {unreadCount > 0 && (
                        <span className="px-1.5 py-0.5 text-[10px] font-bold bg-[#E8F0FE] text-[#276EF1] rounded-full">
                          {unreadCount} new
                        </span>
                      )}
                    </div>
                    {unreadCount > 0 && (
                      <button
                        onClick={handleMarkAllRead}
                        className="text-[11px] font-semibold text-[#276EF1] hover:underline cursor-pointer"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>

                  <div className="divide-y divide-[#E2E2E2] dark:divide-[#222222] max-h-72 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <div className="p-6 text-center text-xs text-[#545454] dark:text-[#888888]">
                        No notifications yet.
                      </div>
                    ) : (
                      notifications.slice(0, 5).map((n) => (
                        <div
                          key={n._id}
                          onClick={() => {
                            if (n.report?._id || n.report) {
                              navigate(`/app/reports/${n.report._id || n.report}`);
                              setNotificationsOpen(false);
                            }
                          }}
                          className={`p-3 transition-colors cursor-pointer ${
                            n.read
                              ? 'bg-transparent hover:bg-[#F3F3F3] dark:hover:bg-[#202020]'
                              : 'bg-[#F9FBFF] dark:bg-[#1B2230] hover:bg-[#F0F5FF]'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-semibold text-[#000000] dark:text-[#FFFFFF] truncate">
                                {n.title}
                              </p>
                              <p className="text-[11px] text-[#545454] dark:text-[#A0A0A0] mt-0.5 line-clamp-2 leading-relaxed">
                                {n.message}
                              </p>
                              <span className="text-[10px] text-[#888888] mt-1 block">
                                {new Date(n.createdAt).toLocaleTimeString([], {
                                  hour: '2-digit',
                                  minute: '2-digit'
                                })}
                              </span>
                            </div>
                            {!n.read && (
                              <button
                                onClick={(e) => handleMarkAsRead(n._id, e)}
                                className="p-1 text-[#276EF1] hover:bg-[#E8F0FE] rounded cursor-pointer shrink-0"
                                title="Mark as read"
                              >
                                <Check className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  <div className="px-3 pt-2 pb-1 border-t border-[#E2E2E2] dark:border-[#222222] text-center">
                    <Link
                      to="/app/notifications"
                      onClick={() => setNotificationsOpen(false)}
                      className="text-xs font-semibold text-[#276EF1] hover:underline"
                    >
                      View all notifications →
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* User Profile Dropdown */}
            <div className="relative">
              <button
                onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                className="flex items-center gap-2.5 p-1.5 rounded-[8px] hover:bg-[#F3F3F3] dark:hover:bg-[#202020] transition-colors text-left cursor-pointer"
              >
                <Avatar name={user?.name || 'Account'} size="sm" />
                <div className="hidden md:block">
                  <div className="text-xs font-bold text-[#000000] dark:text-[#FFFFFF] leading-tight truncate max-w-[120px]">
                    {user?.name || 'Account'}
                  </div>
                  <div className="text-[10px] text-[#545454] dark:text-[#888888] leading-tight capitalize">
                    {user?.role === 'field' ? 'Field Officer' : user?.role || 'Citizen'}
                  </div>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-[#545454] dark:text-[#888888] hidden sm:block" />
              </button>

              {profileDropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-[#141414] rounded-[12px] shadow-lg border border-[#E2E2E2] dark:border-[#222222] py-1.5 z-50 animate-in fade-in zoom-in-95 duration-100">
                  <div className="px-3.5 py-2 border-b border-[#E2E2E2] dark:border-[#222222]">
                    <p className="text-xs font-bold text-[#000000] dark:text-[#FFFFFF] truncate">
                      {user?.name}
                    </p>
                    <p className="text-[11px] text-[#545454] dark:text-[#888888] truncate">
                      {user?.email}
                    </p>
                  </div>

                  <Link
                    to="/app/profile"
                    onClick={() => setProfileDropdownOpen(false)}
                    className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-[#000000] dark:text-[#FFFFFF] hover:bg-[#F3F3F3] dark:hover:bg-[#202020] transition-colors"
                  >
                    <User className="w-3.5 h-3.5 text-[#545454] dark:text-[#888888]" />
                    <span>My Profile</span>
                  </Link>

                  <Link
                    to="/app/my-reports"
                    onClick={() => setProfileDropdownOpen(false)}
                    className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-[#000000] dark:text-[#FFFFFF] hover:bg-[#F3F3F3] dark:hover:bg-[#202020] transition-colors"
                  >
                    <FileText className="w-3.5 h-3.5 text-[#545454] dark:text-[#888888]" />
                    <span>My Submissions</span>
                  </Link>

                  {/* Dark Mode Toggle (Stage 3.7) */}
                  <button
                    onClick={() => toggleTheme()}
                    className="w-full flex items-center justify-between px-3.5 py-2 text-xs font-medium text-[#000000] dark:text-[#FFFFFF] hover:bg-[#F3F3F3] dark:hover:bg-[#202020] transition-colors cursor-pointer text-left"
                  >
                    <div className="flex items-center gap-2.5">
                      {isDark ? (
                        <Sun className="w-3.5 h-3.5 text-amber-400" />
                      ) : (
                        <Moon className="w-3.5 h-3.5 text-[#545454]" />
                      )}
                      <span>Dark Theme</span>
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#545454] dark:text-[#888888]">
                      {isDark ? 'On' : 'Off'}
                    </span>
                  </button>

                  <div className="border-t border-[#E2E2E2] dark:border-[#222222] my-1" />

                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-[#E11900] hover:bg-[#FDECEA] dark:hover:bg-[#331111] transition-colors cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Dashboard Content Outlet */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 bg-white dark:bg-[#141414] border-t border-[#E2E2E2] dark:border-[#222222] z-40 px-2 py-1.5 flex items-center justify-around transition-colors">
        {navItems
          .filter((item) =>
            ['/app/dashboard', '/app/report', '/app/my-reports', '/app/map', '/app/notifications'].includes(
              item.path
            )
          )
          .slice(0, 5)
          .map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex flex-col items-center py-1 px-2.5 rounded-[8px] text-[10px] font-semibold transition-colors relative ${
                  active
                    ? 'text-[#000000] dark:text-[#FFFFFF] font-bold'
                    : 'text-[#545454] dark:text-[#888888]'
                }`}
              >
                <Icon
                  className={`w-5 h-5 mb-0.5 ${
                    active ? 'text-[#000000] dark:text-[#FFFFFF]' : 'text-[#545454] dark:text-[#888888]'
                  }`}
                />
                <span>{item.label.split(' ')[0]}</span>
                {item.badge > 0 && (
                  <span className="absolute top-0 right-1 w-2 h-2 rounded-full bg-[#E11900]" />
                )}
              </Link>
            );
          })}
      </div>
    </div>
  );
};

export default DashboardLayout;
