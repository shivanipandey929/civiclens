import React from 'react';
import { Outlet, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getSafeReturnUrl } from '../utils/constants';
import { MapPin } from 'lucide-react';
import AuthBackground from '../components/AuthBackground';

const AuthLayout = () => {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (!loading && isAuthenticated) {
    return <Navigate to={getSafeReturnUrl(location)} replace />;
  }

  return (
    <div className="relative min-h-screen bg-[#F6F6F6] text-[#000000] flex flex-col justify-between selection:bg-[#000000] selection:text-white overflow-hidden">
      {/* Decorative Animated Background Layer */}
      <AuthBackground />

      {/* Top Header Bar: Plain unclickable logo */}
      <header className="relative z-10 w-full px-6 py-5 flex items-center justify-start max-w-7xl mx-auto">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-[#000000] rounded-[8px] flex items-center justify-center text-white shrink-0">
            <MapPin className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold text-base tracking-tight text-[#000000]">CivicLens</span>
        </div>
      </header>

      {/* Main Centered Auth Form Area */}
      <main className="relative z-10 flex-1 flex items-center justify-center p-4 sm:p-6 my-auto">
        <div className="w-full max-w-[440px] auth-card-enter">
          <Outlet />
        </div>
      </main>

      {/* Bottom Copyright */}
      <footer className="relative z-10 w-full py-4 text-center">
        <p className="text-[12px] text-[#545454]">
          &copy; {new Date().getFullYear()} CivicLens. Independent civic tech project.
        </p>
      </footer>
    </div>
  );
};

export default AuthLayout;
