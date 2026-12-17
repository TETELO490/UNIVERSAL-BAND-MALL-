import { r as __toESM } from "./rolldown-runtime-SbdDWaPq-v12.js";
import { $ as Mail, Bt as CircleCheck, Ht as CircleAlert, P as RefreshCw, n as X, on as ArrowRight, un as require_react, ut as KeyRound } from "./vendor-icons-O6RP-fHD-v12.js";
import { En as sendPasswordResetEmail, b as confetti_module_default, dn as firebaseConfig, fn as getActionCodeSettings, in as auth, n as useApp } from "./index-B7GAm4hK-v12.js";
import { t as require_jsx_runtime } from "./vendor-react-BIa8ob-y-v12.js";
// src/components/modals/ResetPasswordOtpModal.tsx
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var ResetPasswordOtpModal = () => {
	const { activeModal, setActiveModal, currentUser } = useApp();
	const [email, setEmail] = (0, import_react.useState)(currentUser?.email || "");
	const [isLoading, setIsLoading] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)(null);
	const [successMessage, setSuccessMessage] = (0, import_react.useState)(null);
	if (activeModal !== "reset-password-otp") return null;
	const handleSubmit = async (e) => {
		e.preventDefault();
		setError(null);
		setSuccessMessage(null);
		const cleanEmail = email.trim();
		if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
			setError("Enter valid email");
			return;
		}
		setIsLoading(true);
		try {
			try {
				await sendPasswordResetEmail(auth, cleanEmail, getActionCodeSettings());
			} catch (continueErr) {
				if (continueErr?.code === "auth/unauthorized-continue-uri" || continueErr?.code === "auth/invalid-continue-uri") await sendPasswordResetEmail(auth, cleanEmail);
				else throw continueErr;
			}
			setSuccessMessage("Password reset link sent to your email - check inbox and spam");
			try {
				confetti_module_default({
					particleCount: 70,
					spread: 60,
					origin: { y: .6 }
				});
			} catch (e) {}
		} catch (err) {
			console.error("Password reset error:", err);
			const code = err?.code;
			if (code === "auth/invalid-email") setError("Enter valid email");
			else if (code === "auth/user-not-found" || code === "auth/invalid-credential") setError("No account found with this email");
			else setError(err?.message || "No account found with this email");
		} finally {
			setIsLoading(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative w-full max-w-md bg-[#141414] border border-white/10 rounded-3xl p-6 shadow-2xl overflow-hidden",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: () => setActiveModal(null),
					className: "absolute top-4 right-4 p-2 text-gray-400 hover:text-white rounded-full bg-white/5 hover:bg-white/10 transition cursor-pointer",
					"aria-label": "Close",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "text-center mb-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#FACC15]/10 text-[#FACC15] border border-[#FACC15]/30 mb-2",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeyRound, { className: "w-6 h-6" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-xl font-black text-white tracking-tight",
							children: "Forgot Password"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-gray-400 mt-1 max-w-xs mx-auto",
							children: "Enter your email to receive a secure password reset link from Universal Band"
						})
					]
				}),
				error && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mb-4 flex items-start gap-2.5 p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-medium animate-in fade-in duration-150",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "w-4 h-4 shrink-0 text-rose-400 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: error })]
				}),
				successMessage ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-4 animate-in fade-in duration-200",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-bold flex items-start gap-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-5 h-5 shrink-0 text-emerald-400 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-bold",
								children: "Password reset link sent to your email - check inbox and spam"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-[11px] text-gray-300 font-normal",
								children: [
									"You will receive an email from ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-[#FACC15] font-mono",
										children: ["noreply@", firebaseConfig.authDomain]
									}),
									" (Universal Band). Click the link to create a new password."
								]
							})]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setActiveModal(null),
						className: "w-full py-3 px-4 rounded-xl bg-[#FACC15] hover:bg-yellow-400 active:scale-[0.98] text-black font-extrabold text-sm transition flex items-center justify-center gap-2 shadow-lg shadow-yellow-400/15 cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Back to Login" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "w-4 h-4" })]
					})]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: handleSubmit,
					className: "space-y-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
						className: "block text-xs font-bold text-gray-300 mb-1.5",
						children: "Email Address"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, { className: "w-4 h-4" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "email",
							required: true,
							value: email,
							onChange: (e) => setEmail(e.target.value),
							placeholder: "e.g. you@example.com",
							className: "w-full pl-10 pr-4 py-3 bg-black/60 border border-white/10 rounded-xl text-sm text-white placeholder-gray-500 focus:outline-none focus:border-[#FACC15] transition"
						})]
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						disabled: isLoading,
						className: "w-full py-3 px-4 rounded-xl bg-[#FACC15] hover:bg-yellow-400 active:scale-[0.98] text-black font-extrabold text-sm transition flex items-center justify-center gap-2 shadow-lg shadow-yellow-400/15 disabled:opacity-50 cursor-pointer",
						children: isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "w-4 h-4 animate-spin" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Sending reset link..." })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Send Password Reset Link" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "w-4 h-4" })] })
					})]
				})
			]
		})
	});
};
export { ResetPasswordOtpModal };
