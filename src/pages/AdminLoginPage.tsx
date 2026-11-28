import { useEffect, useState } from 'react';
import { ArrowLeft, Loader2, Lock, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BUSINESS_INFO } from '../data/seedData';
import { BOOTSTRAPPED_ADMIN_EMAIL } from '../lib/firebase';

export function AdminLoginPage() {
  const { isAdmin, authLoading, authError, signInAdminWithGoogle, clearAuthError, navigate } =
    useApp();
  const [signingIn, setSigningIn] = useState(false);

  useEffect(() => {
    if (!authLoading && isAdmin) {
      navigate('admin');
    }
  }, [authLoading, isAdmin, navigate]);

  const handleGoogleSignIn = async () => {
    setSigningIn(true);
    clearAuthError();
    const ok = await signInAdminWithGoogle();
    setSigningIn(false);
    if (ok) {
      navigate('admin');
    }
  };

  return (
    <div className="pt-16 lg:pt-[72px] min-h-screen bg-sand-50 flex items-center justify-center px-4 py-16">
      <div className="max-w-md w-full bg-sand-100 border border-sand-200 rounded-xl p-8 sm:p-10">
        <button
          type="button"
          onClick={() => navigate('home')}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-charcoal-500 hover:text-sage-800 transition-colors mb-8"
        >
          <ArrowLeft size={14} />
          Back to Public Website
        </button>

        <div className="w-12 h-12 rounded-lg bg-sage-700 text-sand-50 flex items-center justify-center mb-5">
          <Lock size={22} />
        </div>

        <p className="text-xs font-medium tracking-[0.18em] text-gold-700">
          {BUSINESS_INFO.brandName} · Staff Portal
        </p>
        <h1 className="mt-2 font-serif text-3xl font-semibold text-charcoal-900">
          Admin Panel Sign In
        </h1>
        <p className="mt-2.5 text-sm text-charcoal-600 leading-relaxed">
          Sign in with your authorized administrator Google account to manage appointments,
          contact enquiries, wellness blog articles, services, team, and gallery.
        </p>

        {authError && (
          <div className="mt-6 p-4 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800 leading-relaxed">
            {authError}
          </div>
        )}

        <div className="mt-8">
          <button
            type="button"
            disabled={signingIn || authLoading}
            onClick={() => void handleGoogleSignIn()}
            className="w-full inline-flex items-center justify-center gap-3 py-3 px-5 rounded-lg bg-sage-700 text-sand-50 text-sm font-medium hover:bg-sage-800 transition-colors disabled:opacity-60"
          >
            {signingIn || authLoading ? (
              <>
                <Loader2 size={17} className="animate-spin" />
                Verifying Credentials...
              </>
            ) : (
              <>
                <ShieldCheck size={18} />
                Sign in with Google
              </>
            )}
          </button>
        </div>

        <div className="mt-6 pt-5 border-t border-sand-200 text-xs text-charcoal-500 space-y-1">
          <p className="font-medium text-charcoal-700">Authorized Owner Account</p>
          <p className="font-mono text-[11px] text-charcoal-600 break-all">
            {BOOTSTRAPPED_ADMIN_EMAIL}
          </p>
        </div>
      </div>
    </div>
  );
}
