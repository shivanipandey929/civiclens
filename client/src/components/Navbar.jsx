import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Plus, LayoutDashboard, Menu, X, MapPin } from 'lucide-react';

const Navbar = () => {
  const { isAuthenticated, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Explore Issues', path: '/explore' },
    { name: 'How It Works', path: '/how-it-works' },
    { name: 'About Us', path: '/about' },
    { name: 'Contact', path: '/contact' }
  ];

  return (
    <nav
      className={`bg-white border-b border-[#E2E2E2] sticky top-0 z-40 transition-all duration-200 ${
        scrolled ? 'shadow-xs' : ''
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div
          className={`flex items-center justify-between transition-all duration-200 ${
            scrolled ? 'h-14' : 'h-16'
          }`}
        >
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-[8px] bg-[#000000] flex items-center justify-center text-white shrink-0">
              <MapPin className="w-4 h-4 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-base tracking-tight text-[#000000] leading-none">
                CivicLens
              </span>
              <span className="text-[10px] text-[#545454] font-medium tracking-tight mt-0.5">
                Report • Track • Resolve
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`px-3 py-1.5 rounded-[8px] text-xs font-semibold transition-colors ${
                  isActive(link.path)
                    ? 'bg-[#F3F3F3] text-[#000000]'
                    : 'text-[#545454] hover:text-[#000000] hover:bg-[#F3F3F3]'
                }`}
              >
                {link.name}
              </Link>
            ))}
          </div>

          {/* Right Action CTAs */}
          <div className="hidden md:flex items-center gap-2.5">
            {isAuthenticated ? (
              <Link
                to="/app/dashboard"
                className="inline-flex items-center justify-center gap-1.5 h-[38px] px-4 bg-[#000000] hover:bg-[#1F1F1F] text-white rounded-[8px] font-semibold text-xs transition-colors"
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                <span>Dashboard</span>
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="inline-flex items-center justify-center h-[38px] px-3.5 bg-white border border-[#E2E2E2] hover:bg-[#F3F3F3] text-[#000000] rounded-[8px] font-semibold text-xs transition-colors"
                >
                  Sign In
                </Link>

                <Link
                  to="/report"
                  className="inline-flex items-center gap-1.5 h-[38px] px-4 bg-[#000000] hover:bg-[#1F1F1F] text-white rounded-[8px] font-semibold text-xs transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Report an Issue</span>
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="flex items-center md:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-[8px] text-[#545454] hover:text-[#000000] hover:bg-[#F3F3F3] focus:outline-none"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#E2E2E2] bg-white px-4 pt-3 pb-5 space-y-2 animate-in fade-in">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              onClick={() => setMobileMenuOpen(false)}
              className={`block px-3 py-2 rounded-[8px] text-xs font-semibold ${
                isActive(link.path)
                  ? 'bg-[#F3F3F3] text-[#000000]'
                  : 'text-[#545454] hover:bg-[#F3F3F3] hover:text-[#000000]'
              }`}
            >
              {link.name}
            </Link>
          ))}

          <div className="pt-3 border-t border-[#E2E2E2] space-y-2">
            {isAuthenticated ? (
              <>
                <Link
                  to="/app/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-2 w-full h-[40px] bg-[#000000] text-white font-semibold rounded-[8px] text-xs"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span>Open Dashboard</span>
                </Link>
                <button
                  onClick={() => {
                    handleLogout();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full text-center py-2 text-xs font-semibold text-[#E11900] hover:bg-[#FDECEA] rounded-[8px]"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center h-[40px] bg-white border border-[#E2E2E2] hover:bg-[#F3F3F3] text-[#000000] font-semibold rounded-[8px] text-xs"
                >
                  Sign In
                </Link>
                <Link
                  to="/report"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-1.5 h-[40px] bg-[#000000] text-white font-semibold rounded-[8px] text-xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Report</span>
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
