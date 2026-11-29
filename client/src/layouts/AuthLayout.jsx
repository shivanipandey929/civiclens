import React from 'react';
import { Outlet, Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const AuthLayout = () => {
  const { isAuthenticated, loading } = useAuth();

  if (!loading && isAuthenticated) {
    return <Navigate to="/app/dashboard" replace />;
  }

  return (
    <div className="min-h-screen bg-[#F6F6F6] text-[#000000] flex flex-col justify-between selection:bg-[#000000] selection:text-white">
      {/* Top Header Bar */}
      <header className="w-full px-6 py-5 flex items-center justify-between max-w-7xl mx-auto">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="w-7 h-7 bg-[#000000] rounded-[6px] flex items-center justify-center text-white">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
          </div>
          <span className="font-bold text-base tracking-tight text-[#000000]">CivicLens</span>
        </Link>
        <Link
          to="/"
          className="text-xs font-semibold text-[#545454] hover:text-[#000000] transition-colors"
        >
          Back to home
        </Link>
      </header>

      {/* Main Centered Auth Form Area */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 my-auto">
        <div className="w-full max-w-[440px]">
          <Outlet />
        </div>
      </main>

      {/* Bottom Copyright */}
      <footer className="w-full py-4 text-center">
        <p className="text-[11px] text-[#545454]">
          &copy; {new Date().getFullYear()} CivicLens. All rights reserved.
        </p>
      </footer>
    </div>
  );
};

export default AuthLayout;
