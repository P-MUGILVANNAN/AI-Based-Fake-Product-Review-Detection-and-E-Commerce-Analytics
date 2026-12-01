import React from 'react';
import { ShieldCheck, BookOpen, Layers, CheckCircle2, Cpu } from 'lucide-react';

const About = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="card p-6 sm:p-10 space-y-6">
        <div>
          <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-primary-50 text-primary border border-primary-100 mb-3">
            Research Methodology & Architecture
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-secondary">
            Academic Foundation & IEEE Design Principles
          </h1>
          <p className="text-sm text-slate-600 mt-2 leading-relaxed">
            ReviewShield AI is built upon established natural language processing and opinion spam detection literature to combat synthetic and deceptive e-commerce feedback.
          </p>
        </div>

        <hr className="border-slate-100" />

        <div className="space-y-6">
          <div className="space-y-2">
            <h2 className="text-base font-bold text-secondary flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-primary" /> 1. Ground-Truth Dataset Provenance
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Many naive implementations fabricate ground-truth fake review labels randomly or treat low-star reviews as fake. ReviewShield AI adheres strictly to academically verified corpora, utilizing the <strong>Ott et al. Deceptive Opinion Spam Corpus</strong> (Cornell University), which contains gold-standard verified truthful reviews cross-referenced against crowdsourced synthetic deception.
            </p>
          </div>

          <div className="space-y-2">
            <h2 className="text-base font-bold text-secondary flex items-center gap-2">
              <Layers className="w-4 h-4 text-teal-600" /> 2. Decoupled Sentiment vs. Deception Classification
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Sentiment polarity and review authenticity are distinct dimensions. A negative review expressing frustration with a delayed shipment is entirely legitimate, while an ecstatic 5-star review may be an astroturfed bot promotion. Our architecture explicitly separates the <strong>Supervised Deception Classifier (TF-IDF + Calibrated Logistic/SVM)</strong> from the <strong>Sentiment Analysis Engine (VADER Polarity Scoring)</strong>.
            </p>
          </div>

          <div className="space-y-2">
            <h2 className="text-base font-bold text-secondary flex items-center gap-2">
              <Cpu className="w-4 h-4 text-amber-600" /> 3. Explainable Bayesian Credibility Heuristic
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Seller credibility is calculated as an explainable 0-100 composite score based on 5 transparent factors: verified purchase coverage (25%), confirmed deceptive review rate (30%), customer satisfaction (20%), complaint resolution rate (15%), and account longevity (10%). Sellers with fewer than 5 reviews display an explicit "Insufficient Data" warning to avoid misleading low-sample ratings.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;
