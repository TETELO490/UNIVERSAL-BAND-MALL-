import { r as __toESM } from "./rolldown-runtime-SbdDWaPq-v12.js";
import { Bt as CircleCheck, Ct as Eye, N as RotateCcw, P as RefreshCw, Rt as CircleQuestionMark, bt as Fingerprint, m as TriangleAlert, n as X, on as ArrowRight, qt as Check, un as require_react, ut as KeyRound, wt as EyeOff, x as Sparkles } from "./vendor-icons-O6RP-fHD-v12.js";
import { Dn as sendSignInLinkToEmail, Lt as isAuthorizedAdminEmail, On as serverTimestamp, Rt as sha256, cn as db, i as enrollFingerprintBiometrics, in as auth, kn as setDoc, mn as getDoc, n as useApp, r as authenticateWithBiometrics, s as isRealCredentialId, un as doc } from "./index-B7GAm4hK-v12.js";
import { t as PatternGrid } from "./PatternGrid-BJTzxqDD-v12.js";
import { t as require_jsx_runtime } from "./vendor-react-BIa8ob-y-v12.js";
// src/components/modals/AdminSecurityModal.tsx
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var STORAGE_KEY = "ub_admin_security_vault_v5";
var AdminSecurityModal = ({ isOpen, onClose, onSuccess }) => {
	const { currentUser, pendingAdminAuthUser, cancelAdminLogin } = useApp();
	const hasVerifiedAdminForBypass = Boolean(pendingAdminAuthUser && isAuthorizedAdminEmail(pendingAdminAuthUser.email) || auth?.currentUser && isAuthorizedAdminEmail(auth.currentUser.email || void 0));
	(0, import_react.useEffect)(() => {
		if (isOpen && hasVerifiedAdminForBypass) onSuccess();
	}, [
		isOpen,
		hasVerifiedAdminForBypass,
		onSuccess
	]);
	const [modalMode, setModalMode] = (0, import_react.useState)("VERIFY");
	const [activeLockTab, setActiveLockTab] = (0, import_react.useState)("PIN");
	const [vault, setVault] = (0, import_react.useState)(null);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [errorMessage, setErrorMessage] = (0, import_react.useState)("");
	const [successMessage, setSuccessMessage] = (0, import_react.useState)("");
	const [isShaking, setIsShaking] = (0, import_react.useState)(false);
	const [verifiedLocks, setVerifiedLocks] = (0, import_react.useState)({
		PIN: false,
		PASSWORD: false,
		LUCKY: false,
		PATTERN: false,
		FINGERPRINT: false
	});
	const [failCounts, setFailCounts] = (0, import_react.useState)({
		PIN: 0,
		PASSWORD: 0,
		LUCKY: 0,
		PATTERN: 0,
		FINGERPRINT: 0
	});
	const [verifyPin, setVerifyPin] = (0, import_react.useState)("");
	const [verifyPassword, setVerifyPassword] = (0, import_react.useState)("");
	const [showVerifyPassword, setShowVerifyPassword] = (0, import_react.useState)(false);
	const [verifyLuckyNumber, setVerifyLuckyNumber] = (0, import_react.useState)("");
	const [verifyPattern, setVerifyPattern] = (0, import_react.useState)([]);
	const [isVerifyingFingerprint, setIsVerifyingFingerprint] = (0, import_react.useState)(false);
	const [setupStep, setSetupStep] = (0, import_react.useState)(1);
	const [setupPin, setSetupPin] = (0, import_react.useState)("");
	const [setupConfirmPin, setSetupConfirmPin] = (0, import_react.useState)("");
	const [setupPassword, setSetupPassword] = (0, import_react.useState)("");
	const [setupConfirmPassword, setSetupConfirmPassword] = (0, import_react.useState)("");
	const [showSetupPassword, setShowSetupPassword] = (0, import_react.useState)(false);
	const [setupLuckyNumber, setSetupLuckyNumber] = (0, import_react.useState)("");
	const [setupConfirmLuckyNumber, setSetupConfirmLuckyNumber] = (0, import_react.useState)("");
	const [setupRecoveryEmail, setSetupRecoveryEmail] = (0, import_react.useState)("admin@universalband.co.za");
	const [setupPattern, setSetupPattern] = (0, import_react.useState)([]);
	const [setupConfirmPattern, setSetupConfirmPattern] = (0, import_react.useState)([]);
	const [isConfirmingPattern, setIsConfirmingPattern] = (0, import_react.useState)(false);
	const [setupFingerprintCredId, setSetupFingerprintCredId] = (0, import_react.useState)("");
	const [isEnrollingFingerprint, setIsEnrollingFingerprint] = (0, import_react.useState)(false);
	const [setupEmailLinkSent, setSetupEmailLinkSent] = (0, import_react.useState)(false);
	const [setupEmailLinkVerified, setSetupEmailLinkVerified] = (0, import_react.useState)(false);
	const [resendCooldown, setResendCooldown] = (0, import_react.useState)(0);
	const [showPattern, setShowPattern] = (0, import_react.useState)(true);
	const [patternAttemptsLeft, setPatternAttemptsLeft] = (0, import_react.useState)(3);
	const [forgotStep, setForgotStep] = (0, import_react.useState)("AUTH");
	const [forgotPin, setForgotPin] = (0, import_react.useState)("");
	const [forgotPassword, setForgotPassword] = (0, import_react.useState)("");
	const [showForgotPassword, setShowForgotPassword] = (0, import_react.useState)(false);
	const [forgotNewPattern, setForgotNewPattern] = (0, import_react.useState)([]);
	const [forgotConfirmPattern, setForgotConfirmPattern] = (0, import_react.useState)([]);
	const [isSavingForgotPattern, setIsSavingForgotPattern] = (0, import_react.useState)(false);
	const triggerError = (msg) => {
		setErrorMessage(msg);
		setIsShaking(true);
		try {
			if (typeof navigator !== "undefined" && navigator.vibrate) navigator.vibrate([
				100,
				50,
				100
			]);
		} catch (_) {}
		setTimeout(() => setIsShaking(false), 500);
	};
	(0, import_react.useEffect)(() => {
		if (resendCooldown <= 0) return;
		const t = setInterval(() => {
			setResendCooldown((prev) => Math.max(0, prev - 1));
		}, 1e3);
		return () => clearInterval(t);
	}, [resendCooldown]);
	(0, import_react.useEffect)(() => {
		if (!isOpen) return;
		setErrorMessage("");
		setSuccessMessage("");
		setVerifyPin("");
		setVerifyPassword("");
		setVerifyLuckyNumber("");
		setVerifyPattern([]);
		setPatternAttemptsLeft(3);
		setIsConfirmingPattern(false);
		setIsVerifyingFingerprint(false);
		setVerifiedLocks({
			PIN: false,
			PASSWORD: false,
			LUCKY: false,
			PATTERN: false,
			FINGERPRINT: false
		});
		setFailCounts({
			PIN: 0,
			PASSWORD: 0,
			LUCKY: 0,
			PATTERN: 0,
			FINGERPRINT: 0
		});
		setLoading(true);
		const resolvedAdminEmail = (pendingAdminAuthUser?.email || currentUser?.email || localStorage.getItem("ub_admin_email") || "admin@universalband.co.za").trim().toLowerCase();
		const initVault = async () => {
			if (hasVerifiedAdminForBypass) return;
			try {
				setVerifiedLocks({
					PIN: false,
					PASSWORD: false,
					LUCKY: false,
					PATTERN: false,
					FINGERPRINT: false
				});
				sessionStorage.removeItem("ub_admin_5locks_passed");
				let loadedVault = null;
				const normalizeCloudVault = (data) => {
					const credList = Array.isArray(data.fingerprintCredentialIds) ? data.fingerprintCredentialIds.filter((c) => typeof c === "string" && isRealCredentialId(c)) : [];
					if (isRealCredentialId(data.fingerprintCredentialId) && !credList.includes(data.fingerprintCredentialId)) credList.push(data.fingerprintCredentialId);
					return {
						accountEmail: (data.accountEmail || data.recoveryEmail || resolvedAdminEmail).trim().toLowerCase(),
						pin: "",
						pinHash: data.pinHash || "",
						passwordHash: data.passwordHash || "",
						luckyNumber: "",
						luckyNumberHash: data.luckyNumberHash || "",
						pattern: [],
						patternHash: data.patternHash || "",
						fingerprintCredentialId: credList[0] || data.fingerprintCredentialId || "",
						fingerprintCredentialIds: credList,
						fingerprintEnrolled: credList.length > 0 || Boolean(data.fingerprintCredentialId),
						recoveryEmail: (data.recoveryEmail || resolvedAdminEmail).trim().toLowerCase(),
						isSetupComplete: true,
						updatedAt: (/* @__PURE__ */ new Date()).toISOString()
					};
				};
				try {
					const snap = await getDoc(doc(db, "adminSecurity", resolvedAdminEmail));
					if (snap.exists()) {
						const data = snap.data();
						if (data.isSetupComplete && data.pinHash && data.passwordHash) {
							loadedVault = normalizeCloudVault(data);
							localStorage.setItem(`${STORAGE_KEY}_${resolvedAdminEmail}`, JSON.stringify(loadedVault));
							localStorage.setItem(STORAGE_KEY, JSON.stringify(loadedVault));
						}
					}
					if (!loadedVault) {
						const rootSnap = await getDoc(doc(db, "adminSecurity", "admin_security_root"));
						if (rootSnap.exists()) {
							const data = rootSnap.data();
							if (data.isSetupComplete && data.pinHash && data.passwordHash) {
								loadedVault = normalizeCloudVault(data);
								await setDoc(doc(db, "adminSecurity", resolvedAdminEmail), {
									...loadedVault,
									updatedAt: serverTimestamp()
								});
								localStorage.setItem(`${STORAGE_KEY}_${resolvedAdminEmail}`, JSON.stringify(loadedVault));
								localStorage.setItem(STORAGE_KEY, JSON.stringify(loadedVault));
							}
						}
					}
				} catch (fsErr) {
					console.warn("Firestore cross-device fetch notice:", fsErr);
				}
				if (!loadedVault) {
					const localRaw = localStorage.getItem(`${STORAGE_KEY}_${resolvedAdminEmail}`) || localStorage.getItem(STORAGE_KEY);
					if (localRaw) try {
						const parsed = JSON.parse(localRaw);
						const parsedEmail = (parsed?.accountEmail || parsed?.recoveryEmail || "").trim().toLowerCase();
						if (parsed && parsed.isSetupComplete && (!parsedEmail || parsedEmail === resolvedAdminEmail)) loadedVault = parsed;
					} catch (_) {}
				}
				if (loadedVault && loadedVault.isSetupComplete) {
					setVault(loadedVault);
					setModalMode("VERIFY");
					setActiveLockTab("PIN");
				} else {
					setVault(null);
					setModalMode("SETUP");
					setSetupStep(1);
					setSetupPin("");
					setSetupConfirmPin("");
					setSetupPassword("");
					setSetupConfirmPassword("");
					setSetupLuckyNumber("");
					setSetupConfirmLuckyNumber("");
					setSetupPattern([]);
					setSetupConfirmPattern([]);
					setSetupFingerprintCredId("");
					setSetupRecoveryEmail(resolvedAdminEmail || "admin@universalband.co.za");
				}
			} catch (e) {
				console.warn("Error loading admin locks vault:", e);
				setModalMode("SETUP");
			} finally {
				setLoading(false);
			}
		};
		initVault();
	}, [
		isOpen,
		currentUser?.email,
		pendingAdminAuthUser?.email
	]);
	if (!isOpen) return null;
	const checkAllLocksPassed = (updated) => {
		return updated.PIN && updated.PASSWORD && updated.LUCKY && updated.PATTERN && updated.FINGERPRINT;
	};
	const getNextUnverifiedLock = (current, updated) => {
		return [
			"PIN",
			"PASSWORD",
			"LUCKY",
			"PATTERN",
			"FINGERPRINT"
		].find((k) => !updated[k]) || current;
	};
	const markLockPassed = (lock) => {
		const updated = {
			...verifiedLocks,
			[lock]: true
		};
		setVerifiedLocks(updated);
		setErrorMessage("");
		const passedCount = Object.values(updated).filter(Boolean).length;
		if (checkAllLocksPassed(updated)) {
			setSuccessMessage("All 5 logs unlocked! Access Granted to Admin Dashboard...");
			localStorage.setItem("ub_admin_session", "true");
			sessionStorage.setItem("ub_admin_5locks_passed", "true");
			setTimeout(() => {
				onSuccess();
			}, 700);
		} else {
			const nextLock = getNextUnverifiedLock(lock, updated);
			setSuccessMessage(`Unlock all 5 logs to continue - ${passedCount}/5 unlocked`);
			setTimeout(() => {
				setSuccessMessage("");
				setActiveLockTab(nextLock);
			}, 600);
		}
	};
	const recordLockFailure = (lock, failMsg) => {
		setFailCounts((prev) => ({
			...prev,
			[lock]: prev[lock] + 1
		}));
		triggerError(failMsg);
	};
	const handleVerifyPin = async (pinAttempt) => {
		setErrorMessage("");
		if (!vault || pinAttempt.length !== 4) return;
		const hash = await sha256(pinAttempt.trim());
		if (vault.pinHash ? hash === vault.pinHash : pinAttempt.trim() === vault.pin) {
			markLockPassed("PIN");
			setVerifyPin("");
		} else {
			recordLockFailure("PIN", "PIN verification failed. Try again.");
			setVerifyPin("");
		}
	};
	const handleVerifyPassword = async (e) => {
		e.preventDefault();
		setErrorMessage("");
		if (!vault) return;
		if (!verifyPassword.trim()) {
			triggerError("Please enter your admin password.");
			return;
		}
		if (await sha256(verifyPassword.trim()) === vault.passwordHash) {
			markLockPassed("PASSWORD");
			setVerifyPassword("");
		} else recordLockFailure("PASSWORD", "Password verification failed. Try again.");
	};
	const handleVerifyLuckyNumber = async (e) => {
		e.preventDefault();
		setErrorMessage("");
		if (!vault) return;
		if (!verifyLuckyNumber.trim()) {
			triggerError("Please enter your secret lucky number.");
			return;
		}
		const hash = await sha256(verifyLuckyNumber.trim().toLowerCase());
		if (vault.luckyNumberHash ? hash === vault.luckyNumberHash : verifyLuckyNumber.trim().toLowerCase() === vault.luckyNumber.toLowerCase()) {
			markLockPassed("LUCKY");
			setVerifyLuckyNumber("");
		} else recordLockFailure("LUCKY", "Lucky Number verification failed. Try again.");
	};
	const handleVerifyPattern = async () => {
		setErrorMessage("");
		if (!vault) return;
		if (verifyPattern.length < 4) {
			triggerError("Pattern must connect at least 4 dots.");
			return;
		}
		const patternString = verifyPattern.join("-");
		const hash = await sha256(patternString);
		let matched = false;
		if (vault.patternHash) matched = hash === vault.patternHash;
		if (!matched && Array.isArray(vault.pattern) && vault.pattern.length >= 4) matched = patternString === vault.pattern.join("-");
		if (matched) {
			setPatternAttemptsLeft(3);
			markLockPassed("PATTERN");
			setVerifyPattern([]);
		} else {
			const remaining = patternAttemptsLeft - 1;
			if (remaining > 0) {
				setPatternAttemptsLeft(remaining);
				recordLockFailure("PATTERN", `Wrong pattern, ${remaining} attempt${remaining === 1 ? "" : "s"} left`);
			} else {
				setPatternAttemptsLeft(3);
				recordLockFailure("PATTERN", "Wrong pattern, 0 attempts left. Draw carefully again or tap Forgot Pattern? below.");
			}
			setVerifyPattern([]);
		}
	};
	const handleOpenForgotPattern = () => {
		setErrorMessage("");
		setSuccessMessage("");
		setForgotStep("AUTH");
		setForgotPin("");
		setForgotPassword("");
		setShowForgotPassword(false);
		setForgotNewPattern([]);
		setForgotConfirmPattern([]);
		setModalMode("FORGOT_PATTERN");
	};
	const handleVerifyForgotPatternAuth = async (e) => {
		e.preventDefault();
		setErrorMessage("");
		if (!vault) return;
		if (forgotPin.trim().length !== 4) {
			triggerError("Enter your 4-digit Admin PIN.");
			return;
		}
		if (!forgotPassword.trim()) {
			triggerError("Enter your Admin Password.");
			return;
		}
		const pinHash = await sha256(forgotPin.trim());
		const passHash = await sha256(forgotPassword.trim());
		const pinOk = vault.pinHash ? pinHash === vault.pinHash : forgotPin.trim() === vault.pin;
		const passOk = vault.passwordHash ? passHash === vault.passwordHash : false;
		if (!pinOk || !passOk) {
			triggerError("Admin PIN or Password does not match. Account preserved.");
			return;
		}
		setForgotStep("DRAW");
	};
	const handleSaveForgotPattern = async () => {
		setErrorMessage("");
		if (!vault) return;
		if (forgotConfirmPattern.length < 4) {
			triggerError("Pattern must connect at least 4 dots.");
			return;
		}
		if (forgotNewPattern.join("-") !== forgotConfirmPattern.join("-")) {
			triggerError("Patterns do not match, try again");
			setForgotNewPattern([]);
			setForgotConfirmPattern([]);
			setForgotStep("DRAW");
			return;
		}
		setIsSavingForgotPattern(true);
		try {
			const newPattern = [...forgotNewPattern];
			const newPatternHash = await sha256(newPattern.join("-"));
			const adminEmail = (vault.accountEmail || vault.recoveryEmail || pendingAdminAuthUser?.email || currentUser?.email || localStorage.getItem("ub_admin_email") || "admin@universalband.co.za").trim().toLowerCase();
			const updatedVault = {
				...vault,
				accountEmail: adminEmail,
				pin: "",
				luckyNumber: "",
				pattern: [],
				patternHash: newPatternHash,
				updatedAt: (/* @__PURE__ */ new Date()).toISOString()
			};
			localStorage.setItem(`${STORAGE_KEY}_${adminEmail}`, JSON.stringify(updatedVault));
			localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedVault));
			await setDoc(doc(db, "adminSecurity", adminEmail), {
				...updatedVault,
				updatedAt: serverTimestamp()
			});
			await setDoc(doc(db, "adminSecurity", "admin_security_root"), {
				...updatedVault,
				updatedAt: serverTimestamp()
			});
			setVault(updatedVault);
			setPatternAttemptsLeft(3);
			setVerifyPattern([]);
			setForgotNewPattern([]);
			setForgotConfirmPattern([]);
			setForgotPin("");
			setForgotPassword("");
			setModalMode("VERIFY");
			setActiveLockTab("PATTERN");
			setSuccessMessage("Pattern reset successfully! Draw your new pattern to unlock.");
		} catch (err) {
			triggerError(err?.message || "Failed to save new pattern.");
		} finally {
			setIsSavingForgotPattern(false);
		}
	};
	const handleVerifyFingerprint = async () => {
		setErrorMessage("");
		setSuccessMessage("");
		if (!vault) return;
		const credIds = Array.from(new Set([...Array.isArray(vault.fingerprintCredentialIds) ? vault.fingerprintCredentialIds : [], vault.fingerprintCredentialId || ""].filter((c) => isRealCredentialId(c))));
		if (credIds.length === 0) {
			triggerError("No hardware fingerprint enrolled in admin vault. Enroll below.");
			return;
		}
		setIsVerifyingFingerprint(true);
		try {
			const res = await authenticateWithBiometrics(credIds, vault.recoveryEmail);
			if (res.success) markLockPassed("FINGERPRINT");
			else recordLockFailure("FINGERPRINT", res.message || "Fingerprint verification failed. Try again.");
		} catch (err) {
			recordLockFailure("FINGERPRINT", err?.message || "Fingerprint sensor error. Try again.");
		} finally {
			setIsVerifyingFingerprint(false);
		}
	};
	const handleSendSetupEmailLink = async () => {
		setErrorMessage("");
		setSuccessMessage("");
		const adminEmail = setupRecoveryEmail.trim().toLowerCase() || currentUser?.email || "admin@universalband.co.za";
		setLoading(true);
		try {
			const sentAt = Date.now();
			const expiresAt = sentAt + 36e5;
			localStorage.setItem(`ub_fingerprint_link_${adminEmail}`, JSON.stringify({
				sentAt,
				expiresAt,
				verified: false
			}));
			try {
				await sendSignInLinkToEmail(auth, adminEmail, {
					url: window.location.origin + "?verify_fingerprint=true",
					handleCodeInApp: true
				});
			} catch (authErr) {
				console.warn("sendSignInLinkToEmail notice:", authErr);
			}
			setSetupEmailLinkSent(true);
			setResendCooldown(60);
			setSuccessMessage(`Verification link sent to ${adminEmail}! Tap the link in your email to confirm.`);
		} catch (err) {
			triggerError(err?.message || "Failed to dispatch verification link.");
		} finally {
			setLoading(false);
		}
	};
	const handleConfirmSetupEmailVerified = () => {
		setSetupEmailLinkVerified(true);
		setSuccessMessage("Email link verified! Now touch hardware fingerprint sensor.");
	};
	const handleSetupEnrollFingerprint = async () => {
		setErrorMessage("");
		setSuccessMessage("");
		setIsEnrollingFingerprint(true);
		try {
			const adminEmail = setupRecoveryEmail.trim().toLowerCase() || currentUser?.email || "admin@universalband.co.za";
			const res = await enrollFingerprintBiometrics(adminEmail, currentUser?.fullName || currentUser?.name || "Universal Band Admin", currentUser?.id);
			if (res.success && isRealCredentialId(res.credentialId)) {
				setSetupFingerprintCredId(res.credentialId);
				setSuccessMessage("Hardware fingerprint enrolled cleanly! Now save all 5 locks.");
			} else triggerError(res.message || "Hardware fingerprint enrollment failed.");
		} catch (err) {
			triggerError(err?.message || "Biometric sensor error.");
		} finally {
			setIsEnrollingFingerprint(false);
		}
	};
	const handleCompleteSetup = async () => {
		setErrorMessage("");
		if (!setupPin || setupPin.length !== 4) {
			triggerError("Admin PIN must be exactly 4 digits.");
			setSetupStep(1);
			return;
		}
		if (setupPin !== setupConfirmPin) {
			triggerError("PIN confirmation does not match.");
			setSetupStep(1);
			return;
		}
		if (!setupPassword || setupPassword.length < 6) {
			triggerError("Admin password must be at least 6 characters.");
			setSetupStep(2);
			return;
		}
		if (setupPassword !== setupConfirmPassword) {
			triggerError("Password confirmation does not match.");
			setSetupStep(2);
			return;
		}
		if (!setupLuckyNumber.trim()) {
			triggerError("Please enter your secret lucky number.");
			setSetupStep(3);
			return;
		}
		if (setupLuckyNumber.trim() !== setupConfirmLuckyNumber.trim()) {
			triggerError("Lucky number confirmation does not match.");
			setSetupStep(3);
			return;
		}
		if (setupPattern.length < 4) {
			triggerError("Pattern must connect at least 4 dots.");
			setSetupStep(4);
			return;
		}
		if (setupPattern.join("-") !== setupConfirmPattern.join("-")) {
			triggerError("Pattern confirmation does not match. Redraw pattern to confirm.");
			setSetupStep(4);
			return;
		}
		if (!isRealCredentialId(setupFingerprintCredId)) {
			triggerError("Please scan and enroll your hardware fingerprint sensor in Step 5.");
			setSetupStep(5);
			return;
		}
		setLoading(true);
		try {
			const pHash = await sha256(setupPin.trim());
			const passHash = await sha256(setupPassword.trim());
			const lHash = await sha256(setupLuckyNumber.trim().toLowerCase());
			const patHash = await sha256(setupPattern.join("-"));
			const adminEmail = (pendingAdminAuthUser?.email || currentUser?.email || localStorage.getItem("ub_admin_email") || setupRecoveryEmail || "admin@universalband.co.za").trim().toLowerCase();
			const newVault = {
				accountEmail: adminEmail,
				pin: "",
				pinHash: pHash,
				passwordHash: passHash,
				luckyNumber: "",
				luckyNumberHash: lHash,
				pattern: [],
				patternHash: patHash,
				fingerprintCredentialId: setupFingerprintCredId,
				fingerprintCredentialIds: [setupFingerprintCredId],
				fingerprintEnrolled: true,
				recoveryEmail: setupRecoveryEmail.trim().toLowerCase() || adminEmail,
				isSetupComplete: true,
				updatedAt: (/* @__PURE__ */ new Date()).toISOString()
			};
			localStorage.setItem(`${STORAGE_KEY}_${adminEmail}`, JSON.stringify(newVault));
			localStorage.setItem(STORAGE_KEY, JSON.stringify(newVault));
			localStorage.setItem("ub_admin_session", "true");
			sessionStorage.setItem("ub_admin_5locks_passed", "true");
			try {
				await setDoc(doc(db, "adminSecurity", adminEmail), {
					...newVault,
					updatedAt: serverTimestamp()
				});
				await setDoc(doc(db, "adminSecurity", "admin_security_root"), {
					...newVault,
					updatedAt: serverTimestamp()
				});
			} catch (fsErr) {
				console.warn("Firestore cross-device sync warning:", fsErr);
			}
			setVault(newVault);
			setSuccessMessage("All 5 Admin Locks Set Successfully");
			setTimeout(() => {
				onSuccess();
			}, 900);
		} catch (err) {
			triggerError(err?.message || "Failed to save admin locks.");
		} finally {
			setLoading(false);
		}
	};
	const handleInitiateFingerprintEmailLink = async () => {
		setErrorMessage("");
		setSuccessMessage("");
		setModalMode("FINGERPRINT_EMAIL_VERIFY");
		const adminEmail = vault?.recoveryEmail || currentUser?.email || "admin@universalband.co.za";
		setLoading(true);
		try {
			const sentAt = Date.now();
			const expiresAt = sentAt + 36e5;
			localStorage.setItem(`ub_fingerprint_link_${adminEmail}`, JSON.stringify({
				sentAt,
				expiresAt,
				verified: false
			}));
			try {
				await sendSignInLinkToEmail(auth, adminEmail, {
					url: window.location.origin + "?verify_fingerprint=true",
					handleCodeInApp: true
				});
			} catch (authErr) {
				console.warn("sendSignInLinkToEmail notice:", authErr);
			}
			setResendCooldown(60);
			setSuccessMessage(`Verification link dispatched to ${adminEmail}. Check your email.`);
		} catch (err) {
			triggerError(err?.message || "Failed to dispatch verification link.");
		} finally {
			setLoading(false);
		}
	};
	const handleReEnrollFingerprintSensor = async () => {
		setErrorMessage("");
		setSuccessMessage("");
		setIsEnrollingFingerprint(true);
		try {
			const adminEmail = (vault?.accountEmail || vault?.recoveryEmail || pendingAdminAuthUser?.email || currentUser?.email || localStorage.getItem("ub_admin_email") || "admin@universalband.co.za").trim().toLowerCase();
			const res = await enrollFingerprintBiometrics(adminEmail, currentUser?.fullName || currentUser?.name || "Universal Band Admin", currentUser?.id);
			if (res.success && isRealCredentialId(res.credentialId)) {
				const updatedVault = vault ? { ...vault } : {
					accountEmail: adminEmail,
					pin: "",
					pinHash: "",
					passwordHash: "",
					luckyNumber: "",
					luckyNumberHash: "",
					pattern: [],
					patternHash: "",
					fingerprintCredentialIds: [],
					recoveryEmail: adminEmail,
					isSetupComplete: true,
					updatedAt: (/* @__PURE__ */ new Date()).toISOString()
				};
				const existingIds = Array.from(new Set([...Array.isArray(updatedVault.fingerprintCredentialIds) ? updatedVault.fingerprintCredentialIds : [], updatedVault.fingerprintCredentialId || ""].filter((c) => isRealCredentialId(c))));
				if (!existingIds.includes(res.credentialId)) existingIds.push(res.credentialId);
				updatedVault.accountEmail = adminEmail;
				updatedVault.fingerprintCredentialId = res.credentialId;
				updatedVault.fingerprintCredentialIds = existingIds;
				updatedVault.fingerprintEnrolled = true;
				updatedVault.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
				localStorage.setItem(`${STORAGE_KEY}_${adminEmail}`, JSON.stringify(updatedVault));
				localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedVault));
				try {
					await setDoc(doc(db, "adminSecurity", adminEmail), {
						...updatedVault,
						updatedAt: serverTimestamp()
					});
					await setDoc(doc(db, "adminSecurity", "admin_security_root"), {
						...updatedVault,
						updatedAt: serverTimestamp()
					});
				} catch (_) {}
				setVault(updatedVault);
				markLockPassed("FINGERPRINT");
				setSuccessMessage("Fingerprint enrolled. Tap to Verify");
				setTimeout(() => {
					setModalMode("VERIFY");
					setActiveLockTab("FINGERPRINT");
					setSuccessMessage("");
				}, 1e3);
			} else triggerError(res.message || "Hardware fingerprint enrollment failed.");
		} catch (err) {
			triggerError(err?.message || "Biometric sensor error.");
		} finally {
			setIsEnrollingFingerprint(false);
		}
	};
	const handleKeypadPress = (val, target) => {
		let current = "";
		if (target === "verify") current = verifyPin;
		else if (target === "setup_pin") current = setupPin;
		else if (target === "setup_confirm") current = setupConfirmPin;
		if (val === "DEL") {
			const next = current.slice(0, -1);
			if (target === "verify") setVerifyPin(next);
			else if (target === "setup_pin") setSetupPin(next);
			else if (target === "setup_confirm") setSetupConfirmPin(next);
			return;
		}
		if (val === "CLR") {
			if (target === "verify") setVerifyPin("");
			else if (target === "setup_pin") setSetupPin("");
			else if (target === "setup_confirm") setSetupConfirmPin("");
			return;
		}
		if (current.length >= 4) return;
		const next = current + val;
		if (target === "verify") {
			setVerifyPin(next);
			if (next.length === 4) handleVerifyPin(next);
		} else if (target === "setup_pin") setSetupPin(next);
		else if (target === "setup_confirm") setSetupConfirmPin(next);
	};
	const verifiedCount = Object.values(verifiedLocks).filter(Boolean).length;
	const currentFailCount = failCounts[activeLockTab] || 0;
	const handleModalClose = () => {
		if ((modalMode === "VERIFY" || modalMode === "FORGOT_PATTERN") && !checkAllLocksPassed(verifiedLocks)) {
			triggerError(`Unlock all 5 logs to continue - ${verifiedCount}/5 unlocked`);
			return;
		}
		onClose();
	};
	const handleCancelAndExit = async () => {
		await cancelAdminLogin();
		onClose();
	};
	if (isOpen && hasVerifiedAdminForBypass) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: `w-full max-w-sm bg-[#161616] rounded-3xl border border-white/10 p-5 shadow-2xl relative max-h-[94vh] overflow-y-auto my-auto flex flex-col ${isShaking ? "animate-bounce" : ""}`,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: handleModalClose,
					className: "absolute top-4 right-4 text-gray-400 hover:text-white p-1.5 rounded-full bg-white/5 hover:bg-white/10 transition cursor-pointer",
					title: "Close",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-5 h-5" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2.5 mb-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "w-9 h-9 rounded-2xl bg-[#FACC15] flex items-center justify-center text-black font-black text-xs shadow-md",
						children: "UB"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						className: "text-base font-bold text-white tracking-tight flex items-center gap-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: modalMode === "SETUP" ? "Set Up Your 5 Admin Locks" : "Admin 5-Lock Security Check" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[9px] bg-yellow-400/20 text-[#FACC15] px-1.5 py-0.5 rounded font-extrabold border border-yellow-400/30 uppercase",
							children: "ADMIN"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] text-gray-400",
						children: modalMode === "SETUP" ? "Configure PIN, Pass, Lucky, Pattern, and Fingerprint" : `Unlock all 5 logs to continue - ${verifiedCount}/5 unlocked`
					})] })]
				}),
				errorMessage && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mb-3 p-3 bg-rose-950/80 border border-rose-500/40 rounded-xl text-rose-300 text-xs font-bold flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "w-4 h-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: errorMessage })]
				}),
				successMessage && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mb-3 p-3 bg-emerald-500/15 border border-emerald-500/40 rounded-xl text-emerald-400 text-xs font-bold flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: successMessage })]
				}),
				modalMode === "SETUP" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col gap-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-5 gap-1 p-1 bg-white/5 rounded-xl border border-white/5 text-[9px] font-bold text-center",
							children: [
								{
									step: 1,
									label: "1. PIN"
								},
								{
									step: 2,
									label: "2. Pass"
								},
								{
									step: 3,
									label: "3. Lucky"
								},
								{
									step: 4,
									label: "4. Pattern"
								},
								{
									step: 5,
									label: "5. Touch"
								}
							].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setSetupStep(s.step),
								className: `py-1.5 rounded-lg transition-all cursor-pointer ${setupStep === s.step ? "bg-[#FACC15] text-black shadow" : "text-gray-400 hover:text-white"}`,
								children: s.label
							}, s.step))
						}),
						setupStep === 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-col gap-3 items-center py-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs font-bold text-gray-300 text-center",
									children: "Step 1: Set 4-Digit Admin PIN"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex justify-center gap-3 my-1",
									children: [
										0,
										1,
										2,
										3
									].map((idx) => {
										const filled = setupPin.length > idx;
										return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: `w-11 h-11 rounded-xl border-2 flex items-center justify-center transition-all ${filled ? "border-[#FACC15] bg-[#FACC15]/20 text-[#FACC15] text-lg font-black" : "border-white/20 bg-white/5"}`,
											children: filled ? "●" : ""
										}, idx);
									})
								}),
								setupPin.length === 4 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "w-full",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs text-gray-400 block mb-1 text-center",
										children: "Confirm your 4-digit PIN:"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex justify-center gap-3 mb-1",
										children: [
											0,
											1,
											2,
											3
										].map((idx) => {
											const filled = setupConfirmPin.length > idx;
											return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: `w-9 h-9 rounded-lg border flex items-center justify-center ${filled ? "border-[#FACC15] bg-[#FACC15]/20 text-[#FACC15] font-black" : "border-white/20 bg-white/5"}`,
												children: filled ? "●" : ""
											}, idx);
										})
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "grid grid-cols-3 gap-2 w-full max-w-[270px]",
									children: [
										"1",
										"2",
										"3",
										"4",
										"5",
										"6",
										"7",
										"8",
										"9",
										"CLR",
										"0",
										"DEL"
									].map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => handleKeypadPress(k, setupPin.length < 4 ? "setup_pin" : "setup_confirm"),
										className: "py-2.5 bg-white/5 hover:bg-white/10 active:bg-[#FACC15] active:text-black rounded-xl text-white font-bold text-sm transition-colors border border-white/5 cursor-pointer",
										children: k
									}, k))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										if (setupPin.length !== 4) {
											triggerError("Please enter a 4-digit PIN.");
											return;
										}
										if (setupPin !== setupConfirmPin) {
											triggerError("PIN confirmation does not match. Please re-enter confirm PIN.");
											setSetupConfirmPin("");
											return;
										}
										setErrorMessage("");
										setSetupStep(2);
									},
									className: "mt-1 w-full bg-[#FACC15] text-black font-black py-3 rounded-xl hover:bg-[#eab308] transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-lg",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Next: Set Pass (Password)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "w-4 h-4" })]
								})
							]
						}),
						setupStep === 2 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-col gap-3 py-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs font-bold text-gray-300",
									children: "Step 2: Set Admin Pass (Password / Passphrase)"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "relative",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: showSetupPassword ? "text" : "password",
										value: setupPassword,
										onChange: (e) => setSetupPassword(e.target.value),
										placeholder: "Enter new admin pass (min 6 characters)",
										className: "w-full bg-black/60 border border-white/20 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-[#FACC15]"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setShowSetupPassword(!showSetupPassword),
										className: "absolute right-3 top-3 text-gray-400 hover:text-white cursor-pointer",
										children: showSetupPassword ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, { className: "w-5 h-5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "w-5 h-5" })
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: showSetupPassword ? "text" : "password",
									value: setupConfirmPassword,
									onChange: (e) => setSetupConfirmPassword(e.target.value),
									placeholder: "Confirm admin pass",
									className: "w-full bg-black/60 border border-white/20 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-[#FACC15]"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										if (!setupPassword || setupPassword.length < 6) {
											triggerError("Pass must be at least 6 characters.");
											return;
										}
										if (setupPassword !== setupConfirmPassword) {
											triggerError("Pass confirmation does not match.");
											return;
										}
										setErrorMessage("");
										setSetupStep(3);
									},
									className: "mt-1 w-full bg-[#FACC15] text-black font-black py-3 rounded-xl hover:bg-[#eab308] transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-lg",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Next: Set Lucky Number" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "w-4 h-4" })]
								})
							]
						}),
						setupStep === 3 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-col gap-3 py-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs font-bold text-gray-300",
									children: "Step 3: Set Secret Lucky Number / Code"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-[11px] text-gray-400 block mb-1",
									children: "Your Secret Lucky Number(s)"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: setupLuckyNumber,
									onChange: (e) => setSetupLuckyNumber(e.target.value),
									placeholder: "e.g. 7 or 777",
									className: "w-full bg-black/60 border border-white/20 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-[#FACC15]"
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-[11px] text-gray-400 block mb-1",
									children: "Confirm Lucky Number"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: setupConfirmLuckyNumber,
									onChange: (e) => setSetupConfirmLuckyNumber(e.target.value),
									placeholder: "Re-enter lucky number",
									className: "w-full bg-black/60 border border-white/20 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-[#FACC15]"
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-[11px] text-gray-400 block mb-1",
									children: "Admin Recovery Email"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "email",
									value: setupRecoveryEmail,
									onChange: (e) => setSetupRecoveryEmail(e.target.value),
									placeholder: "admin@universalband.co.za",
									className: "w-full bg-black/60 border border-white/20 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-[#FACC15]"
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										if (!setupLuckyNumber.trim()) {
											triggerError("Please enter your secret lucky number.");
											return;
										}
										if (setupLuckyNumber.trim() !== setupConfirmLuckyNumber.trim()) {
											triggerError("Lucky number confirmation does not match.");
											return;
										}
										if (!setupRecoveryEmail.trim()) {
											triggerError("Please enter admin recovery email.");
											return;
										}
										setErrorMessage("");
										setSetupStep(4);
									},
									className: "mt-1 w-full bg-[#FACC15] text-black font-black py-3 rounded-xl hover:bg-[#eab308] transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-lg",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Next: Draw Pattern Lock" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "w-4 h-4" })]
								})
							]
						}),
						setupStep === 4 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-col gap-3 items-center py-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "w-full flex items-center justify-between px-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs font-bold text-gray-300",
										children: !isConfirmingPattern ? "Draw new pattern (min 4 dots)" : "Draw pattern again to confirm"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => setShowPattern((prev) => !prev),
										className: "text-[11px] font-bold text-[#FACC15] flex items-center gap-1 cursor-pointer",
										children: [showPattern ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, { className: "w-3.5 h-3.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: showPattern ? "Hide pattern" : "Show pattern" })]
									})]
								}),
								!isConfirmingPattern ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PatternGrid, {
									dots: [
										0,
										1,
										2,
										3,
										4,
										5,
										6,
										7,
										8
									],
									value: setupPattern,
									onChange: (next) => {
										setErrorMessage("");
										setSetupPattern(next);
									},
									showNumbers: showPattern,
									sizeClassName: "w-60 h-60"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PatternGrid, {
									dots: [
										0,
										1,
										2,
										3,
										4,
										5,
										6,
										7,
										8
									],
									value: setupConfirmPattern,
									onChange: (next) => {
										setErrorMessage("");
										setSetupConfirmPattern(next);
									},
									showNumbers: showPattern,
									sizeClassName: "w-60 h-60"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex gap-2 w-full max-w-[260px]",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => {
											if (!isConfirmingPattern) setSetupPattern([]);
											else setSetupConfirmPattern([]);
										},
										className: "flex-1 py-2 bg-white/5 border border-white/10 rounded-xl text-xs text-gray-300 hover:text-white flex items-center justify-center gap-1 cursor-pointer",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Clear" })]
									})
								}),
								!isConfirmingPattern ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										if (setupPattern.length < 4) {
											triggerError("Pattern must connect at least 4 dots.");
											return;
										}
										setErrorMessage("");
										setSetupConfirmPattern([]);
										setIsConfirmingPattern(true);
									},
									className: "mt-1 w-full bg-[#FACC15] text-black font-black py-3 rounded-xl hover:bg-[#eab308] transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-lg",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Next: Confirm Pattern" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "w-4 h-4" })]
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										if (setupConfirmPattern.length < 4) {
											triggerError("Pattern must connect at least 4 dots.");
											return;
										}
										if (setupPattern.join("-") !== setupConfirmPattern.join("-")) {
											triggerError("Patterns do not match, try again");
											setSetupPattern([]);
											setSetupConfirmPattern([]);
											setIsConfirmingPattern(false);
											return;
										}
										setErrorMessage("");
										setSetupStep(5);
									},
									className: "mt-1 w-full bg-[#FACC15] text-black font-black py-3 rounded-xl hover:bg-[#eab308] transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-lg",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Next: Enroll Fingerprint" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "w-4 h-4" })]
								})
							]
						}),
						setupStep === 5 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-col gap-3 items-center py-1 text-center",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: `w-16 h-16 rounded-full flex items-center justify-center border-2 transition-all ${isRealCredentialId(setupFingerprintCredId) ? "bg-emerald-500/20 border-emerald-400 text-emerald-400 shadow-lg shadow-emerald-500/20" : "bg-[#FACC15]/10 border-[#FACC15]/40 text-[#FACC15]"}`,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fingerprint, { className: `w-8 h-8 ${isEnrollingFingerprint ? "animate-pulse" : ""}` })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs font-bold text-white block",
									children: "Step 5: Enroll Fingerprint via Email Link Verification"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-[11px] text-gray-400 mt-1 max-w-xs",
									children: [
										"We will send a verification link to",
										" ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
											className: "text-white",
											children: setupRecoveryEmail || "admin@universalband.co.za"
										}),
										". Tap the link in the email to confirm you want to enroll your fingerprint."
									]
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "w-full p-2.5 bg-black/40 border border-white/10 rounded-xl text-[10px] text-gray-300 text-left space-y-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
										className: "text-white",
										children: "Email Subject:"
									}), " Verify to Enroll Fingerprint - Universal Band Admin"] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
										className: "text-white",
										children: "Email Body:"
									}), " Tap this link to confirm you want to enroll your fingerprint for Universal Band Admin. This will NOT reset your password. If you did not request this, ignore this email."] })]
								}),
								!setupEmailLinkVerified ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "w-full space-y-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										disabled: loading || resendCooldown > 0,
										onClick: handleSendSetupEmailLink,
										className: "w-full py-2.5 bg-white/10 hover:bg-white/20 text-white font-bold text-xs rounded-xl transition cursor-pointer",
										children: setupEmailLinkSent ? resendCooldown > 0 ? `Resend Link in ${resendCooldown}s` : "Resend Verification Link" : "Send Verification Link"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: handleConfirmSetupEmailVerified,
										className: "w-full py-2.5 bg-[#FACC15] hover:bg-yellow-400 text-black font-black text-xs rounded-xl transition cursor-pointer flex items-center justify-center gap-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-4 h-4 stroke-[2.5]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "I have verified, Continue" })]
									})]
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: handleSetupEnrollFingerprint,
									disabled: isEnrollingFingerprint,
									className: "w-full py-3 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-black text-xs rounded-xl flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-blue-600/20",
									children: isEnrollingFingerprint ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "w-4 h-4 animate-spin" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Touch Fingerprint Sensor..." })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fingerprint, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isRealCredentialId(setupFingerprintCredId) ? "Fingerprint Enrolled ✓ (Re-Enroll)" : "Scan & Enroll Fingerprint" })] })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: loading || !isRealCredentialId(setupFingerprintCredId),
									onClick: handleCompleteSetup,
									className: "mt-1 w-full bg-gradient-to-r from-[#FACC15] to-[#EAB308] text-black font-black py-3.5 rounded-xl hover:opacity-95 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xl disabled:opacity-50",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-5 h-5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Save All 5 Admin Locks" })]
								})
							]
						})
					]
				}),
				modalMode === "VERIFY" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col gap-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-black/60 border border-white/10 rounded-2xl p-2.5 flex flex-col gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between text-[11px]",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-gray-400 font-bold uppercase tracking-wider",
									children: "Admin Verification Progress"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-extrabold text-[#FACC15] tabular-nums",
									children: [verifiedCount, " of 5 Locks Passed"]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid grid-cols-5 gap-1 text-[9px] font-bold text-center",
								children: [
									{
										key: "PIN",
										label: "1. PIN"
									},
									{
										key: "PASSWORD",
										label: "2. Pass"
									},
									{
										key: "LUCKY",
										label: "3. Lucky"
									},
									{
										key: "PATTERN",
										label: "4. Pattern"
									},
									{
										key: "FINGERPRINT",
										label: "5. Touch"
									}
								].map((item) => {
									const isDone = verifiedLocks[item.key];
									const isCurrent = activeLockTab === item.key;
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => setActiveLockTab(item.key),
										className: `py-1.5 rounded-lg transition-all cursor-pointer flex flex-col items-center gap-0.5 ${isDone ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40" : isCurrent ? "bg-[#FACC15] text-black shadow" : "bg-white/5 text-gray-400"}`,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: item.label }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[8px]",
											children: isDone ? "✓ Passed" : isCurrent ? "Active" : "Pending"
										})]
									}, item.key);
								})
							})]
						}),
						currentFailCount >= 3 && !verifiedLocks[activeLockTab] && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-2.5 bg-amber-500/10 border border-amber-500/30 rounded-xl flex items-center justify-between text-xs text-amber-300",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								"Failed 3 times on ",
								activeLockTab,
								"."
							] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => {
									const alt = getNextUnverifiedLock(activeLockTab, verifiedLocks);
									setActiveLockTab(alt);
								},
								className: "px-2.5 py-1 bg-amber-400 text-black font-black text-[11px] rounded-lg cursor-pointer",
								children: "Try another lock"
							})]
						}),
						verifiedLocks[activeLockTab] ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "py-6 flex flex-col items-center justify-center text-center gap-3 bg-black/40 border border-emerald-500/30 rounded-2xl p-4 my-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "w-12 h-12 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-6 h-6 stroke-[2.5]" })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-sm font-bold text-white",
									children: [
										activeLockTab === "PIN" && "1. PIN Unlocked ✓",
										activeLockTab === "PASSWORD" && "2. Password Unlocked ✓",
										activeLockTab === "LUCKY" && "3. Lucky Number Unlocked ✓",
										activeLockTab === "PATTERN" && "4. Pattern Unlocked ✓",
										activeLockTab === "FINGERPRINT" && "5. Fingerprint Unlocked ✓"
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-gray-400 mt-1",
									children: [
										"Unlock all 5 logs to continue - ",
										verifiedCount,
										"/5 unlocked"
									]
								})] }),
								verifiedCount < 5 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										const next = getNextUnverifiedLock(activeLockTab, verifiedLocks);
										setActiveLockTab(next);
									},
									className: "mt-1 px-4 py-2 bg-[#FACC15] text-black font-black text-xs rounded-xl hover:bg-yellow-400 transition cursor-pointer flex items-center gap-1.5 shadow",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Continue to next lock" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "w-3.5 h-3.5 stroke-[2.5]" })]
								})
							]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							activeLockTab === "PIN" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-col items-center gap-2 py-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs text-gray-300 font-bold",
										children: "Lock 1: Enter 4-Digit Admin PIN"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex justify-center gap-3 my-1",
										children: [
											0,
											1,
											2,
											3
										].map((idx) => {
											const filled = verifyPin.length > idx;
											return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: `w-12 h-12 rounded-xl border-2 flex items-center justify-center transition-all ${filled ? "border-[#FACC15] bg-[#FACC15]/20 text-[#FACC15] text-lg font-black" : "border-white/20 bg-white/5"}`,
												children: filled ? "●" : ""
											}, idx);
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "grid grid-cols-3 gap-2 w-full max-w-[270px]",
										children: [
											"1",
											"2",
											"3",
											"4",
											"5",
											"6",
											"7",
											"8",
											"9",
											"CLR",
											"0",
											"DEL"
										].map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => handleKeypadPress(k, "verify"),
											className: "py-3 bg-white/5 hover:bg-white/10 active:bg-[#FACC15] active:text-black rounded-xl text-white font-bold text-base transition-colors border border-white/5 cursor-pointer",
											children: k
										}, k))
									})
								]
							}),
							activeLockTab === "PASSWORD" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
								onSubmit: handleVerifyPassword,
								className: "flex flex-col gap-3 py-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs text-gray-300 font-bold",
										children: "Lock 2: Enter Admin Password (Pass)"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "relative",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: showVerifyPassword ? "text" : "password",
											value: verifyPassword,
											onChange: (e) => setVerifyPassword(e.target.value),
											placeholder: "Admin password",
											className: "w-full bg-black/60 border border-white/20 rounded-xl px-4 py-3.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-[#FACC15]",
											autoFocus: true
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => setShowVerifyPassword(!showVerifyPassword),
											className: "absolute right-3.5 top-3.5 text-gray-400 hover:text-white cursor-pointer",
											children: showVerifyPassword ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, { className: "w-5 h-5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "w-5 h-5" })
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "submit",
										className: "w-full bg-[#FACC15] text-black font-black py-3.5 rounded-xl hover:bg-[#eab308] transition-colors shadow-lg cursor-pointer",
										children: "Unlock Pass"
									})
								]
							}),
							activeLockTab === "LUCKY" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
								onSubmit: handleVerifyLuckyNumber,
								className: "flex flex-col gap-3 py-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs text-gray-300 font-bold",
										children: "Lock 3: Enter Your Secret Lucky Number"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										value: verifyLuckyNumber,
										onChange: (e) => setVerifyLuckyNumber(e.target.value),
										placeholder: "e.g. 7 or 777",
										className: "w-full bg-black/60 border border-white/20 rounded-xl px-4 py-3.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-[#FACC15]",
										autoFocus: true
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "submit",
										className: "w-full bg-[#FACC15] text-black font-black py-3.5 rounded-xl hover:bg-[#eab308] transition-colors shadow-lg cursor-pointer",
										children: "Unlock Lucky Number"
									})
								]
							}),
							activeLockTab === "PATTERN" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-col items-center gap-3 py-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "w-full flex items-center justify-between px-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xs text-gray-300 font-bold",
											children: "Lock 4: Draw Security Pattern"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => setShowPattern((prev) => !prev),
											className: "text-[11px] font-bold text-[#FACC15] flex items-center gap-1 cursor-pointer",
											children: [showPattern ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, { className: "w-3.5 h-3.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: showPattern ? "Hide pattern" : "Show pattern" })]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PatternGrid, {
										dots: [
											0,
											1,
											2,
											3,
											4,
											5,
											6,
											7,
											8
										],
										value: verifyPattern,
										onChange: (next) => {
											setErrorMessage("");
											setVerifyPattern(next);
										},
										showNumbers: showPattern,
										sizeClassName: "w-60 h-60"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex gap-2 w-full max-w-xs",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => setVerifyPattern([]),
											className: "flex-1 py-2.5 bg-white/5 border border-white/10 rounded-xl text-xs text-gray-300 hover:text-white flex items-center justify-center gap-1.5 cursor-pointer",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Clear" })]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: handleVerifyPattern,
											className: "flex-1 py-2.5 bg-[#FACC15] text-black font-black rounded-xl text-xs hover:bg-[#eab308] transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-lg",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Unlock Pattern" })]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: handleOpenForgotPattern,
										className: "text-xs text-[#FACC15] hover:underline font-bold cursor-pointer flex items-center gap-1 pt-0.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleQuestionMark, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Forgot Pattern? Reset with PIN & Password" })]
									})
								]
							}),
							activeLockTab === "FINGERPRINT" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-col items-center gap-3 py-2 text-center",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: `w-20 h-20 rounded-full flex items-center justify-center border-2 transition-all ${isVerifyingFingerprint ? "bg-[#FACC15]/20 border-[#FACC15] text-[#FACC15] animate-pulse shadow-lg shadow-yellow-500/20" : verifiedLocks.FINGERPRINT ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-400" : "bg-white/5 border-white/20 text-gray-400"}`,
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fingerprint, { className: "w-10 h-10 stroke-[2]" })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-sm font-bold text-white block",
										children: "Lock 5: Hardware Fingerprint Verification"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-gray-400 mt-1 max-w-xs",
										children: "Touch your device fingerprint sensor to verify admin passkey."
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										disabled: isVerifyingFingerprint,
										onClick: handleVerifyFingerprint,
										className: "w-full bg-[#FACC15] text-black font-black py-3.5 rounded-xl hover:bg-[#eab308] transition-colors shadow-lg cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50",
										children: isVerifyingFingerprint ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "w-4 h-4 animate-spin" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Verifying Sensor..." })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fingerprint, { className: "w-4 h-4 stroke-[2.5]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Touch Fingerprint Sensor to Unlock" })] })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: handleInitiateFingerprintEmailLink,
										className: "text-xs text-[#FACC15] hover:underline font-bold cursor-pointer flex items-center gap-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleQuestionMark, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Enroll / Re-enroll Fingerprint? (Email Link Verification)" })]
									})
								]
							})
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "pt-3 border-t border-white/10 flex items-center justify-between mt-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: handleCancelAndExit,
								className: "text-xs text-rose-400 hover:text-rose-300 font-bold transition flex items-center gap-1.5 cursor-pointer py-1.5 px-3 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Exit Admin Login" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-[11px] font-semibold text-gray-400",
								children: [verifiedCount, " of 5 unlocked"]
							})]
						})
					]
				}),
				modalMode === "FINGERPRINT_EMAIL_VERIFY" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col gap-3 py-1",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-3 bg-[#FACC15]/10 border border-[#FACC15]/20 rounded-xl text-xs text-gray-300 space-y-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-bold text-[#FACC15] block text-sm",
									children: "Verify to Enroll Fingerprint"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
									"We will send a verification link to",
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
										className: "text-white",
										children: vault?.recoveryEmail || currentUser?.email || "admin@universalband.co.za"
									}),
									". Tap the link in the email to confirm you want to enroll your fingerprint."
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "pt-2 border-t border-white/10 space-y-1 text-[11px] text-gray-300",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
										className: "text-white",
										children: "Email Subject:"
									}), " Verify to Enroll Fingerprint - Universal Band Admin"] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
										className: "text-white",
										children: "Email Body:"
									}), " Tap this link to confirm you want to enroll your fingerprint for Universal Band Admin. This will NOT reset your password. If you did not request this, ignore this email."] })]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							disabled: isEnrollingFingerprint,
							onClick: handleReEnrollFingerprintSensor,
							className: "w-full py-3.5 bg-[#FACC15] text-black font-black text-xs rounded-xl hover:bg-yellow-400 transition-colors shadow-lg flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fingerprint, { className: "w-4 h-4 stroke-[2.5]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isEnrollingFingerprint ? "Touch Hardware Fingerprint Sensor..." : "Scan & Enroll Fingerprint" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between items-center text-xs pt-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								disabled: resendCooldown > 0 || loading,
								onClick: handleInitiateFingerprintEmailLink,
								className: "text-[#FACC15] hover:underline disabled:text-gray-500 cursor-pointer font-bold",
								children: resendCooldown > 0 ? `Resend link in ${resendCooldown}s` : "Resend Link"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => {
									setModalMode("VERIFY");
									setErrorMessage("");
								},
								className: "text-gray-400 hover:text-white cursor-pointer",
								children: "Cancel"
							})]
						})
					]
				}),
				modalMode === "FORGOT_PATTERN" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col gap-3 py-1",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-3 bg-[#FACC15]/10 border border-[#FACC15]/20 rounded-xl text-xs text-gray-300",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-bold text-[#FACC15] block text-sm mb-0.5",
								children: "Reset Admin Pattern Lock"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-gray-400",
								children: "Verify your Admin PIN & Password to set a new pattern without resetting your account or losing data."
							})]
						}),
						forgotStep === "AUTH" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							onSubmit: handleVerifyForgotPatternAuth,
							className: "flex flex-col gap-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-[11px] font-bold text-gray-400 block mb-1",
									children: "Admin 4-Digit PIN"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "password",
									inputMode: "numeric",
									maxLength: 4,
									value: forgotPin,
									onChange: (e) => {
										setErrorMessage("");
										setForgotPin(e.target.value.replace(/\D/g, "").slice(0, 4));
									},
									placeholder: "Enter 4-digit PIN",
									className: "w-full bg-black/60 border border-white/20 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-[#FACC15] tracking-widest",
									autoFocus: true
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-[11px] font-bold text-gray-400 block mb-1",
									children: "Admin Password"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "relative",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: showForgotPassword ? "text" : "password",
										value: forgotPassword,
										onChange: (e) => {
											setErrorMessage("");
											setForgotPassword(e.target.value);
										},
										placeholder: "Enter your Admin password",
										className: "w-full bg-black/60 border border-white/20 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-[#FACC15] pr-10"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setShowForgotPassword((prev) => !prev),
										className: "absolute right-3 top-3 text-gray-400 hover:text-white cursor-pointer",
										children: showForgotPassword ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, { className: "w-4 h-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "w-4 h-4" })
									})]
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "submit",
									className: "w-full bg-[#FACC15] text-black font-black py-3 rounded-xl hover:bg-[#eab308] transition-colors flex items-center justify-center gap-2 cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeyRound, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Verify & Draw New Pattern" })]
								})
							]
						}),
						forgotStep === "DRAW" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-col items-center gap-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "w-full flex items-center justify-between px-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs font-bold text-white",
										children: "Draw new pattern"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => setShowPattern((prev) => !prev),
										className: "text-[11px] font-bold text-[#FACC15] flex items-center gap-1 cursor-pointer",
										children: [showPattern ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, { className: "w-3.5 h-3.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: showPattern ? "Hide pattern" : "Show pattern" })]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PatternGrid, {
									dots: [
										0,
										1,
										2,
										3,
										4,
										5,
										6,
										7,
										8
									],
									value: forgotNewPattern,
									onChange: (next) => {
										setErrorMessage("");
										setForgotNewPattern(next);
									},
									showNumbers: showPattern,
									sizeClassName: "w-60 h-60"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-2 w-full max-w-xs",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => setForgotNewPattern([]),
										className: "flex-1 py-2.5 bg-white/5 border border-white/10 rounded-xl text-xs text-gray-300 hover:text-white flex items-center justify-center gap-1 cursor-pointer",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Clear" })]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => {
											if (forgotNewPattern.length < 4) {
												triggerError("Pattern must connect at least 4 dots.");
												return;
											}
											setErrorMessage("");
											setForgotConfirmPattern([]);
											setForgotStep("CONFIRM");
										},
										className: "flex-1 py-2.5 bg-[#FACC15] text-black font-black rounded-xl text-xs hover:bg-[#eab308] cursor-pointer flex items-center justify-center gap-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Next: Confirm" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "w-3.5 h-3.5" })]
									})]
								})
							]
						}),
						forgotStep === "CONFIRM" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-col items-center gap-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "w-full flex items-center justify-between px-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs font-bold text-white",
										children: "Draw pattern again to confirm"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => setShowPattern((prev) => !prev),
										className: "text-[11px] font-bold text-[#FACC15] flex items-center gap-1 cursor-pointer",
										children: [showPattern ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, { className: "w-3.5 h-3.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: showPattern ? "Hide pattern" : "Show pattern" })]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PatternGrid, {
									dots: [
										0,
										1,
										2,
										3,
										4,
										5,
										6,
										7,
										8
									],
									value: forgotConfirmPattern,
									onChange: (next) => {
										setErrorMessage("");
										setForgotConfirmPattern(next);
									},
									showNumbers: showPattern,
									sizeClassName: "w-60 h-60"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-2 w-full max-w-xs",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => setForgotConfirmPattern([]),
										className: "flex-1 py-2.5 bg-white/5 border border-white/10 rounded-xl text-xs text-gray-300 hover:text-white flex items-center justify-center gap-1 cursor-pointer",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Clear" })]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										disabled: isSavingForgotPattern,
										onClick: handleSaveForgotPattern,
										className: "flex-1 py-2.5 bg-[#FACC15] text-black font-black rounded-xl text-xs hover:bg-[#eab308] disabled:opacity-50 cursor-pointer flex items-center justify-center gap-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isSavingForgotPattern ? "Saving..." : "Save Pattern" })]
									})]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between items-center text-xs pt-2 border-t border-white/10",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => {
									setModalMode("VERIFY");
									setActiveLockTab("PATTERN");
									setErrorMessage("");
								},
								className: "text-gray-400 hover:text-white cursor-pointer",
								children: "Back to Pattern Unlock"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: handleCancelAndExit,
								className: "text-rose-400 hover:text-rose-300 font-bold cursor-pointer",
								children: "Exit Admin Login"
							})]
						})
					]
				})
			]
		})
	});
};
export { AdminSecurityModal, AdminSecurityModal as default };
