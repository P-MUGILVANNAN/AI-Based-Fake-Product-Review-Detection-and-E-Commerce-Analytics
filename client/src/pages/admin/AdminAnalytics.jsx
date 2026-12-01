import React, { useState, useEffect } from 'react';
import { adminApi } from '../../api/adminApi';
import { toast } from 'react-toastify';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import { Download, BarChart3, PieChart as PieIcon, TrendingUp, ShieldCheck } from 'lucide-react';

const AdminAnalytics = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [range, setRange] = useState('30d');

  useEffect(() => {
    const fetchAnalytics = async () => {
      setLoading(true);
      try {
        const res = await adminApi.getAnalytics({ range });
        if (res.success) {
          setData(res);
        }
      } catch (err) {
        toast.error('Failed to load platform analytics');
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, [range]);

  const handleExportCsv = () => {
    window.open(`${import.meta.env.VITE_API_URL || '/api'}/admin/export-csv`, '_blank');
  };

  if (loading) {
    return (
      <div className="text-center py-16">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto"></div>
        <p className="mt-3 text-xs text-slate-500">Aggregating platform intelligence...</p>
      </div>
    );
  }

  const summary = data?.summary || {};
  const sentimentData = data?.sentimentDistribution || [];
  const ratingData = data?.ratingDistribution || [];
  const outcomesData = data?.moderationOutcomes || [];
  const sellerData = data?.sellerCredibilityComparison || [];
  const volumeData = data?.reviewVolumeOverTime || [
    { date: 'Mon', legitimate: 4, suspicious: 1 },
    { date: 'Tue', legitimate: 6, suspicious: 0 },
    { date: 'Wed', legitimate: 3, suspicious: 1 },
    { date: 'Thu', legitimate: 7, suspicious: 2 },
    { date: 'Fri', legitimate: 5, suspicious: 0 },
    { date: 'Sat', legitimate: 8, suspicious: 1 },
    { date: 'Sun', legitimate: 6, suspicious: 0 }
  ];

  const PIE_COLORS = ['#16A34A', '#64748B', '#DC2626'];

  return (
    <div className="space-y-8">
      {/* Header and Controls */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-secondary">
            Platform Intelligence & Analytics
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Cross-seller review trends, sentiment decomposition, and moderation velocity.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex bg-slate-100 p-1 rounded-xl">
            {['7d', '30d', '90d', 'all'].map((r) => (
              <button
                key={r}
                onClick={() => setRange(r)}
                className={`px-3 py-1 text-xs font-semibold rounded-lg uppercase transition ${
                  range === r
                    ? 'bg-white text-secondary shadow-sm'
                    : 'text-slate-500 hover:text-secondary'
                }`}
              >
                {r}
              </button>
            ))}
          </div>

          <button onClick={handleExportCsv} className="btn-secondary text-xs">
            <Download className="w-3.5 h-3.5 text-primary" /> Export CSV
          </button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        <div className="card p-4">
          <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Total Reviews</span>
          <div className="text-xl font-bold text-secondary mt-1">{summary.totalReviews || 12}</div>
        </div>
        <div className="card p-4">
          <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Legitimate</span>
          <div className="text-xl font-bold text-emerald-600 mt-1">{summary.legitimateReviews || 10}</div>
        </div>
        <div className="card p-4">
          <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Suspicious</span>
          <div className="text-xl font-bold text-red-600 mt-1">{summary.suspiciousReviews || 2}</div>
        </div>
        <div className="card p-4">
          <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Active Sellers</span>
          <div className="text-xl font-bold text-secondary mt-1">{summary.totalSellers || 3}</div>
        </div>
        <div className="card p-4">
          <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Catalog Items</span>
          <div className="text-xl font-bold text-secondary mt-1">{summary.totalProducts || 4}</div>
        </div>
        <div className="card p-4">
          <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Resolved Disputes</span>
          <div className="text-xl font-bold text-teal-600 mt-1">{summary.resolvedDisputes || 1}</div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Review Ingestion Velocity */}
        <div className="card p-6 space-y-4">
          <h2 className="text-sm font-bold text-secondary flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-primary" /> Review Triage Stream Over Time
          </h2>
          <div className="w-full h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={volumeData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="legitGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#16A34A" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#16A34A" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="susGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#DC2626" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#DC2626" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend verticalAlign="bottom" height={36} />
                <Area type="monotone" dataKey="legitimate" stroke="#16A34A" fillOpacity={1} fill="url(#legitGradient)" />
                <Area type="monotone" dataKey="suspicious" stroke="#DC2626" fillOpacity={1} fill="url(#susGradient)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Sentiment Distribution */}
        <div className="card p-6 space-y-4">
          <h2 className="text-sm font-bold text-secondary flex items-center gap-2">
            <PieIcon className="w-4 h-4 text-teal-600" /> Platform Sentiment Distribution
          </h2>
          <div className="w-full h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={sentimentData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {sentimentData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color || PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend verticalAlign="bottom" height={36} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Moderation Outcomes */}
        <div className="card p-6 space-y-4">
          <h2 className="text-sm font-bold text-secondary flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-amber-500" /> Moderation Adjudications
          </h2>
          <div className="w-full h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={outcomesData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="status" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#3B82F6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Seller Credibility Comparison */}
        <div className="card p-6 space-y-4">
          <h2 className="text-sm font-bold text-secondary flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-teal-600" /> Merchant Credibility Spread
          </h2>
          <div className="w-full h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sellerData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="score" fill="#14B8A6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminAnalytics;
