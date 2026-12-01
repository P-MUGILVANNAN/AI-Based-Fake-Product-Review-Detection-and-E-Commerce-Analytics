import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { productApi } from '../../api/productApi';
import { reviewApi } from '../../api/reviewApi';
import useAuth from '../../hooks/useAuth';
import { toast } from 'react-toastify';
import {
  Star,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  Store,
  MessageSquare,
  Sparkles,
  Flag,
  X,
  PieChart,
  ArrowLeft
} from 'lucide-react';

const ProductDetail = () => {
  const { id } = useParams();
  const { user, isAuthenticated } = useAuth();

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reviewsLoading, setReviewsLoading] = useState(true);

  // Review Modal State
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [reviewText, setReviewText] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  // Report Modal State
  const [showReportModal, setShowReportModal] = useState(false);
  const [selectedReviewId, setSelectedReviewId] = useState(null);
  const [reportReason, setReportReason] = useState('fake_promotional');
  const [reportDetails, setReportDetails] = useState('');
  const [submittingReport, setSubmittingReport] = useState(false);

  useEffect(() => {
    const loadProductData = async () => {
      setLoading(true);
      try {
        const res = await productApi.getProductById(id);
        if (res.success) {
          setProduct(res.product);
        }
      } catch (err) {
        toast.error('Failed to load product details');
      } finally {
        setLoading(false);
      }
    };

    const loadReviews = async () => {
      setReviewsLoading(true);
      try {
        const res = await reviewApi.getProductReviews(id);
        if (res.success) {
          setReviews(res.reviews || []);
        }
      } catch (err) {
        console.error('Failed to load reviews:', err);
      } finally {
        setReviewsLoading(false);
      }
    };

    loadProductData();
    loadReviews();
  }, [id]);

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    setSubmittingReview(true);
    try {
      const res = await reviewApi.submitReview(id, { rating, title, reviewText });
      toast.success(res.message);
      setShowReviewModal(false);
      setTitle('');
      setReviewText('');
      const updatedReviews = await reviewApi.getProductReviews(id);
      if (updatedReviews.success) setReviews(updatedReviews.reviews || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleOpenReport = (reviewId) => {
    if (!isAuthenticated) {
      toast.info('Please sign in to report suspicious reviews.');
      return;
    }
    setSelectedReviewId(reviewId);
    setShowReportModal(true);
  };

  const handleSubmitReport = async (e) => {
    e.preventDefault();
    setSubmittingReport(true);
    try {
      const res = await reviewApi.reportReview(selectedReviewId, {
        reason: reportReason,
        details: reportDetails
      });
      toast.success(res.message);
      setShowReportModal(false);
      setReportDetails('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit report');
    } finally {
      setSubmittingReport(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto"></div>
        <p className="mt-3 text-xs text-slate-500">Loading product details...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <h2 className="text-xl font-bold text-secondary">Product Not Found</h2>
        <p className="text-xs text-slate-500 mt-2">The requested product could not be located.</p>
        <Link to="/products" className="btn-primary text-xs mt-4 inline-flex">
          <ArrowLeft className="w-4 h-4" /> Return to Catalog
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Breadcrumb Navigation */}
      <div className="flex items-center gap-2 text-xs text-slate-500">
        <Link to="/products" className="hover:text-primary transition flex items-center gap-1">
          <ArrowLeft className="w-3.5 h-3.5" /> Catalog
        </Link>
        <span>/</span>
        <span className="text-slate-800 font-medium truncate max-w-xs">{product.title}</span>
      </div>

      {/* Main Product Showcase */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-6">
          <div className="aspect-square bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
            <img
              src={product.images?.[0]?.url || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80'}
              alt={product.title}
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold bg-primary-50 text-primary border border-primary-100 mb-2">
              {product.category?.name || 'General'}
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-secondary leading-tight">
              {product.title}
            </h1>
            <div className="text-xs text-slate-400 mt-1 font-mono">SKU: {product.sku}</div>
          </div>

          <div className="flex items-center gap-4 py-3 border-y border-slate-100">
            <div className="flex items-center gap-1.5 text-amber-500">
              <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
              <span className="text-lg font-bold text-secondary">
                {product.averageRating ? product.averageRating.toFixed(1) : '0.0'}
              </span>
            </div>
            <span className="text-xs text-slate-400">•</span>
            <span className="text-xs font-medium text-slate-600">
              {product.totalReviews || 0} Customer Reviews
            </span>
            <span className="text-xs text-slate-400">•</span>
            <span className={`text-xs font-semibold ${product.stock > 0 ? 'text-emerald-600' : 'text-red-600'}`}>
              {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
            </span>
          </div>

          <div className="text-3xl font-extrabold text-secondary">
            ${Number(product.price).toFixed(2)}
          </div>

          <p className="text-sm text-slate-600 leading-relaxed">
            {product.description}
          </p>

          {/* Seller Credibility Banner */}
          <div className="card p-4 bg-slate-50 border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Store className="w-4 h-4 text-slate-600" />
                <span className="text-xs font-bold text-secondary">
                  Sold by {product.sellerProfile?.businessName || product.seller?.name || 'Authorized Merchant'}
                </span>
              </div>
              {product.sellerProfile?.isCredibilitySufficient ? (
                <span className="badge-legitimate text-[11px]">
                  Credibility: {Math.round(product.sellerProfile.credibilityScore)}/100
                </span>
              ) : (
                <span className="badge-under-review text-[11px]">
                  Credibility: Insufficient Data
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-500">
              Merchant evaluated with ReviewShield Bayesian integrity heuristics across confirmed reviews and disputes.
            </p>
          </div>

          {/* Review Submission Action */}
          <div className="pt-2">
            {isAuthenticated ? (
              user.role === 'customer' ? (
                <button
                  onClick={() => setShowReviewModal(true)}
                  className="btn-primary w-full sm:w-auto"
                >
                  <MessageSquare className="w-4 h-4" /> Write a Review
                </button>
              ) : (
                <div className="p-3 bg-amber-50 rounded-lg border border-amber-200 text-amber-800 text-xs">
                  Reviews can only be submitted from Customer accounts. You are signed in as {user.role}.
                </div>
              )
            ) : (
              <div className="p-3 bg-slate-100 rounded-lg border border-slate-200 text-slate-700 text-xs flex items-center justify-between">
                <span>Want to review this product?</span>
                <Link to="/login" className="btn-primary text-xs py-1 px-3">
                  Sign In to Review
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <div className="pt-8 border-t border-slate-200 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-secondary">Verified Customer Feedback</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Filtered through ReviewShield AI triage to suppress promotional astroturfing.
            </p>
          </div>
        </div>

        {reviewsLoading ? (
          <div className="text-center py-10">
            <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="mt-2 text-xs text-slate-400">Loading reviews...</p>
          </div>
        ) : reviews.length === 0 ? (
          <div className="card p-8 text-center bg-slate-50 border-dashed">
            <MessageSquare className="w-8 h-8 text-slate-400 mx-auto mb-2" />
            <h3 className="font-semibold text-sm text-secondary">No Published Reviews Yet</h3>
            <p className="text-xs text-slate-500 mt-1">
              Be the first verified customer to submit a review for this product.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {reviews.map((rev) => (
              <div key={rev._id} className="card p-5 space-y-3">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <div className="flex text-amber-400">
                        {'★'.repeat(rev.rating)}
                        <span className="text-slate-200">{'★'.repeat(5 - rev.rating)}</span>
                      </div>
                      <span className="font-bold text-sm text-secondary">{rev.title}</span>
                      {rev.isVerifiedPurchase && (
                        <span className="badge-verified">Verified Purchase</span>
                      )}
                    </div>
                    <div className="text-xs text-slate-400 mt-0.5">
                      By {rev.customer?.name || 'Verified Buyer'} on {new Date(rev.createdAt).toLocaleDateString()}
                    </div>
                  </div>

                  <button
                    onClick={() => handleOpenReport(rev._id)}
                    className="text-xs text-slate-400 hover:text-red-600 flex items-center gap-1 transition"
                    title="Report suspicious review"
                  >
                    <Flag className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Report</span>
                  </button>
                </div>

                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {rev.reviewText}
                </p>

                {/* AI Detection Insight */}
                {rev.analysis && (
                  <div className="pt-2 border-t border-slate-100 flex items-center gap-3 text-[11px] text-slate-500">
                    <span className="flex items-center gap-1 text-emerald-700">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                      Authenticity Confidence: {Math.round((1 - (rev.analysis.fakeProbability || 0)) * 100)}%
                    </span>
                    {rev.analysis.sentimentLabel && (
                      <span className="text-slate-400">
                        Sentiment: <strong className="capitalize text-slate-700">{rev.analysis.sentimentLabel}</strong>
                      </span>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Review Submission Modal */}
      {showReviewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="card w-full max-w-lg p-6 space-y-5 bg-white shadow-2xl animate-in fade-in">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-base text-secondary">Submit Verified Review</h3>
              <button
                onClick={() => setShowReviewModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-secondary"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitReview} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Rating *</label>
                <select
                  className="select-field text-xs"
                  value={rating}
                  onChange={(e) => setRating(Number(e.target.value))}
                >
                  <option value={5}>★★★★★ (5 Stars - Excellent)</option>
                  <option value={4}>★★★★☆ (4 Stars - Good)</option>
                  <option value={3}>★★★☆☆ (3 Stars - Average)</option>
                  <option value={2}>★★☆☆☆ (2 Stars - Poor)</option>
                  <option value={1}>★☆☆☆☆ (1 Star - Terrible)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Headline *</label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="Summarize your experience..."
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Detailed Review *</label>
                <textarea
                  className="input-field"
                  rows="4"
                  placeholder="Share details regarding build quality, delivery, and authenticity..."
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  required
                ></textarea>
                <span className="block text-[11px] text-slate-400 mt-1">
                  Submitted reviews are analyzed in real-time by the ReviewShield NLP deception triage.
                </span>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowReviewModal(false)}
                  className="btn-secondary text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingReview}
                  className="btn-primary text-xs"
                >
                  {submittingReview ? 'Submitting...' : 'Post Review'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Suspicious Report Modal */}
      {showReportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="card w-full max-w-md p-6 space-y-4 bg-white shadow-2xl animate-in fade-in">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-base text-secondary flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-500" /> Report Suspicious Review
              </h3>
              <button
                onClick={() => setShowReportModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-secondary"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitReport} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Reason for Report *</label>
                <select
                  className="select-field text-xs"
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                >
                  <option value="fake_promotional">Synthetic / Bot Astroturfing</option>
                  <option value="competitor_malicious">Malicious Defamation / Competitor Attack</option>
                  <option value="unverified_claims">Irrelevant / Profane / Policy Violation</option>
                  <option value="other">Other Suspicious Signals</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Additional Observations</label>
                <textarea
                  className="input-field"
                  rows="3"
                  placeholder="Describe suspicious phrases, coordinated patterns, etc..."
                  value={reportDetails}
                  onChange={(e) => setReportDetails(e.target.value)}
                ></textarea>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowReportModal(false)}
                  className="btn-secondary text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingReport}
                  className="btn-danger text-xs"
                >
                  {submittingReport ? 'Reporting...' : 'Submit Report'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductDetail;
