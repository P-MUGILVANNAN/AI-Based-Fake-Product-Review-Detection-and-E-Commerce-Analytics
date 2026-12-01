import React, { useState, useEffect } from 'react';
import { adminApi } from '../../api/adminApi';
import { toast } from 'react-toastify';
import { ShieldCheck, RotateCcw, AlertTriangle, CheckCircle2, XCircle, HelpCircle, X } from 'lucide-react';

const ModerationQueue = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal State for Moderation Decision
  const [selectedReview, setSelectedReview] = useState(null);
  const [decision, setDecision] = useState('rejected_deceptive');
  const [reason, setReason] = useState('');
  const [internalNotes, setInternalNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchFlaggedQueue = async () => {
    setLoading(true);
    try {
      const res = await adminApi.getFlaggedReviews();
      if (res.success) {
        setReviews(res.reviews || []);
      }
    } catch (err) {
      toast.error('Failed to load moderation queue');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFlaggedQueue();
  }, []);

  const openDecisionModal = (review, defaultDecision) => {
    setSelectedReview(review);
    setDecision(defaultDecision);
    setReason(
      defaultDecision === 'rejected_deceptive'
        ? 'Confirmed synthetic astroturfing: Superlative exaggeration and promotional spam pattern.'
        : defaultDecision === 'published'
        ? 'Verified authentic customer experience upon manual inspection.'
        : 'Inconclusive signals; preserved for ongoing monitoring.'
    );
    setInternalNotes('');
  };

  const handleModerateSubmit = async (e) => {
    e.preventDefault();
    if (!reason.trim()) {
      toast.warning('Please enter an administrative justification reason.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await adminApi.moderateReview(selectedReview._id, {
        decision,
        reason,
        internalNotes
      });
      toast.success(res.message);
      setSelectedReview(null);
      fetchFlaggedQueue();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to moderate review');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-secondary">
            Human-in-the-Loop Moderation Queue
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Adjudicate reviews flagged by the supervised NLP deception model or reported by customers.
          </p>
        </div>
        <button className="btn-secondary text-xs" onClick={fetchFlaggedQueue}>
          <RotateCcw className="w-3.5 h-3.5" /> Refresh Queue
        </button>
      </div>

      {loading ? (
        <div className="text-center py-16">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="mt-3 text-xs text-slate-500">Loading flagged reviews...</p>
        </div>
      ) : reviews.length === 0 ? (
        <div className="card p-12 text-center bg-white">
          <ShieldCheck className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
          <h3 className="font-bold text-secondary text-base">Moderation Queue is Clear!</h3>
          <p className="text-xs text-slate-500 mt-1">
            All flagged reviews have been adjudicated by administrative audit.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((rev) => {
            const fakeProb = rev.analysis?.fakeProbability;
            const signals = rev.analysis?.signals || [];

            return (
              <div key={rev._id} className="card p-6 space-y-4">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                  <div>
                    <h3 className="font-bold text-sm text-secondary">
                      {rev.product?.title || 'Product'}
                    </h3>
                    <div className="text-xs text-slate-400 mt-0.5">
                      Customer: <span className="font-medium text-slate-700">{rev.customer?.name} ({rev.customer?.email})</span> •{' '}
                      Submitted: {new Date(rev.createdAt).toLocaleDateString()}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {fakeProb !== null && fakeProb !== undefined && (
                      <span className={`badge-${fakeProb > 0.65 ? 'suspicious' : 'under-review'}`}>
                        Risk: {Math.round(fakeProb * 100)}%
                      </span>
                    )}
                    {rev.isVerifiedPurchase ? (
                      <span className="badge-verified">Verified Purchase</span>
                    ) : (
                      <span className="inline-flex px-2 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                        Unverified
                      </span>
                    )}
                  </div>
                </div>

                <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200">
                  <div className="font-semibold text-xs text-secondary mb-1">"{rev.title}"</div>
                  <p className="text-xs text-slate-600 leading-relaxed">{rev.reviewText}</p>
                </div>

                {/* Signals Bar */}
                {signals.length > 0 && (
                  <div className="space-y-1">
                    <span className="text-[11px] font-semibold text-slate-500">AI Detection Signals:</span>
                    <div className="flex flex-wrap gap-1.5">
                      {signals.map((sig, sIdx) => (
                        <span key={sIdx} className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium bg-red-50 text-red-700 border border-red-200">
                          <AlertTriangle className="w-3 h-3 flex-shrink-0" /> {sig}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Decision Actions */}
                <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-end gap-2">
                  <button
                    onClick={() => openDecisionModal(rev, 'published')}
                    className="btn-secondary text-xs text-emerald-700 hover:text-emerald-800"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Approve & Publish
                  </button>
                  <button
                    onClick={() => openDecisionModal(rev, 'inconclusive')}
                    className="btn-secondary text-xs"
                  >
                    <HelpCircle className="w-3.5 h-3.5 text-slate-500" /> Inconclusive
                  </button>
                  <button
                    onClick={() => openDecisionModal(rev, 'rejected_deceptive')}
                    className="btn-danger text-xs"
                  >
                    <XCircle className="w-3.5 h-3.5" /> Reject Deceptive
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Decision Adjudication Modal */}
      {selectedReview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="card w-full max-w-lg p-6 space-y-4 bg-white shadow-2xl animate-in fade-in">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-base text-secondary">
                Adjudicate Flagged Review
              </h3>
              <button
                type="button"
                className="p-1 rounded-lg text-slate-400 hover:text-secondary"
                onClick={() => setSelectedReview(null)}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleModerateSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Administrative Decision *</label>
                <select
                  className="select-field text-xs"
                  value={decision}
                  onChange={(e) => setDecision(e.target.value)}
                >
                  <option value="rejected_deceptive">Reject as Confirmed Deceptive Review</option>
                  <option value="published">Approve as Legitimate Authentic Feedback</option>
                  <option value="inconclusive">Mark as Inconclusive</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Justification Reason *</label>
                <textarea
                  className="input-field"
                  rows="3"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  required
                ></textarea>
                <span className="block text-[11px] text-slate-400 mt-1">
                  Justification is recorded in the immutable audit log and factored into seller credibility.
                </span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Internal Notes (Optional)</label>
                <input
                  type="text"
                  className="input-field"
                  value={internalNotes}
                  onChange={(e) => setInternalNotes(e.target.value)}
                  placeholder="Staff observations or audit reference ID..."
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  className="btn-secondary text-xs"
                  onClick={() => setSelectedReview(null)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-primary text-xs"
                >
                  {submitting ? 'Recording...' : 'Confirm Adjudication'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ModerationQueue;
