import React, { useState, useEffect } from 'react';
import { sellerApi } from '../../api/sellerApi';
import { toast } from 'react-toastify';
import { MessageSquare, Star, ShieldAlert, AlertCircle, X, ShieldCheck, Flag } from 'lucide-react';

const ProductReviews = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  // Dispute Modal State
  const [selectedReview, setSelectedReview] = useState(null);
  const [disputeReason, setDisputeReason] = useState('');
  const [disputeEvidence, setDisputeEvidence] = useState('');
  const [submittingDispute, setSubmittingDispute] = useState(false);

  const fetchReviews = async () => {
    setLoading(true);
    try {
      const res = await sellerApi.getSellerReviews();
      if (res.success) {
        setReviews(res.reviews || []);
      }
    } catch (err) {
      toast.error('Failed to load product reviews');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  const openDisputeModal = (review) => {
    setSelectedReview(review);
    setDisputeReason('Suspected competitor astroturfing or illegitimate claim');
    setDisputeEvidence('');
  };

  const handleDisputeSubmit = async (e) => {
    e.preventDefault();
    if (!disputeEvidence.trim()) {
      toast.warning('Please provide supporting evidence or explanation.');
      return;
    }

    setSubmittingDispute(true);
    try {
      const res = await sellerApi.createDispute({
        reviewId: selectedReview._id,
        reason: disputeReason,
        evidence: disputeEvidence
      });
      toast.success(res.message);
      setSelectedReview(null);
      fetchReviews();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to file dispute');
    } finally {
      setSubmittingDispute(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-secondary">Customer Reviews on Your Catalog</h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Inspect customer feedback, AI triage status, and file evidentiary disputes.
        </p>
      </div>

      <div className="card overflow-hidden">
        {loading ? (
          <div className="text-center py-16">
            <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="mt-3 text-xs text-slate-500">Loading reviews...</p>
          </div>
        ) : reviews.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <MessageSquare className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="font-bold text-secondary text-base">No Customer Reviews Yet</h3>
            <p className="text-xs text-slate-500 mt-1">
              Customer reviews received on your listed products will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3 font-semibold">Product</th>
                  <th className="px-4 py-3 font-semibold">Review</th>
                  <th className="px-4 py-3 font-semibold">Rating</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">AI Triage</th>
                  <th className="px-4 py-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {reviews.map((rev) => (
                  <tr key={rev._id} className="hover:bg-slate-50/50 transition">
                    <td className="px-4 py-3">
                      <div className="font-semibold text-secondary truncate max-w-[180px]">
                        {rev.product?.title || 'Product'}
                      </div>
                      <span className="text-[11px] text-slate-400 font-mono">SKU: {rev.product?.sku}</span>
                    </td>
                    <td className="px-4 py-3 max-w-xs">
                      <div className="font-medium text-slate-800 truncate">{rev.title}</div>
                      <div className="text-[11px] text-slate-500 line-clamp-1">{rev.reviewText}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex text-amber-400">
                        {'★'.repeat(rev.rating)}
                        <span className="text-slate-200">{'★'.repeat(5 - rev.rating)}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        rev.moderationStatus === 'published'
                          ? 'bg-emerald-50 text-emerald-700'
                          : rev.moderationStatus === 'under_review'
                          ? 'bg-amber-50 text-amber-700'
                          : 'bg-red-50 text-red-700'
                      }`}>
                        {rev.moderationStatus?.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {rev.analysis ? (
                        <div className="space-y-0.5">
                          <span className={`inline-flex px-1.5 py-0.5 rounded text-[10px] font-bold ${
                            rev.analysis.predictedLabel === 'legitimate'
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-red-50 text-red-700'
                          }`}>
                            {rev.analysis.predictedLabel}
                          </span>
                          <span className="block text-[10px] text-slate-400">
                            Risk: {Math.round((rev.analysis.fakeProbability || 0) * 100)}%
                          </span>
                        </div>
                      ) : (
                        <span className="text-slate-400 text-[11px]">Pending</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => openDisputeModal(rev)}
                        className="btn-secondary text-[11px] py-1 px-2.5 inline-flex"
                      >
                        <Flag className="w-3 h-3 text-amber-500" /> Dispute
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Dispute Modal */}
      {selectedReview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="card w-full max-w-lg p-6 space-y-4 bg-white shadow-2xl animate-in fade-in">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-base text-secondary flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-amber-500" /> File Evidentiary Dispute
              </h3>
              <button
                onClick={() => setSelectedReview(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-secondary"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleDisputeSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Dispute Basis *</label>
                <input
                  type="text"
                  className="input-field"
                  value={disputeReason}
                  onChange={(e) => setDisputeReason(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Supporting Documentation & Evidence *</label>
                <textarea
                  className="input-field"
                  rows="4"
                  placeholder="Provide tracking receipts, customer correspondence logs, or order timestamps..."
                  value={disputeEvidence}
                  onChange={(e) => setDisputeEvidence(e.target.value)}
                  required
                ></textarea>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setSelectedReview(null)}
                  className="btn-secondary text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingDispute}
                  className="btn-primary text-xs"
                >
                  {submittingDispute ? 'Submitting...' : 'File Formal Dispute'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductReviews;
