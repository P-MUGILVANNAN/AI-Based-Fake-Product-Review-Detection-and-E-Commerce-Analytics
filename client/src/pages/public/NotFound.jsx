import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, Home } from 'lucide-react';

const NotFound = () => {
  return (
    <div className="min-h-[calc(100vh-140px)] flex items-center justify-center px-4 py-12">
      <div className="card w-full max-w-md p-8 text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
          <Compass className="w-8 h-8" />
        </div>

        <h1 className="text-2xl font-bold text-secondary">404 — Page Not Found</h1>

        <p className="text-xs sm:text-sm text-slate-600">
          The page or resource you requested does not exist or has been relocated.
        </p>

        <div className="pt-2">
          <Link to="/" className="btn-primary text-xs inline-flex">
            <Home className="w-3.5 h-3.5" /> Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
