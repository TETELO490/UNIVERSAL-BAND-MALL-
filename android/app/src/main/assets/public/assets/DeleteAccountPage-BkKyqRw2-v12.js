import { r as __toESM } from "./rolldown-runtime-SbdDWaPq-v12.js";
import { $ as Mail, Bt as CircleCheck, T as ShieldCheck, _ as Trash2, m as TriangleAlert, nt as LogIn, sn as ArrowLeft, un as require_react } from "./vendor-icons-O6RP-fHD-v12.js";
import { n as useApp, t as Footer } from "./index-B7GAm4hK-v12.js";
import { t as require_jsx_runtime } from "./vendor-react-BIa8ob-y-v12.js";
// src/pages/DeleteAccountPage.tsx
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var DeleteAccountPage = () => {
	const { currentUser, firebaseUser, navigateTo, deleteMyAccount } = useApp();
	const [confirmChecked, setConfirmChecked] = (0, import_react.useState)(false);
	const [isDeleting, setIsDeleting] = (0, import_react.useState)(false);
	const [deletedSuccess, setDeletedSuccess] = (0, import_react.useState)(false);
	const [errorMsg, setErrorMsg] = (0, import_react.useState)(null);
	const isUserLoggedIn = Boolean(firebaseUser || currentUser?.isRegistered && currentUser?.id && currentUser?.id !== "guest_user");
	const handleConfirmDelete = async () => {
		setErrorMsg(null);
		setIsDeleting(true);
		const res = await deleteMyAccount();
		setIsDeleting(false);
		if (res.success) setDeletedSuccess(true);
		else setErrorMsg(res.error || "Could not complete account deletion. Please try again or email support.");
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-[#0A0A0A] text-white flex flex-col",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-md mx-auto px-4 py-6 flex-1 w-full",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: () => navigateTo("/"),
				className: "inline-flex items-center gap-2 text-xs font-bold text-gray-400 hover:text-[#FACC15] mb-6 cursor-pointer transition",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Back to Events" })]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[10px] font-extrabold uppercase tracking-widest text-rose-400 bg-rose-500/10 px-2.5 py-1 rounded-full border border-rose-500/20 inline-block",
							children: "Account & Data Deletion"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "text-3xl font-black text-white tracking-tight",
							children: "Delete Your Account"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-gray-400 leading-relaxed",
							children: "Universal Band Mall (published by Universal Band (Pty) Ltd) gives you full control to permanently delete your account and personal data in-app or online."
						})
					]
				}), deletedSuccess ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-emerald-950/50 border border-emerald-500/40 rounded-2xl p-5 space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2.5 text-emerald-400",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-5 h-5 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-sm font-extrabold",
								children: "Account Permanently Deleted"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-emerald-100/90 leading-relaxed",
							children: "Your Universal Band profile, wallet record, authentication credentials, and local device session have been permanently deleted."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => navigateTo("/"),
							className: "w-full py-2.5 bg-[#FACC15] hover:bg-yellow-400 text-black font-black text-xs rounded-xl cursor-pointer transition",
							children: "Return to Home"
						})
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-[#141414] border border-white/10 rounded-2xl p-5 space-y-5 text-xs text-gray-300 leading-relaxed",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-sm font-bold text-[#FACC15]",
								children: "1. What Data Is Deleted Immediately"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
								className: "list-disc pl-5 space-y-1 text-gray-400",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Your user profile (full name, email address, phone number, and profile photo)" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Your digital wallet profile and ID age-verification record" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Your authentication login credentials (you will no longer be able to sign in with this account)" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Cached session data and PIN/biometric preferences stored on this device" })
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-sm font-bold text-[#FACC15]",
								children: "2. Legal & Financial Record Retention"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-gray-400",
								children: "For completed ticket purchases or card/Pay@ payments, minimal non-personal transaction reference records may be retained strictly as required for South African financial auditing, fraud prevention, and tax compliance."
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "space-y-3 pt-2 border-t border-white/10",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-sm font-bold text-white",
								children: "3. Delete Your Account Now"
							}), isUserLoggedIn ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-rose-950/40 border border-rose-500/40 rounded-2xl p-4 space-y-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-start gap-2.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "w-4 h-4 text-rose-400 shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "font-bold text-rose-200",
												children: ["Signed in as ", currentUser?.email || firebaseUser?.email || currentUser?.name]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-[11px] text-rose-200/80",
												children: "Deleting your account is permanent and cannot be undone. Active tickets and wallet balances should be used or refunded before deletion."
											})]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "flex items-start gap-2.5 text-[11px] text-gray-200 cursor-pointer select-none",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "checkbox",
											checked: confirmChecked,
											onChange: (e) => setConfirmChecked(e.target.checked),
											className: "mt-0.5 rounded border-white/30 bg-black/50 accent-rose-500"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "I understand that my Universal Band account and personal data will be permanently deleted." })]
									}),
									errorMsg && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "p-2.5 rounded-xl bg-black/50 border border-rose-400/40 text-rose-200 text-[11px]",
										children: errorMsg
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										disabled: !confirmChecked || isDeleting,
										onClick: handleConfirmDelete,
										className: "w-full py-3 px-4 bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white font-black text-xs rounded-xl flex items-center justify-center gap-2 transition cursor-pointer",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isDeleting ? "Deleting Account..." : "Permanently Delete My Account" })]
									})
								]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-gray-400",
									children: "Sign in to delete your account immediately in one step, or send a deletion request from your registered email address to our Information Officer."
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid gap-2.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => navigateTo("/login"),
										className: "w-full py-3 px-4 bg-[#FACC15] hover:bg-yellow-400 text-black font-black text-xs rounded-xl flex items-center justify-center gap-2 transition cursor-pointer",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogIn, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Sign In to Delete Account" })]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
										href: "mailto:Tetelophokwane90@gmail.com?subject=Universal%20Band%20Account%20%26%20Data%20Deletion%20Request&body=Please%20permanently%20delete%20my%20Universal%20Band%20account%20associated%20with%20this%20email%20address%20and%20phone%20number%3A%20",
										className: "w-full py-3 px-4 bg-white/5 hover:bg-white/10 border border-white/15 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, { className: "w-4 h-4 text-[#FACC15]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Request Deletion via Email" })]
									})]
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 text-[11px] text-gray-400 pt-2 border-t border-white/10",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-4 h-4 text-emerald-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "You can also delete your account anytime inside the app under Profile → Delete My Account." })]
						})
					]
				})]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Footer, {})]
	});
};
export { DeleteAccountPage };
