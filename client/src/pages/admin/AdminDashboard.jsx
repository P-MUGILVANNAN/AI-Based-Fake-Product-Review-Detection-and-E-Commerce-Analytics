import React from 'react';
import useAuth from '../../hooks/useAuth';
import { Link } from 'react-router-dom';
import { ShieldAlert, Users, Package, Cpu, ArrowRight, AlertTriangle, CheckCircle2 } from 'lucide-react';

const AdminDashboard = () => {
  const { user } = useAuth();

  return (
    <div className="space-y-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-secondary">
            Administrative Command Center
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            System Security, Deceptive Review Moderation & Model Governance.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-red-50 text-red-700 border border-red-200">
          <ShieldAlert className="w-3.5 h-3.5" /> Admin Privileges Active
        </span>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Flagged Reviews</span>
            <AlertTriangle className="w-4 h-4 text-red-500" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-red-600 mt-2">1</div>
          <span className="text-[11px] text-slate-400 mt-1 block">Awaiting human adjudication</span>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Active Sellers</span>
            <Users className="w-4 h-4 text-primary" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-secondary mt-2">3</div>
          <span className="text-[11px] text-slate-400 mt-1 block">1 pending verification</span>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Registered Products</span>
            <Package className="w-4 h-4 text-slate-700" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-secondary mt-2">4</div>
          <span className="text-[11px] text-slate-400 mt-1 block">Across 3 categories</span>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Active ML Engine</span>
            <Cpu className="w-4 h-4 text-teal-600" />
          </div>
          <div className="text-xl sm:text-2xl font-bold text-teal-700 mt-2">LR-TFIDF v1</div>
          <span className="text-[11px] text-slate-400 mt-1 block">Calibrated Threshold: 0.70</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Recent Items Table */}
        <div className="lg:col-span-8">
          <div className="card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-secondary">High-Priority Moderation Items</h2>
              <span className="badge-under-review text-[11px]">1 Action Needed</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="px-3 py-2.5 font-semibold">Review Excerpt</th>
                    <th className="px-3 py-2.5 font-semibold">Risk Score</th>
                    <th className="px-3 py-2.5 font-semibold">AI Signals</th>
                    <th className="px-3 py-2.5 font-semibold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr>
                    <td className="px-3 py-3">
                      <div className="font-semibold text-secondary truncate max-w-[200px]">
                        AMAZING AMAZING BEST PRODUCT EVER IN LIFE...
                      </div>
                      <span className="text-[11px] text-slate-400">Unverified Purchase</span>
                    </td>
                    <td className="px-3 py-3">
                      <span className="badge-suspicious">89% Suspicious</span>
                    </td>
                    <td className="px-3 py-3 text-red-600 text-[11px]">
                      Promotional punctuation, lexical repetition
                    </td>
                    <td className="px-3 py-3 text-right">
                      <Link to="/admin/moderation" className="btn-secondary text-[11px] py-1 px-2.5 inline-flex">
                        Inspect
                      </Link>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Model Governance Sidebar */}
        <div className="lg:col-span-4">
          <div className="card p-6 space-y-4">
            <h2 className="text-base font-bold text-secondary">Model Governance</h2>
            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
              <div className="font-semibold text-xs text-secondary">Ott et al. Deceptive Corpus</div>
              <div className="text-[11px] text-slate-500">
                Accuracy: <strong className="text-slate-800">88.7%</strong> | ROC-AUC: <strong className="text-slate-800">0.941</strong>
              </div>
              <div className="text-[11px] text-slate-400">
                Gold-standard benchmark corpus for deceptive opinion spam research.
              </div>
            </div>

            <Link
              to="/admin/model-registry"
              className="btn-primary text-xs w-full py-2"
            >
              <Cpu className="w-4 h-4" /> View Model Registry
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
