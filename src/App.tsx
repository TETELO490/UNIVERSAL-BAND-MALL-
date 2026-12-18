import React, { Suspense } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/Header';
import { BottomNav } from './components/BottomNav';
import { OfflineIndicator } from './components/OfflineIndicator';
import { WelcomeBanner } from './components/WelcomeBanner';
import { LoadingScreen } from './components/LoadingScreen';
import { FloatingSupportButton } from './components/support/FloatingSupportButton';
import { PermissionNeededNotice } from './components/PermissionNeededNotice';
import { EmailVerificationScreen } from './components/EmailVerificationScreen';
import { isAuthorizedAdminEmail } from './utils/cryptoHelper';
import { hasUserConfiguredLock } from './utils/multiLockSecurity';
import { doc, getDoc, db } from './supabase';
import { setCachedBackendUrl } from './utils/apiHelper';

// Statically import the default landing page for immediate instant rendering
import { StoresPage } from './pages/StoresPage';

// Helper so stale/interrupted dynamic imports reload cleanly once instead of crashing into ErrorBoundary
function lazyWithRetry<T extends React.ComponentType<any>>(
  factory: () => Promise<{ default: T }>
): React.LazyExoticComponent<T> {
  return React.lazy(async () => {
    try {
      const mod = await factory();
      if (typeof window !== 'undefined') {
        sessionStorage.removeItem('ub_lazy_retry');
      }
      return mod;
    } catch (err) {
      if (typeof window !== 'undefined' && !sessionStorage.getItem('ub_lazy_retry')) {
        sessionStorage.setItem('ub_lazy_retry', '1');
        try {
          if ('caches' in window) {
            const keys = await caches.keys();
            await Promise.all(keys.map((k) => caches.delete(k)));
          }
        } catch {}
        window.location.reload();
        return new Promise<{ default: T }>(() => {});
      }
      throw err;
    }
  });
}

// Lazy load secondary pages on demand
const AboutPage = lazyWithRetry(() => import('./pages/AboutPage').then(m => ({ default: m.AboutPage })));
const ContactPage = lazyWithRetry(() => import('./pages/ContactPage').then(m => ({ default: m.ContactPage })));
const TermsPage = lazyWithRetry(() => import('./pages/TermsPage').then(m => ({ default: m.TermsPage })));
const PrivacyPolicyPage = lazyWithRetry(() => import('./pages/PrivacyPolicyPage').then(m => ({ default: m.PrivacyPolicyPage })));
const RefundPolicyPage = lazyWithRetry(() => import('./pages/RefundPolicyPage').then(m => ({ default: m.RefundPolicyPage })));
const DeleteAccountPage = lazyWithRetry(() => import('./pages/DeleteAccountPage').then(m => ({ default: m.DeleteAccountPage })));
const StoreDetailPage = lazyWithRetry(() => import('./pages/StoreDetailPage').then(m => ({ default: m.StoreDetailPage })));
const EventDetailPage = lazyWithRetry(() => import('./pages/EventDetailPage').then(m => ({ default: m.EventDetailPage })));
const FoodMenuPage = lazyWithRetry(() => import('./pages/FoodMenuPage').then(m => ({ default: m.FoodMenuPage })));
const RegisterPage = lazyWithRetry(() => import('./pages/RegisterPage').then(m => ({ default: m.RegisterPage })));
const LoginPage = lazyWithRetry(() => import('./pages/LoginPage').then(m => ({ default: m.LoginPage })));
const ForgotPasswordPage = lazyWithRetry(() => import('./pages/ForgotPasswordPage').then(m => ({ default: m.ForgotPasswordPage })));
const ResetPasswordPage = lazyWithRetry(() => import('./pages/ResetPasswordPage').then(m => ({ default: m.ResetPasswordPage })));
const WalletPage = lazyWithRetry(() => import('./pages/WalletPage').then(m => ({ default: m.WalletPage })));
const TicketsPage = lazyWithRetry(() => import('./pages/TicketsPage').then(m => ({ default: m.TicketsPage })));
const ProfilePage = lazyWithRetry(() => import('./pages/ProfilePage').then(m => ({ default: m.ProfilePage })));
const CheckInPage = lazyWithRetry(() => import('./pages/CheckInPage').then(m => ({ default: m.CheckInPage })));
const StaffCheckInPage = lazyWithRetry(() => import('./pages/StaffCheckInPage').then(m => ({ default: m.StaffCheckInPage })));
const HistoryPage = lazyWithRetry(() => import('./pages/HistoryPage').then(m => ({ default: m.HistoryPage })));
const EveryCentPage = lazyWithRetry(() => import('./pages/EveryCentPage').then(m => ({ default: m.EveryCentPage })));
const CustomerProfileViewPage = lazyWithRetry(() => import('./pages/CustomerProfileViewPage').then(m => ({ default: m.CustomerProfileViewPage })));
const FoodDrinksPage = lazyWithRetry(() => import('./pages/FoodDrinksPage').then(m => ({ default: m.FoodDrinksPage })));
const VerifyIdPage = lazyWithRetry(() => import('./pages/VerifyIdPage').then(m => ({ default: m.VerifyIdPage })));
const ReservedPage = lazyWithRetry(() => import('./pages/ReservedPage').then(m => ({ default: m.ReservedPage })));
const ApiSettingsPage = lazyWithRetry(() => import('./pages/ApiSettingsPage').then(m => ({ default: m.ApiSettingsPage })));
const AdminVerificationsPage = lazyWithRetry(() => import('./pages/AdminVerificationsPage').then(m => ({ default: m.AdminVerificationsPage })));
const AdminWriteNfcPage = lazyWithRetry(() => import('./pages/AdminWriteNfcPage').then(m => ({ default: m.AdminWriteNfcPage })));
const AdminBinPage = lazyWithRetry(() => import('./pages/AdminBinPage').then(m => ({ default: m.AdminBinPage })));
const AdminLogoSettingsPage = lazyWithRetry(() => import('./pages/AdminLogoSettingsPage').then(m => ({ default: m.AdminLogoSettingsPage })));
const AppIconSettingsPage = lazyWithRetry(() => import('./pages/AppIconSettingsPage').then(m => ({ default: m.AppIconSettingsPage })));
const AppLockPage = lazyWithRetry(() => import('./pages/AppLockPage').then(m => ({ default: m.AppLockPage })));
const AdminEventsPage = lazyWithRetry(() => import('./pages/AdminEventsPage').then(m => ({ default: m.AdminEventsPage })));
const AdminPayshapSettingsPage = lazyWithRetry(() => import('./pages/AdminPayshapSettingsPage').then(m => ({ default: m.AdminPayshapSettingsPage })));
const AdminLivePaymentsPage = lazyWithRetry(() => import('./pages/AdminLivePaymentsPage').then(m => ({ default: m.AdminLivePaymentsPage })));
const PayshapTopUpPage = lazyWithRetry(() => import('./pages/PayshapTopUpPage').then(m => ({ default: m.PayshapTopUpPage })));
const AdminPayAtSettingsPage = lazyWithRetry(() => import('./pages/AdminPayAtSettingsPage').then(m => ({ default: m.AdminPayAtSettingsPage })));
const AdminGiveTicketPage = lazyWithRetry(() => import('./pages/AdminGiveTicketPage').then(m => ({ default: m.AdminGiveTicketPage })));
const CheckoutSuccessPage = lazyWithRetry(() => import('./pages/CheckoutSuccessPage').then(m => ({ default: m.CheckoutSuccessPage })));
const CheckoutFailedPage = lazyWithRetry(() => import('./pages/CheckoutFailedPage').then(m => ({ default: m.CheckoutFailedPage })));

// Lazy load modals on demand
const WalletModal = lazyWithRetry(() => import('./components/modals/WalletModal').then(m => ({ default: m.WalletModal })));
const TicketDetailModal = lazyWithRetry(() => import('./components/modals/TicketDetailModal').then(m => ({ default: m.TicketDetailModal })));
const BuyTicketModal = lazyWithRetry(() => import('./components/modals/BuyTicketModal').then(m => ({ default: m.BuyTicketModal })));
const AddEventModal = lazyWithRetry(() => import('./components/modals/AddEventModal').then(m => ({ default: m.AddEventModal })));
const MyStoresModal = lazyWithRetry(() => import('./components/modals/MyStoresModal').then(m => ({ default: m.MyStoresModal })));
const StoreRequestsModal = lazyWithRetry(() => import('./components/modals/StoreRequestsModal').then(m => ({ default: m.StoreRequestsModal })));
const PromoterDashboardModal = lazyWithRetry(() => import('./components/modals/PromoterDashboardModal').then(m => ({ default: m.PromoterDashboardModal })));
const AdminConsoleModal = lazyWithRetry(() => import('./components/modals/AdminConsoleModal').then(m => ({ default: m.AdminConsoleModal })));
const AdminSecurityModal = lazyWithRetry(() => import('./components/modals/AdminSecurityModal').then(m => ({ default: m.AdminSecurityModal })));
const AppLockSettingsModal = lazyWithRetry(() => import('./components/modals/AppLockSettingsModal').then(m => ({ default: m.AppLockSettingsModal })));
const StoreManagerModal = lazyWithRetry(() => import('./components/modals/StoreManagerModal').then(m => ({ default: m.StoreManagerModal })));
const ResetPasswordOtpModal = lazyWithRetry(() => import('./components/modals/ResetPasswordOtpModal').then(m => ({ default: m.ResetPasswordOtpModal })));
const NewPasswordModal = lazyWithRetry(() => import('./components/modals/NewPasswordModal').then(m => ({ default: m.NewPasswordModal })));
const TermsModal = lazyWithRetry(() => import('./components/modals/TermsModal').then(m => ({ default: m.TermsModal })));
const TicketQrScannerModal = lazyWithRetry(() => import('./components/modals/TicketQrScannerModal').then(m => ({ default: m.TicketQrScannerModal })));
const EventFoodPreOrderModal = lazyWithRetry(() => import('./components/modals/EventFoodPreOrderModal').then(m => ({ default: m.EventFoodPreOrderModal })));
const DriverDashboardModal = lazyWithRetry(() => import('./components/modals/DriverDashboardModal').then(m => ({ default: m.DriverDashboardModal })));
const TicketHistoryModal = lazyWithRetry(() => import('./components/modals/TicketHistoryModal').then(m => ({ default: m.TicketHistoryModal })));
const CustomerSupportModal = lazyWithRetry(() => import('./components/modals/CustomerSupportModal').then(m => ({ default: m.CustomerSupportModal })));
const PayAtWebViewModal = lazyWithRetry(() => import('./components/modals/PayAtWebViewModal').then(m => ({ default: m.PayAtWebViewModal })));

const ViewLoadingFallback: React.FC = () => (
  <div className="min-h-screen bg-[#000000] flex items-center justify-center">
    <img
      src="/universal-band-logo.jpg"
      alt="Universal Band"
      className="w-40 h-40 object-contain opacity-90"
    />
  </div>
);

const ModalLoadingFallback: React.FC = () => (
  <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center">
    <div className="p-4 bg-[#18181B] border border-white/10 rounded-2xl flex items-center space-x-3 text-white shadow-xl">
      <div className="w-5 h-5 border-2 border-yellow-400/20 border-t-yellow-400 rounded-full animate-spin" />
      <span className="text-sm font-medium">Opening...</span>
    </div>
  </div>
);

const AppContent: React.FC = () => {
  const {
    currentUser,
    firebaseUser,
    isLocked,
    currentRoute,
    navigateTo,
    activeModal,
    setActiveModal,
    selectedBuyingEvent,
    eventPreorderEvent,
    setEventPreorderEvent,
    isAdminSecurityModalOpen,
    setIsAdminSecurityModalOpen,
    handleAdminSecuritySuccess,
    isSupportModalOpen,
    isAppReady,
    currentPin,
    unlockApp,
  } = useApp();

  React.useEffect(() => {
    let active = true;
    getDoc(doc(db, 'app_settings', 'payat_public'))
      .then((snap) => {
        if (!active || !snap.exists()) return;
        const bUrl = snap.data()?.backendUrl;
        if (typeof bUrl === 'string' && bUrl.trim()) {
          setCachedBackendUrl(bUrl.trim());
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const isNestedPayAtIframeReturn = React.useMemo(() => {
    if (typeof window === 'undefined') return false;
    let isSameOriginChild = false;
    try {
      isSameOriginChild =
        window.parent !== window.self &&
        window.parent.location.origin === window.location.origin;
    } catch {
      isSameOriginChild = false;
    }
    if (!isSameOriginChild) return false;
    const hrefLower = window.location.href.toLowerCase();
    return (
      hrefLower.includes('payment-success') ||
      hrefLower.includes('success=true') ||
      hrefLower.includes('payment-cancelled') ||
      hrefLower.includes('cancel=true') ||
      hrefLower.includes('/checkout/success') ||
      hrefLower.includes('/checkout/failed') ||
      hrefLower.includes('/checkout/cancelled')
    );
  }, [currentRoute]);

  React.useEffect(() => {
    if (!isNestedPayAtIframeReturn || typeof window === 'undefined') return;
    try {
      window.parent.postMessage(
        { type: 'PAYAT_IFRAME_RETURN', url: window.location.href },
        window.location.origin
      );
    } catch {}
  }, [isNestedPayAtIframeReturn]);

  const isUserLoggedIn = Boolean(
    firebaseUser ||
    (currentUser?.isRegistered && currentUser?.id !== 'guest_user')
  );

  const roleLower = (currentUser?.role || '').toLowerCase();
  const isAdmin = Boolean(
    firebaseUser &&
      isAuthorizedAdminEmail(firebaseUser.email || undefined) &&
      isAuthorizedAdminEmail(currentUser?.email) &&
      localStorage.getItem('ub_admin_session') === 'true' &&
      sessionStorage.getItem('ub_admin_5locks_passed') === 'true'
  );
  const isPromoter =
    isUserLoggedIn &&
    (roleLower === 'promoter' || roleLower === 'event organiser' || roleLower === 'organizer');
  const isSeller = isUserLoggedIn && (roleLower === 'seller' || roleLower === 'vendor');
  const isDriver = isUserLoggedIn && roleLower === 'driver';
  const isWorkerOrManager =
    isUserLoggedIn &&
    (roleLower === 'shop worker' ||
      roleLower === 'worker' ||
      roleLower === 'manager' ||
      roleLower === 'store manager' ||
      roleLower === 'staff');
  const isStaff = isAdmin || isPromoter || isSeller || isWorkerOrManager;

  const hasRegistered = currentUser?.isRegistered || localStorage.getItem('ub_has_registered') === 'true';

  if (!isAppReady) {
    return <LoadingScreen />;
  }

  // Block access to home screen and booking until Firebase emailVerified === true
  const isPasswordAccount = Boolean(
    firebaseUser?.providerData?.some((p) => p.providerId === 'password')
  );
  const needsEmailVerification = Boolean(
    firebaseUser &&
    isPasswordAccount &&
    !firebaseUser.emailVerified &&
    !isAuthorizedAdminEmail(firebaseUser.email || undefined)
  );

  const isPasswordResetRoute =
    currentRoute === '/forgot-password' ||
    currentRoute.startsWith('/forgot-password?') ||
    currentRoute === '/reset-password' ||
    currentRoute.startsWith('/reset-password?');

  if (needsEmailVerification && !isPasswordResetRoute) {
    return <EmailVerificationScreen />;
  }

  // If locked, show the App Lock screen ONLY if the account actually has a lock configured
  if (currentRoute === '/app-lock') {
    const hasLock =
      Boolean(currentPin && currentPin.trim().length >= 4) ||
      hasUserConfiguredLock(currentUser?.email, currentUser);
    if (!hasLock) {
      return (
        <Suspense fallback={<ViewLoadingFallback />}>
          <StoresPage />
        </Suspense>
      );
    }
    return (
      <Suspense fallback={<ViewLoadingFallback />}>
        <AppLockPage />
      </Suspense>
    );
  }

  // Determine current page view
  const renderCurrentView = () => {
    // 1. 100% Public Compliance Pages (No login required)
    if (currentRoute === '/about') {
      return <AboutPage />;
    }
    if (currentRoute === '/contact') {
      return <ContactPage />;
    }
    if (currentRoute === '/terms' || currentRoute === '/terms-and-conditions') {
      return <TermsPage />;
    }
    if (currentRoute === '/privacy' || currentRoute === '/privacy-policy') {
      return <PrivacyPolicyPage />;
    }
    if (currentRoute === '/refund' || currentRoute === '/refund-policy' || currentRoute === '/refunds') {
      return <RefundPolicyPage />;
    }
    if (currentRoute === '/delete-account' || currentRoute === '/account-deletion') {
      return <DeleteAccountPage />;
    }

    // 2. Register & Signup Pages (ALWAYS accessible)
    if (currentRoute === '/register' || currentRoute === '/signup') {
      return <RegisterPage />;
    }

    // 3. Login, Forgot Password & Reset Password Pages (ALWAYS accessible)
    if (currentRoute === '/login' || currentRoute === '/signin') {
      return <LoginPage />;
    }
    if (currentRoute === '/forgot-password' || currentRoute.startsWith('/forgot-password?')) {
      return <ForgotPasswordPage />;
    }
    if (currentRoute === '/reset-password' || currentRoute.startsWith('/reset-password?')) {
      return <ResetPasswordPage />;
    }

    // 4. Discovery, Events & Catalog (Accessible to everyone - NO login wall)
    if (currentRoute.startsWith('/event/') || currentRoute.startsWith('/events/')) {
      return <EventDetailPage />;
    }
    // Driver Rule: Main page ('/' or '/home' or '/driver') shows Delivery Orders; '/stores' & '/events' let Driver shop for himself
    if (currentRoute === '/driver' || currentRoute === '/driver-dashboard') {
      return (
        <DriverDashboardModal
          isOpen={true}
          embedded={true}
          onClose={() => navigateTo('/stores')}
          onShopMall={() => navigateTo('/stores')}
        />
      );
    }
    if (currentRoute === '/' || currentRoute === '/home') {
      if (isDriver) {
        return (
          <DriverDashboardModal
            isOpen={true}
            embedded={true}
            onClose={() => navigateTo('/stores')}
            onShopMall={() => navigateTo('/stores')}
          />
        );
      }
      return <StoresPage />;
    }
    if (currentRoute === '/events' || currentRoute === '/stores') {
      return <StoresPage />;
    }
    if (currentRoute.startsWith('/store/') || currentRoute.startsWith('/stores/')) {
      return <StoreDetailPage />;
    }
    if (currentRoute === '/menu' || currentRoute === '/food') {
      return <FoodMenuPage />;
    }
    if (isNestedPayAtIframeReturn) {
      return (
        <div className="min-h-screen bg-white text-gray-800 flex flex-col items-center justify-center p-6 text-center space-y-3">
          <div className="w-8 h-8 border-2 border-emerald-500/20 border-t-emerald-600 rounded-full animate-spin" />
          <p className="text-sm font-bold">Completing payment verification...</p>
        </div>
      );
    }
    if (
      currentRoute === '/checkout/success' ||
      currentRoute.startsWith('/checkout/success?') ||
      currentRoute === '/payment-success' ||
      currentRoute.startsWith('/payment-success?')
    ) {
      return <CheckoutSuccessPage />;
    }
    if (
      currentRoute === '/checkout/failed' ||
      currentRoute.startsWith('/checkout/failed?') ||
      currentRoute === '/checkout/cancelled' ||
      currentRoute.startsWith('/checkout/cancelled?') ||
      currentRoute === '/payment-cancelled' ||
      currentRoute.startsWith('/payment-cancelled?')
    ) {
      return <CheckoutFailedPage />;
    }
    if (currentRoute === '/checkout/payat' || currentRoute.startsWith('/checkout/payat?')) {
      const search = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
      const statusParam = String(search?.get('status') || '').toLowerCase();
      if (statusParam === 'success' || statusParam === 'paid' || statusParam === 'completed') {
        return <CheckoutSuccessPage />;
      }
      if (
        statusParam === 'failed' ||
        statusParam === 'cancelled' ||
        statusParam === 'canceled' ||
        statusParam === 'declined' ||
        statusParam === 'error'
      ) {
        return <CheckoutFailedPage />;
      }
      const refParam = search?.get('ref') || `PAYAT-${Date.now().toString(36).toUpperCase()}`;
      const amountCents = Number(search?.get('amount') || 0);
      const totalRands = Number.isFinite(amountCents) && amountCents > 0 ? amountCents / 100 : 0;
      const ticketIdParam = search?.get('ticketId') || '';
      return (
        <PayAtWebViewModal
          isOpen={true}
          orderDocId={ticketIdParam || refParam}
          orderNumber={refParam}
          totalRands={totalRands}
          paymentUrl={typeof window !== 'undefined' ? window.location.href : ''}
          onClose={() => navigateTo('/events')}
        />
      );
    }

    // 5. Block non-admins (including unauthenticated / normal users) from Admin URLs / deep links
    const isAdminSettingsDeepLink =
      currentRoute.startsWith('/admin') ||
      currentRoute === '/payshap-settings' ||
      currentRoute === '/live-payments' ||
      currentRoute === '/logo-settings' ||
      currentRoute === '/change-logo' ||
      currentRoute === '/branding' ||
      currentRoute === '/app-icon' ||
      currentRoute === '/icon-settings' ||
      currentRoute === '/change-icon' ||
      currentRoute === '/api-settings' ||
      currentRoute === '/payat-settings' ||
      currentRoute === '/admin/payat-settings';

    if (isAdminSettingsDeepLink && !isAdmin) {
      return (
        <div className="p-8 text-center text-red-500 font-bold max-w-md mx-auto my-12 bg-red-500/10 border border-red-500/30 rounded-2xl">
          Admin only
        </div>
      );
    }

    // 6. Protected Routes - Require Login (Take unauthenticated visitors to Register/Login)
    if (!isUserLoggedIn) {
      return <RegisterPage />;
    }

    // 7. Protected Admin & Staff routes
    if (currentRoute.startsWith('/admin') && !isAdmin) {
      return (
        <div className="p-8 text-center text-red-500 font-bold max-w-md mx-auto my-12 bg-red-500/10 border border-red-500/30 rounded-2xl">
          Admin only
        </div>
      );
    }
    if (currentRoute === '/admin' || currentRoute === '/admin/console') {
      return isAdmin ? <AdminConsoleModal /> : <StoresPage />;
    }
    if (currentRoute === '/dashboard' || currentRoute.startsWith('/dashboard')) {
      return isAdmin ? (
        <AdminConsoleModal />
      ) : isDriver ? (
        <DriverDashboardModal
          isOpen={true}
          embedded={true}
          onClose={() => navigateTo('/stores')}
          onShopMall={() => navigateTo('/stores')}
        />
      ) : isPromoter ? (
        <PromoterDashboardModal />
      ) : isSeller || isWorkerOrManager ? (
        <StoreDetailPage />
      ) : (
        <ProfilePage />
      );
    }
    if (currentRoute === '/promoter' || currentRoute.startsWith('/promoter')) {
      return isAdmin || isPromoter ? <PromoterDashboardModal /> : <ProfilePage />;
    }
    if (currentRoute === '/api-settings') {
      return isAdmin ? <ApiSettingsPage /> : <ProfilePage />;
    }
    if (currentRoute === '/admin/events' || currentRoute === '/admin-events') {
      return isAdmin ? <AdminEventsPage /> : <ProfilePage />;
    }
    if (currentRoute === '/admin/verifications') {
      return isAdmin ? <AdminVerificationsPage /> : <ProfilePage />;
    }
    if (currentRoute === '/admin/write-nfc') {
      return isAdmin ? <AdminWriteNfcPage /> : <ProfilePage />;
    }
    if (currentRoute === '/admin/bin' || currentRoute === '/admin/recycle-bin') {
      return isAdmin ? <AdminBinPage /> : <ProfilePage />;
    }
    if (
      currentRoute === '/admin/payshap-settings' ||
      currentRoute === '/admin/settings' ||
      currentRoute === '/payshap-settings'
    ) {
      return isAdmin ? (
        <AdminPayshapSettingsPage />
      ) : (
        <div className="p-8 text-center text-red-500 font-bold max-w-md mx-auto my-12 bg-red-500/10 border border-red-500/30 rounded-2xl">
          Admin only
        </div>
      );
    }

    if (
      currentRoute === '/admin/payat-settings' ||
      currentRoute === '/payat-settings'
    ) {
      return isAdmin ? (
        <AdminPayAtSettingsPage />
      ) : (
        <div className="p-8 text-center text-red-500 font-bold max-w-md mx-auto my-12 bg-red-500/10 border border-red-500/30 rounded-2xl">
          Admin only
        </div>
      );
    }
    if (currentRoute === '/admin/give-ticket') {
      return isAdmin ? (
        <AdminGiveTicketPage />
      ) : (
        <div className="p-8 text-center text-red-500 font-bold max-w-md mx-auto my-12 bg-red-500/10 border border-red-500/30 rounded-2xl">
          Admin only
        </div>
      );
    }
    if (
      currentRoute === '/admin/live-payments' ||
      currentRoute === '/live-payments'
    ) {
      return isAdmin ? (
        <AdminLivePaymentsPage />
      ) : (
        <div className="p-8 text-center text-red-500 font-bold max-w-md mx-auto my-12 bg-red-500/10 border border-red-500/30 rounded-2xl">
          Admin only
        </div>
      );
    }
    if (
      currentRoute === '/admin/logo-settings' ||
      currentRoute === '/admin/logo' ||
      currentRoute === '/logo-settings' ||
      currentRoute === '/change-logo' ||
      currentRoute === '/branding'
    ) {
      return isAdmin ? (
        <AdminLogoSettingsPage />
      ) : (
        <div className="p-8 text-center text-red-500 font-bold max-w-md mx-auto my-12 bg-red-500/10 border border-red-500/30 rounded-2xl">
          Admin only
        </div>
      );
    }
    if (
      currentRoute === '/admin/icon-settings' ||
      currentRoute === '/admin/app-icon' ||
      currentRoute === '/app-icon' ||
      currentRoute === '/icon-settings' ||
      currentRoute === '/change-icon'
    ) {
      return isAdmin ? (
        <AppIconSettingsPage />
      ) : (
        <div className="p-8 text-center text-red-500 font-bold max-w-md mx-auto my-12 bg-red-500/10 border border-red-500/30 rounded-2xl">
          Admin only
        </div>
      );
    }

    // 6. Protected User Account routes
    if (currentRoute === '/wallet') {
      return <WalletPage />;
    }
    if (currentRoute === '/top-up' || currentRoute === '/wallet/top-up') {
      return <PayshapTopUpPage />;
    }
    if (currentRoute === '/tickets') {
      return <TicketsPage />;
    }
    if (currentRoute === '/profile') {
      return <ProfilePage />;
    }
    if (currentRoute === '/check-in') {
      return isStaff ? <CheckInPage /> : <TicketsPage />;
    }
    if (currentRoute === '/staff/check-in' || currentRoute === '/check-in-door') {
      return isStaff ? <StaffCheckInPage /> : <TicketsPage />;
    }
    if (currentRoute === '/history') {
      return <HistoryPage />;
    }
    if (currentRoute === '/every-cent' || currentRoute === '/spending-breakdown' || currentRoute === '/statement') {
      return <EveryCentPage />;
    }
    if (currentRoute.startsWith('/customer/')) {
      return <CustomerProfileViewPage />;
    }
    if (currentRoute === '/food-drinks' || currentRoute === '/orders' || currentRoute === '/cart') {
      return <FoodDrinksPage />;
    }

    if (currentRoute === '/verify-id') {
      return <VerifyIdPage />;
    }
    if (currentRoute === '/reserved') {
      return <ReservedPage />;
    }

    return <StoresPage />;
  };

  return (
    <div className="min-h-screen bg-[#000000] text-white flex flex-col selection:bg-[#FACC15] selection:text-black">
      {/* Top Header */}
      <Header />

      {/* Welcome Toast Banner */}
      <WelcomeBanner />

      {/* Main Page Content */}
      <main className="flex-1 w-full max-w-md mx-auto relative px-3 pb-28">
        <Suspense fallback={<ViewLoadingFallback />}>
          {renderCurrentView()}
        </Suspense>
      </main>

      {/* Fixed Bottom Navigation - ONLY show if user is registered */}
      <BottomNav />

      {/* Lazy Modals wrapped in Suspense for instant main page load */}
      <Suspense fallback={<ModalLoadingFallback />}>
        {/* Buy Ticket with ID tracking modal */}
        {selectedBuyingEvent && <BuyTicketModal />}

        {/* Active Modals */}
        {activeModal === 'wallet' && <WalletModal />}
        {activeModal === 'ticket-history' && <TicketHistoryModal />}
        {(activeModal === 'ticket-detail' || activeModal === 'ticket-success') && (
          <TicketDetailModal />
        )}
        {activeModal === 'add-event' && <AddEventModal />}
        {activeModal === 'my-stores' && <MyStoresModal />}
        {activeModal === 'store-requests' && <StoreRequestsModal />}
        {activeModal === 'promoter-dashboard' && <PromoterDashboardModal />}
        {activeModal === 'admin-console' && <AdminConsoleModal />}
        {activeModal === 'app-lock-settings' && <AppLockSettingsModal />}
        {(activeModal === 'store-manager' || activeModal === 'add-store') && <StoreManagerModal />}
        {activeModal === 'reset-password-otp' && <ResetPasswordOtpModal />}
        {activeModal === 'new-password' && <NewPasswordModal />}
        {activeModal === 'terms' && <TermsModal />}
        {activeModal === 'ticket-qr-scanner' && (
          <TicketQrScannerModal
            isOpen={true}
            onClose={() => setActiveModal(null)}
          />
        )}
        {(activeModal === 'event-food-preorder' || eventPreorderEvent) && (
          <EventFoodPreOrderModal
            event={eventPreorderEvent}
            isOpen={activeModal === 'event-food-preorder'}
            onClose={() => {
              setActiveModal(null);
              setEventPreorderEvent(null);
            }}
          />
        )}

        {/* Admin 5-Lock Security Modal */}
        {isAdminSecurityModalOpen && (
          <AdminSecurityModal
            isOpen={isAdminSecurityModalOpen}
            onClose={() => setIsAdminSecurityModalOpen(false)}
            onSuccess={handleAdminSecuritySuccess}
          />
        )}

        {/* Driver Dashboard Hub Modal (popup when opened from delivery cards or non-driver menu) */}
        {activeModal === 'driver-dashboard' && (
          <DriverDashboardModal
            isOpen={true}
            onClose={() => setActiveModal(null)}
          />
        )}
        {/* Customer Support Chat Modal */}
        {isSupportModalOpen && <CustomerSupportModal />}
      </Suspense>

      {/* Floating Customer Support Button visible on ALL screens */}
      <FloatingSupportButton />

      {/* Real-time Network Offline Warning */}
      <OfflineIndicator />

      {/* Real System Permission Denied Dialog + Open Settings */}
      <PermissionNeededNotice />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
