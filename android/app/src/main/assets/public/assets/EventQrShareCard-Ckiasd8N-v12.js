import { r as __toESM } from "./rolldown-runtime-SbdDWaPq-v12.js";
import { At as Copy, D as Share2, Et as Download, L as QrCode, Tt as ExternalLink, qt as Check, un as require_react } from "./vendor-icons-O6RP-fHD-v12.js";
import { t as QRCodeCanvas } from "./esm-B3fRZ6uJ-v12.js";
import { at as copyTextToClipboard, ft as shareEventQrPng, lt as getEventRoutePath, n as useApp, ot as downloadEventQrPng, ut as getEventShareUrl } from "./index-B7GAm4hK-v12.js";
import { t as require_jsx_runtime } from "./vendor-react-BIa8ob-y-v12.js";
// src/components/events/EventQrShareCard.tsx
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var EventQrShareCard = ({ event, compact = false }) => {
	const { events, navigateTo, appBaseUrl } = useApp();
	const qrCanvasRef = (0, import_react.useRef)(null);
	const [copied, setCopied] = (0, import_react.useState)(false);
	const [downloaded, setDownloaded] = (0, import_react.useState)(false);
	const [toastMsg, setToastMsg] = (0, import_react.useState)(null);
	const eventUrl = getEventShareUrl(event, events);
	const routePath = getEventRoutePath(event, events);
	const showToast = (msg) => {
		setToastMsg(msg);
		setTimeout(() => setToastMsg(null), 3500);
	};
	const handleCopyLink = async () => {
		if (await copyTextToClipboard(eventUrl)) {
			setCopied(true);
			setTimeout(() => setCopied(false), 2500);
		}
	};
	const handleDownloadPng = () => {
		if (downloadEventQrPng(qrCanvasRef.current, event, eventUrl, events)) {
			setDownloaded(true);
			showToast("QR Downloaded to Phone");
			setTimeout(() => setDownloaded(false), 3e3);
		}
	};
	const handleShareQr = async () => {
		const res = await shareEventQrPng(qrCanvasRef.current, event, eventUrl, events);
		if (res.shared) showToast("QR Shared!");
		else if (res.fallbackCopied) showToast("Link copied — paste into WhatsApp or Facebook");
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "bg-black/60 border border-[#FACC15]/30 rounded-2xl p-3 space-y-2.5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "text-[10px] font-black uppercase tracking-wider text-[#FACC15] flex items-center gap-1.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(QrCode, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Auto Event QR & Direct Web Link" })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => navigateTo(routePath),
					className: "text-[10px] font-bold text-gray-300 hover:text-[#FACC15] flex items-center gap-1 cursor-pointer transition",
					title: "Open Direct Event Page",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Open Page" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "w-3 h-3" })]
				})]
			}),
			toastMsg && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 text-[11px] font-bold px-3 py-2 rounded-xl flex items-center gap-1.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-3.5 h-3.5 text-emerald-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: toastMsg })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: `flex ${compact ? "items-center gap-3" : "flex-col sm:flex-row items-center gap-3"}`,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "bg-white p-2 rounded-xl shadow-md shrink-0 border-2 border-[#FACC15]/50",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QRCodeCanvas, {
						ref: qrCanvasRef,
						value: eventUrl,
						size: 560,
						level: "H",
						includeMargin: true,
						bgColor: "#FFFFFF",
						fgColor: "#000000",
						style: {
							width: compact ? 96 : 116,
							height: compact ? 96 : 116
						}
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex-1 min-w-0 w-full space-y-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-[#141414] border border-white/10 rounded-xl px-2.5 py-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[9px] font-bold text-gray-400 uppercase block mb-0.5",
							children: "Unique Event Link (UNIVERSAL BAND MALL)"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] font-mono font-bold text-[#FACC15] break-all leading-snug select-all",
							children: eventUrl
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-1 sm:grid-cols-3 gap-1.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: handleDownloadPng,
								className: "w-full py-2 px-2.5 rounded-xl bg-[#FACC15] hover:bg-yellow-400 active:scale-95 text-black font-black text-[11px] flex items-center justify-center gap-1.5 transition cursor-pointer shadow",
								children: [downloaded ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-3.5 h-3.5 stroke-[3]" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "w-3.5 h-3.5 stroke-[2.5]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: downloaded ? "QR Downloaded!" : "Download QR Code" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: handleShareQr,
								className: "w-full py-2 px-2.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 active:scale-95 text-emerald-300 font-bold text-[11px] flex items-center justify-center gap-1.5 transition cursor-pointer border border-emerald-500/40",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share2, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Share QR" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: handleCopyLink,
								className: "w-full py-2 px-2.5 rounded-xl bg-white/10 hover:bg-white/20 active:scale-95 text-white font-bold text-[11px] flex items-center justify-center gap-1.5 transition cursor-pointer border border-white/15",
								children: [copied ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-3.5 h-3.5 text-emerald-400 stroke-[3]" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "w-3.5 h-3.5 text-[#FACC15]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: copied ? "Link Copied!" : "Copy Link" })]
							})
						]
					})]
				})]
			})
		]
	});
};
export { EventQrShareCard as t };
