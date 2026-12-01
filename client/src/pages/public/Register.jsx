import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import { toast } from 'react-toastify';
import { User, Mail, Lock, Store, Phone, FileText, ShieldAlert, AlertCircle } from 'lucide-react';

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [role, setRole] = useState('customer');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [description, setDescription] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);

    try {
      const payload = {
        name,
        email,
        password,
        role,
        ...(role === 'seller' && {
          businessName,
          description,
          contactPhone
        })
      };

      const res = await register(payload);
      toast.success(res.message || 'Registration successful!');

      if (res.user.role === 'seller') {
        navigate('/seller/dashboard');
      } else {
        navigate('/customer/dashboard');
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Registration failed. Please check the inputs.';
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-140px)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg space-y-6">
        <div className="card p-6 sm:p-8 shadow-lg">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-secondary">Create Account</h2>
            <p className="text-xs text-slate-500 mt-1">Register to participate on ReviewShield AI</p>
          </div>

          {/* Role Selection Toggle */}
          <div className="mb-5">
            <label className="block text-xs font-semibold text-slate-600 mb-2 text-center">
              Select Account Role
            </label>
            <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl">
              <button
                type="button"
                className={`py-2 text-xs font-semibold rounded-lg transition ${
                  role === 'customer'
                    ? 'bg-primary text-white shadow-sm'
                    : 'text-slate-600 hover:text-secondary'
                }`}
                onClick={() => setRole('customer')}
              >
                Customer
              </button>
              <button
                type="button"
                className={`py-2 text-xs font-semibold rounded-lg transition ${
                  role === 'seller'
                    ? 'bg-amber-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-secondary'
                }`}
                onClick={() => setRole('seller')}
              >
                Merchant (Seller)
              </button>
            </div>
          </div>

          {/* Admin Policy Callout */}
          <div className="mb-4 p-3 rounded-lg bg-blue-50 border border-blue-200 text-blue-800 text-xs flex items-start gap-2">
            <ShieldAlert className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
            <span>
              <strong>Security Protocol:</strong> Administrative accounts are provisioned via backend database seeds and cannot be created via public registration.
            </span>
          </div>

          {errorMsg && (
            <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name *</label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  className="input-field pl-9"
                  placeholder="e.g. John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address *</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="email"
                  className="input-field pl-9"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Password *</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="password"
                  className="input-field pl-9"
                  placeholder="Minimum 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  minLength={6}
                  required
                />
              </div>
            </div>

            {/* Merchant Specific Profile Fields */}
            {role === 'seller' && (
              <div className="pt-3 border-t border-slate-100 space-y-3">
                <div className="text-xs font-bold text-amber-800 uppercase tracking-wide">
                  Merchant Store Information
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Store / Business Name *</label>
                  <div className="relative">
                    <Store className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      className="input-field pl-9"
                      placeholder="e.g. TechVanguard Official"
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      required={role === 'seller'}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Contact Phone</label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="tel"
                      className="input-field pl-9"
                      placeholder="+1 (555) 000-0000"
                      value={contactPhone}
                      onChange={(e) => setContactPhone(e.target.value)}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Store Description</label>
                  <div className="relative">
                    <textarea
                      className="input-field"
                      rows="2"
                      placeholder="Brief overview of products and warranty..."
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                    ></textarea>
                  </div>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="btn-primary w-full py-2.5 mt-4"
            >
              {submitting ? 'Creating Account...' : 'Complete Registration'}
            </button>
          </form>

          <div className="mt-6 text-center text-xs text-slate-500">
            Already registered?{' '}
            <Link to="/login" className="font-semibold text-primary hover:underline">
              Sign In here
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
