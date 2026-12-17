import "./rolldown-runtime-SbdDWaPq-v12.js";
import { T as ShieldCheck, j as Scale, m as TriangleAlert, n as X, o as Wallet, qt as Check, rt as Lock, un as require_react, v as Ticket, xt as FileText } from "./vendor-icons-O6RP-fHD-v12.js";
import { n as useApp } from "./index-B7GAm4hK-v12.js";
import { t as require_jsx_runtime } from "./vendor-react-BIa8ob-y-v12.js";
require_react();
var import_jsx_runtime = require_jsx_runtime();
var TermsModal = () => {
	const { activeModal, setActiveModal } = useApp();
	if (activeModal !== "terms") return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative w-full max-w-lg max-h-[85vh] bg-[#141414] border border-white/10 rounded-3xl p-6 shadow-2xl flex flex-col overflow-hidden",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between border-b border-white/10 pb-4 shrink-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "w-10 h-10 rounded-2xl bg-[#FACC15]/10 text-[#FACC15] border border-[#FACC15]/30 flex items-center justify-center font-bold",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, { className: "w-5 h-5" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-lg font-black text-white tracking-tight",
							children: "Terms & Conditions"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-gray-400",
							children: "Universal Band Cashless & Event Platform"
						})] })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => setActiveModal(null),
						className: "p-2 text-gray-400 hover:text-white rounded-full bg-white/5 hover:bg-white/10 transition cursor-pointer",
						"aria-label": "Close",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex-1 overflow-y-auto py-4 px-1 space-y-6 text-xs text-gray-300 pr-2 scrollbar-thin scrollbar-thumb-white/10",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 text-yellow-400 font-bold text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scale, { className: "w-4 h-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "1. Agreement & Acceptance" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "leading-relaxed text-gray-300",
								children: [
									"Welcome to ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Universal Band (UB)" }),
									". By registering an account, purchasing an event ticket, or using our NFC cashless wristband services, you agree to be bound by these Terms and Conditions and our Privacy Policy. If you do not agree, you may not use the Universal Band platform."
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 text-yellow-400 font-bold text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wallet, { className: "w-4 h-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "2. Cashless NFC Wallet System" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
								className: "list-disc list-inside space-y-1 text-gray-300 pl-1 leading-relaxed",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Top-Up Funds:" }), " Funds loaded onto your Universal Band NFC wallet are stored digitally for instant tap-to-pay transactions at participating vendors and event stores."] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Zero Auto-Deductions:" }), " Charges occur strictly when you tap your NFC wristband or approve a food/drink pre-reservation."] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Refunds & Unused Balances:" }), " Unused digital wallet funds can be claimed or transferred back to your verified bank account via the Every Cent Audit section or at official cash-out gates."] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Lost/Stolen Bands:" }), " You must immediately report a lost wristband to event security or freeze your account in-app to protect your wallet balance."] })
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "space-y-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2 text-yellow-400 font-bold text-sm",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ticket, { className: "w-4 h-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "3. Event Tickets & Admissions" })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "leading-relaxed text-gray-300",
									children: "All digital tickets generated within the Universal Band app contain unique secure QR/NFC codes."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
									className: "list-disc list-inside space-y-1 text-gray-300 pl-1 leading-relaxed",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Tickets are non-duplicable and strictly validated at door check-in." }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "In the event of event cancellation by the promoter, official refund guidelines set by the event organizer will apply." }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Passes and tickets are linked to your registered South African phone number or email profile for identity security." })
									]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "space-y-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2 text-yellow-400 font-bold text-sm",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-4 h-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "4. Liquor Control & Age Verification (18+)" })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "leading-relaxed text-gray-300",
									children: "In strict accordance with the South African National Liquor Act 59 of 2003 and POPIA regulations:"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
									className: "list-disc list-inside space-y-1 text-gray-300 pl-1 leading-relaxed",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Sale or service of alcohol to persons under 18 years of age is illegal." }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "All alcohol orders and NFC bar taps require verified South African ID verification showing age 18+." }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Bar staff and store managers reserve the right to inspect physical ID or require in-app verification before dispensing alcoholic beverages." })
									]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 text-yellow-400 font-bold text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "w-4 h-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "5. Account Security & OTP Authentication" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "leading-relaxed text-gray-300",
								children: "You are responsible for maintaining the confidentiality of your login credentials, app lock PIN, and OTP codes. Universal Band staff will never ask for your password or OTP code over the phone or email."
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 text-yellow-400 font-bold text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "w-4 h-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "6. Limitation of Liability" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "leading-relaxed text-gray-300",
								children: "Universal Band shall not be held liable for unauthorized account access resulting from shared credentials, lost physical devices without reported freezes, or third-party event organizer schedule changes."
							})]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "pt-4 border-t border-white/10 shrink-0 flex items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-[11px] text-gray-400",
						children: "Effective Date: October 2026"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setActiveModal(null),
						className: "px-5 py-2.5 bg-[#FACC15] hover:bg-yellow-400 text-black font-extrabold text-xs rounded-xl shadow-lg shadow-yellow-400/20 transition cursor-pointer flex items-center gap-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "I Understand & Agree" })]
					})]
				})
			]
		})
	});
};
export { TermsModal, TermsModal as default };
