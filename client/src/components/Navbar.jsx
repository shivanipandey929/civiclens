import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { MapPin, Plus, LayoutDashboard, LogOut, Menu, X, User } from 'lucide-react';

const Navbar = () => {
  const { user, isAuthenticated, isAdmin, isField, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Explore Issues', path: '/explore' },
    { name: 'How It Works', path: '/how-it-works' },
    { name: 'About Us', path: '/about' },
    { name: 'Contact', path: '/contact' }
  ];

  return (
    <nav className="bg-white border-b border-[#E2E8F0] sticky top-0 z-40 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-18">
          {/* Brand Logo matching reference screenshot */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-xl bg-[#0F2A5C] flex items-center justify-center text-white shadow-xs group-hover:scale-105 transition-transform shrink-0">
              <MapPin className="w-5 h-5 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="font-extrabold text-xl tracking-tight text-[#0F2A5C] leading-none">
                CivicLens
              </span>
              <span className="text-[10px] text-slate-500 font-medium tracking-tight mt-0.5">
                Report • Track • Resolve
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center gap-1.5">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                  isActive(link.path)
                    ? 'bg-[#EAF2FF] text-[#1D4ED8] font-semibold'
                    : 'text-[#475569] hover:text-[#0F2A5C] hover:bg-slate-50'
                }`}
              >
                {link.name}
              </Link>
            ))}
          </div>

          {/* Right Action CTAs */}
          <div className="hidden md:flex items-center gap-3">
            {isAuthenticated ? (
              <Link
                to="/app/dashboard"
                className="inline-flex items-center justify-center gap-1.5 h-10 px-5 bg-[#1D4ED8] hover:bg-[#1E40AF] text-white rounded-[12px] font-semibold text-xs transition-colors shadow-2xs"
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                <span>Dashboard</span>
              </Link>
            ) : (
              <>
                <Link
                  to="/report"
                  className="inline-flex items-center gap-1.5 h-10 px-4 border border-[#1D4ED8] text-[#1D4ED8] bg-white hover:bg-[#EFF6FF] rounded-[12px] font-semibold text-xs transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>Report an Issue</span>
                </Link>

                <Link
                  to="/login"
                  className="inline-flex items-center justify-center h-10 px-5 bg-[#1D4ED8] hover:bg-[#1E40AF] text-white rounded-[12px] font-semibold text-xs transition-colors shadow-2xs"
                >
                  Sign In
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="flex items-center md:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-slate-600 hover:text-[#0F2A5C] hover:bg-slate-100 focus:outline-none"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-6 space-y-2">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              onClick={() => setMobileMenuOpen(false)}
              className={`block px-3 py-2 rounded-lg text-sm font-medium ${
                isActive(link.path)
                  ? 'bg-[#EAF2FF] text-[#1D4ED8] font-semibold'
                  : 'text-[#475569] hover:bg-slate-50'
              }`}
            >
              {link.name}
            </Link>
          ))}

          <div className="pt-3 border-t border-slate-100 flex flex-col gap-2">
            {isAuthenticated ? (
              <>
                <Link
                  to="/app/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center h-10 flex items-center justify-center rounded-[12px] bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-semibold text-xs"
                >
                  Dashboard
                </Link>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    handleLogout();
                  }}
                  className="w-full text-center h-10 flex items-center justify-center rounded-[12px] border border-[#E2E8F0] text-slate-600 font-semibold text-xs hover:bg-slate-50"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/report"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center h-10 flex items-center justify-center rounded-[12px] border border-[#1D4ED8] text-[#1D4ED8] bg-white font-semibold text-xs"
                >
                  Report an Issue
                </Link>
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center h-10 flex items-center justify-center rounded-[12px] bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-semibold text-xs"
                >
                  Sign In
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
