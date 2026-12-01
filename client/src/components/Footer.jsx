import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-white border-t border-slate-200 py-8 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
          <div className="text-center md:text-left">
            <div className="flex items-center justify-center md:justify-start gap-2 font-bold text-secondary text-base">
              <ShieldCheck className="w-5 h-5 text-accent" />
              <span>ReviewShield <span className="text-primary">AI</span></span>
            </div>
            <p className="text-slate-500 text-xs mt-1.5 max-w-md">
              AI-Based Fake Product Review Detection and E-Commerce Analytics Platform.
            </p>
          </div>
          <div className="text-center md:text-right space-y-1.5">
            <div className="flex items-center justify-center md:justify-end gap-5 text-xs font-medium text-slate-600">
              <Link to="/" className="hover:text-primary transition">Home</Link>
              <Link to="/products" className="hover:text-primary transition">Products</Link>
              <Link to="/about" className="hover:text-primary transition">Academic Methodology</Link>
            </div>
            <p className="text-slate-400 text-xs">
              Designed as an IEEE-inspired final year research project.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
