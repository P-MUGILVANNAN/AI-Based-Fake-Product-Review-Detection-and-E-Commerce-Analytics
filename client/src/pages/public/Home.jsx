import React from 'react';
import { Link } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import {
  ShieldCheck,
  ShoppingBag,
  LayoutDashboard,
  LogIn,
  AlertTriangle,
  Info,
  Sparkles,
  Shield,
  Activity,
  CheckCircle2,
  Lock,
  ArrowRight
} from 'lucide-react';

const Home = () => {
  const { isAuthenticated, user } = useAuth();

  return (
    <div className="space-y-16 pb-16">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800 text-white py-16 sm:py-20 lg:py-24 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 text-center lg:text-left space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold bg-teal-500/10 text-teal-400 border border-teal-500/30">
                <Sparkles className="w-3.5 h-3.5 text-teal-400" />
                <span>IEEE Final-Year Research Project</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-tight">
                ReviewShield <span className="text-teal-400">AI</span>
              </h1>

              <p className="text-base sm:text-lg text-slate-300 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
                Next-generation e-commerce review intelligence platform that unmasks deceptive synthetic reviews using supervised machine learning, calculates explainable seller credibility ratings, and surfaces actionable customer sentiment analytics.
              </p>

              <div className="flex flex-wrap gap-3 justify-center lg:justify-start pt-2">
                <Link
                  to="/products"
                  className="btn-accent px-6 py-3 text-sm font-semibold rounded-xl shadow-lg shadow-teal-500/20"
                >
                  <ShoppingBag className="w-4 h-4" /> Explore Catalog
                </Link>

                {isAuthenticated ? (
                  <Link
                    to={`/${user.role}/dashboard`}
                    className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold rounded-xl bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 transition"
                  >
                    <LayoutDashboard className="w-4 h-4" /> Go to {user.role.toUpperCase()} Workspace
                  </Link>
                ) : (
                  <Link
                    to="/login"
                    className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold rounded-xl bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 transition"
                  >
                    <LogIn className="w-4 h-4" /> Demo Sign In
                  </Link>
                )}
              </div>
            </div>

            {/* Live AI Review Triage Card */}
            <div className="lg:col-span-5">
              <div className="card p-6 shadow-2xl bg-white text-secondary border-slate-200">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <span className="font-bold text-sm text-secondary-900 flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-teal-500" /> Live AI Review Triage
                  </span>
                  <span className="badge-suspicious">Risk: 89% (Flagged)</span>
                </div>

                <div className="p-3.5 bg-slate-50 rounded-xl my-4 border border-slate-200">
                  <p className="text-xs italic text-slate-600 mb-1">
                    "AMAZING AMAZING BEST PRODUCT EVER IN LIFE BUY NOW CLICK AND PURCHASE IMMEDIATELY 100/100 STARS WOW WOW..."
                  </p>
                  <span className="block text-[11px] text-slate-400 text-right">— Unverified Purchase</span>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="font-semibold text-slate-700">Explainable Detection Signals:</div>
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-red-600">
                      <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />
                      <span>Excessive promotional punctuation (multiple exclamation marks)</span>
                    </div>
                    <div className="flex items-center gap-2 text-red-600">
                      <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />
                      <span>High uppercase character density (shouting signature)</span>
                    </div>
                    <div className="flex items-center gap-2 text-amber-600">
                      <Info className="w-3.5 h-3.5 flex-shrink-0" />
                      <span>Extreme lexical repetition & extremity mismatch</span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                  <span>Model: TF-IDF Logistic Regression</span>
                  <span className="badge-under-review">Human Moderation</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3 Pillars Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-secondary">
            Academic Rigor Meets Full-Stack Architecture
          </h2>
          <p className="text-sm text-slate-500 mt-2">
            Three decoupled intelligence layers engineered to combat deceptive opinion spam and astroturfing.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="card p-6 hover:shadow-md transition">
            <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-100 text-primary flex items-center justify-center mb-4">
              <Shield className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-secondary mb-2">Supervised Deception Classifier</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Trained on verified ground-truth corpora using sublinear TF-IDF n-grams with calibrated sigmoid probabilities, preventing arbitrary heuristic thresholds.
            </p>
          </div>

          <div className="card p-6 hover:shadow-md transition">
            <div className="w-12 h-12 rounded-xl bg-teal-50 border border-teal-100 text-teal-600 flex items-center justify-center mb-4">
              <Activity className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-secondary mb-2">Decoupled Sentiment Engine</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Strictly isolates emotional polarity from deception classification. Critical reviews are never penalized as fake simply because they convey negative experiences.
            </p>
          </div>

          <div className="card p-6 hover:shadow-md transition">
            <div className="w-12 h-12 rounded-xl bg-amber-50 border border-amber-100 text-amber-600 flex items-center justify-center mb-4">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-secondary mb-2">5-Factor Credibility Scoring</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Transparent, weighted multi-factor credibility assessment incorporating verified purchase ratios, confirmed deceptive rates, and dispute histories with low-sample guards.
            </p>
          </div>
        </div>
      </section>

      {/* Responsive Call to Action */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-slate-900 rounded-2xl p-8 sm:p-12 text-white flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold">Ready to test review authenticity?</h2>
            <p className="text-sm text-slate-300 mt-1 max-w-xl">
              Log in with demo role credentials to test the admin moderation pipeline, merchant dispute management, and consumer purchase review submissions.
            </p>
          </div>
          <Link to="/login" className="btn-accent px-6 py-3 text-sm font-semibold rounded-xl flex-shrink-0">
            Get Started Now <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Home;
