import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { supabase } from '../supabase';
import { Lock, Eye, EyeOff, ArrowRight, ArrowLeft, AlertCircle, CheckCircle2 } from 'lucide-react';

export const ResetPasswordPage: React.FC = () => {
  const { navigateTo, customLogoUrl } = useApp();

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isVerifyingLink, setIsVerifyingLink] = useState(true);
  const [hasRecoverySession, setHasRecoverySession] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    try {
      sessionStorage.setItem('ub_recovery_in_progress', '1');
    } catch {}

    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      if (event === 'PASSWORD_RECOVERY' || (event === 'SIGNED_IN' && session?.user)) {
        setHasRecoverySession(true);
        setIsVerifyingLink(false);
        setError(null);
      }
    });

    const verifyRecoveryLink = async () => {
      try {
        if (typeof window === 'undefined') {
          if (active) setIsVerifyingLink(false);
          return;
        }

        const searchParams = new URLSearchParams(window.location.search);
        const hashRaw = window.location.hash.startsWith('#')
          ? window.location.hash.slice(1)
          : window.location.hash;
        const hashParams = new URLSearchParams(hashRaw);

        const urlError =
          searchParams.get('error_description') ||
          hashParams.get('error_description') ||
          searchParams.get('error') ||
          hashParams.get('error');

        if (urlError) {
          if (active) {
            setError(
              decodeURIComponent(urlError.replace(/\+/g, ' ')) ||
                'This password reset link is invalid or has expired. Please request a new one.'
            );
            setHasRecoverySession(false);
            setIsVerifyingLink(false);
          }
          try {
            window.history.replaceState({}, '', '/reset-password');
          } catch {}
          return;
        }

        // 1. Check if Supabase client (detectSessionInUrl) already established a session
        const { data: existingSession } = await supabase.auth.getSession();
        if (existingSession?.session?.user) {
          if (active) {
            setHasRecoverySession(true);
            setIsVerifyingLink(false);
          }
          try {
            if (window.location.search || window.location.hash) {
              window.history.replaceState({}, '', '/reset-password');
            }
          } catch {}
          return;
        }

        // 2. Token-hash based recovery link (?token_hash=...&type=recovery)
        const tokenHash = searchParams.get('token_hash');
        const typeParam = searchParams.get('type') || hashParams.get('type');
        if (tokenHash && typeParam === 'recovery') {
          const { data, error: verifyErr } = await supabase.auth.verifyOtp({
            token_hash: tokenHash,
            type: 'recovery',
          });
          if (verifyErr) {
            throw verifyErr;
          }
          if (data?.session?.user && active) {
            setHasRecoverySession(true);
          }
          try {
            window.history.replaceState({}, '', '/reset-password');
          } catch {}
          if (active) setIsVerifyingLink(false);
          return;
        }

        // 3. PKCE authorization code flow (?code=...)
        const code = searchParams.get('code');
        if (code) {
          const { data, error: exchangeErr } = await supabase.auth.exchangeCodeForSession(code);
          if (exchangeErr) {
            // In case detectSessionInUrl already consumed the code concurrently, re-check session
            const { data: recheck } = await supabase.auth.getSession();
            if (!recheck?.session?.user) {
              throw exchangeErr;
            }
            if (active) setHasRecoverySession(true);
          } else if (data?.session?.user && active) {
            setHasRecoverySession(true);
          }
          try {
            window.history.replaceState({}, '', '/reset-password');
          } catch {}
          if (active) setIsVerifyingLink(false);
          return;
        }

        // 4. Implicit hash tokens (#access_token=...&refresh_token=...)
        const accessToken = hashParams.get('access_token');
        const refreshToken = hashParams.get('refresh_token');
        if (accessToken && refreshToken) {
          const { data, error: sessionErr } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          });
          if (sessionErr) throw sessionErr;
          if (data?.session?.user && active) {
            setHasRecoverySession(true);
          }
          try {
            window.history.replaceState({}, '', '/reset-password');
          } catch {}
          if (active) setIsVerifyingLink(false);
          return;
        }

        // No recovery token or session present
        if (active) {
          setHasRecoverySession(false);
          setIsVerifyingLink(false);
        }
      } catch (err: any) {
        if (active) {
          setError(
            err?.message ||
              'This password reset link is invalid or has expired. Please request a new reset link.'
          );
          setHasRecoverySession(false);
          setIsVerifyingLink(false);
        }
      }
    };

    void verifyRecoveryLink();

    return () => {
      active = false;
      authListener?.subscription?.unsubscribe();
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (newPassword.length < 6) {
      setError('New password must be at least 6 characters long.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match. Please enter the same password in both boxes.');
      return;
    }

    setIsSaving(true);
    try {
      const { data: currentSession } = await supabase.auth.getSession();
      if (!currentSession?.session?.user) {
        setError('Your reset link session has expired. Please request a new reset link.');
        setHasRecoverySession(false);
        setIsSaving(false);
        return;
      }

      const { error: updateErr } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (updateErr) {
        setError(updateErr.message || 'Could not update password. Please try again.');
        setIsSaving(false);
        return;
      }

      try {
        sessionStorage.removeItem('ub_recovery_in_progress');
        sessionStorage.removeItem('ub_admin_5locks_passed');
        localStorage.removeItem('ub_admin_session');
        localStorage.removeItem('ub_admin_email');
        sessionStorage.setItem('ub_password_reset_success', '1');
      } catch {}

      await supabase.auth.signOut().catch(() => {});

      setSuccessMsg('Password saved! Redirecting to login...');
      setTimeout(() => {
        navigateTo('/login');
      }, 600);
    } catch (err: any) {
      setError(err?.message || 'Failed to save new password. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex flex-col justify-center px-4 py-8 max-w-md mx-auto">
      <div className="text-center mb-6">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full overflow-hidden border border-[#C9A86A] bg-black shadow-xl shadow-black/80 mb-3 p-1">
          <img
            src={customLogoUrl && !customLogoUrl.includes('.svg') ? customLogoUrl : '/universal-band-logo.jpg'}
            alt="Universal Band"
            className="w-full h-full object-contain rounded-full"
            referrerPolicy="no-referrer"
            onError={(e) => {
              const target = e.currentTarget;
              if (!target.src.includes('universal-band-logo.jpg')) {
                target.src = '/universal-band-logo.jpg';
              }
            }}
          />
        </div>
        <h1 className="text-2xl font-black tracking-tight text-white">Reset Password</h1>
        <p className="text-xs text-gray-400 mt-1 max-w-xs mx-auto">
          Enter and confirm your new password below.
        </p>
      </div>

      <div className="bg-[#141414] border border-white/10 rounded-3xl p-6 shadow-2xl backdrop-blur-xl">
        {isVerifyingLink ? (
          <div className="py-8 flex flex-col items-center justify-center space-y-3">
            <div className="w-7 h-7 border-2 border-[#FACC15]/20 border-t-[#FACC15] rounded-full animate-spin" />
            <p className="text-xs text-gray-400 font-medium">Verifying reset link...</p>
          </div>
        ) : successMsg ? (
          <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-400" />
            <p className="text-xs font-bold text-white">{successMsg}</p>
          </div>
        ) : !hasRecoverySession ? (
          <div className="space-y-4">
            <div className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-medium">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400 mt-0.5" />
              <span>
                {error ||
                  'Please open this page from the password reset link sent to your email, or request a new reset link.'}
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                try {
                  sessionStorage.removeItem('ub_recovery_in_progress');
                } catch {}
                navigateTo('/forgot-password');
              }}
              className="w-full flex items-center justify-center gap-2 bg-[#FACC15] hover:bg-yellow-400 text-black font-extrabold py-3 px-4 rounded-xl text-sm shadow-lg shadow-yellow-400/20 transition cursor-pointer"
            >
              <span>Request New Reset Link</span>
              <ArrowRight className="w-4 h-4 stroke-[2.5]" />
            </button>

            <div className="text-center">
              <button
                type="button"
                onClick={() => {
                  try {
                    sessionStorage.removeItem('ub_recovery_in_progress');
                  } catch {}
                  navigateTo('/login');
                }}
                className="text-xs text-gray-400 hover:text-white transition inline-flex items-center justify-center gap-1.5 cursor-pointer font-medium"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Login</span>
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-medium animate-in fade-in zoom-in-95 duration-150">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-400 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label htmlFor="new-password" className="block text-xs font-bold text-gray-300 mb-1.5">
                New Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  id="new-password"
                  type={showNewPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new password (min 6 chars)"
                  className="w-full pl-10 pr-10 py-2.5 bg-black/60 border border-white/10 rounded-xl text-sm text-white placeholder-gray-500 focus:outline-none focus:border-[#FACC15] focus:ring-1 focus:ring-[#FACC15] transition"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-white"
                  aria-label="Toggle new password visibility"
                >
                  {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="confirm-password" className="block text-xs font-bold text-gray-300 mb-1.5">
                Confirm Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  id="confirm-password"
                  type={showConfirmPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm new password"
                  className="w-full pl-10 pr-10 py-2.5 bg-black/60 border border-white/10 rounded-xl text-sm text-white placeholder-gray-500 focus:outline-none focus:border-[#FACC15] focus:ring-1 focus:ring-[#FACC15] transition"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-white"
                  aria-label="Toggle confirm password visibility"
                >
                  {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSaving}
              className="w-full mt-2 flex items-center justify-center gap-2 bg-[#FACC15] hover:bg-yellow-400 active:scale-[0.98] text-black font-extrabold py-3 px-4 rounded-xl text-sm shadow-lg shadow-yellow-400/20 transition duration-150 disabled:opacity-50 cursor-pointer"
            >
              {isSaving ? (
                <span>Saving...</span>
              ) : (
                <>
                  <span>Save New Password</span>
                  <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default ResetPasswordPage;
