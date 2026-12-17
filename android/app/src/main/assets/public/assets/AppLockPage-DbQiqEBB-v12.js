import { r as __toESM } from "./rolldown-runtime-SbdDWaPq-v12.js";
import { Bt as CircleCheck, Ct as Eye, Dt as Delete, Ht as CircleAlert, O as Settings, Rt as CircleQuestionMark, T as ShieldCheck, bt as Fingerprint, gt as Grid3x3, it as LockOpen, rt as Lock, un as require_react, ut as KeyRound, wt as EyeOff } from "./vendor-icons-O6RP-fHD-v12.js";
import { Lt as isAuthorizedAdminEmail, a as getMultiLockConfig, d as verifyPasswordLock, f as verifyPatternLock, n as useApp, o as hasUserConfiguredLock, s as isRealCredentialId } from "./index-B7GAm4hK-v12.js";
import { t as Security } from "./Security-Cel3LN_v-v12.js";
import { t as PatternGrid } from "./PatternGrid-BJTzxqDD-v12.js";
import { t as require_jsx_runtime } from "./vendor-react-BIa8ob-y-v12.js";
// src/pages/AppLockPage.tsx
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var PIN_LENGTH = 6;
var AppLockPage = () => {
	const { unlockApp, attemptsLeft, resetPinWithEmail, currentPin, currentUser, setActiveModal, signOutUser } = useApp();
	const isPrivileged = currentUser?.role === "Admin" || currentUser?.role === "Promoter" || currentUser?.role === "Event Organiser" || currentUser?.role === "organizer" || isAuthorizedAdminEmail(currentUser?.email) || localStorage.getItem("ub_admin_session") === "true";
	const [config, setConfig] = (0, import_react.useState)(() => getMultiLockConfig(currentUser?.email));
	const [currentMethod, setCurrentMethod] = (0, import_react.useState)(() => {
		return getMultiLockConfig(currentUser?.email).primaryMethod || "pin";
	});
	const hasPin = Boolean(currentPin && currentPin.trim().length >= 4);
	const hasPassword = Boolean(config.passwordHash && config.passwordEnabled);
	const hasPattern = Boolean(config.patternHash && config.patternEnabled);
	const hasFingerprint = Boolean(config.fingerprintEnrolled && config.fingerprintEnabled && isRealCredentialId(config.fingerprintCredentialId));
	const hasAnyLock = hasPin || hasPassword || hasPattern || hasFingerprint || hasUserConfiguredLock(currentUser?.email, currentUser);
	(0, import_react.useEffect)(() => {
		if (!hasAnyLock) unlockApp("", true);
	}, [hasAnyLock, unlockApp]);
	(0, import_react.useEffect)(() => {
		const cfg = getMultiLockConfig(currentUser?.email);
		setConfig(cfg);
		setCurrentMethod(cfg.primaryMethod || "pin");
	}, [currentUser?.email]);
	const [errorMsg, setErrorMsg] = (0, import_react.useState)("");
	const [shake, setShake] = (0, import_react.useState)(false);
	const [unlockSuccess, setUnlockSuccess] = (0, import_react.useState)(false);
	const [resetFeedback, setResetFeedback] = (0, import_react.useState)(null);
	const [isResetting, setIsResetting] = (0, import_react.useState)(false);
	const [pinInput, setPinInput] = (0, import_react.useState)("");
	const [showPinDigits, setShowPinDigits] = (0, import_react.useState)(false);
	const [passwordInput, setPasswordInput] = (0, import_react.useState)("");
	const [showPassword, setShowPassword] = (0, import_react.useState)(false);
	const [drawPattern, setDrawPattern] = (0, import_react.useState)([]);
	const [patternAttemptsLeft, setPatternAttemptsLeft] = (0, import_react.useState)(3);
	const triggerError = (msg) => {
		setShake(true);
		setErrorMsg(msg);
		setTimeout(() => setShake(false), 500);
	};
	const executeUnlock = (0, import_react.useCallback)(() => {
		setUnlockSuccess(true);
		setTimeout(() => {
			unlockApp(currentPin, true);
		}, 400);
	}, [currentPin, unlockApp]);
	const handlePinUnlock = (0, import_react.useCallback)((entered) => {
		if (!entered) return;
		if (!currentPin) {
			if (hasPassword) {
				switchMethod("password");
				return;
			}
			if (hasPattern) {
				switchMethod("pattern");
				return;
			}
			if (hasFingerprint) {
				switchMethod("fingerprint");
				return;
			}
			unlockApp("", true);
			return;
		}
		if (!unlockApp(entered)) {
			setShake(true);
			setErrorMsg("Incorrect PIN. Please try again.");
			setTimeout(() => setShake(false), 500);
			setTimeout(() => setPinInput(""), 450);
		} else {
			setErrorMsg("");
			setUnlockSuccess(true);
		}
	}, [
		currentPin,
		hasPassword,
		hasPattern,
		hasFingerprint,
		unlockApp
	]);
	(0, import_react.useEffect)(() => {
		if (currentMethod === "pin") {
			const requiredLength = Math.max(4, Math.min(PIN_LENGTH, currentPin?.length || PIN_LENGTH));
			if (pinInput.length === requiredLength || pinInput.length === PIN_LENGTH) handlePinUnlock(pinInput);
		}
	}, [
		pinInput,
		currentMethod,
		currentPin,
		handlePinUnlock
	]);
	(0, import_react.useEffect)(() => {
		const handleKeyDown = (e) => {
			if (currentMethod === "pin") {
				if (/^[0-9]$/.test(e.key)) {
					e.preventDefault();
					setErrorMsg("");
					setPinInput((prev) => prev.length < PIN_LENGTH ? prev + e.key : prev);
				} else if (e.key === "Backspace") {
					e.preventDefault();
					setErrorMsg("");
					setPinInput((prev) => prev.slice(0, -1));
				} else if (e.key === "Escape") {
					e.preventDefault();
					setPinInput("");
					setErrorMsg("");
				} else if (e.key === "Enter") {
					e.preventDefault();
					if (pinInput.length > 0) handlePinUnlock(pinInput);
				}
			}
		};
		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, [
		currentMethod,
		pinInput,
		handlePinUnlock
	]);
	const handlePasswordSubmit = async (e) => {
		e.preventDefault();
		if (!passwordInput.trim()) return;
		setErrorMsg("");
		if (!config.passwordHash) {
			triggerError("No password lock configured yet. Please unlock with your PIN or configure Password in Lock Settings.");
			return;
		}
		if (await verifyPasswordLock(passwordInput, currentUser?.email)) executeUnlock();
		else {
			triggerError("Incorrect password. Please try again.");
			setPasswordInput("");
		}
	};
	const handlePatternVerify = async () => {
		if (drawPattern.length < 4) {
			triggerError("Connect at least 4 dots to verify pattern.");
			return;
		}
		if (!config.patternHash) {
			triggerError("No pattern lock configured yet. Please unlock with PIN or configure Pattern in Lock Settings.");
			setDrawPattern([]);
			return;
		}
		if (await verifyPatternLock(drawPattern, currentUser?.email)) {
			setPatternAttemptsLeft(3);
			executeUnlock();
		} else {
			const remaining = patternAttemptsLeft - 1;
			if (remaining > 0) {
				setPatternAttemptsLeft(remaining);
				triggerError(`Wrong pattern, ${remaining} attempt${remaining === 1 ? "" : "s"} left`);
			} else {
				setPatternAttemptsLeft(3);
				triggerError("Wrong pattern, 0 attempts left. Try again carefully or switch to PIN.");
			}
			setDrawPattern([]);
		}
	};
	const handleForgotPin = async () => {
		setIsResetting(true);
		const sent = await resetPinWithEmail();
		setIsResetting(false);
		setResetFeedback(sent ? `A Firebase password reset link has been sent to ${currentUser?.email}.` : "Add a verified email address to your account to recover credentials.");
		setTimeout(() => {
			setResetFeedback(null);
		}, 4500);
	};
	const switchMethod = (method) => {
		setCurrentMethod(method);
		setErrorMsg("");
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-[#0A0A0A] flex flex-col justify-center items-center px-4 py-6 relative text-white select-none",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute top-1/4 w-72 h-72 bg-[#FACC15]/5 rounded-full blur-3xl pointer-events-none" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "absolute top-4 right-4 flex items-center gap-2 z-50",
				children: isPrivileged && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => setActiveModal("app-lock-settings"),
					className: "h-10 px-3 rounded-full bg-white/10 hover:bg-white/20 active:scale-95 text-[#FACC15] hover:text-yellow-300 transition cursor-pointer border border-white/10 flex items-center gap-1.5 text-xs font-bold shadow-lg",
					title: "Configure Multi-Locks (PIN, Fingerprint, Password, Pattern)",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Settings, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "hidden sm:inline",
						children: "Lock Settings"
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2 mb-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "w-10 h-10 rounded-full bg-[#FACC15] flex items-center justify-center font-black text-black text-sm shadow-lg shadow-yellow-400/20",
					children: "UB"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-white font-bold text-lg tracking-tight block",
					children: "Universal Band"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "text-[10px] text-gray-400 font-mono tracking-wider uppercase flex items-center gap-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-3 h-3 text-[#FACC15]" }), "Cashless & Event Access"]
				})] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: `w-full max-w-xs bg-[#141414] rounded-3xl p-5 sm:p-6 border border-white/10 shadow-2xl backdrop-blur-sm transition-all duration-300 relative ${shake ? "animate-shake border-red-500/70 bg-red-950/20" : ""}`,
				children: [
					isPrivileged && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-4 gap-1 p-1 bg-black/50 rounded-2xl border border-white/5 mb-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => switchMethod("pin"),
								className: `py-1.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1 cursor-pointer ${currentMethod === "pin" ? "bg-[#FACC15] text-black shadow" : "text-gray-400 hover:text-white"}`,
								title: "Unlock with 6-Digit PIN",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeyRound, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[10px]",
									children: "PIN"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => switchMethod("fingerprint"),
								className: `py-1.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1 cursor-pointer ${currentMethod === "fingerprint" ? "bg-[#FACC15] text-black shadow" : "text-gray-400 hover:text-white"}`,
								title: "Unlock with Hardware Fingerprint",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fingerprint, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[10px]",
									children: "Touch"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => switchMethod("password"),
								className: `py-1.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1 cursor-pointer ${currentMethod === "password" ? "bg-[#FACC15] text-black shadow" : "text-gray-400 hover:text-white"}`,
								title: "Unlock with Password",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[10px]",
									children: "Pass"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => switchMethod("pattern"),
								className: `py-1.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1 cursor-pointer ${currentMethod === "pattern" ? "bg-[#FACC15] text-black shadow" : "text-gray-400 hover:text-white"}`,
								title: "Unlock with Pattern",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Grid3x3, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[10px]",
									children: "Pattern"
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col items-center text-center mb-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "w-12 h-12 rounded-2xl bg-[#FACC15]/10 border border-[#FACC15]/30 flex items-center justify-center text-[#FACC15] mb-2 shadow-inner",
								children: [
									currentMethod === "pin" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "w-6 h-6 stroke-[2.2]" }),
									currentMethod === "fingerprint" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fingerprint, { className: "w-6 h-6 stroke-[2.2] text-emerald-400" }),
									currentMethod === "password" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeyRound, { className: "w-6 h-6 stroke-[2.2]" }),
									currentMethod === "pattern" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Grid3x3, { className: "w-6 h-6 stroke-[2.2]" })
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
								className: "text-base font-black text-white tracking-tight",
								children: [
									currentMethod === "pin" && "Security PIN Required",
									currentMethod === "fingerprint" && "Fingerprint Authentication",
									currentMethod === "password" && "Master Password Required",
									currentMethod === "pattern" && "Draw Security Pattern"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-[11px] text-gray-400 mt-0.5",
								children: [
									currentMethod === "pin" && "Enter your 6-digit PIN to unlock",
									currentMethod === "fingerprint" && "Touch hardware fingerprint sensor to authenticate",
									currentMethod === "password" && "Enter administrator passphrase",
									currentMethod === "pattern" && "Connect dots to unlock session"
								]
							})
						]
					}),
					currentMethod === "pin" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-center items-center gap-2 sm:gap-2.5 mb-3 py-1",
							children: [Array.from({ length: PIN_LENGTH }).map((_, index) => {
								const digit = pinInput[index];
								const isFilled = Boolean(digit);
								return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: `w-9 h-11 sm:w-10 sm:h-12 rounded-xl border-2 flex items-center justify-center font-mono font-black text-base transition-all duration-200 ${isFilled ? "border-[#FACC15] bg-[#FACC15]/15 text-[#FACC15] scale-105 shadow-md shadow-yellow-400/10" : "border-white/15 bg-white/5 text-transparent"}`,
									children: isFilled ? showPinDigits ? digit : "•" : ""
								}, index);
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setShowPinDigits(!showPinDigits),
								className: "text-gray-400 hover:text-white p-1 rounded-lg transition cursor-pointer ml-0.5",
								title: showPinDigits ? "Hide PIN digits" : "Show PIN digits",
								"aria-label": "Toggle PIN visibility",
								children: showPinDigits ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, { className: "w-4 h-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "w-4 h-4" })
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-3 gap-2 max-w-[240px] mx-auto mb-3",
							children: [
								[
									"1",
									"2",
									"3",
									"4",
									"5",
									"6",
									"7",
									"8",
									"9"
								].map((digit) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => {
										if (pinInput.length < PIN_LENGTH) {
											setErrorMsg("");
											setPinInput((prev) => prev + digit);
										}
									},
									className: "h-11 rounded-xl bg-white/5 hover:bg-white/10 active:scale-90 active:bg-yellow-400/20 text-white font-mono font-bold text-base flex items-center justify-center border border-white/5 hover:border-white/10 transition cursor-pointer",
									children: digit
								}, digit)),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => {
										setPinInput("");
										setErrorMsg("");
									},
									className: "h-11 rounded-xl bg-white/5 hover:bg-white/10 active:scale-90 text-gray-400 font-bold text-xs flex items-center justify-center border border-white/5 transition cursor-pointer",
									children: "Clear"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => {
										if (pinInput.length < PIN_LENGTH) {
											setErrorMsg("");
											setPinInput((prev) => prev + "0");
										}
									},
									className: "h-11 rounded-xl bg-white/5 hover:bg-white/10 active:scale-90 text-white font-mono font-bold text-base flex items-center justify-center border border-white/5 hover:border-white/10 transition cursor-pointer",
									children: "0"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => {
										setErrorMsg("");
										setPinInput((prev) => prev.slice(0, -1));
									},
									className: "h-11 rounded-xl bg-white/5 hover:bg-white/10 active:scale-90 text-gray-400 flex items-center justify-center border border-white/5 transition cursor-pointer",
									"aria-label": "Delete digit",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Delete, { className: "w-4 h-4" })
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => handlePinUnlock(pinInput),
							disabled: pinInput.length === 0,
							className: "w-full bg-[#FACC15] hover:bg-yellow-400 active:scale-[0.98] text-black font-black py-2.5 px-4 rounded-xl transition duration-150 flex items-center justify-center gap-2 shadow-lg shadow-yellow-400/20 text-xs cursor-pointer mb-2 disabled:opacity-40",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LockOpen, { className: "w-4 h-4 stroke-[2.5]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Unlock with PIN" })]
						})
					] }),
					currentMethod === "fingerprint" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "py-1",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Security, {
							title: "Fingerprint Multi-Lock",
							description: "Hardware fingerprint verification",
							onUnlock: executeUnlock
						})
					}),
					currentMethod === "password" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: handlePasswordSubmit,
						className: "space-y-3 pt-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: showPassword ? "text" : "password",
								placeholder: "Enter password...",
								value: passwordInput,
								onChange: (e) => setPasswordInput(e.target.value),
								autoFocus: true,
								className: "w-full bg-[#101010] text-white p-3 pr-10 rounded-xl border border-white/10 focus:border-[#FACC15] focus:outline-none text-xs font-mono"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setShowPassword(!showPassword),
								className: "absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white cursor-pointer",
								children: showPassword ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, { className: "w-4 h-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "w-4 h-4" })
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "submit",
							disabled: !passwordInput.trim(),
							className: "w-full bg-[#FACC15] hover:bg-yellow-400 active:scale-95 text-black font-black py-2.5 rounded-xl text-xs transition cursor-pointer shadow-md disabled:opacity-40",
							children: "Unlock with Password"
						})]
					}),
					currentMethod === "pattern" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3 pt-1 text-center",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PatternGrid, {
								dots: [
									1,
									2,
									3,
									4,
									5,
									6,
									7,
									8,
									9
								],
								value: drawPattern,
								onChange: setDrawPattern,
								showNumbers: true,
								sizeClassName: "w-52 h-52"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setDrawPattern([]),
									className: "flex-1 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 font-bold transition cursor-pointer text-xs",
									children: "Clear"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									disabled: drawPattern.length < 4,
									onClick: handlePatternVerify,
									className: "flex-1 py-2 rounded-xl bg-[#FACC15] hover:bg-yellow-400 disabled:opacity-40 text-black font-extrabold transition cursor-pointer text-xs shadow-md",
									children: "Verify Pattern"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => {
									switchMethod("pin");
									triggerError("Enter 6-digit PIN to unlock or reset pattern in settings.");
								},
								className: "w-full text-center text-[11px] text-[#FACC15] hover:underline font-bold pt-1 cursor-pointer block",
								children: "Forgot Pattern? Switch to PIN"
							})
						]
					}),
					errorMsg ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-center gap-1.5 text-red-400 text-[11px] mt-3 text-center animate-in fade-in font-medium",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "w-3.5 h-3.5 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: errorMsg })]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "h-4 mt-3 text-center",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-[10px] text-gray-500",
							children: [attemptsLeft, " attempts remaining"]
						})
					}),
					unlockSuccess && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "absolute inset-0 bg-[#141414]/95 rounded-3xl flex flex-col items-center justify-center p-6 text-center animate-in zoom-in-95 duration-200 z-30",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "w-14 h-14 rounded-2xl bg-emerald-500 text-black flex items-center justify-center mb-3 shadow-lg shadow-emerald-500/30",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-8 h-8 stroke-[2.5]" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-base font-black text-white",
								children: "Security Verified"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-gray-400 mt-1",
								children: "Session unlocked successfully"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between pt-2.5 mt-2 border-t border-white/5 text-[11px] text-gray-400",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: handleForgotPin,
							disabled: isResetting,
							className: "hover:text-[#FACC15] transition flex items-center gap-1.5 cursor-pointer py-0.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleQuestionMark, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isResetting ? "Sending..." : "Forgot PIN / Locks?" })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: async () => {
								unlockApp("", true);
								await signOutUser();
							},
							className: "hover:text-rose-400 transition flex items-center gap-1 cursor-pointer py-0.5 font-bold",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Log Out / Switch" })
						})]
					}),
					resetFeedback && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-2.5 p-2 bg-emerald-950/70 border border-emerald-500/40 rounded-xl text-emerald-300 text-[10px] text-center flex items-center justify-center gap-1.5 animate-in fade-in",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-3.5 h-3.5 text-emerald-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: resetFeedback })]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-[10px] text-gray-600 mt-5 text-center max-w-xs font-mono",
				children: "Universal Band Zero-Trust Session Security"
			})
		]
	});
};
export { AppLockPage, AppLockPage as default };
