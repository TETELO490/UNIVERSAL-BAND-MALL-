import { r as __toESM } from "./rolldown-runtime-SbdDWaPq-v12.js";
import { Bt as CircleCheck, Ct as Eye, Ht as CircleAlert, on as ArrowRight, rt as Lock, sn as ArrowLeft, un as require_react, wt as EyeOff } from "./vendor-icons-O6RP-fHD-v12.js";
import { Nn as supabase, n as useApp } from "./index-B7GAm4hK-v12.js";
import { t as require_jsx_runtime } from "./vendor-react-BIa8ob-y-v12.js";
// src/pages/ResetPasswordPage.tsx
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var ResetPasswordPage = () => {
	const { navigateTo, customLogoUrl } = useApp();
	const [newPassword, setNewPassword] = (0, import_react.useState)("");
	const [confirmPassword, setConfirmPassword] = (0, import_react.useState)("");
	const [showNewPassword, setShowNewPassword] = (0, import_react.useState)(false);
	const [showConfirmPassword, setShowConfirmPassword] = (0, import_react.useState)(false);
	const [isVerifyingLink, setIsVerifyingLink] = (0, import_react.useState)(true);
	const [hasRecoverySession, setHasRecoverySession] = (0, import_react.useState)(false);
	const [isSaving, setIsSaving] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)(null);
	const [successMsg, setSuccessMsg] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		let active = true;
		try {
			sessionStorage.setItem("ub_recovery_in_progress", "1");
		} catch {}
		const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
			if (!active) return;
			if (event === "PASSWORD_RECOVERY" || event === "SIGNED_IN" && session?.user) {
				setHasRecoverySession(true);
				setIsVerifyingLink(false);
				setError(null);
			}
		});
		const verifyRecoveryLink = async () => {
			try {
				if (typeof window === "undefined") {
					if (active) setIsVerifyingLink(false);
					return;
				}
				const searchParams = new URLSearchParams(window.location.search);
				const hashRaw = window.location.hash.startsWith("#") ? window.location.hash.slice(1) : window.location.hash;
				const hashParams = new URLSearchParams(hashRaw);
				const urlError = searchParams.get("error_description") || hashParams.get("error_description") || searchParams.get("error") || hashParams.get("error");
				if (urlError) {
					if (active) {
						setError(decodeURIComponent(urlError.replace(/\+/g, " ")) || "This password reset link is invalid or has expired. Please request a new one.");
						setHasRecoverySession(false);
						setIsVerifyingLink(false);
					}
					try {
						window.history.replaceState({}, "", "/reset-password");
					} catch {}
					return;
				}
				const { data: existingSession } = await supabase.auth.getSession();
				if (existingSession?.session?.user) {
					if (active) {
						setHasRecoverySession(true);
						setIsVerifyingLink(false);
					}
					try {
						if (window.location.search || window.location.hash) window.history.replaceState({}, "", "/reset-password");
					} catch {}
					return;
				}
				const tokenHash = searchParams.get("token_hash");
				const typeParam = searchParams.get("type") || hashParams.get("type");
				if (tokenHash && typeParam === "recovery") {
					const { data, error: verifyErr } = await supabase.auth.verifyOtp({
						token_hash: tokenHash,
						type: "recovery"
					});
					if (verifyErr) throw verifyErr;
					if (data?.session?.user && active) setHasRecoverySession(true);
					try {
						window.history.replaceState({}, "", "/reset-password");
					} catch {}
					if (active) setIsVerifyingLink(false);
					return;
				}
				const code = searchParams.get("code");
				if (code) {
					const { data, error: exchangeErr } = await supabase.auth.exchangeCodeForSession(code);
					if (exchangeErr) {
						const { data: recheck } = await supabase.auth.getSession();
						if (!recheck?.session?.user) throw exchangeErr;
						if (active) setHasRecoverySession(true);
					} else if (data?.session?.user && active) setHasRecoverySession(true);
					try {
						window.history.replaceState({}, "", "/reset-password");
					} catch {}
					if (active) setIsVerifyingLink(false);
					return;
				}
				const accessToken = hashParams.get("access_token");
				const refreshToken = hashParams.get("refresh_token");
				if (accessToken && refreshToken) {
					const { data, error: sessionErr } = await supabase.auth.setSession({
						access_token: accessToken,
						refresh_token: refreshToken
					});
					if (sessionErr) throw sessionErr;
					if (data?.session?.user && active) setHasRecoverySession(true);
					try {
						window.history.replaceState({}, "", "/reset-password");
					} catch {}
					if (active) setIsVerifyingLink(false);
					return;
				}
				if (active) {
					setHasRecoverySession(false);
					setIsVerifyingLink(false);
				}
			} catch (err) {
				if (active) {
					setError(err?.message || "This password reset link is invalid or has expired. Please request a new reset link.");
					setHasRecoverySession(false);
					setIsVerifyingLink(false);
				}
			}
		};
		verifyRecoveryLink();
		return () => {
			active = false;
			authListener?.subscription?.unsubscribe();
		};
	}, []);
	const handleSubmit = async (e) => {
		e.preventDefault();
		setError(null);
		setSuccessMsg(null);
		if (newPassword.length < 6) {
			setError("New password must be at least 6 characters long.");
			return;
		}
		if (newPassword !== confirmPassword) {
			setError("Passwords do not match. Please enter the same password in both boxes.");
			return;
		}
		setIsSaving(true);
		try {
			const { data: currentSession } = await supabase.auth.getSession();
			if (!currentSession?.session?.user) {
				setError("Your reset link session has expired. Please request a new reset link.");
				setHasRecoverySession(false);
				setIsSaving(false);
				return;
			}
			const { error: updateErr } = await supabase.auth.updateUser({ password: newPassword });
			if (updateErr) {
				setError(updateErr.message || "Could not update password. Please try again.");
				setIsSaving(false);
				return;
			}
			try {
				sessionStorage.removeItem("ub_recovery_in_progress");
				sessionStorage.removeItem("ub_admin_5locks_passed");
				localStorage.removeItem("ub_admin_session");
				localStorage.removeItem("ub_admin_email");
				sessionStorage.setItem("ub_password_reset_success", "1");
			} catch {}
			await supabase.auth.signOut().catch(() => {});
			setSuccessMsg("Password saved! Redirecting to login...");
			setTimeout(() => {
				navigateTo("/login");
			}, 600);
		} catch (err) {
			setError(err?.message || "Failed to save new password. Please try again.");
		} finally {
			setIsSaving(false);
		}
	};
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
					children: "Reset Password"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-gray-400 mt-1 max-w-xs mx-auto",
					children: "Enter and confirm your new password below."
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "bg-[#141414] border border-white/10 rounded-3xl p-6 shadow-2xl backdrop-blur-xl",
			children: isVerifyingLink ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "py-8 flex flex-col items-center justify-center space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "w-7 h-7 border-2 border-[#FACC15]/20 border-t-[#FACC15] rounded-full animate-spin" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-gray-400 font-medium",
					children: "Verifying reset link..."
				})]
			}) : successMsg ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 flex items-center gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-5 h-5 shrink-0 text-emerald-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs font-bold text-white",
					children: successMsg
				})]
			}) : !hasRecoverySession ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-start gap-2.5 p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-medium",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "w-4 h-4 shrink-0 text-rose-400 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: error || "Please open this page from the password reset link sent to your email, or request a new reset link." })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => {
							try {
								sessionStorage.removeItem("ub_recovery_in_progress");
							} catch {}
							navigateTo("/forgot-password");
						},
						className: "w-full flex items-center justify-center gap-2 bg-[#FACC15] hover:bg-yellow-400 text-black font-extrabold py-3 px-4 rounded-xl text-sm shadow-lg shadow-yellow-400/20 transition cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Request New Reset Link" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "w-4 h-4 stroke-[2.5]" })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-center",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => {
								try {
									sessionStorage.removeItem("ub_recovery_in_progress");
								} catch {}
								navigateTo("/login");
							},
							className: "text-xs text-gray-400 hover:text-white transition inline-flex items-center justify-center gap-1.5 cursor-pointer font-medium",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Back to Login" })]
						})
					})
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: handleSubmit,
				className: "space-y-4",
				children: [
					error && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-start gap-2.5 p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-medium animate-in fade-in zoom-in-95 duration-150",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "w-4 h-4 shrink-0 text-rose-400 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: error })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
						htmlFor: "new-password",
						className: "block text-xs font-bold text-gray-300 mb-1.5",
						children: "New Password"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "w-4 h-4" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								id: "new-password",
								type: showNewPassword ? "text" : "password",
								required: true,
								minLength: 6,
								autoComplete: "new-password",
								value: newPassword,
								onChange: (e) => setNewPassword(e.target.value),
								placeholder: "Enter new password (min 6 chars)",
								className: "w-full pl-10 pr-10 py-2.5 bg-black/60 border border-white/10 rounded-xl text-sm text-white placeholder-gray-500 focus:outline-none focus:border-[#FACC15] focus:ring-1 focus:ring-[#FACC15] transition"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setShowNewPassword(!showNewPassword),
								className: "absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-white",
								"aria-label": "Toggle new password visibility",
								children: showNewPassword ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, { className: "w-4 h-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "w-4 h-4" })
							})
						]
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
						htmlFor: "confirm-password",
						className: "block text-xs font-bold text-gray-300 mb-1.5",
						children: "Confirm Password"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "w-4 h-4" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								id: "confirm-password",
								type: showConfirmPassword ? "text" : "password",
								required: true,
								minLength: 6,
								autoComplete: "new-password",
								value: confirmPassword,
								onChange: (e) => setConfirmPassword(e.target.value),
								placeholder: "Confirm new password",
								className: "w-full pl-10 pr-10 py-2.5 bg-black/60 border border-white/10 rounded-xl text-sm text-white placeholder-gray-500 focus:outline-none focus:border-[#FACC15] focus:ring-1 focus:ring-[#FACC15] transition"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setShowConfirmPassword(!showConfirmPassword),
								className: "absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-white",
								"aria-label": "Toggle confirm password visibility",
								children: showConfirmPassword ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, { className: "w-4 h-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "w-4 h-4" })
							})
						]
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						disabled: isSaving,
						className: "w-full mt-2 flex items-center justify-center gap-2 bg-[#FACC15] hover:bg-yellow-400 active:scale-[0.98] text-black font-extrabold py-3 px-4 rounded-xl text-sm shadow-lg shadow-yellow-400/20 transition duration-150 disabled:opacity-50 cursor-pointer",
						children: isSaving ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Saving..." }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Save New Password" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "w-4 h-4 stroke-[2.5]" })] })
					})
				]
			})
		})]
	});
};
export { ResetPasswordPage, ResetPasswordPage as default };
