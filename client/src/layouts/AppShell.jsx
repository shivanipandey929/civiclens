import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useAlert } from '../context/AlertContext';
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
  Search,
  Moon,
  Sun,
  Activity,
  Users,
  Check,
  Home,
  HelpCircle,
  Info,
  Mail,
  BarChart3,
  ListChecks,
  PanelLeftClose,
  PanelLeftOpen,
  MoreVertical,
  LogIn,
  UserPlus
} from 'lucide-react';
import { Avatar } from '../components/ui';
import { CommandPalette } from '../components/CommandPalette';

const SIDEBAR_STORAGE_KEY = 'civiclens_sidebar_collapsed';

const AppShell = () => {
  const { user, isAuthenticated, isAdmin, isField, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const { showAlert } = useAlert();
  const shouldReduceMotion = useReducedMotion();

  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem(SIDEBAR_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [topProfileOpen, setTopProfileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [pendingCount, setPendingCount] = useState(0);

  const navRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const handleLogout = () => {
    setUserMenuOpen(false);
    setTopProfileOpen(false);
    setMobileDrawerOpen(false);
    logout();
    showAlert('Signed out successfully.', 'info');
    navigate('/');
  };

  // Close popovers on route change
  useEffect(() => {
    setMobileDrawerOpen(false);
    setUserMenuOpen(false);
    setTopProfileOpen(false);
    setNotificationsOpen(false);
  }, [location.pathname, location.search]);

  // Global Ctrl+K shortcut for Command Palette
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

  // Fetch notifications and pending report counts when logged in
  const fetchCounts = async () => {
    if (!isAuthenticated) {
      setNotifications([]);
      setUnreadCount(0);
      setPendingCount(0);
      return;
    }

    try {
      const requests = [api.get('/api/notifications').catch(() => null)];

      if (isAdmin) {
        requests.push(api.get('/api/admin/analytics').catch(() => null));
      } else if (isField) {
        requests.push(api.get('/api/admin/reports?limit=50').catch(() => null));
      } else {
        requests.push(api.get('/api/reports/user/my').catch(() => null));
      }

      const [notifRes, countRes] = await Promise.all(requests);

      if (notifRes?.data?.success) {
        setNotifications(notifRes.data.notifications || []);
        setUnreadCount(notifRes.data.unreadCount || 0);
      }

      if (countRes?.data?.success) {
        if (isAdmin) {
          const stats = countRes.data.summary || countRes.data.statistics || {};
          const byStatus = countRes.data.byStatus || [];
          const subCount =
            byStatus.find((s) => s._id === 'Submitted')?.count ||
            stats.submitted ||
            stats.pendingCount ||
            0;
          setPendingCount(subCount);
        } else if (isField) {
          const list = countRes.data.reports || [];
          const active = list.filter(
            (r) => r.status === 'In Progress' || r.status === 'Verified'
          ).length;
          setPendingCount(active);
        } else {
          const my = countRes.data.reports || [];
          const active = my.filter((r) => r.status !== 'Resolved' && r.status !== 'Rejected').length;
          setPendingCount(active);
        }
      }
    } catch {
      // Graceful silent handling
    }
  };

  useEffect(() => {
    fetchCounts();
    if (!isAuthenticated) return;
    const interval = setInterval(fetchCounts, 25000);
    return () => clearInterval(interval);
  }, [isAuthenticated, isAdmin, isField, location.pathname]);

  const handleMarkAsRead = async (id, e) => {
    e?.stopPropagation();
    try {
      const res = await api.patch(`/api/notifications/${id}/read`);
      if (res.data?.success) {
        setNotifications((prev) => prev.map((n) => (n._id === id ? { ...n, read: true } : n)));
        setUnreadCount((prev) => Math.max(prev - 1, 0));
      }
    } catch {
      // Graceful fallback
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
      // Graceful fallback
    }
  };

  // Grouped sidebar navigation items strictly matching Stage 3 specification
  const navGroups = useMemo(() => {
    if (!isAuthenticated) {
      return [
        {
          label: 'Discover',
          items: [
            { label: 'Home', path: '/', icon: Home },
            { label: 'Live Issue Map', path: '/map', icon: MapPin }
          ]
        },
        {
          label: 'Platform',
          items: [
            { label: 'How it Works', path: '/how-it-works', icon: HelpCircle },
            { label: 'About', path: '/about', icon: Info },
            { label: 'Contact', path: '/contact', icon: Mail }
          ]
        }
      ];
    }

    if (isAdmin) {
      return [
        {
          label: 'Operations',
          items: [
            { label: 'Dashboard', path: '/dashboard', icon: ShieldAlert },
            { label: 'Triage Queue', path: '/triage', icon: ListChecks, badge: pendingCount },
            { label: 'Live Issue Map', path: '/map', icon: MapPin },
            { label: 'Users', path: '/users', icon: Users },
            { label: 'Activity', path: '/activity', icon: Activity },
            { label: 'Analytics', path: '/analytics', icon: BarChart3 }
          ]
        },
        {
          label: 'Account',
          items: [
            { label: 'Notifications', path: '/notifications', icon: Bell, badge: unreadCount },
            { label: 'Profile & Settings', path: '/profile', icon: Settings }
          ]
        }
      ];
    }

    if (isField) {
      return [
        {
          label: 'Field Ops',
          items: [
            { label: 'My Jobs', path: '/dashboard', icon: Wrench, badge: pendingCount },
            { label: 'Live Issue Map', path: '/map', icon: MapPin }
          ]
        },
        {
          label: 'Account',
          items: [
            { label: 'Notifications', path: '/notifications', icon: Bell, badge: unreadCount },
            { label: 'Profile & Settings', path: '/profile', icon: Settings }
          ]
        }
      ];
    }

    // Citizen
    return [
      {
        label: 'Workspace',
        items: [
          { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
          { label: 'Report an Issue', path: '/report', icon: PlusCircle },
          { label: 'My Submissions', path: '/my-reports', icon: FileText, badge: pendingCount },
          { label: 'Live Issue Map', path: '/map', icon: MapPin },
          { label: 'Notifications', path: '/notifications', icon: Bell, badge: unreadCount }
        ]
      },
      {
        label: 'Support',
        items: [
          { label: 'How it Works', path: '/how-it-works', icon: HelpCircle },
          { label: 'Help and Contact', path: '/contact', icon: Mail },
          { label: 'Profile & Settings', path: '/profile', icon: Settings }
        ]
      }
    ];
  }, [isAuthenticated, isAdmin, isField, unreadCount, pendingCount]);

  // Mobile bottom tab bar: 4 main items per role
  const mobileTabItems = useMemo(() => {
    if (!isAuthenticated) {
      return [
        { label: 'Home', path: '/', icon: Home },
        { label: 'Map', path: '/map', icon: MapPin },
        { label: 'How it Works', path: '/how-it-works', icon: HelpCircle },
        { label: 'Contact', path: '/contact', icon: Mail }
      ];
    }
    if (isAdmin) {
      return [
        { label: 'Dashboard', path: '/dashboard', icon: ShieldAlert },
        { label: 'Triage', path: '/triage', icon: ListChecks, badge: pendingCount },
        { label: 'Map', path: '/map', icon: MapPin },
        { label: 'Analytics', path: '/analytics', icon: BarChart3 }
      ];
    }
    if (isField) {
      return [
        { label: 'My Jobs', path: '/dashboard', icon: Wrench, badge: pendingCount },
        { label: 'Map', path: '/map', icon: MapPin },
        { label: 'Alerts', path: '/notifications', icon: Bell, badge: unreadCount },
        { label: 'Profile', path: '/profile', icon: Settings }
      ];
    }
    return [
      { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
      { label: 'Report', path: '/report', icon: PlusCircle },
      { label: 'Submissions', path: '/my-reports', icon: FileText },
      { label: 'Map', path: '/map', icon: MapPin }
    ];
  }, [isAuthenticated, isAdmin, isField, unreadCount, pendingCount]);

  const isRouteActive = (path) => {
    if (path === '/') return location.pathname === '/';
    if (path === '/map') return location.pathname === '/map' || location.pathname === '/explore';
    return location.pathname === path || location.pathname.startsWith(`${path}/`);
  };

  // Page Title & Breadcrumb (all parent crumbs are clickable)
  const pageMeta = useMemo(() => {
    const p = location.pathname;
    if (p === '/') return { section: 'Overview', sectionPath: '/', title: 'Home' };
    if (p === '/map' || p === '/explore') return { section: 'GIS Registry', sectionPath: '/map', title: 'Live Issue Map' };
    if (p === '/report') return { section: 'Submission', sectionPath: '/report', title: 'Report an Issue' };
    if (p === '/my-reports') return { section: 'Workspace', sectionPath: '/dashboard', title: 'My Submissions' };
    if (p.startsWith('/reports/')) return { section: 'Registry', sectionPath: '/map', title: 'Report Details' };
    if (p === '/notifications') return { section: 'Account', sectionPath: '/profile', title: 'Notifications' };
    if (p === '/activity') return { section: 'Operations', sectionPath: '/dashboard', title: 'Activity Feed' };
    if (p === '/triage') return { section: 'Operations', sectionPath: '/dashboard', title: 'Triage Queue' };
    if (p === '/users') return { section: 'Operations', sectionPath: '/dashboard', title: 'Users & Roles' };
    if (p === '/analytics') return { section: 'Operations', sectionPath: '/dashboard', title: 'Analytics' };
    if (p === '/profile') return { section: 'Account', sectionPath: '/profile', title: 'Profile & Settings' };
    if (p === '/how-it-works') return { section: 'Guide', sectionPath: '/how-it-works', title: 'How it Works' };
    if (p === '/about') return { section: 'Guide', sectionPath: '/how-it-works', title: 'About CivicLens' };
    if (p === '/contact') return { section: 'Support', sectionPath: '/how-it-works', title: 'Contact' };
    if (p === '/dashboard') {
      if (isAdmin) return { section: 'Operations', sectionPath: '/dashboard', title: 'Admin Dashboard' };
      if (isField) return { section: 'Field Ops', sectionPath: '/dashboard', title: 'My Jobs' };
      return { section: 'Workspace', sectionPath: '/dashboard', title: 'Citizen Dashboard' };
    }
    return { section: 'CivicLens', sectionPath: '/', title: 'Page Not Found' };
  }, [location.pathname, isAdmin, isField]);

  useEffect(() => {
    document.title = `${pageMeta.title} | CivicLens`;
  }, [pageMeta.title]);

  // Keyboard navigation inside sidebar nav
  const handleSidebarKeyDown = (e) => {
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) return;
    const links = Array.from(navRef.current?.querySelectorAll('a[data-sidebar-item="true"]') || []);
    if (links.length === 0) return;

    const currentIdx = links.indexOf(document.activeElement);
    e.preventDefault();

    if (e.key === 'Home') {
      links[0]?.focus();
    } else if (e.key === 'End') {
      links[links.length - 1]?.focus();
    } else if (e.key === 'ArrowDown') {
      const next = currentIdx === -1 ? 0 : (currentIdx + 1) % links.length;
      links[next]?.focus();
    } else if (e.key === 'ArrowUp') {
      const prev = currentIdx <= 0 ? links.length - 1 : currentIdx - 1;
      links[prev]?.focus();
    }
  };

  const renderSidebarContent = (isMobileDrawer = false) => {
    const isRail = !isMobileDrawer && collapsed;

    return (
      <div className="flex flex-col h-full select-none">
        {/* Top Brand Row + Collapse Toggle */}
        <div
          className={`h-16 flex items-center border-b border-[#E2E2E2] dark:border-[#262626] shrink-0 ${
            isRail ? 'justify-center px-2' : 'justify-between px-4'
          }`}
        >
          <Link
            to="/"
            className="flex items-center gap-2.5 min-w-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#276EF1] rounded-[8px]"
            title="CivicLens Home"
          >
            <div className="w-8 h-8 rounded-[8px] bg-[#000000] dark:bg-[#FFFFFF] flex items-center justify-center shrink-0">
              <MapPin className="w-4 h-4 text-white dark:text-black" />
            </div>
            {!isRail && (
              <span className="font-bold text-base tracking-tight text-[#000000] dark:text-[#FFFFFF] truncate">
                CivicLens
              </span>
            )}
          </Link>

          {isMobileDrawer ? (
            <button
              onClick={() => setMobileDrawerOpen(false)}
              className="p-2 rounded-[8px] text-[#545454] hover:text-[#000000] hover:bg-[#F3F3F3] dark:hover:bg-[#1F1F1F] transition-colors cursor-pointer"
              aria-label="Close navigation menu"
            >
              <X className="w-5 h-5" />
            </button>
          ) : (
            !isRail && (
              <button
                onClick={toggleCollapsed}
                className="p-1.5 rounded-[8px] text-[#545454] hover:text-[#000000] dark:text-[#A3A3A3] dark:hover:text-[#FFFFFF] hover:bg-[#F3F3F3] dark:hover:bg-[#1F1F1F] transition-colors cursor-pointer"
                aria-label="Collapse sidebar"
                title="Collapse sidebar"
              >
                <PanelLeftClose className="w-4 h-4" />
              </button>
            )
          )}
        </div>

        {/* Expand button when collapsed */}
        {isRail && (
          <div className="px-3 pt-3 flex justify-center">
            <button
              onClick={toggleCollapsed}
              className="w-10 h-10 flex items-center justify-center rounded-[8px] text-[#545454] hover:text-[#000000] dark:text-[#A3A3A3] dark:hover:text-[#FFFFFF] hover:bg-[#F3F3F3] dark:hover:bg-[#1F1F1F] transition-colors cursor-pointer"
              aria-label="Expand sidebar"
              title="Expand sidebar"
            >
              <PanelLeftOpen className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Primary Report CTA */}
        <div className={`px-3 pt-3 pb-2 shrink-0 ${isRail ? 'flex justify-center' : ''}`}>
          <div className="relative group w-full flex justify-center">
            <Link
              to="/report"
              onClick={() => isMobileDrawer && setMobileDrawerOpen(false)}
              aria-label="Report an Issue"
              className={`${
                isRail ? 'w-10 h-10 justify-center px-0' : 'w-full h-10 px-3.5 justify-center gap-2'
              } inline-flex items-center rounded-[8px] bg-[#000000] hover:bg-[#1F1F1F] dark:bg-[#FFFFFF] dark:hover:bg-[#EAEAEA] text-white dark:text-[#000000] text-[13px] font-semibold transition-all duration-150 active:scale-[0.98]`}
            >
              <PlusCircle className="w-4 h-4 shrink-0" />
              {!isRail && <span>Report an Issue</span>}
            </Link>
            {isRail && (
              <span className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-150 absolute left-full ml-3 top-1/2 -translate-y-1/2 px-2.5 py-1.5 rounded-[6px] bg-[#000000] text-white text-[12px] font-medium whitespace-nowrap z-50 shadow-lg">
                Report an Issue
              </span>
            )}
          </div>
        </div>

        {/* Navigation Groups */}
        <nav
          ref={!isMobileDrawer ? navRef : undefined}
          onKeyDown={handleSidebarKeyDown}
          aria-label="Main navigation"
          className="flex-1 overflow-y-auto overflow-x-visible px-3 py-2 space-y-5"
        >
          {navGroups.map((group) => (
            <div key={group.label} className="space-y-1">
              {!isRail ? (
                <div className="px-3 pb-1 text-[12px] font-bold uppercase tracking-wider text-[#545454] dark:text-[#888888]">
                  {group.label}
                </div>
              ) : (
                <div className="mx-2 my-1 border-t border-[#E2E2E2] dark:border-[#262626]" />
              )}

              {group.items.map((item) => {
                const Icon = item.icon;
                const active = isRouteActive(item.path);

                return (
                  <div key={item.path} className="relative group">
                    <Link
                      to={item.path}
                      data-sidebar-item="true"
                      aria-current={active ? 'page' : undefined}
                      onClick={() => isMobileDrawer && setMobileDrawerOpen(false)}
                      className={`relative flex items-center h-10 rounded-[8px] text-[13px] transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#276EF1] ${
                        isRail ? 'justify-center px-0' : 'justify-between px-3'
                      } ${
                        active
                          ? 'bg-[#F3F3F3] dark:bg-[#1F1F1F] text-[#000000] dark:text-[#FFFFFF] font-bold'
                          : 'text-[#545454] dark:text-[#A3A3A3] font-medium hover:bg-[#F3F3F3] dark:hover:bg-[#1F1F1F] hover:text-[#000000] dark:hover:text-[#FFFFFF]'
                      }`}
                    >
                      {/* 3px Left Active Indicator Bar */}
                      {active && (
                        <span
                          aria-hidden="true"
                          className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r-full bg-[#000000] dark:bg-[#FFFFFF]"
                        />
                      )}

                      <div className={`flex items-center min-w-0 ${isRail ? '' : 'gap-3'}`}>
                        <Icon
                          className={`w-[18px] h-[18px] shrink-0 transition-transform duration-150 ${
                            active
                              ? 'text-[#000000] dark:text-[#FFFFFF]'
                              : 'text-[#545454] dark:text-[#888888] group-hover:text-[#000000] dark:group-hover:text-[#FFFFFF]'
                          }`}
                        />
                        {!isRail && <span className="truncate">{item.label}</span>}
                      </div>

                      {!isRail && item.badge > 0 && (
                        <span className="ml-2 px-2 py-0.5 text-[12px] font-bold rounded-full bg-[#000000] dark:bg-[#FFFFFF] text-white dark:text-[#000000] leading-none">
                          {item.badge > 99 ? '99+' : item.badge}
                        </span>
                      )}

                      {isRail && item.badge > 0 && (
                        <span
                          aria-hidden="true"
                          className="absolute top-1.5 right-2 w-2 h-2 rounded-full bg-[#E11900]"
                        />
                      )}
                    </Link>

                    {/* Tooltip when collapsed */}
                    {isRail && (
                      <span className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-150 absolute left-full ml-3 top-1/2 -translate-y-1/2 px-2.5 py-1.5 rounded-[6px] bg-[#000000] text-white text-[12px] font-medium whitespace-nowrap z-50 shadow-lg flex items-center gap-2">
                        <span>{item.label}</span>
                        {item.badge > 0 && (
                          <span className="px-1.5 py-0.5 rounded-full bg-white text-black text-[12px] font-bold leading-none">
                            {item.badge}
                          </span>
                        )}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Bottom Auth / User Card */}
        <div className="p-3 border-t border-[#E2E2E2] dark:border-[#262626] shrink-0 relative">
          {isAuthenticated ? (
            <>
              {isRail ? (
                <div className="relative group flex justify-center">
                  <button
                    onClick={() => setUserMenuOpen((prev) => !prev)}
                    className="p-1 rounded-[8px] hover:bg-[#F3F3F3] dark:hover:bg-[#1F1F1F] transition-colors cursor-pointer"
                    aria-label="Account menu"
                  >
                    <Avatar name={user?.name || 'User'} size="sm" />
                  </button>
                  <span className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-150 absolute left-full ml-3 top-1/2 -translate-y-1/2 px-2.5 py-1.5 rounded-[6px] bg-[#000000] text-white text-[12px] font-medium whitespace-nowrap z-50 shadow-lg">
                    {user?.name || 'Account'}
                  </span>
                </div>
              ) : (
                <div className="flex items-center gap-2.5 p-2 rounded-[8px] bg-[#F6F6F6] dark:bg-[#1C1C1C] border border-[#E2E2E2] dark:border-[#262626]">
                  <Avatar name={user?.name || 'User'} size="sm" />
                  <div className="min-w-0 flex-1">
                    <div className="text-[13px] font-bold text-[#000000] dark:text-[#FFFFFF] truncate">
                      {user?.name || 'User'}
                    </div>
                    <div className="text-[12px] text-[#545454] dark:text-[#A3A3A3] truncate capitalize">
                      {user?.role === 'field' ? 'Field Officer' : user?.role || 'Citizen'}
                    </div>
                  </div>
                  <button
                    onClick={() => setUserMenuOpen((prev) => !prev)}
                    className="p-1.5 rounded-[6px] text-[#545454] hover:text-[#000000] dark:text-[#A3A3A3] dark:hover:text-[#FFFFFF] hover:bg-[#E2E2E2]/60 dark:hover:bg-[#2A2A2A] transition-colors cursor-pointer"
                    aria-label="Open account options"
                  >
                    <MoreVertical className="w-4 h-4" />
                  </button>
                </div>
              )}

              {userMenuOpen && (
                <div
                  className={`absolute bottom-full mb-2 ${
                    isRail ? 'left-3 w-52' : 'left-3 right-3'
                  } bg-white dark:bg-[#141414] rounded-[12px] border border-[#E2E2E2] dark:border-[#262626] shadow-xl py-1.5 z-50`}
                >
                  <Link
                    to="/profile"
                    onClick={() => setUserMenuOpen(false)}
                    className="flex items-center gap-2.5 px-3.5 py-2 text-[13px] font-medium text-[#000000] dark:text-[#FFFFFF] hover:bg-[#F3F3F3] dark:hover:bg-[#1F1F1F] transition-colors"
                  >
                    <User className="w-4 h-4 text-[#545454]" />
                    <span>Profile & Settings</span>
                  </Link>
                  <button
                    onClick={() => {
                      toggleTheme();
                      setUserMenuOpen(false);
                    }}
                    className="w-full flex items-center justify-between px-3.5 py-2 text-[13px] font-medium text-[#000000] dark:text-[#FFFFFF] hover:bg-[#F3F3F3] dark:hover:bg-[#1F1F1F] transition-colors cursor-pointer text-left"
                  >
                    <span className="flex items-center gap-2.5">
                      {isDark ? (
                        <Sun className="w-4 h-4 text-amber-400" />
                      ) : (
                        <Moon className="w-4 h-4 text-[#545454]" />
                      )}
                      <span>{isDark ? 'Light mode' : 'Dark mode'}</span>
                    </span>
                  </button>
                  <div className="border-t border-[#E2E2E2] dark:border-[#262626] my-1" />
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-3.5 py-2 text-[13px] font-medium text-[#E11900] hover:bg-[#FDECEA] dark:hover:bg-[#2A1212] transition-colors cursor-pointer text-left"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign out</span>
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className={isRail ? 'flex flex-col items-center gap-2' : 'space-y-2'}>
              {isRail ? (
                <>
                  <Link
                    to="/login"
                    title="Sign in"
                    className="w-10 h-10 flex items-center justify-center rounded-[8px] bg-[#F3F3F3] hover:bg-[#E2E2E2] text-[#000000] transition-colors"
                  >
                    <LogIn className="w-4 h-4" />
                  </Link>
                  <Link
                    to="/register"
                    title="Create account"
                    className="w-10 h-10 flex items-center justify-center rounded-[8px] bg-[#000000] hover:bg-[#1F1F1F] text-white transition-colors"
                  >
                    <UserPlus className="w-4 h-4" />
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="w-full h-10 flex items-center justify-center rounded-[8px] bg-[#F3F3F3] hover:bg-[#E2E2E2] text-[#000000] text-[13px] font-semibold transition-colors"
                  >
                    Sign in
                  </Link>
                  <Link
                    to="/register"
                    className="w-full h-10 flex items-center justify-center rounded-[8px] bg-[#000000] hover:bg-[#1F1F1F] dark:bg-[#FFFFFF] dark:hover:bg-[#EAEAEA] text-white dark:text-[#000000] text-[13px] font-semibold transition-colors"
                  >
                    Create account
                  </Link>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#F6F6F6] dark:bg-[#000000] text-[#000000] dark:text-[#FFFFFF] flex">
      <CommandPalette
        isOpen={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
      />

      {/* Desktop Sticky Collapsible Sidebar */}
      <aside
        className={`hidden md:flex flex-col sticky top-0 h-screen shrink-0 bg-white dark:bg-[#141414] border-r border-[#E2E2E2] dark:border-[#262626] transition-[width] duration-150 ease-out z-30 ${
          collapsed ? 'w-[72px]' : 'w-[264px]'
        }`}
      >
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile Drawer Backdrop */}
      {mobileDrawerOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
          onClick={() => setMobileDrawerOpen(false)}
        />
      )}

      {/* Mobile Slide-Over Sidebar Drawer */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-[264px] bg-white dark:bg-[#141414] border-r border-[#E2E2E2] dark:border-[#262626] md:hidden transition-transform duration-150 ease-out ${
          mobileDrawerOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {renderSidebarContent(true)}
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0 pb-16 md:pb-0">
        {/* Slim 64px Top Bar */}
        <header className="h-16 bg-white dark:bg-[#141414] border-b border-[#E2E2E2] dark:border-[#262626] px-4 sm:px-6 flex items-center justify-between sticky top-0 z-20 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileDrawerOpen(true)}
              className="md:hidden p-2 rounded-[8px] text-[#545454] hover:text-[#000000] hover:bg-[#F3F3F3] dark:hover:bg-[#1F1F1F] transition-colors cursor-pointer"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[13px] min-w-0">
              <Link
                to="/"
                className="text-[#545454] dark:text-[#A3A3A3] hover:text-[#000000] dark:hover:text-[#FFFFFF] hover:underline font-medium hidden sm:inline"
              >
                CivicLens
              </Link>
              <span className="text-[#E2E2E2] dark:text-[#333333] hidden sm:inline">/</span>
              <Link
                to={pageMeta.sectionPath}
                className="text-[#545454] dark:text-[#A3A3A3] hover:text-[#000000] dark:hover:text-[#FFFFFF] hover:underline hidden md:inline"
              >
                {pageMeta.section}
              </Link>
              <span className="text-[#E2E2E2] dark:text-[#333333] hidden md:inline">/</span>
              <span className="font-bold text-[#000000] dark:text-[#FFFFFF] truncate">
                {pageMeta.title}
              </span>
            </nav>
          </div>

          {/* Right Utilities: Search Bar, Dark Mode, Notification Bell, Avatar/Sign In */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              onClick={() => setCommandPaletteOpen(true)}
              className="flex items-center gap-2.5 h-10 px-3.5 sm:min-w-[240px] rounded-full bg-[#F3F3F3] dark:bg-[#1C1C1C] text-[#545454] dark:text-[#A3A3A3] hover:text-[#000000] dark:hover:text-[#FFFFFF] hover:bg-[#EAEAEA] dark:hover:bg-[#262626] text-xs font-medium transition-colors cursor-pointer border border-[#E2E2E2]/80 dark:border-[#2E2E2E]"
              aria-label="Search reports and pages"
              title="Search reports or pages"
            >
              <Search className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline truncate">Search reports, streets, pages...</span>
            </button>

            <button
              onClick={toggleTheme}
              className="w-9 h-9 flex items-center justify-center rounded-[8px] text-[#545454] dark:text-[#A3A3A3] hover:text-[#000000] dark:hover:text-[#FFFFFF] hover:bg-[#F3F3F3] dark:hover:bg-[#1F1F1F] transition-colors cursor-pointer"
              aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
              title={isDark ? 'Light mode' : 'Dark mode'}
            >
              {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>

            {isAuthenticated ? (
              <>
                {/* Notification Bell */}
                <div className="relative">
                  <button
                    onClick={() => {
                      setNotificationsOpen((prev) => !prev);
                      setTopProfileOpen(false);
                    }}
                    className="w-9 h-9 flex items-center justify-center rounded-[8px] text-[#545454] dark:text-[#A3A3A3] hover:text-[#000000] dark:hover:text-[#FFFFFF] hover:bg-[#F3F3F3] dark:hover:bg-[#1F1F1F] relative transition-colors cursor-pointer"
                    aria-label="Notifications"
                    title="Notifications"
                  >
                    <Bell className="w-4 h-4" />
                    {unreadCount > 0 && (
                      <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 bg-[#E11900] text-white text-[12px] font-bold rounded-full flex items-center justify-center leading-none">
                        {unreadCount > 9 ? '9+' : unreadCount}
                      </span>
                    )}
                  </button>

                  {notificationsOpen && (
                    <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white dark:bg-[#141414] rounded-[12px] shadow-xl border border-[#E2E2E2] dark:border-[#262626] py-2 z-50">
                      <div className="px-4 py-2 border-b border-[#E2E2E2] dark:border-[#262626] flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-[13px] font-bold text-[#000000] dark:text-[#FFFFFF]">
                            Notifications
                          </span>
                          {unreadCount > 0 && (
                            <span className="px-2 py-0.5 text-[12px] font-bold bg-[#E8F0FE] text-[#276EF1] rounded-full">
                              {unreadCount} new
                            </span>
                          )}
                        </div>
                        {unreadCount > 0 && (
                          <button
                            onClick={handleMarkAllRead}
                            className="text-[12px] font-semibold text-[#276EF1] hover:underline cursor-pointer"
                          >
                            Mark all read
                          </button>
                        )}
                      </div>

                      <div className="divide-y divide-[#E2E2E2] dark:divide-[#262626] max-h-72 overflow-y-auto">
                        {notifications.length === 0 ? (
                          <div className="p-6 text-center text-[13px] text-[#545454] dark:text-[#A3A3A3]">
                            No notifications yet.
                          </div>
                        ) : (
                          notifications.slice(0, 5).map((n) => (
                            <div
                              key={n._id}
                              onClick={() => {
                                if (n.report?._id || n.report) {
                                  navigate(`/reports/${n.report._id || n.report}`);
                                  setNotificationsOpen(false);
                                }
                              }}
                              className={`p-3 transition-colors cursor-pointer ${
                                n.read
                                  ? 'bg-transparent hover:bg-[#F3F3F3] dark:hover:bg-[#1F1F1F]'
                                  : 'bg-[#E8F0FE]/40 dark:bg-[#1B2230] hover:bg-[#E8F0FE]/70'
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0 flex-1">
                                  <p className="text-[13px] font-semibold text-[#000000] dark:text-[#FFFFFF] truncate">
                                    {n.title}
                                  </p>
                                  <p className="text-[12px] text-[#545454] dark:text-[#A3A3A3] mt-0.5 line-clamp-2">
                                    {n.message}
                                  </p>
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

                      <div className="px-3 pt-2 pb-1 border-t border-[#E2E2E2] dark:border-[#262626] text-center">
                        <Link
                          to="/notifications"
                          onClick={() => setNotificationsOpen(false)}
                          className="text-[12px] font-semibold text-[#276EF1] hover:underline"
                        >
                          View all notifications
                        </Link>
                      </div>
                    </div>
                  )}
                </div>

                {/* Top Avatar Menu */}
                <div className="relative">
                  <button
                    onClick={() => {
                      setTopProfileOpen((prev) => !prev);
                      setNotificationsOpen(false);
                    }}
                    className="flex items-center gap-2 p-1 rounded-[8px] hover:bg-[#F3F3F3] dark:hover:bg-[#1F1F1F] transition-colors cursor-pointer"
                    aria-label="Open user menu"
                  >
                    <Avatar name={user?.name || 'User'} size="sm" />
                    <ChevronDown className="w-3.5 h-3.5 text-[#545454] hidden sm:block" />
                  </button>

                  {topProfileOpen && (
                    <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-[#141414] rounded-[12px] shadow-xl border border-[#E2E2E2] dark:border-[#262626] py-1.5 z-50">
                      <div className="px-3.5 py-2 border-b border-[#E2E2E2] dark:border-[#262626]">
                        <p className="text-[13px] font-bold text-[#000000] dark:text-[#FFFFFF] truncate">
                          {user?.name}
                        </p>
                        <p className="text-[12px] text-[#545454] dark:text-[#A3A3A3] truncate">
                          {user?.email}
                        </p>
                      </div>
                      <Link
                        to="/profile"
                        onClick={() => setTopProfileOpen(false)}
                        className="flex items-center gap-2.5 px-3.5 py-2 text-[13px] font-medium text-[#000000] dark:text-[#FFFFFF] hover:bg-[#F3F3F3] dark:hover:bg-[#1F1F1F]"
                      >
                        <User className="w-4 h-4 text-[#545454]" />
                        <span>Profile & Settings</span>
                      </Link>
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 px-3.5 py-2 text-[13px] font-medium text-[#E11900] hover:bg-[#FDECEA] dark:hover:bg-[#2A1212] cursor-pointer text-left"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Sign out</span>
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <Link
                to="/login"
                className="h-9 px-3.5 inline-flex items-center justify-center rounded-[8px] bg-[#000000] hover:bg-[#1F1F1F] dark:bg-[#FFFFFF] dark:hover:bg-[#EAEAEA] text-white dark:text-[#000000] text-[13px] font-semibold transition-colors"
              >
                Sign in
              </Link>
            )}
          </div>
        </header>

        {/* Main Content Area: max 1200px, 24px padding */}
        <main className="flex-1 w-full max-w-[1200px] mx-auto p-6 flex flex-col">
          <div className="flex-1">
            <AnimatePresence mode="wait">
              <motion.div
                key={location.pathname}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={shouldReduceMotion ? undefined : { opacity: 0, y: -4 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
              >
                <Outlet />
              </motion.div>
            </AnimatePresence>
          </div>

          <footer className="mt-10 pt-4 border-t border-[#E2E2E2] dark:border-[#262626] flex items-center justify-between text-[12px] text-[#545454] dark:text-[#888888]">
            <span>CivicLens, independent civic tech project</span>
          </footer>
        </main>
      </div>

      {/* Mobile Bottom 4-Tab Bar */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 bg-white dark:bg-[#141414] border-t border-[#E2E2E2] dark:border-[#262626] z-30 px-2 py-1.5 grid grid-cols-4 gap-1"
      >
        {mobileTabItems.map((item) => {
          const Icon = item.icon;
          const active = isRouteActive(item.path);
          return (
            <Link
              key={item.path}
              to={item.path}
              aria-current={active ? 'page' : undefined}
              className={`flex flex-col items-center justify-center py-1 px-1 rounded-[8px] text-[12px] relative transition-colors ${
                active
                  ? 'text-[#000000] dark:text-[#FFFFFF] font-bold bg-[#F3F3F3] dark:bg-[#1F1F1F]'
                  : 'text-[#545454] dark:text-[#A3A3A3] font-medium'
              }`}
            >
              <Icon className="w-4 h-4 mb-0.5" />
              <span className="truncate max-w-full">{item.label}</span>
              {item.badge > 0 && (
                <span className="absolute top-1 right-3 w-2 h-2 rounded-full bg-[#E11900]" />
              )}
            </Link>
          );
        })}
      </nav>
    </div>
  );
};

export default AppShell;
