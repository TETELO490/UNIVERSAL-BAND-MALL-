import { r as __toESM } from "./rolldown-runtime-SbdDWaPq-v12.js";
import { $ as Mail, Bt as CircleCheck, Ct as Eye, Ht as CircleAlert, Kt as ChevronDown, P as RefreshCw, S as Smartphone, T as ShieldCheck, Ut as ChevronUp, bt as Fingerprint, gt as Grid3x3, n as X, on as ArrowRight, rt as Lock, sn as ArrowLeft, un as require_react, ut as KeyRound, wt as EyeOff, x as Sparkles } from "./vendor-icons-O6RP-fHD-v12.js";
import { Nn as supabase, a as getMultiLockConfig, b as confetti_module_default, cn as db, d as verifyPasswordLock, f as verifyPatternLock, mn as getDoc, n as useApp, p as sendFirebaseVerificationLink, r as authenticateWithBiometrics, s as isRealCredentialId, un as doc } from "./index-B7GAm4hK-v12.js";
import { t as PatternGrid } from "./PatternGrid-BJTzxqDD-v12.js";
import { t as require_jsx_runtime } from "./vendor-react-BIa8ob-y-v12.js";
// src/components/multilock/AccountSecurityVerification.tsx
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var AccountSecurityVerification = ({ pendingUser, targetEmail, onSuccess, onCancel, reason }) => {
	const [activeMethod, setActiveMethod] = (0, import_react.useState)("fingerprint");
	const [config, setConfig] = (0, import_react.useState)(() => getMultiLockConfig(targetEmail));
	const [loadingConfig, setLoadingConfig] = (0, import_react.useState)(true);
	const [fingerprintDone, setFingerprintDone] = (0, import_react.useState)(false);
	const [patternDone, setPatternDone] = (0, import_react.useState)(false);
	const [passwordDone, setPasswordDone] = (0, import_react.useState)(false);
	const [isScanningFingerprint, setIsScanningFingerprint] = (0, import_react.useState)(false);
	const [fingerprintError, setFingerprintError] = (0, import_react.useState)(null);
	const [drawPattern, setDrawPattern] = (0, import_react.useState)([]);
	const [patternError, setPatternError] = (0, import_react.useState)(null);
	const [inputPassword, setInputPassword] = (0, import_react.useState)("");
	const [showPassword, setShowPassword] = (0, import_react.useState)(false);
	const [passwordError, setPasswordError] = (0, import_react.useState)(null);
	const [isCompleting, setIsCompleting] = (0, import_react.useState)(false);
	const [dbPatternHash, setDbPatternHash] = (0, import_react.useState)(null);
	const [dbPasswordHash, setDbPasswordHash] = (0, import_react.useState)(null);
	const [dbFingerprintCredId, setDbFingerprintCredId] = (0, import_react.useState)(null);
	const isRolePrivileged = pendingUser.role === "Admin" || pendingUser.role === "Promoter" || targetEmail.toLowerCase() === "admin@universalband.co.za" || targetEmail.toLowerCase() === "admin@universalband.co.za";
	(0, import_react.useEffect)(() => {
		let isMounted = true;
		const fetchSecurityProfile = async () => {
			try {
				const localCfg = getMultiLockConfig(targetEmail);
				let patternHash = localCfg.patternHash;
				let passwordHash = localCfg.passwordHash;
				let fingerprintCredId = isRealCredentialId(localCfg.fingerprintCredentialId) ? localCfg.fingerprintCredentialId : "";
				if (pendingUser.id) try {
					const userSnap = await getDoc(doc(db, "users", pendingUser.id));
					if (userSnap.exists()) {
						const uData = userSnap.data();
						if (uData?.securitySettings) {
							const s = uData.securitySettings;
							if (s.patternHash) patternHash = s.patternHash;
							if (s.passwordHash) passwordHash = s.passwordHash;
							if (isRealCredentialId(s.fingerprintCredentialId)) fingerprintCredId = s.fingerprintCredentialId;
							localCfg.patternHash = patternHash;
							localCfg.passwordHash = passwordHash;
							localCfg.fingerprintCredentialId = fingerprintCredId;
							if (s.fingerprintEnabled !== void 0) localCfg.fingerprintEnabled = s.fingerprintEnabled;
							if (s.patternEnabled !== void 0) localCfg.patternEnabled = s.patternEnabled;
							if (s.passwordEnabled !== void 0) localCfg.passwordEnabled = s.passwordEnabled;
						}
					}
				} catch (e) {
					console.warn("Could not read user security settings from Firestore:", e);
				}
				if (isRolePrivileged) try {
					const emailDocId = targetEmail.trim().toLowerCase();
					let adminSecSnap = emailDocId ? await getDoc(doc(db, "adminSecurity", emailDocId)) : null;
					if (!adminSecSnap || !adminSecSnap.exists()) adminSecSnap = await getDoc(doc(db, "adminSecurity", "admin_security_root"));
					if (adminSecSnap.exists()) {
						const aData = adminSecSnap.data();
						if (aData?.patternHash) {
							patternHash = aData.patternHash;
							localCfg.patternHash = aData.patternHash;
						}
						if (aData?.passwordHash) {
							passwordHash = aData.passwordHash;
							localCfg.passwordHash = aData.passwordHash;
						} else if (aData?.luckyNumberHash && !passwordHash) passwordHash = aData.luckyNumberHash;
						if (isRealCredentialId(aData?.fingerprintCredentialId) && !fingerprintCredId) {
							fingerprintCredId = aData.fingerprintCredentialId;
							localCfg.fingerprintCredentialId = fingerprintCredId;
						}
					}
				} catch (e) {
					console.warn("Could not read admin security settings:", e);
				}
				if (isMounted) {
					setDbPatternHash(patternHash || null);
					setDbPasswordHash(passwordHash || null);
					setDbFingerprintCredId(fingerprintCredId || null);
					setConfig(localCfg);
					if (!patternHash && !passwordHash && !fingerprintCredId) {
						onSuccess();
						return;
					}
					if (fingerprintCredId) setActiveMethod("fingerprint");
					else if (patternHash) setActiveMethod("pattern");
					else setActiveMethod("password");
				}
			} finally {
				if (isMounted) setLoadingConfig(false);
			}
		};
		fetchSecurityProfile();
		return () => {
			isMounted = false;
		};
	}, [
		pendingUser.id,
		targetEmail,
		isRolePrivileged,
		onSuccess
	]);
	const requiresFingerprint = Boolean(dbFingerprintCredId || config.fingerprintEnabled && isRealCredentialId(config.fingerprintCredentialId));
	const requiresPattern = Boolean(dbPatternHash || config.patternEnabled && config.patternHash);
	const requiresPassword = Boolean(dbPasswordHash || config.passwordEnabled && config.passwordHash);
	const totalRequired = (requiresFingerprint ? 1 : 0) + (requiresPattern ? 1 : 0) + (requiresPassword ? 1 : 0) || 1;
	const completedCount = (fingerprintDone && requiresFingerprint ? 1 : 0) + (patternDone && requiresPattern ? 1 : 0) + (passwordDone && requiresPassword ? 1 : 0);
	const allCompleted = (!requiresFingerprint || fingerprintDone) && (!requiresPattern || patternDone) && (!requiresPassword || passwordDone);
	const advanceToNext = (justFinished) => {
		if (justFinished === "fingerprint") {
			if (!patternDone) setActiveMethod("pattern");
			else if (!passwordDone) setActiveMethod("password");
		} else if (justFinished === "pattern") {
			if (!passwordDone) setActiveMethod("password");
			else if (!fingerprintDone) setActiveMethod("fingerprint");
		} else if (justFinished === "password") {
			if (!fingerprintDone) setActiveMethod("fingerprint");
			else if (!patternDone) setActiveMethod("pattern");
		}
	};
	(0, import_react.useEffect)(() => {
		if (allCompleted && !isCompleting) {
			setIsCompleting(true);
			try {
				confetti_module_default({
					particleCount: 50,
					spread: 70,
					origin: { y: .6 },
					colors: [
						"#FACC15",
						"#10B981",
						"#3B82F6"
					]
				});
			} catch (e) {}
			const timer = setTimeout(() => {
				onSuccess();
			}, 700);
			return () => clearTimeout(timer);
		}
	}, [
		allCompleted,
		isCompleting,
		onSuccess
	]);
	const handleScanFingerprint = async () => {
		setFingerprintError(null);
		setIsScanningFingerprint(true);
		try {
			const credId = dbFingerprintCredId || config.fingerprintCredentialId;
			const res = await authenticateWithBiometrics(credId || void 0, targetEmail);
			if (res.success) {
				setFingerprintDone(true);
				advanceToNext("fingerprint");
			} else setFingerprintError(res.message || "Hardware fingerprint verification failed. Please try again.");
		} catch (err) {
			setFingerprintError(err?.message || "Biometric sensor verification error.");
		} finally {
			setIsScanningFingerprint(false);
		}
	};
	const [showPatternLines, setShowPatternLines] = (0, import_react.useState)(true);
	const [patternAttemptsLeft, setPatternAttemptsLeft] = (0, import_react.useState)(3);
	const handleClearPattern = () => {
		setDrawPattern([]);
		setPatternError(null);
	};
	const handleVerifyPattern = async () => {
		setPatternError(null);
		if (drawPattern.length < 4) {
			setPatternError("Please connect at least 4 dots to verify your pattern.");
			return;
		}
		const expectedHash = dbPatternHash || config.patternHash;
		if (!expectedHash) {
			setPatternError("No security pattern has been configured on this account yet.");
			return;
		}
		const matchedZeroIndexed = await verifyPatternLock(drawPattern, targetEmail, expectedHash);
		const matchedOneIndexed = matchedZeroIndexed ? true : await verifyPatternLock(drawPattern.map((d) => d + 1), targetEmail, expectedHash);
		if (matchedZeroIndexed || matchedOneIndexed) {
			setPatternAttemptsLeft(3);
			setPatternDone(true);
			advanceToNext("pattern");
		} else {
			const remaining = patternAttemptsLeft - 1;
			if (remaining > 0) {
				setPatternAttemptsLeft(remaining);
				setPatternError(`Wrong pattern, ${remaining} attempt${remaining === 1 ? "" : "s"} left`);
			} else {
				setPatternAttemptsLeft(3);
				setPatternError("Wrong pattern, 0 attempts left. Please try again carefully.");
			}
			setDrawPattern([]);
		}
	};
	const handleVerifyPassword = async (e) => {
		e.preventDefault();
		setPasswordError(null);
		if (!inputPassword.trim()) {
			setPasswordError("Please enter your master security password.");
			return;
		}
		const expectedHash = dbPasswordHash || config.passwordHash;
		if (!expectedHash) {
			setPasswordError("No master security password has been configured on this account yet.");
			return;
		}
		if (await verifyPasswordLock(inputPassword.trim(), targetEmail, expectedHash)) {
			setPasswordDone(true);
			advanceToNext("password");
		} else {
			setPasswordError("Incorrect security password. Please try again.");
			setInputPassword("");
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "w-full bg-[#121212] border border-white/10 rounded-3xl p-5 sm:p-6 shadow-2xl relative text-left",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-start justify-between gap-3 mb-5 border-b border-white/5 pb-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "w-11 h-11 rounded-2xl bg-amber-400/10 border border-[#FACC15]/30 flex items-center justify-center text-[#FACC15] shadow-inner",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-6 h-6 stroke-[2.2]" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-base font-black text-white tracking-tight",
							children: "Security Verification"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-[#FACC15]/20 text-[#FACC15] border border-[#FACC15]/30",
							children: pendingUser.role || "Protected"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-gray-400 mt-0.5",
						children: "Email & password verified. Complete multi-lock verification to enter."
					})] })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: onCancel,
					className: "text-gray-400 hover:text-white p-1.5 rounded-full hover:bg-white/5 transition cursor-pointer",
					title: "Cancel login and return",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-5 h-5" })
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-white/5 border border-white/5 rounded-2xl p-3 mb-5 flex items-center justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "w-7 h-7 rounded-full bg-[#FACC15] text-black font-black text-xs flex items-center justify-center",
						children: (pendingUser.fullName || pendingUser.name || "U").charAt(0).toUpperCase()
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-xs font-bold text-white leading-tight",
						children: pendingUser.fullName || pendingUser.name || targetEmail
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-[10px] text-gray-400",
						children: targetEmail
					})] })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "text-right",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-[10px] text-gray-400 font-bold uppercase tracking-wider",
						children: "Required Checks"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-xs font-black text-[#FACC15]",
						children: [
							completedCount,
							" of ",
							totalRequired,
							" Completed"
						]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-3 gap-2 mb-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setActiveMethod("fingerprint"),
						className: `flex flex-col items-center justify-center p-2.5 rounded-2xl border text-center transition cursor-pointer ${activeMethod === "fingerprint" ? "bg-[#FACC15]/15 border-[#FACC15] text-[#FACC15] shadow-sm" : fingerprintDone ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400" : "bg-white/[0.02] border-white/10 text-gray-400 hover:text-gray-200 hover:border-white/20"}`,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-1 mb-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fingerprint, { className: "w-4 h-4 stroke-[2]" }), fingerprintDone && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-3.5 h-3.5 text-emerald-400" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[11px] font-bold",
								children: "1. Fingerprint"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[9px] opacity-75",
								children: fingerprintDone ? "Verified" : "Pending"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setActiveMethod("pattern"),
						className: `flex flex-col items-center justify-center p-2.5 rounded-2xl border text-center transition cursor-pointer ${activeMethod === "pattern" ? "bg-[#FACC15]/15 border-[#FACC15] text-[#FACC15] shadow-sm" : patternDone ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400" : "bg-white/[0.02] border-white/10 text-gray-400 hover:text-gray-200 hover:border-white/20"}`,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-1 mb-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Grid3x3, { className: "w-4 h-4 stroke-[2]" }), patternDone && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-3.5 h-3.5 text-emerald-400" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[11px] font-bold",
								children: "2. Pattern"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[9px] opacity-75",
								children: patternDone ? "Verified" : "Pending"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setActiveMethod("password"),
						className: `flex flex-col items-center justify-center p-2.5 rounded-2xl border text-center transition cursor-pointer ${activeMethod === "password" ? "bg-[#FACC15]/15 border-[#FACC15] text-[#FACC15] shadow-sm" : passwordDone ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400" : "bg-white/[0.02] border-white/10 text-gray-400 hover:text-gray-200 hover:border-white/20"}`,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-1 mb-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeyRound, { className: "w-4 h-4 stroke-[2]" }), passwordDone && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-3.5 h-3.5 text-emerald-400" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[11px] font-bold",
								children: "3. Password"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[9px] opacity-75",
								children: passwordDone ? "Verified" : "Pending"
							})
						]
					})
				]
			}),
			activeMethod === "fingerprint" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-black/40 border border-white/10 rounded-2xl p-5 text-center flex flex-col items-center animate-in fade-in duration-200",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative mb-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: `w-24 h-24 rounded-full flex items-center justify-center transition-all duration-300 ${fingerprintDone ? "bg-emerald-500/20 border-2 border-emerald-400 text-emerald-400 shadow-lg shadow-emerald-500/20" : isScanningFingerprint ? "bg-amber-400/20 border-2 border-[#FACC15] text-[#FACC15] animate-pulse shadow-lg shadow-yellow-500/20 scale-105" : "bg-white/5 border border-white/20 text-gray-300 hover:border-[#FACC15]/60 hover:text-white"}`,
							children: fingerprintDone ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-12 h-12 stroke-[2.2]" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fingerprint, { className: "w-12 h-12 stroke-[2.2]" })
						}), isScanningFingerprint && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "absolute inset-0 rounded-full border-2 border-[#FACC15] animate-ping opacity-75 pointer-events-none" })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "text-sm font-bold text-white mb-1",
						children: fingerprintDone ? "Fingerprint Verified!" : isScanningFingerprint ? "Scanning Biometric Sensor..." : "Biometric Fingerprint Scan"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-gray-400 mb-5 max-w-xs",
						children: fingerprintDone ? "Hardware biometric identity confirmed." : "Touch your fingerprint sensor or click below to authenticate with platform biometric passkey."
					}),
					fingerprintError && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "w-full bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs rounded-xl p-2.5 mb-4 flex items-center gap-2 text-left",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "w-4 h-4 shrink-0 text-rose-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: fingerprintError })]
					}),
					fingerprintDone ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "w-full py-2.5 px-4 bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs font-bold rounded-xl flex items-center justify-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 text-emerald-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Passed - Move to next step" })]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "w-full flex flex-col gap-2",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: handleScanFingerprint,
							disabled: isScanningFingerprint,
							className: "w-full py-3 px-4 bg-[#FACC15] hover:bg-yellow-400 text-black font-extrabold text-xs rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-yellow-500/20 transition active:scale-95 cursor-pointer disabled:opacity-50",
							children: isScanningFingerprint ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "w-4 h-4 animate-spin" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Contacting Hardware Sensor..." })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fingerprint, { className: "w-4 h-4 stroke-[2.5]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Touch Sensor / Authenticate Fingerprint" })] })
						})
					})
				]
			}),
			activeMethod === "pattern" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-black/40 border border-white/10 rounded-2xl p-5 text-center flex flex-col items-center animate-in fade-in duration-200",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between w-full mb-3 px-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs font-bold text-white",
							children: "Draw Your Security Pattern"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setShowPatternLines((prev) => !prev),
							className: "text-[11px] font-bold text-[#FACC15] flex items-center gap-1 cursor-pointer",
							children: [showPatternLines ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, { className: "w-3.5 h-3.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: showPatternLines ? "Hide pattern" : "Show pattern" })]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mb-4",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PatternGrid, {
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
							value: drawPattern,
							onChange: (next) => {
								setPatternError(null);
								setDrawPattern(next);
							},
							showNumbers: showPatternLines,
							sizeClassName: "w-56 h-56"
						})
					}),
					patternError && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "w-full bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs rounded-xl p-2.5 mb-4 flex items-center gap-2 text-left",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "w-4 h-4 shrink-0 text-rose-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: patternError })]
					}),
					patternDone ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "w-full py-2.5 px-4 bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs font-bold rounded-xl flex items-center justify-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 text-emerald-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Pattern Verified - Completed" })]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "w-full flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: handleClearPattern,
							disabled: drawPattern.length === 0,
							className: "py-2.5 px-3 bg-white/5 hover:bg-white/10 text-gray-300 text-xs font-semibold rounded-xl border border-white/10 transition cursor-pointer disabled:opacity-40",
							children: "Clear"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: handleVerifyPattern,
							disabled: drawPattern.length < 4,
							className: "flex-1 py-2.5 px-4 bg-[#FACC15] hover:bg-yellow-400 text-black font-extrabold text-xs rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-yellow-500/20 transition active:scale-95 cursor-pointer disabled:opacity-40",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Verify Pattern" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "w-3.5 h-3.5" })]
						})]
					})
				]
			}),
			activeMethod === "password" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-black/40 border border-white/10 rounded-2xl p-5 text-center flex flex-col items-center animate-in fade-in duration-200",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "w-12 h-12 rounded-2xl bg-amber-400/15 text-[#FACC15] flex items-center justify-center mb-3",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeyRound, { className: "w-6 h-6 stroke-[2.2]" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "text-sm font-bold text-white mb-1",
						children: passwordDone ? "Security Password Verified!" : "Master Security Password"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-gray-400 mb-4 max-w-xs",
						children: passwordDone ? "Master passphrase matched your registered account security record." : "Enter the master security password configured in your account settings."
					}),
					passwordError && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "w-full bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs rounded-xl p-2.5 mb-4 flex items-center gap-2 text-left",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "w-4 h-4 shrink-0 text-rose-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: passwordError })]
					}),
					passwordDone ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "w-full py-2.5 px-4 bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs font-bold rounded-xl flex items-center justify-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 text-emerald-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Password Verified - Completed" })]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: handleVerifyPassword,
						className: "w-full space-y-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: showPassword ? "text" : "password",
								value: inputPassword,
								onChange: (e) => {
									setInputPassword(e.target.value);
									setPasswordError(null);
								},
								placeholder: "Enter master security password",
								autoFocus: true,
								className: "w-full bg-neutral-900 border border-white/15 rounded-xl px-3.5 py-3 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#FACC15] pr-10"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setShowPassword(!showPassword),
								className: "absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white",
								children: showPassword ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, { className: "w-4 h-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "w-4 h-4" })
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "submit",
							disabled: !inputPassword.trim(),
							className: "w-full py-3 px-4 bg-[#FACC15] hover:bg-yellow-400 text-black font-extrabold text-xs rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-yellow-500/20 transition active:scale-95 cursor-pointer disabled:opacity-40",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Verify Security Password" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "w-4 h-4" })]
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-5 pt-4 border-t border-white/5 flex items-center justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: onCancel,
					className: "text-xs text-gray-400 hover:text-white flex items-center gap-1.5 transition cursor-pointer",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Cancel & Log Out" })]
				}), allCompleted ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: onSuccess,
					className: "py-2.5 px-4 bg-emerald-500 hover:bg-emerald-400 text-black font-black text-xs rounded-xl flex items-center gap-2 shadow-lg shadow-emerald-500/20 transition cursor-pointer animate-bounce",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-4 h-4 text-black" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Enter Account Now" })]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "text-[11px] text-gray-500 flex items-center gap-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "w-3 h-3 text-yellow-500/80" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "High-Security Zero-Trust Verification" })]
				})]
			})
		]
	});
};
// src/pages/LoginPage.tsx
var LoginPage = () => {
	const { loginWithEmailOrPhone, signInWithGoogle, navigateTo, setActiveModal, completeSecurityLogin, cancelSecurityLogin, customLogoUrl } = useApp();
	const [identifier, setIdentifier] = (0, import_react.useState)("");
	const [password, setPassword] = (0, import_react.useState)("");
	const [showPassword, setShowPassword] = (0, import_react.useState)(false);
	const [isLoading, setIsLoading] = (0, import_react.useState)(false);
	const [isResending, setIsResending] = (0, import_react.useState)(false);
	const [resendCooldown, setResendCooldown] = (0, import_react.useState)(0);
	const [error, setError] = (0, import_react.useState)(null);
	const [googleError, setGoogleError] = (0, import_react.useState)(null);
	const [infoMessage, setInfoMessage] = (0, import_react.useState)(null);
	const [unverifiedEmail, setUnverifiedEmail] = (0, import_react.useState)(null);
	const [isInSecurityVerify, setIsInSecurityVerify] = (0, import_react.useState)(false);
	const [pendingSecurityUser, setPendingSecurityUser] = (0, import_react.useState)(null);
	const [securityTargetEmail, setSecurityTargetEmail] = (0, import_react.useState)("");
	const [showShaHelp, setShowShaHelp] = (0, import_react.useState)(false);
	const [isSendingMagicLink, setIsSendingMagicLink] = (0, import_react.useState)(false);
	const identifierInputRef = (0, import_react.useRef)(null);
	const handleSendMagicLink = async () => {
		const rawId = identifier.trim();
		const targetEmail = (rawId && rawId.includes("@") ? rawId : "tetelophokwane98@gmail.com").toLowerCase();
		setIsSendingMagicLink(true);
		setError(null);
		setGoogleError(null);
		setInfoMessage(null);
		try {
			const { error: otpErr } = await supabase.auth.signInWithOtp({
				email: targetEmail,
				options: { emailRedirectTo: typeof window !== "undefined" ? window.location.origin : void 0 }
			});
			if (otpErr) {
				if (otpErr.message?.includes("rate limit") || otpErr.message?.includes("seconds")) setInfoMessage(`A login link was already sent to ${targetEmail}! Please check your Gmail Inbox and Spam folder.`);
				else setError(otpErr.message || "Could not send login link.");
			} else setInfoMessage(`1-Tap login link sent to ${targetEmail}! Open your email and tap the link to log in directly.`);
		} catch (e) {
			setError(e?.message || "Failed to send login link.");
		} finally {
			setIsSendingMagicLink(false);
		}
	};
	(0, import_react.useEffect)(() => {
		try {
			sessionStorage.removeItem("ub_recovery_in_progress");
			if (sessionStorage.getItem("ub_password_reset_success") === "1" || typeof window !== "undefined" && window.location.search.includes("reset=success")) {
				sessionStorage.removeItem("ub_password_reset_success");
				setInfoMessage("Password updated successfully! You can now log in with your new password.");
				if (typeof window !== "undefined" && window.location.search.includes("reset=success")) window.history.replaceState({}, "", "/login");
			}
		} catch {}
	}, []);
	(0, import_react.useEffect)(() => {
		if (resendCooldown > 0) {
			const timer = setTimeout(() => setResendCooldown((prev) => prev - 1), 1e3);
			return () => clearTimeout(timer);
		}
	}, [resendCooldown]);
	const handleSubmit = async (e) => {
		e.preventDefault();
		setError(null);
		setInfoMessage(null);
		setUnverifiedEmail(null);
		if (!identifier.trim()) {
			setError("Please enter your email or South African phone number.");
			return;
		}
		if (!password) {
			setError("Please enter your password.");
			return;
		}
		setIsLoading(true);
		try {
			const res = await loginWithEmailOrPhone(identifier.trim(), password);
			if (!res.success) {
				if (res.requireAdminSecurity) return;
				if (res.requireSecurityVerification && res.pendingUser) {
					setPendingSecurityUser(res.pendingUser);
					setSecurityTargetEmail(res.email || identifier.trim());
					setIsInSecurityVerify(true);
					return;
				}
				if (res.requireVerification && res.email) {
					setUnverifiedEmail(res.email);
					setError("Email not verified. Please check your inbox for verification link. Check spam folder.");
				} else setError(res.error || "Invalid credentials. Please try again.");
			}
		} catch (err) {
			setError(err?.message || "Login failed. Please check your details.");
		} finally {
			setIsLoading(false);
		}
	};
	const handleGoogleSignIn = async () => {
		setError(null);
		setGoogleError(null);
		setInfoMessage(null);
		setIsLoading(true);
		try {
			const res = await signInWithGoogle();
			if (!res.success) setGoogleError(res.error || "Google sign-in cancelled");
			else if (!res.redirecting && !res.requireAdminSecurity && !res.isAdmin) navigateTo("/dashboard");
		} catch (err) {
			if (err?.code === "auth/popup-closed-by-user" || err?.message?.includes("popup-closed") || err?.message?.includes("closed-by-user")) setGoogleError("Google sign-in cancelled");
			else setGoogleError(err?.message || "Google sign-in failed.");
		} finally {
			setIsLoading(false);
		}
	};
	const handleResendVerification = async () => {
		if (resendCooldown > 0 || isResending) return;
		setIsResending(true);
		setError(null);
		setInfoMessage(null);
		try {
			const target = unverifiedEmail || identifier.trim();
			const res = await sendFirebaseVerificationLink(target, password);
			if (res.success) {
				setInfoMessage(`Verification email resent to ${target}! Please check your inbox and spam folder.`);
				setResendCooldown(60);
			} else setError(res.error || "Could not resend verification email. Please enter your password above and try again.");
		} catch (err) {
			setError(err?.message || "Error resending verification email.");
		} finally {
			setIsResending(false);
		}
	};
	if (isInSecurityVerify && pendingSecurityUser) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "min-h-[85vh] flex flex-col justify-center px-4 py-8 max-w-md mx-auto",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AccountSecurityVerification, {
			pendingUser: pendingSecurityUser,
			targetEmail: securityTargetEmail,
			onSuccess: () => {
				completeSecurityLogin(pendingSecurityUser);
			},
			onCancel: async () => {
				await cancelSecurityLogin();
				setIsInSecurityVerify(false);
				setError("Security verification cancelled.");
			}
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-[85vh] flex flex-col justify-center px-4 py-8 max-w-md mx-auto",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "text-center mb-6",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "inline-flex items-center justify-center w-16 h-16 rounded-full overflow-hidden border border-[#C9A86A] bg-black shadow-xl shadow-black/80 mb-3 p-1",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: customLogoUrl && !customLogoUrl.includes(".svg") ? customLogoUrl : "/universal-band-logo.jpg",
						alt: "Universal Band",
						className: "w-full h-full object-contain rounded-full",
						referrerPolicy: "no-referrer",
						onError: (e) => {
							const target = e.currentTarget;
							if (!target.src.includes("universal-band-logo.jpg")) target.src = "/universal-band-logo.jpg";
						}
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-2xl font-black tracking-tight text-white",
					children: "Welcome Back"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-gray-400 mt-1 max-w-xs mx-auto",
					children: "Log in to access your tickets, cashless wristband, and stores"
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bg-[#141414] border border-white/10 rounded-3xl p-6 shadow-2xl backdrop-blur-xl",
			children: [
				error && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mb-5 flex items-start gap-2.5 p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-medium animate-in fade-in zoom-in-95 duration-150",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "w-4 h-4 shrink-0 text-rose-400 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: error })]
				}),
				infoMessage && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mb-5 flex items-start gap-2.5 p-3.5 rounded-2xl bg-blue-500/10 border border-blue-500/30 text-blue-300 text-xs font-medium animate-in fade-in zoom-in-95 duration-150",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-4 h-4 shrink-0 text-blue-400 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: infoMessage })]
				}),
				unverifiedEmail && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mb-5 p-4 rounded-2xl bg-yellow-400/10 border border-yellow-400/30 text-xs text-yellow-200 space-y-2.5 animate-in fade-in",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-start gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, { className: "w-4 h-4 text-[#FACC15] shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-bold text-white",
								children: "Verification Link Sent"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-[11px] text-gray-300 mt-0.5",
								children: [
									"Check Inbox and SPAM folder for ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
										className: "text-[#FACC15] font-mono",
										children: unverifiedEmail
									}),
									". Click the link to verify."
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-[10px] text-gray-400 mt-1 font-medium",
								children: [
									"Support: ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
										href: `mailto:Tetelophokwane90@gmail.com`,
										className: "text-[#FACC15] underline",
										children: "Tetelophokwane90@gmail.com"
									}),
									" | ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
										href: `tel:+27${"0763046653".replace(/^0/, "")}`,
										className: "text-[#FACC15] underline",
										children: "0763046653"
									})
								]
							})
						] })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: handleResendVerification,
						disabled: resendCooldown > 0 || isResending,
						className: "w-full py-2 px-3 bg-[#FACC15] hover:bg-yellow-400 text-black font-extrabold text-xs rounded-xl transition flex items-center justify-center gap-1.5 shadow disabled:opacity-50 cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: `w-3.5 h-3.5 ${isResending ? "animate-spin" : ""}` }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isResending ? "Sending verification email..." : resendCooldown > 0 ? `Resend Verification Email (${resendCooldown}s)` : "Resend Verification Email" })]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: handleSubmit,
					className: "space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "block text-xs font-bold text-gray-300 mb-1.5",
							children: "Email or South African Phone Number"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Smartphone, { className: "w-4 h-4" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								ref: identifierInputRef,
								type: "text",
								required: true,
								value: identifier,
								onChange: (e) => setIdentifier(e.target.value),
								placeholder: "082 123 4567 or you@example.com",
								className: "w-full pl-10 pr-4 py-2.5 bg-black/60 border border-white/10 rounded-xl text-sm text-white placeholder-gray-500 focus:outline-none focus:border-[#FACC15] focus:ring-1 focus:ring-[#FACC15] transition"
							})]
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between mb-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block text-xs font-bold text-gray-300",
								children: "Password"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => navigateTo("/forgot-password"),
								className: "text-[11px] font-extrabold text-[#FACC15] hover:underline cursor-pointer",
								children: "Forgot Password?"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "w-4 h-4" })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: showPassword ? "text" : "password",
									required: true,
									value: password,
									onChange: (e) => setPassword(e.target.value),
									placeholder: "Enter your password",
									className: "w-full pl-10 pr-10 py-2.5 bg-black/60 border border-white/10 rounded-xl text-sm text-white placeholder-gray-500 focus:outline-none focus:border-[#FACC15] focus:ring-1 focus:ring-[#FACC15] transition"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setShowPassword(!showPassword),
									className: "absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-white",
									children: showPassword ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, { className: "w-4 h-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "w-4 h-4" })
								})
							]
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "submit",
							disabled: isLoading,
							className: "w-full mt-2 flex items-center justify-center gap-2 bg-[#FACC15] hover:bg-yellow-400 active:scale-[0.98] text-black font-extrabold py-3 px-4 rounded-xl text-sm shadow-lg shadow-yellow-400/20 transition duration-150 disabled:opacity-50 cursor-pointer",
							children: isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
									className: "animate-spin h-4 w-4 text-black",
									viewBox: "0 0 24 24",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
										className: "opacity-25",
										cx: "12",
										cy: "12",
										r: "10",
										stroke: "currentColor",
										strokeWidth: "4",
										fill: "none"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
										className: "opacity-75",
										fill: "currentColor",
										d: "M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
									})]
								}), "Logging in..."]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Log In" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "w-4 h-4 stroke-[2.5]" })] })
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "my-5 flex items-center gap-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "flex-1 h-px bg-white/10" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[10px] uppercase font-black tracking-widest text-gray-500",
							children: "OR"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "flex-1 h-px bg-white/10" })
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: handleGoogleSignIn,
					className: "w-full flex items-center justify-center gap-2.5 bg-white/5 hover:bg-white/10 border border-white/10 text-white font-bold py-3 px-4 rounded-xl text-xs transition active:scale-95 cursor-pointer shadow-md",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
						className: "w-4 h-4",
						viewBox: "0 0 24 24",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
								fill: "#4285F4",
								d: "M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
								fill: "#34A853",
								d: "M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
								fill: "#FBBC05",
								d: "M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
								fill: "#EA4335",
								d: "M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Continue with Google" })]
				}), googleError && (() => {
					if (googleError.includes("DEVELOPER_ERROR") || googleError.includes("SHA-1") || googleError.includes("Error 10")) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-3 p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs space-y-2.5 animate-in fade-in",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-start gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "w-4 h-4 shrink-0 text-amber-400 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-bold text-white text-xs",
										children: "Google Sign-In needs APK Setup"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] text-amber-200/90 leading-relaxed",
										children: "Google Play Services blocks sign-in until this installed APK's SHA-1 certificate is added to Google Cloud Console."
									})]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "pt-1 flex flex-col gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: handleSendMagicLink,
									disabled: isSendingMagicLink,
									className: "w-full py-2.5 px-3 bg-[#FACC15] hover:bg-yellow-400 text-black font-extrabold text-xs rounded-xl transition flex items-center justify-center gap-1.5 shadow cursor-pointer disabled:opacity-50",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, { className: "w-4 h-4 shrink-0 text-black" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isSendingMagicLink ? "Sending 1-Tap link..." : "Email Me 1-Tap Login Link (No Setup Needed)" })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => {
											identifierInputRef.current?.focus();
											identifierInputRef.current?.scrollIntoView({
												behavior: "smooth",
												block: "center"
											});
										},
										className: "flex-1 py-2 px-3 bg-white/10 hover:bg-white/15 text-white font-bold text-xs rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Smartphone, { className: "w-3.5 h-3.5 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Use Password" })]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => navigateTo("/forgot-password"),
										className: "py-2 px-3 bg-white/10 hover:bg-white/15 text-white font-semibold text-xs rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeyRound, { className: "w-3.5 h-3.5 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Forgot Password?" })]
									})]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "border-t border-amber-500/20 pt-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setShowShaHelp(!showShaHelp),
									className: "text-[11px] text-amber-300 hover:text-white flex items-center justify-between w-full font-medium cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "How to fix SHA-1 (for app developers)" }), showShaHelp ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronUp, { className: "w-3.5 h-3.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: "w-3.5 h-3.5" })]
								}), showShaHelp && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-2 p-2.5 rounded-lg bg-black/60 border border-white/10 text-[10.5px] text-gray-300 space-y-1.5 leading-relaxed",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[11px] text-amber-300 font-bold",
											children: "Steps to register APK SHA-1 with Google & Supabase:"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-gray-400",
											children: [
												"1. In terminal, run: ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
													className: "text-[#FACC15] font-mono",
													children: "./gradlew signingReport"
												}),
												" to get your SHA-1."
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-gray-400",
											children: [
												"2. Go to ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
													className: "text-white",
													children: "Google Cloud Console"
												}),
												" → Credentials → Create Credentials → OAuth Client ID → Android."
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-gray-400",
											children: [
												"3. Set package name to ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
													className: "text-white font-mono",
													children: "com.universalband.mall"
												}),
												" and paste your SHA-1."
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-gray-400",
											children: [
												"4. In ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
													className: "text-white",
													children: "Supabase Dashboard"
												}),
												" → Auth → Providers → Google, ensure ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
													className: "text-white",
													children: "Skip nonce checks"
												}),
												" is ON."
											]
										})
									]
								})]
							})
						]
					});
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-2.5 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-start gap-2 animate-in fade-in",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "w-4 h-4 shrink-0 text-rose-400 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "leading-relaxed",
							children: googleError
						})]
					});
				})()] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-5 pt-4 border-t border-white/10 text-center space-y-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-gray-400",
							children: "Don't have an account yet?"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => navigateTo("/register"),
							className: "w-full py-2.5 px-4 bg-white/5 hover:bg-white/10 border border-[#FACC15]/40 text-[#FACC15] font-extrabold text-xs rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Create Account / Register" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "w-3.5 h-3.5 stroke-[2.5]" })]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => navigateTo("/"),
						className: "text-xs text-gray-400 hover:text-white transition flex items-center justify-center gap-1.5 mx-auto cursor-pointer font-medium",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Browse Events without logging in" })]
					})]
				})
			]
		})]
	});
};
export { LoginPage, LoginPage as default };
