import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ArrowLeft, Trash2, AlertTriangle, CheckCircle2, Mail, ShieldCheck, LogIn } from 'lucide-react';
import { Footer } from '../components/Footer';

export const DeleteAccountPage: React.FC = () => {
  const { currentUser, firebaseUser, navigateTo, deleteMyAccount } = useApp();
  const [confirmChecked, setConfirmChecked] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deletedSuccess, setDeletedSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const isUserLoggedIn = Boolean(
    firebaseUser ||
    (currentUser?.isRegistered && currentUser?.id && currentUser?.id !== 'guest_user')
  );

  const handleConfirmDelete = async () => {
    setErrorMsg(null);
    setIsDeleting(true);
    const res = await deleteMyAccount();
    setIsDeleting(false);
    if (res.success) {
      setDeletedSuccess(true);
    } else {
      setErrorMsg(res.error || 'Could not complete account deletion. Please try again or email support.');
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white flex flex-col">
      <div className="max-w-md mx-auto px-4 py-6 flex-1 w-full">
        <button
          type="button"
          onClick={() => navigateTo('/')}
          className="inline-flex items-center gap-2 text-xs font-bold text-gray-400 hover:text-[#FACC15] mb-6 cursor-pointer transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Events</span>
        </button>

        <div className="space-y-6">
          <div className="space-y-2">
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-rose-400 bg-rose-500/10 px-2.5 py-1 rounded-full border border-rose-500/20 inline-block">
              Account & Data Deletion
            </span>
            <h1 className="text-3xl font-black text-white tracking-tight">
              Delete Your Account
            </h1>
            <p className="text-xs text-gray-400 leading-relaxed">
              Universal Band Mall (published by Universal Band (Pty) Ltd) gives you full control to permanently delete your account and personal data in-app or online.
            </p>
          </div>

          {deletedSuccess ? (
            <div className="bg-emerald-950/50 border border-emerald-500/40 rounded-2xl p-5 space-y-3">
              <div className="flex items-center gap-2.5 text-emerald-400">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <h2 className="text-sm font-extrabold">Account Permanently Deleted</h2>
              </div>
              <p className="text-xs text-emerald-100/90 leading-relaxed">
                Your Universal Band profile, wallet record, authentication credentials, and local device session have been permanently deleted.
              </p>
              <button
                type="button"
                onClick={() => navigateTo('/')}
                className="w-full py-2.5 bg-[#FACC15] hover:bg-yellow-400 text-black font-black text-xs rounded-xl cursor-pointer transition"
              >
                Return to Home
              </button>
            </div>
          ) : (
            <div className="bg-[#141414] border border-white/10 rounded-2xl p-5 space-y-5 text-xs text-gray-300 leading-relaxed">
              <section className="space-y-2">
                <h2 className="text-sm font-bold text-[#FACC15]">1. What Data Is Deleted Immediately</h2>
                <ul className="list-disc pl-5 space-y-1 text-gray-400">
                  <li>Your user profile (full name, email address, phone number, and profile photo)</li>
                  <li>Your digital wallet profile and ID age-verification record</li>
                  <li>Your authentication login credentials (you will no longer be able to sign in with this account)</li>
                  <li>Cached session data and PIN/biometric preferences stored on this device</li>
                </ul>
              </section>

              <section className="space-y-2">
                <h2 className="text-sm font-bold text-[#FACC15]">2. Legal & Financial Record Retention</h2>
                <p className="text-gray-400">
                  For completed ticket purchases or card/Pay@ payments, minimal non-personal transaction reference records may be retained strictly as required for South African financial auditing, fraud prevention, and tax compliance.
                </p>
              </section>

              <section className="space-y-3 pt-2 border-t border-white/10">
                <h2 className="text-sm font-bold text-white">3. Delete Your Account Now</h2>

                {isUserLoggedIn ? (
                  <div className="bg-rose-950/40 border border-rose-500/40 rounded-2xl p-4 space-y-3">
                    <div className="flex items-start gap-2.5">
                      <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                      <div className="space-y-1">
                        <p className="font-bold text-rose-200">
                          Signed in as {currentUser?.email || firebaseUser?.email || currentUser?.name}
                        </p>
                        <p className="text-[11px] text-rose-200/80">
                          Deleting your account is permanent and cannot be undone. Active tickets and wallet balances should be used or refunded before deletion.
                        </p>
                      </div>
                    </div>

                    <label className="flex items-start gap-2.5 text-[11px] text-gray-200 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={confirmChecked}
                        onChange={(e) => setConfirmChecked(e.target.checked)}
                        className="mt-0.5 rounded border-white/30 bg-black/50 accent-rose-500"
                      />
                      <span>I understand that my Universal Band account and personal data will be permanently deleted.</span>
                    </label>

                    {errorMsg && (
                      <div className="p-2.5 rounded-xl bg-black/50 border border-rose-400/40 text-rose-200 text-[11px]">
                        {errorMsg}
                      </div>
                    )}

                    <button
                      type="button"
                      disabled={!confirmChecked || isDeleting}
                      onClick={handleConfirmDelete}
                      className="w-full py-3 px-4 bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white font-black text-xs rounded-xl flex items-center justify-center gap-2 transition cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>{isDeleting ? 'Deleting Account...' : 'Permanently Delete My Account'}</span>
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <p className="text-gray-400">
                      Sign in to delete your account immediately in one step, or send a deletion request from your registered email address to our Information Officer.
                    </p>
                    <div className="grid gap-2.5">
                      <button
                        type="button"
                        onClick={() => navigateTo('/login')}
                        className="w-full py-3 px-4 bg-[#FACC15] hover:bg-yellow-400 text-black font-black text-xs rounded-xl flex items-center justify-center gap-2 transition cursor-pointer"
                      >
                        <LogIn className="w-4 h-4" />
                        <span>Sign In to Delete Account</span>
                      </button>
                      <a
                        href="mailto:Tetelophokwane90@gmail.com?subject=Universal%20Band%20Account%20%26%20Data%20Deletion%20Request&body=Please%20permanently%20delete%20my%20Universal%20Band%20account%20associated%20with%20this%20email%20address%20and%20phone%20number%3A%20"
                        className="w-full py-3 px-4 bg-white/5 hover:bg-white/10 border border-white/15 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition"
                      >
                        <Mail className="w-4 h-4 text-[#FACC15]" />
                        <span>Request Deletion via Email</span>
                      </a>
                    </div>
                  </div>
                )}
              </section>

              <div className="flex items-center gap-2 text-[11px] text-gray-400 pt-2 border-t border-white/10">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>You can also delete your account anytime inside the app under Profile → Delete My Account.</span>
              </div>
            </div>
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
};
