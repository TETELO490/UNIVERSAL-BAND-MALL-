import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { supabase } from '../supabase';
import { Mail, ArrowRight, ArrowLeft, CheckCircle2, AlertCircle } from 'lucide-react';

export const ForgotPasswordPage: React.FC = () => {
  const { navigateTo, customLogoUrl } = useApp();

  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sentMessage, setSentMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSentMessage(null);

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !/^\S+@\S+\.\S+$/.test(cleanEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    setIsLoading(true);
    try {
      const redirectUrl =
        typeof window !== 'undefined'
          ? `${window.location.origin}/reset-password`
          : undefined;

      const { error: resetError } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
        redirectTo: redirectUrl,
      });

      if (resetError) {
        const msg = resetError.message || 'Could not send reset link. Please try again.';
        if (msg.toLowerCase().includes('rate limit') || msg.toLowerCase().includes('security purposes')) {
          setError('Too many reset requests. Please wait a minute before trying again.');
        } else {
          setError(msg);
        }
        return;
      }

      setSentMessage('Check your email. We sent you a reset link.');
    } catch (err: any) {
      setError(err?.message || 'Failed to send reset link. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex flex-col justify-center px-4 py-8 max-w-md mx-auto">
      <div className="text-center mb-6">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full overflow-hidden border border-[#C9A86A] bg-black shadow-xl shadow-black/80 mb-3 p-1">
          <img
            src={customLogoUrl || '/universal-band-logo.svg'}
            alt="Universal Band"
            className="w-full h-full object-contain rounded-full"
            referrerPolicy="no-referrer"
            onError={(e) => {
              const target = e.currentTarget;
              if (!target.src.includes('universal-band-logo.svg')) {
                target.src = '/universal-band-logo.svg';
              }
            }}
          />
        </div>
        <h1 className="text-2xl font-black tracking-tight text-white">Forgot Password</h1>
        <p className="text-xs text-gray-400 mt-1 max-w-xs mx-auto">
          Enter your email address and we will send you a password reset link.
        </p>
      </div>

      <div className="bg-[#141414] border border-white/10 rounded-3xl p-6 shadow-2xl backdrop-blur-xl">
        {error && (
          <div className="mb-5 flex items-start gap-2.5 p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-medium animate-in fade-in zoom-in-95 duration-150">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-400 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {sentMessage ? (
          <div className="space-y-5 animate-in fade-in zoom-in-95 duration-200">
            <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-400 mt-0.5" />
              <div className="space-y-1">
                <p className="text-sm font-bold text-white">{sentMessage}</p>
                <p className="text-xs text-gray-300">
                  Open the link in your email (also check your spam folder) to set a new password.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigateTo('/login')}
              className="w-full flex items-center justify-center gap-2 bg-[#FACC15] hover:bg-yellow-400 text-black font-extrabold py-3 px-4 rounded-xl text-sm shadow-lg shadow-yellow-400/20 transition cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Login</span>
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="forgot-email" className="block text-xs font-bold text-gray-300 mb-1.5">
                Email
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  id="forgot-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full pl-10 pr-4 py-2.5 bg-black/60 border border-white/10 rounded-xl text-sm text-white placeholder-gray-500 focus:outline-none focus:border-[#FACC15] focus:ring-1 focus:ring-[#FACC15] transition"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-2 flex items-center justify-center gap-2 bg-[#FACC15] hover:bg-yellow-400 active:scale-[0.98] text-black font-extrabold py-3 px-4 rounded-xl text-sm shadow-lg shadow-yellow-400/20 transition duration-150 disabled:opacity-50 cursor-pointer"
            >
              {isLoading ? (
                <span>Sending...</span>
              ) : (
                <>
                  <span>Send Reset Link</span>
                  <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                </>
              )}
            </button>
          </form>
        )}

        <div className="mt-5 text-center">
          <button
            type="button"
            onClick={() => navigateTo('/login')}
            className="text-xs text-gray-400 hover:text-white transition inline-flex items-center justify-center gap-1.5 cursor-pointer font-medium"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Login</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
