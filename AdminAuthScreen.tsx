import React, { useEffect, useState } from 'react';
import { ArrowLeft, KeyRound, Lock, ShieldCheck } from 'lucide-react';
import type { AdminRole } from '../../types/school.ts';
import type { PermissionModule } from '../../../server/security.ts';
import { SchoolCrest } from '../SchoolCrest.tsx';

export interface AdminSessionState {
  token: string;
  csrfToken: string;
  user: {
    id: string;
    name: string;
    email: string;
    role: AdminRole;
    permissions: PermissionModule[];
  };
}

interface AdminAuthScreenProps {
  schoolName: string;
  onAuthenticated: (session: AdminSessionState) => void;
  onBackToSite: () => void;
}

export const AdminAuthScreen: React.FC<AdminAuthScreenProps> = ({
  schoolName,
  onAuthenticated,
  onBackToSite,
}) => {
  const [loadingStatus, setLoadingStatus] = useState(true);
  const [setupRequired, setSetupRequired] = useState(false);
  const [envPasscodeActive, setEnvPasscodeActive] = useState(false);

  const [name, setName] = useState('School Administrator');
  const [email, setEmail] = useState('admin@stabrpublicschool.in');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/admin/auth-status')
      .then((r) => r.json())
      .then((d) => {
        setSetupRequired(Boolean(d.setupRequired));
        setEnvPasscodeActive(Boolean(d.envPasscodeActive));
      })
      .catch(() => setError('Unable to verify server authentication status.'))
      .finally(() => setLoadingStatus(false));
  }, []);

  const handleBootstrap = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/admin/bootstrap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Setup failed.');
      } else {
        onAuthenticated(data);
      }
    } catch {
      setError('Network error during administrator setup.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Authentication failed.');
      } else {
        onAuthenticated(data);
      }
    } catch {
      setError('Network error during sign-in.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col justify-center items-center px-4 py-10">
      <div className="w-full max-w-md bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="bg-[#0E1F3D] text-white px-6 py-6 border-b-4 border-[#C89B3C] flex items-center gap-3.5">
          <SchoolCrest className="w-12 h-12 shrink-0" />
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#E7C675]">
              Secure Admin Portal
            </p>
            <h1 className="font-serif text-lg font-bold leading-snug">{schoolName}</h1>
          </div>
        </div>

        <div className="p-6 sm:p-8">
          {loadingStatus ? (
            <div className="py-8 text-center text-sm text-slate-500">
              Checking security configuration...
            </div>
          ) : setupRequired ? (
            <form onSubmit={handleBootstrap} className="space-y-4">
              <div className="rounded-lg bg-slate-50 border border-slate-200 p-3.5 text-xs text-slate-700 flex items-start gap-2.5">
                <KeyRound className="w-4 h-4 text-[#7A1120] shrink-0 mt-0.5" />
                <span>
                  First-time setup: Create your Super Admin account to lock and manage the school website, CBSE PDFs, and staff roles.
                </span>
              </div>

              {error && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Administrator Full Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#7A1120]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Official Admin Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#7A1120]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Create Password (min. 8 characters)
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#7A1120]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Confirm Password
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#7A1120]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 px-4 rounded-lg bg-[#7A1120] hover:bg-[#5C0B17] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>{submitting ? 'Claiming Super Admin...' : 'Complete Initial Setup & Sign In'}</span>
              </button>
            </form>
          ) : (
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="flex items-center gap-2 text-xs text-slate-600">
                <Lock className="w-4 h-4 text-[#7A1120]" />
                <span>
                  Sign in with your school administrator credentials
                  {envPasscodeActive ? ' or configured environment passcode' : ''}.
                </span>
              </div>

              {error && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Admin Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#7A1120]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#7A1120]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 px-4 rounded-lg bg-[#7A1120] hover:bg-[#5C0B17] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                {submitting ? 'Verifying Credentials...' : 'Sign In to Admin Dashboard'}
              </button>
            </form>
          )}

          <div className="mt-6 pt-4 border-t border-slate-200 flex items-center justify-between text-xs">
            <button
              type="button"
              onClick={onBackToSite}
              className="inline-flex items-center gap-1.5 text-slate-600 hover:text-[#0E1F3D] font-medium cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Return to Public Website</span>
            </button>
            <span className="text-slate-400 font-mono">CSRF & Scrypt Protected</span>
          </div>
        </div>
      </div>
    </div>
  );
};
