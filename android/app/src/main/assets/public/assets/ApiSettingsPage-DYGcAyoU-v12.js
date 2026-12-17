import { r as __toESM } from "./rolldown-runtime-SbdDWaPq-v12.js";
import { Bt as CircleCheck, Ct as Eye, M as Save, O as Settings, rt as Lock, sn as ArrowLeft, un as require_react, v as Ticket, wt as EyeOff } from "./vendor-icons-O6RP-fHD-v12.js";
import { Pt as isValidPublicBackendUrl, n as useApp } from "./index-B7GAm4hK-v12.js";
import { t as require_jsx_runtime } from "./vendor-react-BIa8ob-y-v12.js";
// src/pages/ApiSettingsPage.tsx
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var ApiSettingsPage = () => {
	const { navigateTo } = useApp();
	const [onevoucherApiUrl, setOnevoucherApiUrl] = (0, import_react.useState)("");
	const [onevoucherApiKey, setOnevoucherApiKey] = (0, import_react.useState)("");
	const [showOnevoucherKey, setShowOnevoucherKey] = (0, import_react.useState)(false);
	const [onevoucherSavedMessage, setOnevoucherSavedMessage] = (0, import_react.useState)(null);
	const [onevoucherErrorMessage, setOnevoucherErrorMessage] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		try {
			const savedVoucherUrl = localStorage.getItem("onevoucher_api_url");
			if (savedVoucherUrl && isValidPublicBackendUrl(savedVoucherUrl)) setOnevoucherApiUrl(savedVoucherUrl);
			const sessionKey = sessionStorage.getItem("onevoucher_api_key");
			const legacyKey = localStorage.getItem("onevoucher_api_key");
			if (sessionKey) setOnevoucherApiKey(sessionKey);
			else if (legacyKey) {
				sessionStorage.setItem("onevoucher_api_key", legacyKey);
				setOnevoucherApiKey(legacyKey);
			}
			if (legacyKey !== null) localStorage.removeItem("onevoucher_api_key");
		} catch (e) {
			console.warn("Failed to load OneVoucher settings:", e);
		}
	}, []);
	const handleSaveOneVoucher = (e) => {
		e.preventDefault();
		setOnevoucherErrorMessage(null);
		const cleanUrl = onevoucherApiUrl.trim();
		const cleanKey = onevoucherApiKey.trim();
		if (cleanUrl && !isValidPublicBackendUrl(cleanUrl)) {
			setOnevoucherErrorMessage("OneVoucher endpoint must be a valid public HTTPS URL without embedded credentials.");
			return;
		}
		try {
			if (cleanUrl) localStorage.setItem("onevoucher_api_url", cleanUrl);
			else localStorage.removeItem("onevoucher_api_url");
			if (cleanKey) sessionStorage.setItem("onevoucher_api_key", cleanKey);
			else sessionStorage.removeItem("onevoucher_api_key");
			localStorage.removeItem("onevoucher_api_key");
			setOnevoucherSavedMessage("Saved Successfully");
			setTimeout(() => {
				setOnevoucherSavedMessage(null);
			}, 4e3);
		} catch (e) {
			console.warn("Error saving OneVoucher settings:", e);
			setOnevoucherErrorMessage("Could not save OneVoucher settings.");
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "pb-28 pt-4 px-4 max-w-md mx-auto min-h-screen text-white",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between mb-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => navigateTo("/"),
					className: "inline-flex items-center gap-1.5 text-xs font-bold text-gray-300 hover:text-white bg-white/5 hover:bg-white/10 px-3.5 py-2 rounded-xl border border-white/10 transition cursor-pointer",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-4 h-4 text-[#FACC15]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Back to Home" })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-[10px] font-black uppercase tracking-wider text-[#FACC15] bg-[#FACC15]/10 border border-[#FACC15]/30 px-2.5 py-1 rounded-full",
					children: "Integration Hub"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "bg-[#141414] border border-white/10 rounded-3xl p-5 mb-5 shadow-2xl relative overflow-hidden",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-start gap-3.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "w-12 h-12 rounded-2xl bg-[#FACC15]/20 text-[#FACC15] border border-[#FACC15]/30 flex items-center justify-center shrink-0",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Settings, { className: "w-6 h-6 stroke-[2.5]" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "text-xl font-black text-white tracking-tight",
						children: "API Settings"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-gray-400 mt-1 leading-relaxed",
						children: "Configure HTTPS voucher endpoints. API keys remain in temporary browser session storage for the current session only."
					})] })]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-[#161616] border border-white/10 rounded-3xl p-5 mb-5 shadow-xl",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between mb-3.5 border-b border-white/5 pb-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ticket, { className: "w-4 h-4" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-sm font-black text-white",
								children: "OneVoucher API Setup"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[10px] text-gray-400",
								children: "16-Digit Flash / Shoprite Voucher Redemption"
							})] })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[9px] font-extrabold uppercase px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/20",
							children: "OneVoucher"
						})]
					}),
					onevoucherSavedMessage && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-4 p-3 bg-emerald-500/15 border-2 border-emerald-500/50 rounded-2xl flex items-center gap-2 text-emerald-400 text-xs font-black animate-in fade-in duration-200",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 shrink-0 text-emerald-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: onevoucherSavedMessage })]
					}),
					onevoucherErrorMessage && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mb-4 p-3 bg-red-500/15 border border-red-500/50 rounded-2xl text-red-300 text-xs font-bold",
						children: onevoucherErrorMessage
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: handleSaveOneVoucher,
						className: "space-y-3.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block text-[11px] font-bold text-gray-300 mb-1",
								children: "OneVoucher API URL / Endpoint"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "url",
								placeholder: "https://api.onevoucher.co.za/v1/redeem",
								value: onevoucherApiUrl,
								onChange: (e) => setOnevoucherApiUrl(e.target.value),
								className: "w-full bg-black/60 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder:text-gray-600 focus:border-[#FACC15] focus:outline-none transition font-mono font-medium"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block text-[11px] font-bold text-gray-300 mb-1",
								children: "OneVoucher API Key / Token"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: showOnevoucherKey ? "text" : "password",
									placeholder: "Paste OneVoucher API Key",
									value: onevoucherApiKey,
									onChange: (e) => setOnevoucherApiKey(e.target.value),
									className: "w-full bg-black/60 border border-white/10 rounded-xl pl-3.5 pr-10 py-2.5 text-xs text-white placeholder:text-gray-600 focus:border-[#FACC15] focus:outline-none transition font-mono font-medium"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setShowOnevoucherKey(!showOnevoucherKey),
									className: "absolute right-3 top-2.5 text-gray-400 hover:text-white transition",
									children: showOnevoucherKey ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, { className: "w-4 h-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "w-4 h-4" })
								})]
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "pt-2",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "submit",
									className: "w-full bg-[#FACC15] hover:bg-yellow-400 active:scale-95 text-black font-black text-xs py-3 rounded-xl flex items-center justify-center gap-2 shadow-lg transition cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Save, { className: "w-4 h-4 stroke-[2.5]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "SAVE ONEVOUCHER" })]
								})
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "text-center text-[10px] text-gray-500 flex items-center justify-center gap-1.5 pt-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "w-3 h-3 text-[#FACC15]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "API keys stay in temporary session storage and clear when this browser tab closes" })]
			})
		]
	});
};
export { ApiSettingsPage, ApiSettingsPage as default };
