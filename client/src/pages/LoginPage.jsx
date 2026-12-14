import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, KeyRound, ShieldCheck, UserCheck } from 'lucide-react';
import Logo from '../components/common/Logo';
import { useAuth } from '../context/AuthContext';
import { getHomePathForRole } from '../components/auth/ProtectedRoute';

const DEMO_ACCOUNTS = [
  {
    role: 'Student',
    name: 'Aarav Sharma (STU2026001)',
    identifier: 'aarav.sharma@university.edu',
    password: 'Password@123'
  },
  {
    role: 'Staff • Hostel',
    name: 'Rajesh Verma (Hostel Admin)',
    identifier: 'staff.hostel@university.edu',
    password: 'Password@123'
  },
  {
    role: 'Staff • Finance',
    name: 'Meera Nair (Finance & Fees)',
    identifier: 'staff.finance@university.edu',
    password: 'Password@123'
  },
  {
    role: 'Staff • Counselling',
    name: 'Dr. Kavita Rao (Counselling)',
    identifier: 'staff.counselling@university.edu',
    password: 'Password@123'
  },
  {
    role: 'Administrator',
    name: 'System Administrator',
    identifier: 'admin@university.edu',
    password: 'Password@123'
  }
];

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const loggedUser = await login(identifier, password);
      navigate(getHomePathForRole(loggedUser.role), { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDemoLogin(account) {
    setIdentifier(account.identifier);
    setPassword(account.password);
    setError('');
    setSubmitting(true);
    try {
      const loggedUser = await login(account.identifier, account.password);
      navigate(getHomePathForRole(loggedUser.role), { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 grid grid-cols-1 lg:grid-cols-12">
      {/* Left Branding Panel */}
      <div className="hidden lg:flex lg:col-span-5 bg-navy-900 text-white p-10 flex-col justify-between">
        <div>
          <Link to="/">
            <Logo light />
          </Link>
          <div className="mt-14 space-y-5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
              <ShieldCheck className="w-3.5 h-3.5" />
              Role-Based Campus Portal
            </span>
            <h1 className="text-3xl font-bold leading-tight">
              Intelligent Student Triage & Department Routing
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              Sign in as a Student to chat with CampusCare AI and track tickets, as Department Staff to resolve incoming issues, or as an Administrator to monitor SLA analytics.
            </p>
          </div>
        </div>

        <div className="bg-navy-800/80 border border-navy-700 rounded-2xl p-5 text-xs text-slate-300 space-y-2">
          <p className="font-semibold text-white">Multilingual Support Ready</p>
          <p>
            Describe issues in English, Hindi, or Hinglish—CampusCare AI automatically extracts intent, assigns priority, and protects confidential counselling requests.
          </p>
        </div>
      </div>

      {/* Right Login Panel */}
      <div className="lg:col-span-7 flex items-center justify-center p-6 sm:p-10">
        <div className="max-w-md w-full space-y-6">
          <div className="lg:hidden mb-4">
            <Link to="/">
              <Logo />
            </Link>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm">
            <h2 className="text-2xl font-bold text-navy-900">Welcome back</h2>
            <p className="mt-1 text-sm text-slate-500">
              Sign in with your university email or Student ID
            </p>

            {error && (
              <div className="mt-4 rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs font-medium text-rose-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  University Email or Student ID
                </label>
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="e.g. aarav.sharma@university.edu or STU2026001"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Password</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-navy-900 hover:bg-navy-800 disabled:bg-slate-400 text-white text-sm font-semibold shadow-sm transition-colors"
              >
                {submitting ? 'Signing in...' : 'Sign In'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <p className="mt-5 text-center text-xs text-slate-500">
              New student at the university?{' '}
              <Link to="/register" className="font-semibold text-emerald-700 hover:underline">
                Create a Student Account
              </Link>
            </p>
          </div>

          {/* One-Click Demo Credentials */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-navy-900 mb-3">
              <KeyRound className="w-4 h-4 text-emerald-600" />
              One-Click Demo Logins (Password: Password@123)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.identifier}
                  type="button"
                  disabled={submitting}
                  onClick={() => handleDemoLogin(acc)}
                  className="text-left p-2.5 rounded-xl border border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/40 transition-all"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-emerald-700">{acc.role}</span>
                    <UserCheck className="w-3.5 h-3.5 text-slate-400" />
                  </div>
                  <p className="text-xs font-semibold text-navy-900 truncate mt-0.5">{acc.name}</p>
                  <p className="text-[11px] text-slate-500 truncate">{acc.identifier}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
