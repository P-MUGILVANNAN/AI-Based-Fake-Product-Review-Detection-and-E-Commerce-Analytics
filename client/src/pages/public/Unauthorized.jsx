import React from 'react';
import { Link } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import { ShieldX, Home, LayoutDashboard } from 'lucide-react';

const Unauthorized = () => {
  const { user } = useAuth();

  return (
    <div className="min-h-[calc(100vh-140px)] flex items-center justify-center px-4 py-12">
      <div className="card w-full max-w-md p-8 text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-red-50 text-red-600 flex items-center justify-center mx-auto">
          <ShieldX className="w-8 h-8" />
        </div>

        <h1 className="text-2xl font-bold text-secondary">403 — Access Forbidden</h1>

        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          You do not possess the required role permissions to access this administrative or protected route.
          {user && (
            <span className="block mt-2 font-medium">
              Current account role: <span className="uppercase text-primary font-bold">{user.role}</span>
            </span>
          )}
        </p>

        <div className="flex justify-center gap-3 pt-3">
          <Link to="/" className="btn-secondary text-xs">
            <Home className="w-3.5 h-3.5" /> Return Home
          </Link>
          {user && (
            <Link to={`/${user.role}/dashboard`} className="btn-primary text-xs">
              <LayoutDashboard className="w-3.5 h-3.5" /> Dashboard
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};

export default Unauthorized;
