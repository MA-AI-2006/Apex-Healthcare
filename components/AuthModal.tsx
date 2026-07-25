'use client';

import React, { useState } from 'react';
import { useAuth, STAFF_ROLE_CATEGORIES, StaffRole } from '@/lib/auth-context';
import { Shield, CheckCircle2, X, AlertCircle, Sparkles } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AuthModal({ isOpen, onClose }: AuthModalProps) {
  const { profile, loginWithGoogle, switchRoleCategory, loginWithEmail, signupWithEmail, logout } = useAuth();
  const [selectedRole, setSelectedRole] = useState<StaffRole>(profile.role);
  const [activeMode, setActiveMode] = useState<'google' | 'categories' | 'email'>('google');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleGoogleSignIn = async () => {
    setErrorMsg('');
    setIsSubmitting(true);
    try {
      await loginWithGoogle(selectedRole);
      onClose();
    } catch (err: any) {
      if (err?.code === 'auth/unauthorized-domain' || err?.message?.includes('unauthorized-domain')) {
        const currentHost = typeof window !== 'undefined' ? window.location.hostname : 'applet-domain';
        setErrorMsg(
          `Firebase Auth Domain Restriction: "${currentHost}" is not listed in Firebase Console -> Authentication -> Settings -> Authorized domains. To test immediately without configuring Firebase Console, click "Staff Role Categories" above to select your role directly.`
        );
      } else {
        setErrorMsg(err.message || 'Google Sign-In cancelled or blocked in iframe.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCategorySwitch = (role: StaffRole) => {
    setSelectedRole(role);
    switchRoleCategory(role);
    onClose();
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setIsSubmitting(true);
    try {
      if (activeMode === 'email') {
        await loginWithEmail(email, password);
      }
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'Firebase Authentication error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
      <div className="relative w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl space-y-6">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Modal Header */}
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-bold text-sky-800">
            <Shield className="h-3.5 w-3.5 text-sky-600" />
            Google Authentication & Staff Role Authorization
          </div>
          <h2 className="text-xl font-bold text-slate-900">
            Firebase Google Auth & Role Access Control
          </h2>
          <p className="text-xs text-slate-600">
            Sign in directly using your Google Account or select a Staff Role Category for RBAC enforcement.
          </p>
        </div>

        {/* Active Account Banner */}
        <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs">
          <div className="flex items-center gap-2.5">
            {profile.photoURL ? (
              <img src={profile.photoURL} alt="Profile" className="h-9 w-9 rounded-full border border-slate-200" />
            ) : (
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-600 text-white font-bold">
                {profile.displayName.substring(0, 2).toUpperCase()}
              </div>
            )}
            <div>
              <div className="font-bold text-slate-900">{profile.displayName}</div>
              <p className="text-[11px] text-slate-500">{profile.email} • {profile.tenantName}</p>
            </div>
          </div>

          <span className={`rounded-full border px-2.5 py-1 text-[10px] font-bold ${profile.badgeColor}`}>
            {profile.role}
          </span>
        </div>

        {/* Mode Selector Tabs */}
        <div className="flex items-center gap-2 border-b border-slate-200 pb-2 text-xs">
          <button
            onClick={() => setActiveMode('google')}
            className={`rounded-lg px-3.5 py-1.5 font-bold transition-all cursor-pointer ${
              activeMode === 'google'
                ? 'bg-sky-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Google Authentication
          </button>

          <button
            onClick={() => setActiveMode('categories')}
            className={`rounded-lg px-3.5 py-1.5 font-bold transition-all cursor-pointer ${
              activeMode === 'categories'
                ? 'bg-sky-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Staff Role Categories
          </button>
        </div>

        {/* Google Auth Box */}
        {activeMode === 'google' && (
          <div className="space-y-4 text-xs">
            {errorMsg && (
              <div className="flex items-center gap-2 rounded-lg bg-amber-50 p-3 text-amber-900 border border-amber-200 text-xs">
                <AlertCircle className="h-4 w-4 shrink-0 text-amber-600" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="space-y-2">
              <label className="block text-slate-700 font-bold">Select Staff Authorization Role:</label>
              <div className="grid grid-cols-2 gap-2">
                {STAFF_ROLE_CATEGORIES.map((cat) => (
                  <button
                    key={cat.role}
                    type="button"
                    onClick={() => setSelectedRole(cat.role)}
                    className={`rounded-lg border p-2.5 text-left text-xs transition-all cursor-pointer ${
                      selectedRole === cat.role
                        ? 'border-sky-600 bg-sky-50 text-sky-950 font-bold ring-2 ring-sky-300'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <div className="font-bold">{cat.title}</div>
                    <div className="text-[10px] text-slate-500 font-mono mt-0.5">{cat.role}</div>
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={isSubmitting}
              className="w-full flex items-center justify-center gap-2.5 rounded-xl border border-slate-300 bg-white py-3 text-xs font-bold text-slate-800 hover:bg-slate-50 hover:border-slate-400 transition-all cursor-pointer shadow-xs disabled:opacity-50"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              <span>{isSubmitting ? 'Connecting to Google Auth...' : 'Sign in with Google Account'}</span>
            </button>
          </div>
        )}

        {/* Categories Role Grid */}
        {activeMode === 'categories' && (
          <div className="space-y-3 text-xs">
            <span className="text-xs font-bold text-slate-700">Select Authorized Role Category:</span>
            <div className="grid gap-3 sm:grid-cols-2">
              {STAFF_ROLE_CATEGORIES.map((cat) => {
                const isCurrent = profile.role === cat.role;
                return (
                  <div
                    key={cat.role}
                    onClick={() => handleCategorySwitch(cat.role)}
                    className={`cursor-pointer rounded-xl border p-3.5 space-y-2 transition-all shadow-xs ${
                      isCurrent
                        ? 'border-sky-600 bg-sky-50 ring-2 ring-sky-300'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${cat.badgeColor}`}>
                        {cat.role}
                      </span>
                      {isCurrent && <CheckCircle2 className="h-4 w-4 text-sky-600" />}
                    </div>

                    <div>
                      <div className="text-xs font-bold text-slate-900">{cat.title}</div>
                      <p className="text-[11px] text-slate-600 mt-1">{cat.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
