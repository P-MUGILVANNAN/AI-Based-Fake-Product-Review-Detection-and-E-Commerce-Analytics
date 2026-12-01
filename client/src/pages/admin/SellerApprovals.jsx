import React, { useState, useEffect } from 'react';
import { adminApi } from '../../api/adminApi';
import { toast } from 'react-toastify';
import { CheckCircle2, XCircle, Store, ShieldAlert } from 'lucide-react';

const SellerApprovals = () => {
  const [sellers, setSellers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchSellers = async () => {
    setLoading(true);
    try {
      const res = await adminApi.getSellers();
      if (res.success) {
        setSellers(res.sellers || []);
      }
    } catch (err) {
      toast.error('Failed to load sellers');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSellers();
  }, []);

  const handleStatusChange = async (sellerId, newStatus) => {
    try {
      const res = await adminApi.updateSellerStatus(sellerId, { status: newStatus });
      toast.success(res.message);
      fetchSellers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update status');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-secondary">
          Merchant Verification & Approval
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Approve, monitor, and suspend merchant accounts across the marketplace.
        </p>
      </div>

      <div className="card overflow-hidden">
        {loading ? (
          <div className="text-center py-16">
            <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="mt-3 text-xs text-slate-500">Loading sellers...</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3 font-semibold">Store / Merchant</th>
                  <th className="px-4 py-3 font-semibold">Contact Email</th>
                  <th className="px-4 py-3 font-semibold">Registration No.</th>
                  <th className="px-4 py-3 font-semibold">Credibility</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {sellers.map((s) => (
                  <tr key={s._id} className="hover:bg-slate-50/50 transition">
                    <td className="px-4 py-3">
                      <div className="font-semibold text-secondary">{s.businessName}</div>
                      <span className="text-[11px] text-slate-400">{s.user?.name}</span>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{s.user?.email}</td>
                    <td className="px-4 py-3 font-mono text-[11px] text-slate-500">{s.businessRegistrationNumber || 'N/A'}</td>
                    <td className="px-4 py-3">
                      {s.isCredibilitySufficient ? (
                        <span className="badge-legitimate">{Math.round(s.credibilityScore)}/100</span>
                      ) : (
                        <span className="badge-neutral text-[10px]">Insufficient Data</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        s.verificationStatus === 'approved'
                          ? 'bg-emerald-50 text-emerald-700'
                          : s.verificationStatus === 'suspended'
                          ? 'bg-red-50 text-red-700'
                          : 'bg-amber-50 text-amber-700'
                      }`}>
                        {s.verificationStatus || 'Pending'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {s.verificationStatus !== 'approved' && (
                          <button
                            className="btn-secondary text-[11px] py-1 px-2.5 text-emerald-700 hover:text-emerald-800"
                            onClick={() => handleStatusChange(s._id, 'approved')}
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Approve
                          </button>
                        )}
                        {s.verificationStatus !== 'suspended' && (
                          <button
                            className="btn-secondary text-[11px] py-1 px-2.5 text-red-600 hover:text-red-700"
                            onClick={() => handleStatusChange(s._id, 'suspended')}
                          >
                            <XCircle className="w-3.5 h-3.5 text-red-600" /> Suspend
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default SellerApprovals;
