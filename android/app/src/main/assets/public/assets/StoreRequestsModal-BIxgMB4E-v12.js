import "./rolldown-runtime-SbdDWaPq-v12.js";
import { Q as MapPin, n as X, qt as Check, un as require_react } from "./vendor-icons-O6RP-fHD-v12.js";
import { n as useApp } from "./index-B7GAm4hK-v12.js";
import { t as require_jsx_runtime } from "./vendor-react-BIa8ob-y-v12.js";
require_react();
var import_jsx_runtime = require_jsx_runtime();
var StoreRequestsModal = () => {
	const { storeRequests, updateStoreRequestStatus, setActiveModal } = useApp();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-sm bg-[#1A1A1A] rounded-2xl border border-white/10 p-5 shadow-2xl relative animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: () => setActiveModal(null),
					className: "absolute top-4 right-4 text-gray-400 hover:text-white p-1 rounded-lg focus:outline-none",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-5 h-5" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 mb-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "w-8 h-8 rounded-full bg-[#FACC15] flex items-center justify-center text-black font-black text-xs",
						children: "UB"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-base font-bold text-white tracking-tight",
						children: "Store Requests"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] text-gray-400",
						children: "Vendor POS & Band Integration Approvals"
					})] })]
				}),
				storeRequests.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "py-8 text-center text-gray-400 text-xs",
					children: "No pending store requests."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "space-y-3",
					children: storeRequests.map((req) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-[#121212] rounded-xl p-3.5 border border-white/5 space-y-2 text-xs",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-start justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
									className: "font-bold text-white text-sm",
									children: req.storeName
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-gray-400 text-[11px]",
									children: ["Owner: ", req.ownerName]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-1 text-[11px] text-gray-400 mt-0.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "w-3 h-3 text-[#FACC15]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: req.location })]
								})
							] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: `px-2 py-0.5 rounded text-[10px] font-bold uppercase ${req.status === "approved" ? "bg-emerald-950 text-emerald-400 border border-emerald-500/30" : req.status === "rejected" ? "bg-red-950 text-red-400 border border-red-500/30" : "bg-yellow-950 text-yellow-400 border border-yellow-500/30"}`,
								children: req.status
							})]
						}), req.status === "pending" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex gap-2 pt-1 border-t border-white/5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => updateStoreRequestStatus(req.id, "rejected"),
								className: "flex-1 bg-red-950/40 hover:bg-red-900/60 text-red-300 font-bold py-1.5 rounded-lg transition border border-red-500/20 text-[11px]",
								children: "Decline"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								onClick: () => updateStoreRequestStatus(req.id, "approved"),
								className: "flex-1 bg-[#FACC15] hover:bg-yellow-400 text-black font-extrabold py-1.5 rounded-lg transition text-[11px] flex items-center justify-center gap-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-3.5 h-3.5 stroke-[3]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Approve POS" })]
							})]
						})]
					}, req.id))
				})
			]
		})
	});
};
export { StoreRequestsModal };
