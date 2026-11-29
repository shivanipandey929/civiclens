import React, { useState, useEffect } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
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
  ArrowLeft
} from 'lucide-react';
import { Avatar, Badge, Button } from '../components/ui';

const DashboardLayout = () => {
  const { user, isAdmin, isField, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => {
    if (path === '/app/dashboard') {
      return location.pathname === '/app/dashboard' || location.pathname === '/app';
    }
    return location.pathname.startsWith(path);
  };

  // Nav items based on role
  const navItems = [
    {
      label: isAdmin
        ? 'Admin Command Center'
        : isField
        ? 'Field Operations'
        : 'Citizen Dashboard',
      path: '/app/dashboard',
      icon: isAdmin ? ShieldAlert : isField ? Wrench : LayoutDashboard,
      show: true
    },
    {
      label: 'Report an Issue',
      path: '/app/report',
      icon: PlusCircle,
      show: !isField
    },
    {
      label: 'My Submissions',
      path: '/app/my-reports',
      icon: FileText,
      show: true
    },
    {
      label: 'Live Issue Map',
      path: '/app/map',
      icon: MapPin,
      show: true
    },
    {
      label: 'Profile & Settings',
      path: '/app/profile',
      icon: Settings,
      show: true
    }
  ];

  const getPageTitle = () => {
    const p = location.pathname;
    if (p.includes('/app/map')) return 'Live Issue Map';
    if (p.includes('/app/report')) return 'Report an Issue';
    if (p.includes('/app/my-reports')) return 'My Submissions';
    if (p.includes('/app/reports/')) return 'Report Details';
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
  }, [location.pathname]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex text-[#0F172A]">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#0F172A]/40 backdrop-blur-xs lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Light Theme Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-[#E2E8F0] flex flex-col transition-transform duration-200 ease-in-out lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header: Logo in sidebar points to /app/dashboard */}
        <div className="h-16 flex items-center justify-between px-6 border-b border-[#E2E8F0]">
          <Link to="/app/dashboard" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-xl bg-[#1D4ED8] flex items-center justify-center text-white shadow-xs group-hover:scale-105 transition-transform shrink-0">
              <MapPin className="w-4 h-4 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="font-extrabold text-lg tracking-tight text-[#0F172A] leading-none">
                CivicLens
              </span>
              <span className="text-[10px] text-[#64748B] font-medium tracking-tight mt-0.5">
                Smart Civic Workspace
              </span>
            </div>
          </Link>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-[#64748B] hover:text-[#0F172A] p-1 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* User Card */}
        <div className="p-4 mx-3 my-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-[12px]">
          <div className="flex items-center gap-3">
            <Avatar name={user?.name || 'Citizen'} size="sm" />
            <div className="min-w-0 flex-1">
              <div className="text-xs font-bold text-[#0F172A] truncate">{user?.name || 'Citizen Account'}</div>
              <div className="text-[11px] text-[#64748B] truncate capitalize">
                {user?.role === 'field' ? 'Field Officer' : user?.role || 'Citizen'}
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 overflow-y-auto px-3 py-2 space-y-1">
          <div className="px-3 pb-2 text-[10px] font-bold tracking-wider text-[#64748B] uppercase">
            Workspace
          </div>
          {navItems
            .filter((item) => item.show)
            .map((item) => {
              const Icon = item.icon;
              const active = isActive(item.path);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-[12px] text-xs font-semibold transition-all ${
                    active
                      ? 'bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE]'
                      : 'text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#0F172A] border border-transparent'
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#1D4ED8]' : 'text-[#64748B]'}`} />
                  <span className="truncate">{item.label}</span>
                </Link>
              );
            })}
        </nav>

        {/* Footer Actions: Back to website link and Sign out */}
        <div className="p-3 border-t border-[#E2E8F0] space-y-1">
          <Link
            to="/"
            className="flex items-center justify-between px-3 py-2 rounded-[12px] text-xs font-medium text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC] transition-colors"
          >
            <span>Back to website</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-[12px] text-xs font-medium text-[#DC2626] hover:bg-[#FEE2E2] transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 pb-16 lg:pb-0">
        {/* Top Header */}
        <header className="h-16 bg-white border-b border-[#E2E8F0] px-4 sm:px-6 lg:px-8 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-[12px] text-[#64748B] hover:bg-[#F8FAFC] focus:outline-none"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-xs">
              <span className="text-[#64748B]">CivicLens</span>
              <span className="text-[#CBD5E1]">/</span>
              <span className="font-bold text-[#0F172A] text-sm">
                {getPageTitle()}
              </span>
            </div>
          </div>

          {/* Right Header Utilities: Quick New Report (hidden on /app/report and /app/dashboard), Notifications & Profile */}
          <div className="flex items-center gap-3">
            {location.pathname !== '/app/report' && location.pathname !== '/app/dashboard' && location.pathname !== '/app' && (
              <Link
                to="/app/report"
                className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-xs font-semibold rounded-[12px] transition-colors shadow-xs"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>New Report</span>
              </Link>
            )}

            {/* Notification Bell */}
            <div className="relative">
              <button
                onClick={() => setNotificationsOpen(!notificationsOpen)}
                className="p-2 rounded-[12px] text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC] relative transition-colors cursor-pointer"
                title="Notifications"
              >
                <Bell className="w-5 h-5" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#16A34A] rounded-full ring-2 ring-white"></span>
              </button>

              {notificationsOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-[16px] shadow-lg border border-[#E2E8F0] py-2 z-50 animate-in zoom-in-95 duration-100">
                  <div className="px-4 py-2 border-b border-[#E2E8F0] flex items-center justify-between">
                    <span className="text-xs font-bold text-[#0F172A]">Notifications</span>
                    <Badge variant="resolved" size="sm">System Live</Badge>
                  </div>
                  <div className="divide-y divide-[#E2E8F0] max-h-64 overflow-y-auto">
                    <div className="p-3 hover:bg-[#F8FAFC] transition-colors">
                      <div className="flex items-start gap-2.5">
                        <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
                        <div>
                          <p className="text-xs font-semibold text-[#0F172A]">Connected to Municipal Core</p>
                          <p className="text-[11px] text-[#64748B] mt-0.5">Real-time triage and resolution engine active.</p>
                          <span className="text-[10px] text-[#94A3B8] mt-1 block">Just now</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* User Profile Dropdown */}
            <div className="relative">
              <button
                onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                className="flex items-center gap-2.5 p-1.5 rounded-[12px] hover:bg-[#F8FAFC] transition-colors text-left cursor-pointer"
              >
                <Avatar name={user?.name || 'Account'} size="sm" />
                <div className="hidden md:block">
                  <div className="text-xs font-bold text-[#0F172A] leading-tight truncate max-w-[120px]">
                    {user?.name || 'Account'}
                  </div>
                  <div className="text-[10px] text-[#64748B] leading-tight capitalize">
                    {user?.role || 'Citizen'}
                  </div>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-[#64748B] hidden sm:block" />
              </button>

              {profileDropdownOpen && (
                <div className="absolute right-0 mt-2 w-52 bg-white rounded-[16px] shadow-lg border border-[#E2E8F0] py-1.5 z-50 animate-in zoom-in-95 duration-100">
                  <div className="px-3.5 py-2 border-b border-[#E2E8F0]">
                    <p className="text-xs font-bold text-[#0F172A] truncate">{user?.name}</p>
                    <p className="text-[11px] text-[#64748B] truncate">{user?.email}</p>
                  </div>
                  <Link
                    to="/app/profile"
                    onClick={() => setProfileDropdownOpen(false)}
                    className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-[#0F172A] hover:bg-[#F8FAFC] transition-colors"
                  >
                    <User className="w-3.5 h-3.5 text-[#64748B]" />
                    <span>My Profile</span>
                  </Link>
                  <Link
                    to="/app/my-reports"
                    onClick={() => setProfileDropdownOpen(false)}
                    className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-[#0F172A] hover:bg-[#F8FAFC] transition-colors"
                  >
                    <FileText className="w-3.5 h-3.5 text-[#64748B]" />
                    <span>My Submissions</span>
                  </Link>
                  <div className="border-t border-[#E2E8F0] my-1" />
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-[#DC2626] hover:bg-[#FEE2E2] transition-colors cursor-pointer"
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
      <div className="lg:hidden fixed bottom-0 inset-x-0 bg-white border-t border-[#E2E8F0] z-40 px-2 py-1.5 flex items-center justify-around shadow-lg">
        {navItems
          .filter((item) => ['/app/dashboard', '/app/report', '/app/my-reports', '/app/map'].includes(item.path))
          .map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex flex-col items-center py-1 px-3 rounded-[12px] text-[10px] font-semibold transition-colors ${
                  active ? 'text-[#1D4ED8]' : 'text-[#64748B]'
                }`}
              >
                <Icon className={`w-5 h-5 mb-0.5 ${active ? 'text-[#1D4ED8]' : 'text-[#64748B]'}`} />
                <span>{item.label.split(' ')[0]}</span>
              </Link>
            );
          })}
      </div>
    </div>
  );
};

export default DashboardLayout;
