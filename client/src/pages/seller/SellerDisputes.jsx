import React, { useState, useEffect } from 'react';
import { sellerApi } from '../../api/sellerApi';
import { toast } from 'react-toastify';
import { ShieldCheck, FileText, CheckCircle2 } from 'lucide-react';

const SellerDisputes = () => {
  const [disputes, setDisputes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDisputes = async () => {
      setLoading(true);
      try {
        const res = await sellerApi.getSellerDisputes();
        if (res.success) {
          setDisputes(res.disputes || []);
        }
      } catch (err) {
        toast.error('Failed to load disputes');
      } finally {
        setLoading(false);
      }
    };

    fetchDisputes();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-secondary">
          Evidentiary Disputes & Appeals
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Track the status and adjudications of your filed review disputes.
        </p>
      </div>

      <div className="card overflow-hidden">
        {loading ? (
          <div className="text-center py-16">
            <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="mt-3 text-xs text-slate-500">Loading disputes...</p>
          </div>
        ) : disputes.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <ShieldCheck className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
            <h3 className="font-bold text-secondary text-base">No Active Disputes</h3>
            <p className="text-xs text-slate-500 mt-1">
              You have not filed any review disputes. Any disputed reviews will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3 font-semibold">Product</th>
                  <th className="px-4 py-3 font-semibold">Dispute Reason</th>
                  <th className="px-4 py-3 font-semibold">Evidence Summary</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Filed Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {disputes.map((d) => (
                  <tr key={d._id} className="hover:bg-slate-50/50 transition">
                    <td className="px-4 py-3">
                      <div className="font-semibold text-secondary truncate max-w-[180px]">
                        {d.product?.title || 'Product'}
                      </div>
                      <span className="text-[11px] text-slate-400 font-mono">SKU: {d.product?.sku}</span>
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-800">{d.reason}</td>
                    <td className="px-4 py-3 max-w-xs text-slate-500 truncate" title={d.evidence}>
                      {d.evidence}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        d.status === 'open'
                          ? 'bg-amber-50 text-amber-700'
                          : d.status === 'resolved_overturned'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-slate-100 text-slate-600'
                      }`}>
                        {d.status?.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-400">
                      {new Date(d.createdAt).toLocaleDateString()}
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

export default SellerDisputes;
