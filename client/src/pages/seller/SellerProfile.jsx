import React, { useState } from 'react';
import useAuth from '../../hooks/useAuth';
import { authApi } from '../../api/authApi';
import { toast } from 'react-toastify';
import { Store, ShieldCheck, Mail, FileText, CheckCircle2 } from 'lucide-react';

const SellerProfile = () => {
  const { user, updateUserState } = useAuth();
  const profile = user?.sellerProfile;

  const [businessName, setBusinessName] = useState(profile?.businessName || '');
  const [description, setDescription] = useState(profile?.description || '');
  const [saving, setSaving] = useState(false);

  const handleUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await authApi.updateProfile({ businessName, description });
      updateUserState({
        ...user,
        sellerProfile: res.user.sellerProfile
      });
      toast.success('Merchant profile updated successfully');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update merchant profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-secondary">Merchant Store Profile</h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Manage your verified business identity, branding, and trust status.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7">
          <div className="card p-6 space-y-5">
            <h2 className="text-base font-bold text-secondary flex items-center gap-2">
              <Store className="w-4 h-4 text-primary" /> Store Configuration
            </h2>

            <form onSubmit={handleUpdate} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Merchant Account Email</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="email"
                    className="input-field pl-9 bg-slate-50 text-slate-500"
                    value={user?.email || ''}
                    disabled
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Store / Brand Name *</label>
                <div className="relative">
                  <Store className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    className="input-field pl-9"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Business Description</label>
                <textarea
                  className="input-field"
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe your catalog offerings, warranty, and customer support standards..."
                ></textarea>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="btn-accent text-xs"
              >
                {saving ? 'Updating...' : 'Update Store Details'}
              </button>
            </form>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="card p-6 space-y-4">
            <h2 className="text-base font-bold text-secondary flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-teal-600" /> Verification & Trust Status
            </h2>

            <div className="space-y-3 text-xs">
              <div>
                <span className="text-slate-400 block mb-1">Administrative Verification</span>
                <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold uppercase ${
                  profile?.verificationStatus === 'approved'
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-amber-50 text-amber-700 border border-amber-200'
                }`}>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {profile?.verificationStatus || 'Pending Approval'}
                </span>
              </div>

              <div>
                <span className="text-slate-400 block mb-1">Credibility Algorithm Version</span>
                <code className="text-slate-700 font-mono bg-slate-100 px-2 py-0.5 rounded text-[11px]">
                  {profile?.scoringVersion || 'v1.0-bayesian'}
                </code>
              </div>

              <p className="text-slate-500 leading-relaxed pt-2 border-t border-slate-100">
                Seller credibility is governed by objective Bayesian analytics across verified transactions, dispute resolutions, and moderated reviews.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SellerProfile;
