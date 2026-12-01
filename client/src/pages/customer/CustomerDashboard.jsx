import React from 'react';
import useAuth from '../../hooks/useAuth';
import { Link } from 'react-router-dom';
import { ShoppingBag, Star, Clock, CheckCircle2, ChevronRight, User, ShieldCheck } from 'lucide-react';

const CustomerDashboard = () => {
  const { user } = useAuth();

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-secondary">Customer Overview</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Welcome back, {user?.name}. Manage your verified reviews and purchase feedback.
          </p>
        </div>
        <Link to="/products" className="btn-accent text-xs">
          <ShoppingBag className="w-4 h-4" /> Browse Catalog
        </Link>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">My Reviews</span>
            <Star className="w-4 h-4 text-primary" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-secondary mt-2">2</div>
          <span className="text-[11px] text-slate-400 mt-1 block">Verified customer feedback</span>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">In Moderation</span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-secondary mt-2">0</div>
          <span className="text-[11px] text-slate-400 mt-1 block">Under automated AI triage</span>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Completed Orders</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-secondary mt-2">3</div>
          <span className="text-[11px] text-slate-400 mt-1 block">Eligible for verified reviews</span>
        </div>
      </div>

      {/* Quick Navigation Card */}
      <div className="card p-6 space-y-4">
        <h2 className="text-base font-bold text-secondary">Quick Actions</h2>
        <div className="divide-y divide-slate-100">
          <Link
            to="/products"
            className="flex items-center justify-between py-3.5 hover:bg-slate-50 px-3 rounded-lg transition"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary-50 text-primary">
                <ShoppingBag className="w-4 h-4" />
              </div>
              <div>
                <div className="font-semibold text-xs text-secondary">Explore Products Catalog</div>
                <div className="text-[11px] text-slate-400">View items, real-time AI sentiment breakdowns, and submit feedback</div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </Link>

          <Link
            to="/customer/my-reviews"
            className="flex items-center justify-between py-3.5 hover:bg-slate-50 px-3 rounded-lg transition"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-teal-50 text-teal-600">
                <Star className="w-4 h-4" />
              </div>
              <div>
                <div className="font-semibold text-xs text-secondary">Manage My Reviews</div>
                <div className="text-[11px] text-slate-400">Edit submitted ratings or check moderation status</div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </Link>

          <Link
            to="/customer/profile"
            className="flex items-center justify-between py-3.5 hover:bg-slate-50 px-3 rounded-lg transition"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-slate-100 text-slate-600">
                <User className="w-4 h-4" />
              </div>
              <div>
                <div className="font-semibold text-xs text-secondary">Account Security & Profile</div>
                <div className="text-[11px] text-slate-400">Update account credentials and phone number</div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default CustomerDashboard;
