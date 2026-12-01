import React, { useState, useEffect } from 'react';
import { sellerApi } from '../../api/sellerApi';
import { toast } from 'react-toastify';
import { ShieldCheck, Info, CheckCircle2, AlertTriangle } from 'lucide-react';

const SellerCredibility = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCredibility = async () => {
      setLoading(true);
      try {
        const res = await sellerApi.getSellerCredibility();
        if (res.success) {
          setData(res);
        }
      } catch (err) {
        toast.error('Failed to load seller credibility score');
      } finally {
        setLoading(false);
      }
    };

    fetchCredibility();
  }, []);

  if (loading) {
    return (
      <div className="text-center py-16">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto"></div>
        <p className="mt-3 text-xs text-slate-500">Computing Bayesian credibility index...</p>
      </div>
    );
  }

  const breakdown = data?.scoreBreakdown || {};
  const isSufficient = data?.isCredibilitySufficient;
  const score = data?.credibilityScore;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-secondary">
            Explainable Seller Credibility Index
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            A transparent, multi-factor Bayesian trust metric calculated from transactional integrity and review moderation.
          </p>
        </div>
        <span className="badge-neutral text-xs">
          Algorithm: {data?.scoringVersion || 'v1.0-bayesian'}
        </span>
      </div>

      {/* Main Score Hero Card */}
      <div className="card p-6 sm:p-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-4 text-center md:border-r border-slate-200 md:pr-6">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Current Credibility Score
            </span>
            {isSufficient ? (
              <div className="text-5xl font-extrabold text-secondary mt-2">
                {score}<span className="text-2xl text-slate-400">/100</span>
              </div>
            ) : (
              <div className="mt-3">
                <span className="badge-under-review text-sm py-1.5 px-3">
                  Insufficient Data
                </span>
              </div>
            )}
            <span className="text-[11px] text-slate-400 block mt-2">
              {isSufficient
                ? 'Bayesian smoothing applied across verified feedback'
                : `Requires minimum 5 customer reviews (Current: ${data?.sampleRequirements?.totalReviewsCount || 0})`}
            </span>
          </div>

          <div className="md:col-span-8 space-y-3">
            <h2 className="text-base font-bold text-secondary">Credibility Safeguards</h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              ReviewShield AI does not treat every AI flag as confirmed fraud. Reviews under investigation apply an uncertainty dampener (0.2 factor) rather than a full penalty. Sellers with low sample sizes display "Insufficient Data" to protect new merchants from statistical distortion.
            </p>
            <div className="p-3 bg-blue-50 rounded-lg border border-blue-100 text-blue-900 text-xs flex items-center gap-2">
              <Info className="w-4 h-4 text-primary flex-shrink-0" />
              <span>Multi-Factor Weights: Verified Purchases (25%) • Deceptive Reviews (30%) • Satisfaction (20%) • Dispute Resolution (15%) • Longevity (10%).</span>
            </div>
          </div>
        </div>
      </div>

      {/* 5 Factor Breakdown Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-bold text-xs text-secondary">Verified Purchase Ratio</span>
            <span className="text-xs font-bold text-primary">{breakdown.verifiedPurchaseCoverage?.weight || '25%'}</span>
          </div>
          <div className="text-xl font-bold text-secondary">
            {breakdown.verifiedPurchaseCoverage?.ratio ? `${Math.round(breakdown.verifiedPurchaseCoverage.ratio * 100)}%` : 'N/A'}
          </div>
          <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
            <div
              className="bg-primary h-2 rounded-full"
              style={{ width: `${(breakdown.verifiedPurchaseCoverage?.ratio || 0) * 100}%` }}
            ></div>
          </div>
          <span className="text-[11px] text-slate-400 block">
            {breakdown.verifiedPurchaseCoverage?.verifiedReviewsCount || 0} of {breakdown.verifiedPurchaseCoverage?.totalReviews || 0} reviews verified
          </span>
        </div>

        <div className="card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-bold text-xs text-secondary">Deceptive Review Factor</span>
            <span className="text-xs font-bold text-red-600">{breakdown.deceptiveReviewFactor?.weight || '30%'}</span>
          </div>
          <div className="text-xl font-bold text-secondary">
            {breakdown.deceptiveReviewFactor?.confirmedDeceptiveCount || 0} Confirmed
          </div>
          <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
            <div
              className="bg-red-500 h-2 rounded-full"
              style={{ width: `${Math.min(100, (breakdown.deceptiveReviewFactor?.confirmedDeceptiveCount || 0) * 25)}%` }}
            ></div>
          </div>
          <span className="text-[11px] text-slate-400 block">
            {breakdown.deceptiveReviewFactor?.underReviewCount || 0} currently under administrative triage
          </span>
        </div>

        <div className="card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-bold text-xs text-secondary">Customer Satisfaction</span>
            <span className="text-xs font-bold text-teal-600">{breakdown.customerSatisfaction?.weight || '20%'}</span>
          </div>
          <div className="text-xl font-bold text-secondary">
            {breakdown.customerSatisfaction?.rawAverageRating ? `${breakdown.customerSatisfaction.rawAverageRating.toFixed(1)} / 5.0` : 'N/A'}
          </div>
          <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
            <div
              className="bg-teal-500 h-2 rounded-full"
              style={{ width: `${((breakdown.customerSatisfaction?.rawAverageRating || 0) / 5) * 100}%` }}
            ></div>
          </div>
          <span className="text-[11px] text-slate-400 block">
            Raw average rating across published feedback
          </span>
        </div>
      </div>
    </div>
  );
};

export default SellerCredibility;
