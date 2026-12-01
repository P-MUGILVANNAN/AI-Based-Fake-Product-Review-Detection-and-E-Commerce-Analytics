import React, { useState, useEffect } from 'react';
import { sellerApi } from '../../api/sellerApi';
import { toast } from 'react-toastify';
import {
  BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import { PieChart as PieIcon, BarChart3 } from 'lucide-react';

const SellerAnalytics = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSellerData = async () => {
      setLoading(true);
      try {
        const res = await sellerApi.getAnalytics();
        if (res.success) {
          setData(res);
        }
      } catch (err) {
        toast.error('Failed to load merchant analytics');
      } finally {
        setLoading(false);
      }
    };

    fetchSellerData();
  }, []);

  if (loading) {
    return (
      <div className="text-center py-16">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto"></div>
        <p className="mt-3 text-xs text-slate-500">Loading merchant analytics...</p>
      </div>
    );
  }

  const sentimentData = data?.sentimentDistribution || [];
  const ratingData = data?.ratingDistribution || [];
  const PIE_COLORS = ['#16A34A', '#64748B', '#DC2626'];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-secondary">
          Catalog Sentiment & Rating Analytics
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Customer feedback trends isolated to your store's products.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Sentiment Donut Chart */}
        <div className="card p-6 space-y-4">
          <h2 className="text-sm font-bold text-secondary flex items-center gap-2">
            <PieIcon className="w-4 h-4 text-teal-600" /> Customer Sentiment Breakdown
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
          <span className="block text-center text-xs text-slate-400">
            NLP VADER classification of published customer feedback
          </span>
        </div>

        {/* Rating Distribution Bar Chart */}
        <div className="card p-6 space-y-4">
          <h2 className="text-sm font-bold text-secondary flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-primary" /> Star Rating Spread
          </h2>
          <div className="w-full h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ratingData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="stars" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#2563EB" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <span className="block text-center text-xs text-slate-400">
            Volume of verified reviews across star scores (1 to 5)
          </span>
        </div>
      </div>
    </div>
  );
};

export default SellerAnalytics;
