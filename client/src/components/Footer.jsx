import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-[#000000] text-white py-6 border-t border-[#1F1F1F]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2">
          <div className="w-7 h-7 bg-white rounded-[6px] flex items-center justify-center text-[#000000]">
            <MapPin className="w-4 h-4 text-[#000000]" />
          </div>
          <span className="font-bold text-sm tracking-tight text-white">CivicLens</span>
        </Link>

        {/* 4 Links */}
        <div className="flex items-center gap-6 text-xs text-[#A0A0A0]">
          <Link to="/explore" className="hover:text-white transition-colors">
            Explore
          </Link>
          <Link to="/how-it-works" className="hover:text-white transition-colors">
            How It Works
          </Link>
          <Link to="/about" className="hover:text-white transition-colors">
            About
          </Link>
          <Link to="/contact" className="hover:text-white transition-colors">
            Contact
          </Link>
        </div>

        {/* Copyright */}
        <p className="text-[11px] text-[#777777]">
          &copy; {new Date().getFullYear()} CivicLens. All rights reserved.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
