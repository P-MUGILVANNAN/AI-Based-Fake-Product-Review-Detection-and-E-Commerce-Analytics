import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { reviewApi } from '../../api/reviewApi';
import { toast } from 'react-toastify';
import { Star, ShieldCheck, Edit3, Trash2, X, MessageSquare, ShoppingBag } from 'lucide-react';

const MyReviews = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingReview, setEditingReview] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [editForm, setEditForm] = useState({
    rating: 5,
    title: '',
    reviewText: ''
  });

  const fetchMyReviews = async () => {
    setLoading(true);
    try {
      const res = await reviewApi.getMyReviews();
      if (res.success) {
        setReviews(res.reviews || []);
      }
    } catch (err) {
      toast.error('Failed to load your review history');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyReviews();
  }, []);

  const handleOpenEdit = (rev) => {
    setEditingReview(rev);
    setEditForm({
      rating: rev.rating,
      title: rev.title,
      reviewText: rev.reviewText
    });
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editForm.title || !editForm.reviewText) {
      toast.warn('Please fill in title and review content');
      return;
    }

    setSubmitting(true);
    try {
      const res = await reviewApi.updateReview(editingReview._id, editForm);
      if (res.success) {
        toast.success('Review updated! Re-evaluating via AI.');
        setEditingReview(null);
        fetchMyReviews();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update review');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Are you sure you want to delete your review for '${title}'?`)) return;

    try {
      const res = await reviewApi.deleteReview(id);
      if (res.success) {
        toast.success('Review deleted successfully');
        fetchMyReviews();
      }
    } catch (err) {
      toast.error('Failed to delete review');
    }
  };

  const getModerationBadge = (status) => {
    switch (status) {
      case 'published':
        return <span className="badge-legitimate">Published</span>;
      case 'under_review':
        return <span className="badge-under-review">Under Human Review</span>;
      case 'rejected_deceptive':
        return <span className="badge-suspicious">Rejected (Deceptive)</span>;
      case 'inconclusive':
        return <span className="badge-neutral">Inconclusive</span>;
      default:
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">Pending AI Triage</span>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-secondary">My Submitted Reviews</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Track your verified product feedback, edit past ratings, and inspect moderation triage.
          </p>
        </div>
        <Link to="/products" className="btn-accent text-xs">
          <ShoppingBag className="w-4 h-4" /> Write Another Review
        </Link>
      </div>

      {loading ? (
        <div className="text-center py-16">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="mt-3 text-xs text-slate-500">Loading review history...</p>
        </div>
      ) : reviews.length === 0 ? (
        <div className="card p-12 text-center bg-white">
          <MessageSquare className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="font-bold text-secondary text-base">No Reviews Submitted Yet</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            Share your thoughts on purchased products to help other buyers.
          </p>
          <Link to="/products" className="btn-primary text-xs mt-4 inline-flex">
            Browse Products
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((rev) => (
            <div key={rev._id} className="card p-5 space-y-3">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                <div>
                  <h3 className="font-bold text-sm text-secondary">
                    <Link to={`/products/${rev.product?._id}`} className="hover:text-primary transition">
                      {rev.product?.title || 'Product'}
                    </Link>
                  </h3>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="flex text-amber-400 text-xs">
                      {'★'.repeat(rev.rating)}
                      <span className="text-slate-200">{'★'.repeat(5 - rev.rating)}</span>
                    </div>
                    <span className="font-semibold text-xs text-slate-700">{rev.title}</span>
                    {rev.isVerifiedPurchase && (
                      <span className="badge-verified">Verified Purchase</span>
                    )}
                  </div>
                </div>
                <div>{getModerationBadge(rev.moderationStatus)}</div>
              </div>

              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {rev.reviewText}
              </p>

              <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 text-xs text-slate-400">
                <span>Submitted on: {new Date(rev.createdAt).toLocaleDateString()}</span>
                <div className="flex items-center gap-3">
                  {rev.analysis?.fakeProbability !== null && rev.analysis?.fakeProbability !== undefined && (
                    <span className="text-emerald-700 font-medium flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                      Authenticity: {Math.round((1 - rev.analysis.fakeProbability) * 100)}%
                    </span>
                  )}
                  <button
                    onClick={() => handleOpenEdit(rev)}
                    className="inline-flex items-center gap-1 text-primary hover:text-primary-700 font-semibold"
                  >
                    <Edit3 className="w-3.5 h-3.5" /> Edit
                  </button>
                  <button
                    onClick={() => handleDelete(rev._id, rev.product?.title)}
                    className="inline-flex items-center gap-1 text-red-600 hover:text-red-700 font-semibold"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Edit Review Modal */}
      {editingReview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="card w-full max-w-lg p-6 space-y-4 bg-white shadow-2xl animate-in fade-in">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-base text-secondary">Edit Review</h3>
              <button
                onClick={() => setEditingReview(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-secondary"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Rating</label>
                <select
                  className="select-field text-xs"
                  value={editForm.rating}
                  onChange={(e) => setEditForm({ ...editForm, rating: Number(e.target.value) })}
                >
                  <option value={5}>★★★★★ (5 Stars - Excellent)</option>
                  <option value={4}>★★★★☆ (4 Stars - Good)</option>
                  <option value={3}>★★★☆☆ (3 Stars - Average)</option>
                  <option value={2}>★★☆☆☆ (2 Stars - Poor)</option>
                  <option value={1}>★☆☆☆☆ (1 Star - Terrible)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Headline</label>
                <input
                  type="text"
                  className="input-field"
                  value={editForm.title}
                  onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Detailed Review</label>
                <textarea
                  className="input-field"
                  rows="4"
                  value={editForm.reviewText}
                  onChange={(e) => setEditForm({ ...editForm, reviewText: e.target.value })}
                  required
                ></textarea>
                <span className="block text-[11px] text-slate-400 mt-1">
                  Editing content will automatically re-evaluate review veracity via AI.
                </span>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingReview(null)}
                  className="btn-secondary text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-primary text-xs"
                >
                  {submitting ? 'Updating...' : 'Save & Re-Analyze'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyReviews;
