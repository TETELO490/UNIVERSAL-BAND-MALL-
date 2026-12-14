import React, { useState, useEffect } from 'react';
import { useApp, BYPASS_FIVE_ADMIN_LOCKS } from '../../context/AppContext';
import { db, auth, doc, getDoc, setDoc, serverTimestamp, sendSignInLinkToEmail } from '../../supabase';
import { sha256, isAuthorizedAdminEmail } from '../../utils/cryptoHelper';
import {
  enrollFingerprintBiometrics,
  authenticateWithBiometrics,
  isRealCredentialId,
} from '../../utils/multiLockSecurity';
import { PatternGrid } from '../security/PatternGrid';
import {
  ShieldCheck,
  X,
  Eye,
  EyeOff,
  KeyRound,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Sparkles,
  ArrowRight,
  HelpCircle,
  Fingerprint,
  Check,
  RefreshCw,
} from 'lucide-react';

interface AdminSecurityModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export type LockType = 'PIN' | 'PASSWORD' | 'LUCKY' | 'PATTERN' | 'FINGERPRINT';

interface AdminLocksVault {
  accountEmail?: string;
  pin: string;
  pinHash: string;
  passwordHash: string;
  luckyNumber: string;
  luckyNumberHash: string;
  pattern: number[];
  patternHash: string;
  fingerprintCredentialId?: string;
  fingerprintCredentialIds?: string[];
  fingerprintEnrolled?: boolean;
  recoveryEmail: string;
  isSetupComplete: boolean;
  updatedAt: string;
}

const STORAGE_KEY = 'ub_admin_security_vault_v5';

export const AdminSecurityModal: React.FC<AdminSecurityModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const { currentUser, pendingAdminAuthUser, cancelAdminLogin } = useApp();

  const hasVerifiedAdminForBypass = Boolean(
    BYPASS_FIVE_ADMIN_LOCKS &&
      (pendingAdminAuthUser ||
        (auth?.currentUser &&
          (isAuthorizedAdminEmail(auth.currentUser.email || undefined) ||
            (currentUser?.role || '').toLowerCase() === 'admin')))
  );

  useEffect(() => {
    if (isOpen && hasVerifiedAdminForBypass) {
      onSuccess();
    }
  }, [isOpen, hasVerifiedAdminForBypass, onSuccess]);

  const [modalMode, setModalMode] = useState<
    'SETUP' | 'VERIFY' | 'FINGERPRINT_EMAIL_VERIFY' | 'FORGOT_PATTERN'
  >('VERIFY');
  const [activeLockTab, setActiveLockTab] = useState<LockType>('PIN');

  const [vault, setVault] = useState<AdminLocksVault | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [successMessage, setSuccessMessage] = useState<string>('');
  const [isShaking, setIsShaking] = useState<boolean>(false);

  // 5-Lock Verification State (ALL 5 must be unlocked one-by-one)
  const [verifiedLocks, setVerifiedLocks] = useState<{
    PIN: boolean;
    PASSWORD: boolean;
    LUCKY: boolean;
    PATTERN: boolean;
    FINGERPRINT: boolean;
  }>({
    PIN: false,
    PASSWORD: false,
    LUCKY: false,
    PATTERN: false,
    FINGERPRINT: false,
  });

  const [failCounts, setFailCounts] = useState<{
    PIN: number;
    PASSWORD: number;
    LUCKY: number;
    PATTERN: number;
    FINGERPRINT: number;
  }>({
    PIN: 0,
    PASSWORD: 0,
    LUCKY: 0,
    PATTERN: 0,
    FINGERPRINT: 0,
  });

  // Verification Inputs
  const [verifyPin, setVerifyPin] = useState<string>('');
  const [verifyPassword, setVerifyPassword] = useState<string>('');
  const [showVerifyPassword, setShowVerifyPassword] = useState<boolean>(false);
  const [verifyLuckyNumber, setVerifyLuckyNumber] = useState<string>('');
  const [verifyPattern, setVerifyPattern] = useState<number[]>([]);
  const [isVerifyingFingerprint, setIsVerifyingFingerprint] = useState<boolean>(false);

  // Setup Wizard Inputs (All 5 Locks)
  const [setupStep, setSetupStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [setupPin, setSetupPin] = useState<string>('');
  const [setupConfirmPin, setSetupConfirmPin] = useState<string>('');
  const [setupPassword, setSetupPassword] = useState<string>('');
  const [setupConfirmPassword, setSetupConfirmPassword] = useState<string>('');
  const [showSetupPassword, setShowSetupPassword] = useState<boolean>(false);
  const [setupLuckyNumber, setSetupLuckyNumber] = useState<string>('');
  const [setupConfirmLuckyNumber, setSetupConfirmLuckyNumber] = useState<string>('');
  const [setupRecoveryEmail, setSetupRecoveryEmail] = useState<string>(
    'admin@universalband.co.za'
  );
  const [setupPattern, setSetupPattern] = useState<number[]>([]);
  const [setupConfirmPattern, setSetupConfirmPattern] = useState<number[]>([]);
  const [isConfirmingPattern, setIsConfirmingPattern] = useState<boolean>(false);
  const [setupFingerprintCredId, setSetupFingerprintCredId] = useState<string>('');
  const [isEnrollingFingerprint, setIsEnrollingFingerprint] = useState<boolean>(false);
  const [setupEmailLinkSent, setSetupEmailLinkSent] = useState<boolean>(false);
  const [setupEmailLinkVerified, setSetupEmailLinkVerified] = useState<boolean>(false);

  const [resendCooldown, setResendCooldown] = useState<number>(0);
  const [showPattern, setShowPattern] = useState<boolean>(true);
  const [patternAttemptsLeft, setPatternAttemptsLeft] = useState<number>(3);

  // Forgot Pattern Reset States (never deletes account)
  const [forgotStep, setForgotStep] = useState<'AUTH' | 'DRAW' | 'CONFIRM'>('AUTH');
  const [forgotPin, setForgotPin] = useState<string>('');
  const [forgotPassword, setForgotPassword] = useState<string>('');
  const [showForgotPassword, setShowForgotPassword] = useState<boolean>(false);
  const [forgotNewPattern, setForgotNewPattern] = useState<number[]>([]);
  const [forgotConfirmPattern, setForgotConfirmPattern] = useState<number[]>([]);
  const [isSavingForgotPattern, setIsSavingForgotPattern] = useState<boolean>(false);

  const triggerError = (msg: string) => {
    setErrorMessage(msg);
    setIsShaking(true);
    try {
      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        navigator.vibrate([100, 50, 100]);
      }
    } catch (_) {}
    setTimeout(() => setIsShaking(false), 500);
  };

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const t = setInterval(() => {
      setResendCooldown((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(t);
  }, [resendCooldown]);

  // Load / Reset Vault on modal open
  useEffect(() => {
    if (!isOpen) return;

    setErrorMessage('');
    setSuccessMessage('');
    setVerifyPin('');
    setVerifyPassword('');
    setVerifyLuckyNumber('');
    setVerifyPattern([]);
    setPatternAttemptsLeft(3);
    setIsConfirmingPattern(false);
    setIsVerifyingFingerprint(false);
    setVerifiedLocks({
      PIN: false,
      PASSWORD: false,
      LUCKY: false,
      PATTERN: false,
      FINGERPRINT: false,
    });
    setFailCounts({
      PIN: 0,
      PASSWORD: 0,
      LUCKY: 0,
      PATTERN: 0,
      FINGERPRINT: 0,
    });
    setLoading(true);

    const resolvedAdminEmail = (
      pendingAdminAuthUser?.email ||
      currentUser?.email ||
      localStorage.getItem('ub_admin_email') ||
      'admin@universalband.co.za'
    )
      .trim()
      .toLowerCase();

    const initVault = async () => {
      if (hasVerifiedAdminForBypass) return;
      try {
        // Enforce all 5 locks start locked on every verification session across every device
        setVerifiedLocks({
          PIN: false,
          PASSWORD: false,
          LUCKY: false,
          PATTERN: false,
          FINGERPRINT: false,
        });
        sessionStorage.removeItem('ub_admin_5locks_passed');

        let loadedVault: AdminLocksVault | null = null;

        const normalizeCloudVault = (data: Record<string, any>): AdminLocksVault => {
          const credList: string[] = Array.isArray(data.fingerprintCredentialIds)
            ? data.fingerprintCredentialIds.filter((c: unknown) => typeof c === 'string' && isRealCredentialId(c))
            : [];
          if (isRealCredentialId(data.fingerprintCredentialId) && !credList.includes(data.fingerprintCredentialId)) {
            credList.push(data.fingerprintCredentialId);
          }
          return {
            accountEmail: (data.accountEmail || data.recoveryEmail || resolvedAdminEmail).trim().toLowerCase(),
            pin: '',
            pinHash: data.pinHash || '',
            passwordHash: data.passwordHash || '',
            luckyNumber: '',
            luckyNumberHash: data.luckyNumberHash || '',
            pattern: [],
            patternHash: data.patternHash || '',
            fingerprintCredentialId: credList[0] || data.fingerprintCredentialId || '',
            fingerprintCredentialIds: credList,
            fingerprintEnrolled: credList.length > 0 || Boolean(data.fingerprintCredentialId),
            recoveryEmail: (data.recoveryEmail || resolvedAdminEmail).trim().toLowerCase(),
            isSetupComplete: true,
            updatedAt: new Date().toISOString(),
          };
        };

        try {
          // 1. Fetch from Firestore linked to Admin Account email
          const snap = await getDoc(doc(db, 'adminSecurity', resolvedAdminEmail));
          if (snap.exists()) {
            const data = snap.data();
            if (data.isSetupComplete && data.pinHash && data.passwordHash) {
              loadedVault = normalizeCloudVault(data);
              localStorage.setItem(`${STORAGE_KEY}_${resolvedAdminEmail}`, JSON.stringify(loadedVault));
              localStorage.setItem(STORAGE_KEY, JSON.stringify(loadedVault));
            }
          }

          // 2. Fallback to root if email doc not found yet
          if (!loadedVault) {
            const rootSnap = await getDoc(doc(db, 'adminSecurity', 'admin_security_root'));
            if (rootSnap.exists()) {
              const data = rootSnap.data();
              if (data.isSetupComplete && data.pinHash && data.passwordHash) {
                loadedVault = normalizeCloudVault(data);
                await setDoc(doc(db, 'adminSecurity', resolvedAdminEmail), {
                  ...loadedVault,
                  updatedAt: serverTimestamp(),
                });
                localStorage.setItem(`${STORAGE_KEY}_${resolvedAdminEmail}`, JSON.stringify(loadedVault));
                localStorage.setItem(STORAGE_KEY, JSON.stringify(loadedVault));
              }
            }
          }
        } catch (fsErr) {
          console.warn('Firestore cross-device fetch notice:', fsErr);
        }

        if (!loadedVault) {
          const emailScopedRaw = localStorage.getItem(`${STORAGE_KEY}_${resolvedAdminEmail}`);
          const localRaw = emailScopedRaw || localStorage.getItem(STORAGE_KEY);
          if (localRaw) {
            try {
              const parsed = JSON.parse(localRaw);
              const parsedEmail = (parsed?.accountEmail || parsed?.recoveryEmail || '').trim().toLowerCase();
              if (parsed && parsed.isSetupComplete && (!parsedEmail || parsedEmail === resolvedAdminEmail)) {
                loadedVault = parsed;
              }
            } catch (_) {}
          }
        }

        if (loadedVault && loadedVault.isSetupComplete) {
          setVault(loadedVault);
          setModalMode('VERIFY');
          setActiveLockTab('PIN');
        } else {
          setVault(null);
          setModalMode('SETUP');
          setSetupStep(1);
          setSetupPin('');
          setSetupConfirmPin('');
          setSetupPassword('');
          setSetupConfirmPassword('');
          setSetupLuckyNumber('');
          setSetupConfirmLuckyNumber('');
          setSetupPattern([]);
          setSetupConfirmPattern([]);
          setSetupFingerprintCredId('');
          setSetupRecoveryEmail(resolvedAdminEmail || 'admin@universalband.co.za');
        }
      } catch (e) {
        console.warn('Error loading admin locks vault:', e);
        setModalMode('SETUP');
      } finally {
        setLoading(false);
      }
    };

    initVault();
  }, [isOpen, currentUser?.email, pendingAdminAuthUser?.email]);

  if (!isOpen) return null;

  // Helper: check if all 5 locks are verified
  const checkAllLocksPassed = (updated: typeof verifiedLocks) => {
    return (
      updated.PIN &&
      updated.PASSWORD &&
      updated.LUCKY &&
      updated.PATTERN &&
      updated.FINGERPRINT
    );
  };

  const getNextUnverifiedLock = (
    current: LockType,
    updated: typeof verifiedLocks
  ): LockType => {
    const sequence: LockType[] = [
      'PIN',
      'PASSWORD',
      'LUCKY',
      'PATTERN',
      'FINGERPRINT',
    ];
    const next = sequence.find((k) => !updated[k]);
    return next || current;
  };

  const markLockPassed = (lock: LockType) => {
    const updated = { ...verifiedLocks, [lock]: true };
    setVerifiedLocks(updated);
    setErrorMessage('');
    const passedCount = Object.values(updated).filter(Boolean).length;

    if (checkAllLocksPassed(updated)) {
      setSuccessMessage('All 5 logs unlocked! Access Granted to Admin Dashboard...');
      localStorage.setItem('ub_admin_session', 'true');
      sessionStorage.setItem('ub_admin_5locks_passed', 'true');
      setTimeout(() => {
        onSuccess();
      }, 700);
    } else {
      const nextLock = getNextUnverifiedLock(lock, updated);
      setSuccessMessage(`Unlock all 5 logs to continue - ${passedCount}/5 unlocked`);
      setTimeout(() => {
        setSuccessMessage('');
        setActiveLockTab(nextLock);
      }, 600);
    }
  };

  const recordLockFailure = (lock: LockType, failMsg: string) => {
    setFailCounts((prev) => ({
      ...prev,
      [lock]: prev[lock] + 1,
    }));
    triggerError(failMsg);
  };

  // --- VERIFY HANDLERS ---
  const handleVerifyPin = async (pinAttempt: string) => {
    setErrorMessage('');
    if (!vault || pinAttempt.length !== 4) return;

    const hash = await sha256(pinAttempt.trim());
    const matched = vault.pinHash
      ? hash === vault.pinHash
      : pinAttempt.trim() === vault.pin;

    if (matched) {
      markLockPassed('PIN');
      setVerifyPin('');
    } else {
      recordLockFailure('PIN', 'PIN verification failed. Try again.');
      setVerifyPin('');
    }
  };

  const handleVerifyPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    if (!vault) return;

    if (!verifyPassword.trim()) {
      triggerError('Please enter your admin password.');
      return;
    }

    const hash = await sha256(verifyPassword.trim());
    if (hash === vault.passwordHash) {
      markLockPassed('PASSWORD');
      setVerifyPassword('');
    } else {
      recordLockFailure('PASSWORD', 'Password verification failed. Try again.');
    }
  };

  const handleVerifyLuckyNumber = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    if (!vault) return;

    if (!verifyLuckyNumber.trim()) {
      triggerError('Please enter your secret lucky number.');
      return;
    }

    const hash = await sha256(verifyLuckyNumber.trim().toLowerCase());
    const matched = vault.luckyNumberHash
      ? hash === vault.luckyNumberHash
      : verifyLuckyNumber.trim().toLowerCase() === vault.luckyNumber.toLowerCase();

    if (matched) {
      markLockPassed('LUCKY');
      setVerifyLuckyNumber('');
    } else {
      recordLockFailure('LUCKY', 'Lucky Number verification failed. Try again.');
    }
  };

  const handleVerifyPattern = async () => {
    setErrorMessage('');
    if (!vault) return;

    if (verifyPattern.length < 4) {
      triggerError('Pattern must connect at least 4 dots.');
      return;
    }

    const patternString = verifyPattern.join('-');
    const hash = await sha256(patternString);
    let matched = false;

    if (vault.patternHash) {
      matched = hash === vault.patternHash;
    }
    if (!matched && Array.isArray(vault.pattern) && vault.pattern.length >= 4) {
      matched = patternString === vault.pattern.join('-');
    }

    if (matched) {
      setPatternAttemptsLeft(3);
      markLockPassed('PATTERN');
      setVerifyPattern([]);
    } else {
      const remaining = patternAttemptsLeft - 1;
      if (remaining > 0) {
        setPatternAttemptsLeft(remaining);
        recordLockFailure(
          'PATTERN',
          `Wrong pattern, ${remaining} attempt${remaining === 1 ? '' : 's'} left`
        );
      } else {
        setPatternAttemptsLeft(3);
        recordLockFailure(
          'PATTERN',
          'Wrong pattern, 0 attempts left. Draw carefully again or tap Forgot Pattern? below.'
        );
      }
      setVerifyPattern([]);
    }
  };

  const handleOpenForgotPattern = () => {
    setErrorMessage('');
    setSuccessMessage('');
    setForgotStep('AUTH');
    setForgotPin('');
    setForgotPassword('');
    setShowForgotPassword(false);
    setForgotNewPattern([]);
    setForgotConfirmPattern([]);
    setModalMode('FORGOT_PATTERN');
  };

  const handleVerifyForgotPatternAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    if (!vault) return;
    if (forgotPin.trim().length !== 4) {
      triggerError('Enter your 4-digit Admin PIN.');
      return;
    }
    if (!forgotPassword.trim()) {
      triggerError('Enter your Admin Password.');
      return;
    }
    const pinHash = await sha256(forgotPin.trim());
    const passHash = await sha256(forgotPassword.trim());
    const pinOk = vault.pinHash ? pinHash === vault.pinHash : forgotPin.trim() === vault.pin;
    const passOk = vault.passwordHash ? passHash === vault.passwordHash : false;
    if (!pinOk || !passOk) {
      triggerError('Admin PIN or Password does not match. Account preserved.');
      return;
    }
    setForgotStep('DRAW');
  };

  const handleSaveForgotPattern = async () => {
    setErrorMessage('');
    if (!vault) return;
    if (forgotConfirmPattern.length < 4) {
      triggerError('Pattern must connect at least 4 dots.');
      return;
    }
    if (forgotNewPattern.join('-') !== forgotConfirmPattern.join('-')) {
      triggerError('Patterns do not match, try again');
      setForgotNewPattern([]);
      setForgotConfirmPattern([]);
      setForgotStep('DRAW');
      return;
    }

    setIsSavingForgotPattern(true);
    try {
      const newPattern = [...forgotNewPattern];
      const newPatternHash = await sha256(newPattern.join('-'));
      const adminEmail = (
        vault.accountEmail ||
        vault.recoveryEmail ||
        pendingAdminAuthUser?.email ||
        currentUser?.email ||
        localStorage.getItem('ub_admin_email') ||
        'admin@universalband.co.za'
      )
        .trim()
        .toLowerCase();

      const updatedVault: AdminLocksVault = {
        ...vault,
        accountEmail: adminEmail,
        pin: '',
        luckyNumber: '',
        pattern: [],
        patternHash: newPatternHash,
        updatedAt: new Date().toISOString(),
      };

      localStorage.setItem(`${STORAGE_KEY}_${adminEmail}`, JSON.stringify(updatedVault));
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedVault));

      await setDoc(doc(db, 'adminSecurity', adminEmail), {
        ...updatedVault,
        updatedAt: serverTimestamp(),
      });
      await setDoc(doc(db, 'adminSecurity', 'admin_security_root'), {
        ...updatedVault,
        updatedAt: serverTimestamp(),
      });

      setVault(updatedVault);
      setPatternAttemptsLeft(3);
      setVerifyPattern([]);
      setForgotNewPattern([]);
      setForgotConfirmPattern([]);
      setForgotPin('');
      setForgotPassword('');
      setModalMode('VERIFY');
      setActiveLockTab('PATTERN');
      setSuccessMessage('Pattern reset successfully! Draw your new pattern to unlock.');
    } catch (err: any) {
      triggerError(err?.message || 'Failed to save new pattern.');
    } finally {
      setIsSavingForgotPattern(false);
    }
  };

  const handleVerifyFingerprint = async () => {
    setErrorMessage('');
    setSuccessMessage('');
    if (!vault) return;

    const credIds = Array.from(
      new Set(
        [
          ...(Array.isArray(vault.fingerprintCredentialIds) ? vault.fingerprintCredentialIds : []),
          vault.fingerprintCredentialId || '',
        ].filter((c) => isRealCredentialId(c))
      )
    );

    if (credIds.length === 0) {
      triggerError('No hardware fingerprint enrolled in admin vault. Enroll below.');
      return;
    }

    setIsVerifyingFingerprint(true);
    try {
      const res = await authenticateWithBiometrics(
        credIds,
        vault.recoveryEmail
      );
      if (res.success) {
        markLockPassed('FINGERPRINT');
      } else {
        recordLockFailure(
          'FINGERPRINT',
          res.message || 'Fingerprint verification failed. Try again.'
        );
      }
    } catch (err: any) {
      recordLockFailure(
        'FINGERPRINT',
        err?.message || 'Fingerprint sensor error. Try again.'
      );
    } finally {
      setIsVerifyingFingerprint(false);
    }
  };

  // --- SETUP WIZARD HANDLERS (5 LOCKS) ---
  const handleSendSetupEmailLink = async () => {
    setErrorMessage('');
    setSuccessMessage('');
    const adminEmail =
      setupRecoveryEmail.trim().toLowerCase() ||
      currentUser?.email ||
      'admin@universalband.co.za';
    setLoading(true);

    try {
      const sentAt = Date.now();
      const expiresAt = sentAt + 60 * 60 * 1000;
      localStorage.setItem(
        `ub_fingerprint_link_${adminEmail}`,
        JSON.stringify({ sentAt, expiresAt, verified: false })
      );

      try {
        await sendSignInLinkToEmail(auth, adminEmail, {
          url: window.location.origin + '?verify_fingerprint=true',
          handleCodeInApp: true,
        });
      } catch (authErr) {
        console.warn('sendSignInLinkToEmail notice:', authErr);
      }

      setSetupEmailLinkSent(true);
      setResendCooldown(60);
      setSuccessMessage(
        `Verification link sent to ${adminEmail}! Tap the link in your email to confirm.`
      );
    } catch (err: any) {
      triggerError(err?.message || 'Failed to dispatch verification link.');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmSetupEmailVerified = () => {
    setSetupEmailLinkVerified(true);
    setSuccessMessage('Email link verified! Now touch hardware fingerprint sensor.');
  };

  const handleSetupEnrollFingerprint = async () => {
    setErrorMessage('');
    setSuccessMessage('');
    setIsEnrollingFingerprint(true);
    try {
      const adminEmail =
        setupRecoveryEmail.trim().toLowerCase() ||
        currentUser?.email ||
        'admin@universalband.co.za';
      const res = await enrollFingerprintBiometrics(
        adminEmail,
        currentUser?.fullName || currentUser?.name || 'Universal Band Admin',
        currentUser?.id
      );
      if (res.success && isRealCredentialId(res.credentialId)) {
        setSetupFingerprintCredId(res.credentialId);
        setSuccessMessage('Hardware fingerprint enrolled cleanly! Now save all 5 locks.');
      } else {
        triggerError(res.message || 'Hardware fingerprint enrollment failed.');
      }
    } catch (err: any) {
      triggerError(err?.message || 'Biometric sensor error.');
    } finally {
      setIsEnrollingFingerprint(false);
    }
  };

  const handleCompleteSetup = async () => {
    setErrorMessage('');

    // Validate 1: PIN
    if (!setupPin || setupPin.length !== 4) {
      triggerError('Admin PIN must be exactly 4 digits.');
      setSetupStep(1);
      return;
    }
    if (setupPin !== setupConfirmPin) {
      triggerError('PIN confirmation does not match.');
      setSetupStep(1);
      return;
    }

    // Validate 2: Pass
    if (!setupPassword || setupPassword.length < 6) {
      triggerError('Admin password must be at least 6 characters.');
      setSetupStep(2);
      return;
    }
    if (setupPassword !== setupConfirmPassword) {
      triggerError('Password confirmation does not match.');
      setSetupStep(2);
      return;
    }

    // Validate 3: Lucky
    if (!setupLuckyNumber.trim()) {
      triggerError('Please enter your secret lucky number.');
      setSetupStep(3);
      return;
    }
    if (setupLuckyNumber.trim() !== setupConfirmLuckyNumber.trim()) {
      triggerError('Lucky number confirmation does not match.');
      setSetupStep(3);
      return;
    }

    // Validate 4: Pattern
    if (setupPattern.length < 4) {
      triggerError('Pattern must connect at least 4 dots.');
      setSetupStep(4);
      return;
    }
    if (setupPattern.join('-') !== setupConfirmPattern.join('-')) {
      triggerError('Pattern confirmation does not match. Redraw pattern to confirm.');
      setSetupStep(4);
      return;
    }

    // Validate 5: Fingerprint
    if (!isRealCredentialId(setupFingerprintCredId)) {
      triggerError('Please scan and enroll your hardware fingerprint sensor in Step 5.');
      setSetupStep(5);
      return;
    }

    setLoading(true);
    try {
      const pHash = await sha256(setupPin.trim());
      const passHash = await sha256(setupPassword.trim());
      const lHash = await sha256(setupLuckyNumber.trim().toLowerCase());
      const patHash = await sha256(setupPattern.join('-'));

      const adminEmail = (
        pendingAdminAuthUser?.email ||
        currentUser?.email ||
        localStorage.getItem('ub_admin_email') ||
        setupRecoveryEmail ||
        'admin@universalband.co.za'
      )
        .trim()
        .toLowerCase();

      const newVault: AdminLocksVault = {
        accountEmail: adminEmail,
        pin: '',
        pinHash: pHash,
        passwordHash: passHash,
        luckyNumber: '',
        luckyNumberHash: lHash,
        pattern: [],
        patternHash: patHash,
        fingerprintCredentialId: setupFingerprintCredId,
        fingerprintCredentialIds: [setupFingerprintCredId],
        fingerprintEnrolled: true,
        recoveryEmail:
          setupRecoveryEmail.trim().toLowerCase() || adminEmail,
        isSetupComplete: true,
        updatedAt: new Date().toISOString(),
      };

      localStorage.setItem(`${STORAGE_KEY}_${adminEmail}`, JSON.stringify(newVault));
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newVault));
      localStorage.setItem('ub_admin_session', 'true');
      sessionStorage.setItem('ub_admin_5locks_passed', 'true');

      try {
        await setDoc(doc(db, 'adminSecurity', adminEmail), {
          ...newVault,
          updatedAt: serverTimestamp(),
        });
        await setDoc(doc(db, 'adminSecurity', 'admin_security_root'), {
          ...newVault,
          updatedAt: serverTimestamp(),
        });
      } catch (fsErr) {
        console.warn('Firestore cross-device sync warning:', fsErr);
      }

      setVault(newVault);
      setSuccessMessage('All 5 Admin Locks Set Successfully');

      setTimeout(() => {
        onSuccess();
      }, 900);
    } catch (err: any) {
      triggerError(err?.message || 'Failed to save admin locks.');
    } finally {
      setLoading(false);
    }
  };

  // Re-enroll fingerprint flow via email link
  const handleInitiateFingerprintEmailLink = async () => {
    setErrorMessage('');
    setSuccessMessage('');
    setModalMode('FINGERPRINT_EMAIL_VERIFY');

    const adminEmail =
      vault?.recoveryEmail || currentUser?.email || 'admin@universalband.co.za';
    setLoading(true);

    try {
      const sentAt = Date.now();
      const expiresAt = sentAt + 60 * 60 * 1000;
      localStorage.setItem(
        `ub_fingerprint_link_${adminEmail}`,
        JSON.stringify({ sentAt, expiresAt, verified: false })
      );

      try {
        await sendSignInLinkToEmail(auth, adminEmail, {
          url: window.location.origin + '?verify_fingerprint=true',
          handleCodeInApp: true,
        });
      } catch (authErr) {
        console.warn('sendSignInLinkToEmail notice:', authErr);
      }

      setResendCooldown(60);
      setSuccessMessage(`Verification link dispatched to ${adminEmail}. Check your email.`);
    } catch (err: any) {
      triggerError(err?.message || 'Failed to dispatch verification link.');
    } finally {
      setLoading(false);
    }
  };

  const handleReEnrollFingerprintSensor = async () => {
    setErrorMessage('');
    setSuccessMessage('');
    setIsEnrollingFingerprint(true);
    try {
      const adminEmail = (
        vault?.accountEmail ||
        vault?.recoveryEmail ||
        pendingAdminAuthUser?.email ||
        currentUser?.email ||
        localStorage.getItem('ub_admin_email') ||
        'admin@universalband.co.za'
      )
        .trim()
        .toLowerCase();
      const res = await enrollFingerprintBiometrics(
        adminEmail,
        currentUser?.fullName || currentUser?.name || 'Universal Band Admin',
        currentUser?.id
      );
      if (res.success && isRealCredentialId(res.credentialId)) {
        const updatedVault = vault
          ? { ...vault }
          : ({
              accountEmail: adminEmail,
              pin: '',
              pinHash: '',
              passwordHash: '',
              luckyNumber: '',
              luckyNumberHash: '',
              pattern: [],
              patternHash: '',
              fingerprintCredentialIds: [],
              recoveryEmail: adminEmail,
              isSetupComplete: true,
              updatedAt: new Date().toISOString(),
            } as AdminLocksVault);

        const existingIds = Array.from(
          new Set(
            [
              ...(Array.isArray(updatedVault.fingerprintCredentialIds)
                ? updatedVault.fingerprintCredentialIds
                : []),
              updatedVault.fingerprintCredentialId || '',
            ].filter((c) => isRealCredentialId(c))
          )
        );
        if (!existingIds.includes(res.credentialId)) {
          existingIds.push(res.credentialId);
        }

        updatedVault.accountEmail = adminEmail;
        updatedVault.fingerprintCredentialId = res.credentialId;
        updatedVault.fingerprintCredentialIds = existingIds;
        updatedVault.fingerprintEnrolled = true;
        updatedVault.updatedAt = new Date().toISOString();

        localStorage.setItem(`${STORAGE_KEY}_${adminEmail}`, JSON.stringify(updatedVault));
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedVault));
        try {
          await setDoc(doc(db, 'adminSecurity', adminEmail), {
            ...updatedVault,
            updatedAt: serverTimestamp(),
          });
          await setDoc(doc(db, 'adminSecurity', 'admin_security_root'), {
            ...updatedVault,
            updatedAt: serverTimestamp(),
          });
        } catch (_) {}

        setVault(updatedVault);
        markLockPassed('FINGERPRINT');
        setSuccessMessage('Fingerprint enrolled. Tap to Verify');
        setTimeout(() => {
          setModalMode('VERIFY');
          setActiveLockTab('FINGERPRINT');
          setSuccessMessage('');
        }, 1000);
      } else {
        triggerError(res.message || 'Hardware fingerprint enrollment failed.');
      }
    } catch (err: any) {
      triggerError(err?.message || 'Biometric sensor error.');
    } finally {
      setIsEnrollingFingerprint(false);
    }
  };

  const handleKeypadPress = (
    val: string,
    target: 'verify' | 'setup_pin' | 'setup_confirm'
  ) => {
    let current = '';
    if (target === 'verify') current = verifyPin;
    else if (target === 'setup_pin') current = setupPin;
    else if (target === 'setup_confirm') current = setupConfirmPin;

    if (val === 'DEL') {
      const next = current.slice(0, -1);
      if (target === 'verify') setVerifyPin(next);
      else if (target === 'setup_pin') setSetupPin(next);
      else if (target === 'setup_confirm') setSetupConfirmPin(next);
      return;
    }

    if (val === 'CLR') {
      if (target === 'verify') setVerifyPin('');
      else if (target === 'setup_pin') setSetupPin('');
      else if (target === 'setup_confirm') setSetupConfirmPin('');
      return;
    }

    if (current.length >= 4) return;
    const next = current + val;

    if (target === 'verify') {
      setVerifyPin(next);
      if (next.length === 4) {
        handleVerifyPin(next);
      }
    } else if (target === 'setup_pin') {
      setSetupPin(next);
    } else if (target === 'setup_confirm') {
      setSetupConfirmPin(next);
    }
  };

  const verifiedCount = Object.values(verifiedLocks).filter(Boolean).length;
  const currentFailCount = failCounts[activeLockTab] || 0;

  const handleModalClose = () => {
    if ((modalMode === 'VERIFY' || modalMode === 'FORGOT_PATTERN') && !checkAllLocksPassed(verifiedLocks)) {
      triggerError(`Unlock all 5 logs to continue - ${verifiedCount}/5 unlocked`);
      return;
    }
    onClose();
  };

  const handleCancelAndExit = async () => {
    await cancelAdminLogin();
    onClose();
  };

  if (isOpen && hasVerifiedAdminForBypass) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div
        className={`w-full max-w-sm bg-[#161616] rounded-3xl border border-white/10 p-5 shadow-2xl relative max-h-[94vh] overflow-y-auto my-auto flex flex-col ${
          isShaking ? 'animate-bounce' : ''
        }`}
      >
        {/* Close Button */}
        <button
          onClick={handleModalClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-white p-1.5 rounded-full bg-white/5 hover:bg-white/10 transition cursor-pointer"
          title="Close"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-2.5 mb-3">
          <div className="w-9 h-9 rounded-2xl bg-[#FACC15] flex items-center justify-center text-black font-black text-xs shadow-md">
            UB
          </div>
          <div>
            <h2 className="text-base font-bold text-white tracking-tight flex items-center gap-1.5">
              <span>
                {modalMode === 'SETUP'
                  ? 'Set Up Your 5 Admin Locks'
                  : 'Admin 5-Lock Security Check'}
              </span>
              <span className="text-[9px] bg-yellow-400/20 text-[#FACC15] px-1.5 py-0.5 rounded font-extrabold border border-yellow-400/30 uppercase">
                ADMIN
              </span>
            </h2>
            <p className="text-[11px] text-gray-400">
              {modalMode === 'SETUP'
                ? 'Configure PIN, Pass, Lucky, Pattern, and Fingerprint'
                : `Unlock all 5 logs to continue - ${verifiedCount}/5 unlocked`}
            </p>
          </div>
        </div>

        {/* Status Alerts */}
        {errorMessage && (
          <div className="mb-3 p-3 bg-rose-950/80 border border-rose-500/40 rounded-xl text-rose-300 text-xs font-bold flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}
        {successMessage && (
          <div className="mb-3 p-3 bg-emerald-500/15 border border-emerald-500/40 rounded-xl text-emerald-400 text-xs font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}

        {/* MODE 1: 5-STEP SETUP WIZARD */}
        {modalMode === 'SETUP' && (
          <div className="flex flex-col gap-3">
            {/* Step Indicators in Exact Order */}
            <div className="grid grid-cols-5 gap-1 p-1 bg-white/5 rounded-xl border border-white/5 text-[9px] font-bold text-center">
              {[
                { step: 1 as const, label: '1. PIN' },
                { step: 2 as const, label: '2. Pass' },
                { step: 3 as const, label: '3. Lucky' },
                { step: 4 as const, label: '4. Pattern' },
                { step: 5 as const, label: '5. Touch' },
              ].map((s) => (
                <button
                  key={s.step}
                  type="button"
                  onClick={() => setSetupStep(s.step)}
                  className={`py-1.5 rounded-lg transition-all cursor-pointer ${
                    setupStep === s.step
                      ? 'bg-[#FACC15] text-black shadow'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>

            {/* STEP 1: SET PIN > CONFIRM PIN */}
            {setupStep === 1 && (
              <div className="flex flex-col gap-3 items-center py-1">
                <span className="text-xs font-bold text-gray-300 text-center">
                  Step 1: Set 4-Digit Admin PIN
                </span>

                <div className="flex justify-center gap-3 my-1">
                  {[0, 1, 2, 3].map((idx) => {
                    const filled = setupPin.length > idx;
                    return (
                      <div
                        key={idx}
                        className={`w-11 h-11 rounded-xl border-2 flex items-center justify-center transition-all ${
                          filled
                            ? 'border-[#FACC15] bg-[#FACC15]/20 text-[#FACC15] text-lg font-black'
                            : 'border-white/20 bg-white/5'
                        }`}
                      >
                        {filled ? '●' : ''}
                      </div>
                    );
                  })}
                </div>

                {setupPin.length === 4 && (
                  <div className="w-full">
                    <span className="text-xs text-gray-400 block mb-1 text-center">
                      Confirm your 4-digit PIN:
                    </span>
                    <div className="flex justify-center gap-3 mb-1">
                      {[0, 1, 2, 3].map((idx) => {
                        const filled = setupConfirmPin.length > idx;
                        return (
                          <div
                            key={idx}
                            className={`w-9 h-9 rounded-lg border flex items-center justify-center ${
                              filled
                                ? 'border-[#FACC15] bg-[#FACC15]/20 text-[#FACC15] font-black'
                                : 'border-white/20 bg-white/5'
                            }`}
                          >
                            {filled ? '●' : ''}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-3 gap-2 w-full max-w-[270px]">
                  {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'CLR', '0', 'DEL'].map((k) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() =>
                        handleKeypadPress(k, setupPin.length < 4 ? 'setup_pin' : 'setup_confirm')
                      }
                      className="py-2.5 bg-white/5 hover:bg-white/10 active:bg-[#FACC15] active:text-black rounded-xl text-white font-bold text-sm transition-colors border border-white/5 cursor-pointer"
                    >
                      {k}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (setupPin.length !== 4) {
                      triggerError('Please enter a 4-digit PIN.');
                      return;
                    }
                    if (setupPin !== setupConfirmPin) {
                      triggerError('PIN confirmation does not match. Please re-enter confirm PIN.');
                      setSetupConfirmPin('');
                      return;
                    }
                    setErrorMessage('');
                    setSetupStep(2);
                  }}
                  className="mt-1 w-full bg-[#FACC15] text-black font-black py-3 rounded-xl hover:bg-[#eab308] transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-lg"
                >
                  <span>Next: Set Pass (Password)</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* STEP 2: SET PASS > CONFIRM PASS */}
            {setupStep === 2 && (
              <div className="flex flex-col gap-3 py-1">
                <span className="text-xs font-bold text-gray-300">
                  Step 2: Set Admin Pass (Password / Passphrase)
                </span>
                <div className="relative">
                  <input
                    type={showSetupPassword ? 'text' : 'password'}
                    value={setupPassword}
                    onChange={(e) => setSetupPassword(e.target.value)}
                    placeholder="Enter new admin pass (min 6 characters)"
                    className="w-full bg-black/60 border border-white/20 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-[#FACC15]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowSetupPassword(!showSetupPassword)}
                    className="absolute right-3 top-3 text-gray-400 hover:text-white cursor-pointer"
                  >
                    {showSetupPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                <input
                  type={showSetupPassword ? 'text' : 'password'}
                  value={setupConfirmPassword}
                  onChange={(e) => setSetupConfirmPassword(e.target.value)}
                  placeholder="Confirm admin pass"
                  className="w-full bg-black/60 border border-white/20 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-[#FACC15]"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!setupPassword || setupPassword.length < 6) {
                      triggerError('Pass must be at least 6 characters.');
                      return;
                    }
                    if (setupPassword !== setupConfirmPassword) {
                      triggerError('Pass confirmation does not match.');
                      return;
                    }
                    setErrorMessage('');
                    setSetupStep(3);
                  }}
                  className="mt-1 w-full bg-[#FACC15] text-black font-black py-3 rounded-xl hover:bg-[#eab308] transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-lg"
                >
                  <span>Next: Set Lucky Number</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* STEP 3: SET LUCKY > CONFIRM LUCKY */}
            {setupStep === 3 && (
              <div className="flex flex-col gap-3 py-1">
                <span className="text-xs font-bold text-gray-300">
                  Step 3: Set Secret Lucky Number / Code
                </span>
                <div>
                  <label className="text-[11px] text-gray-400 block mb-1">
                    Your Secret Lucky Number(s)
                  </label>
                  <input
                    type="text"
                    value={setupLuckyNumber}
                    onChange={(e) => setSetupLuckyNumber(e.target.value)}
                    placeholder="e.g. 7 or 777"
                    className="w-full bg-black/60 border border-white/20 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-[#FACC15]"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-gray-400 block mb-1">
                    Confirm Lucky Number
                  </label>
                  <input
                    type="text"
                    value={setupConfirmLuckyNumber}
                    onChange={(e) => setSetupConfirmLuckyNumber(e.target.value)}
                    placeholder="Re-enter lucky number"
                    className="w-full bg-black/60 border border-white/20 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-[#FACC15]"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-gray-400 block mb-1">
                    Admin Recovery Email
                  </label>
                  <input
                    type="email"
                    value={setupRecoveryEmail}
                    onChange={(e) => setSetupRecoveryEmail(e.target.value)}
                    placeholder="admin@universalband.co.za"
                    className="w-full bg-black/60 border border-white/20 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-[#FACC15]"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (!setupLuckyNumber.trim()) {
                      triggerError('Please enter your secret lucky number.');
                      return;
                    }
                    if (setupLuckyNumber.trim() !== setupConfirmLuckyNumber.trim()) {
                      triggerError('Lucky number confirmation does not match.');
                      return;
                    }
                    if (!setupRecoveryEmail.trim()) {
                      triggerError('Please enter admin recovery email.');
                      return;
                    }
                    setErrorMessage('');
                    setSetupStep(4);
                  }}
                  className="mt-1 w-full bg-[#FACC15] text-black font-black py-3 rounded-xl hover:bg-[#eab308] transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-lg"
                >
                  <span>Next: Draw Pattern Lock</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* STEP 4: SET PATTERN > CONFIRM PATTERN */}
            {setupStep === 4 && (
              <div className="flex flex-col gap-3 items-center py-1">
                <div className="w-full flex items-center justify-between px-1">
                  <span className="text-xs font-bold text-gray-300">
                    {!isConfirmingPattern
                      ? 'Draw new pattern (min 4 dots)'
                      : 'Draw pattern again to confirm'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowPattern((prev) => !prev)}
                    className="text-[11px] font-bold text-[#FACC15] flex items-center gap-1 cursor-pointer"
                  >
                    {showPattern ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    <span>{showPattern ? 'Hide pattern' : 'Show pattern'}</span>
                  </button>
                </div>

                {!isConfirmingPattern ? (
                  <PatternGrid
                    dots={[0, 1, 2, 3, 4, 5, 6, 7, 8]}
                    value={setupPattern}
                    onChange={(next) => {
                      setErrorMessage('');
                      setSetupPattern(next);
                    }}
                    showNumbers={showPattern}
                    sizeClassName="w-60 h-60"
                  />
                ) : (
                  <PatternGrid
                    dots={[0, 1, 2, 3, 4, 5, 6, 7, 8]}
                    value={setupConfirmPattern}
                    onChange={(next) => {
                      setErrorMessage('');
                      setSetupConfirmPattern(next);
                    }}
                    showNumbers={showPattern}
                    sizeClassName="w-60 h-60"
                  />
                )}

                <div className="flex gap-2 w-full max-w-[260px]">
                  <button
                    type="button"
                    onClick={() => {
                      if (!isConfirmingPattern) setSetupPattern([]);
                      else setSetupConfirmPattern([]);
                    }}
                    className="flex-1 py-2 bg-white/5 border border-white/10 rounded-xl text-xs text-gray-300 hover:text-white flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Clear</span>
                  </button>
                </div>

                {!isConfirmingPattern ? (
                  <button
                    type="button"
                    onClick={() => {
                      if (setupPattern.length < 4) {
                        triggerError('Pattern must connect at least 4 dots.');
                        return;
                      }
                      setErrorMessage('');
                      setSetupConfirmPattern([]);
                      setIsConfirmingPattern(true);
                    }}
                    className="mt-1 w-full bg-[#FACC15] text-black font-black py-3 rounded-xl hover:bg-[#eab308] transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-lg"
                  >
                    <span>Next: Confirm Pattern</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      if (setupConfirmPattern.length < 4) {
                        triggerError('Pattern must connect at least 4 dots.');
                        return;
                      }
                      if (setupPattern.join('-') !== setupConfirmPattern.join('-')) {
                        triggerError('Patterns do not match, try again');
                        setSetupPattern([]);
                        setSetupConfirmPattern([]);
                        setIsConfirmingPattern(false);
                        return;
                      }
                      setErrorMessage('');
                      setSetupStep(5);
                    }}
                    className="mt-1 w-full bg-[#FACC15] text-black font-black py-3 rounded-xl hover:bg-[#eab308] transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-lg"
                  >
                    <span>Next: Enroll Fingerprint</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            )}

            {/* STEP 5: ENROLL FINGERPRINT VIA EMAIL VERIFICATION LINK */}
            {setupStep === 5 && (
              <div className="flex flex-col gap-3 items-center py-1 text-center">
                <div
                  className={`w-16 h-16 rounded-full flex items-center justify-center border-2 transition-all ${
                    isRealCredentialId(setupFingerprintCredId)
                      ? 'bg-emerald-500/20 border-emerald-400 text-emerald-400 shadow-lg shadow-emerald-500/20'
                      : 'bg-[#FACC15]/10 border-[#FACC15]/40 text-[#FACC15]'
                  }`}
                >
                  <Fingerprint className={`w-8 h-8 ${isEnrollingFingerprint ? 'animate-pulse' : ''}`} />
                </div>

                <div>
                  <span className="text-xs font-bold text-white block">
                    Step 5: Enroll Fingerprint via Email Link Verification
                  </span>
                  <p className="text-[11px] text-gray-400 mt-1 max-w-xs">
                    We will send a verification link to{' '}
                    <strong className="text-white">
                      {setupRecoveryEmail || 'admin@universalband.co.za'}
                    </strong>
                    . Tap the link in the email to confirm you want to enroll your fingerprint.
                  </p>
                </div>

                <div className="w-full p-2.5 bg-black/40 border border-white/10 rounded-xl text-[10px] text-gray-300 text-left space-y-1">
                  <p>
                    <strong className="text-white">Email Subject:</strong> Verify to Enroll Fingerprint - Universal Band Admin
                  </p>
                  <p>
                    <strong className="text-white">Email Body:</strong> Tap this link to confirm you want to enroll your fingerprint for Universal Band Admin. This will NOT reset your password. If you did not request this, ignore this email.
                  </p>
                </div>

                {!setupEmailLinkVerified ? (
                  <div className="w-full space-y-2">
                    <button
                      type="button"
                      disabled={loading || resendCooldown > 0}
                      onClick={handleSendSetupEmailLink}
                      className="w-full py-2.5 bg-white/10 hover:bg-white/20 text-white font-bold text-xs rounded-xl transition cursor-pointer"
                    >
                      {setupEmailLinkSent
                        ? resendCooldown > 0
                          ? `Resend Link in ${resendCooldown}s`
                          : 'Resend Verification Link'
                        : 'Send Verification Link'}
                    </button>

                    <button
                      type="button"
                      onClick={handleConfirmSetupEmailVerified}
                      className="w-full py-2.5 bg-[#FACC15] hover:bg-yellow-400 text-black font-black text-xs rounded-xl transition cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <Check className="w-4 h-4 stroke-[2.5]" />
                      <span>I have verified, Continue</span>
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={handleSetupEnrollFingerprint}
                    disabled={isEnrollingFingerprint}
                    className="w-full py-3 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-black text-xs rounded-xl flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-blue-600/20"
                  >
                    {isEnrollingFingerprint ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>Touch Fingerprint Sensor...</span>
                      </>
                    ) : (
                      <>
                        <Fingerprint className="w-4 h-4" />
                        <span>
                          {isRealCredentialId(setupFingerprintCredId)
                            ? 'Fingerprint Enrolled ✓ (Re-Enroll)'
                            : 'Scan & Enroll Fingerprint'}
                        </span>
                      </>
                    )}
                  </button>
                )}

                <button
                  type="button"
                  disabled={loading || !isRealCredentialId(setupFingerprintCredId)}
                  onClick={handleCompleteSetup}
                  className="mt-1 w-full bg-gradient-to-r from-[#FACC15] to-[#EAB308] text-black font-black py-3.5 rounded-xl hover:opacity-95 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xl disabled:opacity-50"
                >
                  <Sparkles className="w-5 h-5" />
                  <span>Save All 5 Admin Locks</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* MODE 2: VERIFICATION - UNLOCK ALL 5 LOCKS ONE BY ONE */}
        {modalMode === 'VERIFY' && (
          <div className="flex flex-col gap-3">
            {/* 5-Lock Progress & Status */}
            <div className="bg-black/60 border border-white/10 rounded-2xl p-2.5 flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-gray-400 font-bold uppercase tracking-wider">
                  Admin Verification Progress
                </span>
                <span className="font-extrabold text-[#FACC15] tabular-nums">
                  {verifiedCount} of 5 Locks Passed
                </span>
              </div>

              <div className="grid grid-cols-5 gap-1 text-[9px] font-bold text-center">
                {[
                  { key: 'PIN' as const, label: '1. PIN' },
                  { key: 'PASSWORD' as const, label: '2. Pass' },
                  { key: 'LUCKY' as const, label: '3. Lucky' },
                  { key: 'PATTERN' as const, label: '4. Pattern' },
                  { key: 'FINGERPRINT' as const, label: '5. Touch' },
                ].map((item) => {
                  const isDone = verifiedLocks[item.key];
                  const isCurrent = activeLockTab === item.key;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => setActiveLockTab(item.key)}
                      className={`py-1.5 rounded-lg transition-all cursor-pointer flex flex-col items-center gap-0.5 ${
                        isDone
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                          : isCurrent
                          ? 'bg-[#FACC15] text-black shadow'
                          : 'bg-white/5 text-gray-400'
                      }`}
                    >
                      <span>{item.label}</span>
                      <span className="text-[8px]">
                        {isDone ? '✓ Passed' : isCurrent ? 'Active' : 'Pending'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* If 3 fails on this lock, offer switch to another lock */}
            {currentFailCount >= 3 && !verifiedLocks[activeLockTab] && (
              <div className="p-2.5 bg-amber-500/10 border border-amber-500/30 rounded-xl flex items-center justify-between text-xs text-amber-300">
                <span>Failed 3 times on {activeLockTab}.</span>
                <button
                  type="button"
                  onClick={() => {
                    const alt = getNextUnverifiedLock(activeLockTab, verifiedLocks);
                    setActiveLockTab(alt);
                  }}
                  className="px-2.5 py-1 bg-amber-400 text-black font-black text-[11px] rounded-lg cursor-pointer"
                >
                  Try another lock
                </button>
              </div>
            )}

            {/* If current active lock is already unlocked, show unlocked confirmation */}
            {verifiedLocks[activeLockTab] ? (
              <div className="py-6 flex flex-col items-center justify-center text-center gap-3 bg-black/40 border border-emerald-500/30 rounded-2xl p-4 my-2">
                <div className="w-12 h-12 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
                  <CheckCircle2 className="w-6 h-6 stroke-[2.5]" />
                </div>
                <div>
                  <p className="text-sm font-bold text-white">
                    {activeLockTab === 'PIN' && '1. PIN Unlocked ✓'}
                    {activeLockTab === 'PASSWORD' && '2. Password Unlocked ✓'}
                    {activeLockTab === 'LUCKY' && '3. Lucky Number Unlocked ✓'}
                    {activeLockTab === 'PATTERN' && '4. Pattern Unlocked ✓'}
                    {activeLockTab === 'FINGERPRINT' && '5. Fingerprint Unlocked ✓'}
                  </p>
                  <p className="text-xs text-gray-400 mt-1">
                    Unlock all 5 logs to continue - {verifiedCount}/5 unlocked
                  </p>
                </div>
                {verifiedCount < 5 && (
                  <button
                    type="button"
                    onClick={() => {
                      const next = getNextUnverifiedLock(activeLockTab, verifiedLocks);
                      setActiveLockTab(next);
                    }}
                    className="mt-1 px-4 py-2 bg-[#FACC15] text-black font-black text-xs rounded-xl hover:bg-yellow-400 transition cursor-pointer flex items-center gap-1.5 shadow"
                  >
                    <span>Continue to next lock</span>
                    <ArrowRight className="w-3.5 h-3.5 stroke-[2.5]" />
                  </button>
                )}
              </div>
            ) : (
              <>
                {/* TAB 1: PIN */}
                {activeLockTab === 'PIN' && (
              <div className="flex flex-col items-center gap-2 py-1">
                <span className="text-xs text-gray-300 font-bold">
                  Lock 1: Enter 4-Digit Admin PIN
                </span>

                <div className="flex justify-center gap-3 my-1">
                  {[0, 1, 2, 3].map((idx) => {
                    const filled = verifyPin.length > idx;
                    return (
                      <div
                        key={idx}
                        className={`w-12 h-12 rounded-xl border-2 flex items-center justify-center transition-all ${
                          filled
                            ? 'border-[#FACC15] bg-[#FACC15]/20 text-[#FACC15] text-lg font-black'
                            : 'border-white/20 bg-white/5'
                        }`}
                      >
                        {filled ? '●' : ''}
                      </div>
                    );
                  })}
                </div>

                <div className="grid grid-cols-3 gap-2 w-full max-w-[270px]">
                  {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'CLR', '0', 'DEL'].map((k) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => handleKeypadPress(k, 'verify')}
                      className="py-3 bg-white/5 hover:bg-white/10 active:bg-[#FACC15] active:text-black rounded-xl text-white font-bold text-base transition-colors border border-white/5 cursor-pointer"
                    >
                      {k}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 2: PASSWORD */}
            {activeLockTab === 'PASSWORD' && (
              <form onSubmit={handleVerifyPassword} className="flex flex-col gap-3 py-1">
                <span className="text-xs text-gray-300 font-bold">
                  Lock 2: Enter Admin Password (Pass)
                </span>
                <div className="relative">
                  <input
                    type={showVerifyPassword ? 'text' : 'password'}
                    value={verifyPassword}
                    onChange={(e) => setVerifyPassword(e.target.value)}
                    placeholder="Admin password"
                    className="w-full bg-black/60 border border-white/20 rounded-xl px-4 py-3.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-[#FACC15]"
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={() => setShowVerifyPassword(!showVerifyPassword)}
                    className="absolute right-3.5 top-3.5 text-gray-400 hover:text-white cursor-pointer"
                  >
                    {showVerifyPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>

                <button
                  type="submit"
                  className="w-full bg-[#FACC15] text-black font-black py-3.5 rounded-xl hover:bg-[#eab308] transition-colors shadow-lg cursor-pointer"
                >
                  Unlock Pass
                </button>
              </form>
            )}

            {/* TAB 3: LUCKY */}
            {activeLockTab === 'LUCKY' && (
              <form onSubmit={handleVerifyLuckyNumber} className="flex flex-col gap-3 py-1">
                <span className="text-xs text-gray-300 font-bold">
                  Lock 3: Enter Your Secret Lucky Number
                </span>
                <input
                  type="text"
                  value={verifyLuckyNumber}
                  onChange={(e) => setVerifyLuckyNumber(e.target.value)}
                  placeholder="e.g. 7 or 777"
                  className="w-full bg-black/60 border border-white/20 rounded-xl px-4 py-3.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-[#FACC15]"
                  autoFocus
                />

                <button
                  type="submit"
                  className="w-full bg-[#FACC15] text-black font-black py-3.5 rounded-xl hover:bg-[#eab308] transition-colors shadow-lg cursor-pointer"
                >
                  Unlock Lucky Number
                </button>
              </form>
            )}

            {/* TAB 4: PATTERN */}
            {activeLockTab === 'PATTERN' && (
              <div className="flex flex-col items-center gap-3 py-1">
                <div className="w-full flex items-center justify-between px-1">
                  <span className="text-xs text-gray-300 font-bold">
                    Lock 4: Draw Security Pattern
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowPattern((prev) => !prev)}
                    className="text-[11px] font-bold text-[#FACC15] flex items-center gap-1 cursor-pointer"
                  >
                    {showPattern ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    <span>{showPattern ? 'Hide pattern' : 'Show pattern'}</span>
                  </button>
                </div>

                <PatternGrid
                  dots={[0, 1, 2, 3, 4, 5, 6, 7, 8]}
                  value={verifyPattern}
                  onChange={(next) => {
                    setErrorMessage('');
                    setVerifyPattern(next);
                  }}
                  showNumbers={showPattern}
                  sizeClassName="w-60 h-60"
                />

                <div className="flex gap-2 w-full max-w-xs">
                  <button
                    type="button"
                    onClick={() => setVerifyPattern([])}
                    className="flex-1 py-2.5 bg-white/5 border border-white/10 rounded-xl text-xs text-gray-300 hover:text-white flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Clear</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleVerifyPattern}
                    className="flex-1 py-2.5 bg-[#FACC15] text-black font-black rounded-xl text-xs hover:bg-[#eab308] transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-lg"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Unlock Pattern</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleOpenForgotPattern}
                  className="text-xs text-[#FACC15] hover:underline font-bold cursor-pointer flex items-center gap-1 pt-0.5"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  <span>Forgot Pattern? Reset with PIN & Password</span>
                </button>
              </div>
            )}

            {/* TAB 5: FINGERPRINT */}
            {activeLockTab === 'FINGERPRINT' && (
              <div className="flex flex-col items-center gap-3 py-2 text-center">
                <div
                  className={`w-20 h-20 rounded-full flex items-center justify-center border-2 transition-all ${
                    isVerifyingFingerprint
                      ? 'bg-[#FACC15]/20 border-[#FACC15] text-[#FACC15] animate-pulse shadow-lg shadow-yellow-500/20'
                      : verifiedLocks.FINGERPRINT
                      ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400'
                      : 'bg-white/5 border-white/20 text-gray-400'
                  }`}
                >
                  <Fingerprint className="w-10 h-10 stroke-[2]" />
                </div>

                <div>
                  <span className="text-sm font-bold text-white block">
                    Lock 5: Hardware Fingerprint Verification
                  </span>
                  <p className="text-xs text-gray-400 mt-1 max-w-xs">
                    Touch your device fingerprint sensor to verify admin passkey.
                  </p>
                </div>

                <button
                  type="button"
                  disabled={isVerifyingFingerprint}
                  onClick={handleVerifyFingerprint}
                  className="w-full bg-[#FACC15] text-black font-black py-3.5 rounded-xl hover:bg-[#eab308] transition-colors shadow-lg cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isVerifyingFingerprint ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Verifying Sensor...</span>
                    </>
                  ) : (
                    <>
                      <Fingerprint className="w-4 h-4 stroke-[2.5]" />
                      <span>Touch Fingerprint Sensor to Unlock</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleInitiateFingerprintEmailLink}
                  className="text-xs text-[#FACC15] hover:underline font-bold cursor-pointer flex items-center gap-1"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  <span>Enroll / Re-enroll Fingerprint? (Email Link Verification)</span>
                </button>
              </div>
            )}
              </>
            )}

            {/* Cancel / Exit Admin Login Action */}
            <div className="pt-3 border-t border-white/10 flex items-center justify-between mt-2">
              <button
                type="button"
                onClick={handleCancelAndExit}
                className="text-xs text-rose-400 hover:text-rose-300 font-bold transition flex items-center gap-1.5 cursor-pointer py-1.5 px-3 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20"
              >
                <span>Exit Admin Login</span>
              </button>
              <span className="text-[11px] font-semibold text-gray-400">
                {verifiedCount} of 5 unlocked
              </span>
            </div>
          </div>
        )}

        {/* MODE 3: FINGERPRINT EMAIL LINK VERIFICATION / RE-ENROLL */}
        {modalMode === 'FINGERPRINT_EMAIL_VERIFY' && (
          <div className="flex flex-col gap-3 py-1">
            <div className="p-3 bg-[#FACC15]/10 border border-[#FACC15]/20 rounded-xl text-xs text-gray-300 space-y-2">
              <span className="font-bold text-[#FACC15] block text-sm">
                Verify to Enroll Fingerprint
              </span>
              <p>
                We will send a verification link to{' '}
                <strong className="text-white">
                  {vault?.recoveryEmail || currentUser?.email || 'admin@universalband.co.za'}
                </strong>
                . Tap the link in the email to confirm you want to enroll your fingerprint.
              </p>

              <div className="pt-2 border-t border-white/10 space-y-1 text-[11px] text-gray-300">
                <p>
                  <strong className="text-white">Email Subject:</strong> Verify to Enroll Fingerprint - Universal Band Admin
                </p>
                <p>
                  <strong className="text-white">Email Body:</strong> Tap this link to confirm you want to enroll your fingerprint for Universal Band Admin. This will NOT reset your password. If you did not request this, ignore this email.
                </p>
              </div>
            </div>

            <button
              type="button"
              disabled={isEnrollingFingerprint}
              onClick={handleReEnrollFingerprintSensor}
              className="w-full py-3.5 bg-[#FACC15] text-black font-black text-xs rounded-xl hover:bg-yellow-400 transition-colors shadow-lg flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <Fingerprint className="w-4 h-4 stroke-[2.5]" />
              <span>
                {isEnrollingFingerprint
                  ? 'Touch Hardware Fingerprint Sensor...'
                  : 'Scan & Enroll Fingerprint'}
              </span>
            </button>

            <div className="flex justify-between items-center text-xs pt-1">
              <button
                type="button"
                disabled={resendCooldown > 0 || loading}
                onClick={handleInitiateFingerprintEmailLink}
                className="text-[#FACC15] hover:underline disabled:text-gray-500 cursor-pointer font-bold"
              >
                {resendCooldown > 0 ? `Resend link in ${resendCooldown}s` : 'Resend Link'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setModalMode('VERIFY');
                  setErrorMessage('');
                }}
                className="text-gray-400 hover:text-white cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* MODE 4: FORGOT PATTERN RESET (NO ACCOUNT DELETION) */}
        {modalMode === 'FORGOT_PATTERN' && (
          <div className="flex flex-col gap-3 py-1">
            <div className="p-3 bg-[#FACC15]/10 border border-[#FACC15]/20 rounded-xl text-xs text-gray-300">
              <span className="font-bold text-[#FACC15] block text-sm mb-0.5">
                Reset Admin Pattern Lock
              </span>
              <p className="text-[11px] text-gray-400">
                Verify your Admin PIN & Password to set a new pattern without resetting your account or losing data.
              </p>
            </div>

            {forgotStep === 'AUTH' && (
              <form onSubmit={handleVerifyForgotPatternAuth} className="flex flex-col gap-3">
                <div>
                  <label className="text-[11px] font-bold text-gray-400 block mb-1">
                    Admin 4-Digit PIN
                  </label>
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={4}
                    value={forgotPin}
                    onChange={(e) => {
                      setErrorMessage('');
                      setForgotPin(e.target.value.replace(/\D/g, '').slice(0, 4));
                    }}
                    placeholder="Enter 4-digit PIN"
                    className="w-full bg-black/60 border border-white/20 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-[#FACC15] tracking-widest"
                    autoFocus
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-gray-400 block mb-1">
                    Admin Password
                  </label>
                  <div className="relative">
                    <input
                      type={showForgotPassword ? 'text' : 'password'}
                      value={forgotPassword}
                      onChange={(e) => {
                        setErrorMessage('');
                        setForgotPassword(e.target.value);
                      }}
                      placeholder="Enter your Admin password"
                      className="w-full bg-black/60 border border-white/20 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-[#FACC15] pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowForgotPassword((prev) => !prev)}
                      className="absolute right-3 top-3 text-gray-400 hover:text-white cursor-pointer"
                    >
                      {showForgotPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full bg-[#FACC15] text-black font-black py-3 rounded-xl hover:bg-[#eab308] transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <KeyRound className="w-4 h-4" />
                  <span>Verify & Draw New Pattern</span>
                </button>
              </form>
            )}

            {forgotStep === 'DRAW' && (
              <div className="flex flex-col items-center gap-3">
                <div className="w-full flex items-center justify-between px-1">
                  <span className="text-xs font-bold text-white">Draw new pattern</span>
                  <button
                    type="button"
                    onClick={() => setShowPattern((prev) => !prev)}
                    className="text-[11px] font-bold text-[#FACC15] flex items-center gap-1 cursor-pointer"
                  >
                    {showPattern ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    <span>{showPattern ? 'Hide pattern' : 'Show pattern'}</span>
                  </button>
                </div>

                <PatternGrid
                  dots={[0, 1, 2, 3, 4, 5, 6, 7, 8]}
                  value={forgotNewPattern}
                  onChange={(next) => {
                    setErrorMessage('');
                    setForgotNewPattern(next);
                  }}
                  showNumbers={showPattern}
                  sizeClassName="w-60 h-60"
                />

                <div className="flex gap-2 w-full max-w-xs">
                  <button
                    type="button"
                    onClick={() => setForgotNewPattern([])}
                    className="flex-1 py-2.5 bg-white/5 border border-white/10 rounded-xl text-xs text-gray-300 hover:text-white flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Clear</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (forgotNewPattern.length < 4) {
                        triggerError('Pattern must connect at least 4 dots.');
                        return;
                      }
                      setErrorMessage('');
                      setForgotConfirmPattern([]);
                      setForgotStep('CONFIRM');
                    }}
                    className="flex-1 py-2.5 bg-[#FACC15] text-black font-black rounded-xl text-xs hover:bg-[#eab308] cursor-pointer flex items-center justify-center gap-1"
                  >
                    <span>Next: Confirm</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}

            {forgotStep === 'CONFIRM' && (
              <div className="flex flex-col items-center gap-3">
                <div className="w-full flex items-center justify-between px-1">
                  <span className="text-xs font-bold text-white">Draw pattern again to confirm</span>
                  <button
                    type="button"
                    onClick={() => setShowPattern((prev) => !prev)}
                    className="text-[11px] font-bold text-[#FACC15] flex items-center gap-1 cursor-pointer"
                  >
                    {showPattern ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    <span>{showPattern ? 'Hide pattern' : 'Show pattern'}</span>
                  </button>
                </div>

                <PatternGrid
                  dots={[0, 1, 2, 3, 4, 5, 6, 7, 8]}
                  value={forgotConfirmPattern}
                  onChange={(next) => {
                    setErrorMessage('');
                    setForgotConfirmPattern(next);
                  }}
                  showNumbers={showPattern}
                  sizeClassName="w-60 h-60"
                />

                <div className="flex gap-2 w-full max-w-xs">
                  <button
                    type="button"
                    onClick={() => setForgotConfirmPattern([])}
                    className="flex-1 py-2.5 bg-white/5 border border-white/10 rounded-xl text-xs text-gray-300 hover:text-white flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Clear</span>
                  </button>
                  <button
                    type="button"
                    disabled={isSavingForgotPattern}
                    onClick={handleSaveForgotPattern}
                    className="flex-1 py-2.5 bg-[#FACC15] text-black font-black rounded-xl text-xs hover:bg-[#eab308] disabled:opacity-50 cursor-pointer flex items-center justify-center gap-1"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{isSavingForgotPattern ? 'Saving...' : 'Save Pattern'}</span>
                  </button>
                </div>
              </div>
            )}

            <div className="flex justify-between items-center text-xs pt-2 border-t border-white/10">
              <button
                type="button"
                onClick={() => {
                  setModalMode('VERIFY');
                  setActiveLockTab('PATTERN');
                  setErrorMessage('');
                }}
                className="text-gray-400 hover:text-white cursor-pointer"
              >
                Back to Pattern Unlock
              </button>
              <button
                type="button"
                onClick={handleCancelAndExit}
                className="text-rose-400 hover:text-rose-300 font-bold cursor-pointer"
              >
                Exit Admin Login
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminSecurityModal;
