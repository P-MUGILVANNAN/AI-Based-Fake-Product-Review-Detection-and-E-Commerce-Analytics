import React from 'react';
import useAuth from '../../hooks/useAuth';
import { Link } from 'react-router-dom';
import { Gauge, Package, MessageSquare, AlertTriangle, ShieldCheck, CheckCircle2 } from 'lucide-react';

const SellerDashboard = () => {
  const { user } = useAuth();
  const profile = user?.sellerProfile;

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-secondary">Merchant Intelligence Portal</h1>
          <div className="flex items-center gap-2 mt-1 text-xs text-slate-500">
            <span>{profile?.businessName || user?.name}</span>
            <span>•</span>
            <span>Verification:</span>
            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
              profile?.verificationStatus === 'approved'
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                : 'bg-amber-50 text-amber-700 border border-amber-200'
            }`}>
              {profile?.verificationStatus || 'Pending'}
            </span>
          </div>
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Credibility Score</span>
            <ShieldCheck className="w-4 h-4 text-primary" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-secondary mt-2">
            {profile?.credibilityScore !== null && profile?.credibilityScore !== undefined ? `${profile?.credibilityScore}/100` : 'N/A'}
          </div>
          <span className="text-[11px] text-slate-400 mt-1 block">
            {profile?.isCredibilitySufficient ? 'Bayesian Heuristic Active' : 'Insufficient Sample (<5)'}
          </span>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Catalog Products</span>
            <Package className="w-4 h-4 text-slate-700" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-secondary mt-2">2</div>
          <span className="text-[11px] text-slate-400 mt-1 block">Active items listed</span>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Customer Reviews</span>
            <MessageSquare className="w-4 h-4 text-teal-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-secondary mt-2">
            {profile?.totalReviewsCount || 5}
          </div>
          <span className="text-[11px] text-slate-400 mt-1 block">All-time feedback volume</span>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Flagged by ML</span>
            <AlertTriangle className="w-4 h-4 text-red-500" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-secondary mt-2 text-red-600">
            {profile?.flaggedReviewsCount || 0}
          </div>
          <span className="text-[11px] text-slate-400 mt-1 block">Under administrative triage</span>
        </div>
      </div>

      {/* Information & Policies */}
      <div className="card p-6 space-y-3">
        <h2 className="text-base font-bold text-secondary flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-teal-600" /> Merchant Trust Governance & Policies
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          As an authorized merchant, you have complete visibility into customer reviews and explainable credibility factors. Sellers cannot delete legitimate reviews or alter algorithmic fraud scores. If you suspect competitor astroturfing or false reporting, you can file an evidentiary dispute through the Seller Dispute module.
        </p>
      </div>
    </div>
  );
};

export default SellerDashboard;
