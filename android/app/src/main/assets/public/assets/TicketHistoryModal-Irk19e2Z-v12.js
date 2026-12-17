import { r as __toESM } from "./rolldown-runtime-SbdDWaPq-v12.js";
import { Q as MapPin, Xt as Calendar, mt as History, n as X, un as require_react } from "./vendor-icons-O6RP-fHD-v12.js";
import { N as isEventExpired, n as useApp, w as getRoleScopedTickets } from "./index-B7GAm4hK-v12.js";
import { t as require_jsx_runtime } from "./vendor-react-BIa8ob-y-v12.js";
// src/components/modals/TicketHistoryModal.tsx
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var TicketHistoryModal = () => {
	const { tickets, currentUser, events, stores, activeModal, setActiveModal, setSelectedTicket } = useApp();
	const historyTickets = (0, import_react.useMemo)(() => {
		return getRoleScopedTickets({
			tickets,
			currentUser,
			events,
			stores
		}).filter((t) => {
			return isEventExpired(t) || t.status === "expired" || t.status === "billed" || t.status === "Billed" || t.isBilled || t.isEventOver;
		});
	}, [
		tickets,
		currentUser,
		events,
		stores
	]);
	if (activeModal !== "ticket-history") return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-md bg-[#1A1A1A] rounded-2xl border border-white/10 p-5 shadow-2xl relative animate-in fade-in zoom-in-95 max-h-[90vh] flex flex-col",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: () => setActiveModal(null),
					className: "absolute top-4 right-4 text-gray-400 hover:text-white p-1 rounded-lg focus:outline-none cursor-pointer",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-5 h-5" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2.5 mb-4 pb-3 border-b border-white/10",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "w-9 h-9 rounded-xl bg-[#C9A86A]/20 flex items-center justify-center text-[#C9A86A]",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(History, { className: "w-5 h-5" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-base font-bold text-white tracking-tight",
						children: "Ticket History"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-[11px] text-gray-400",
						children: [
							"Expired & past event passes (",
							historyTickets.length,
							")"
						]
					})] })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex-1 overflow-y-auto space-y-3 pr-1",
					children: historyTickets.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "py-12 px-4 text-center bg-[#121212] rounded-2xl border border-white/5 space-y-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(History, { className: "w-8 h-8 text-gray-500 mx-auto" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm font-bold text-white",
								children: "No Ticket History Yet"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-gray-400 max-w-xs mx-auto",
								children: "Tickets will appear here automatically once their event date has passed or concluded."
							})
						]
					}) : historyTickets.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						onClick: () => {
							setSelectedTicket(t);
							setActiveModal("ticket-detail");
						},
						className: "bg-[#121212] p-3.5 rounded-2xl border border-white/5 hover:border-[#C9A86A]/40 transition cursor-pointer flex items-center justify-between group shadow",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "bg-amber-950/80 text-amber-300 font-extrabold text-[9px] uppercase px-2 py-0.5 rounded-md border border-amber-500/30",
										children: t.status === "billed" || t.isBilled ? "🧾 Billed" : "⏰ Expired / Past"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-[10px] text-gray-400 font-mono",
										children: ["#", t.ticketId || t.bandCode]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
									className: "text-sm font-bold text-white group-hover:text-[#FACC15] transition-colors",
									children: t.eventTitle || t.eventName
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2 text-[11px] text-gray-400 flex-wrap",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "flex items-center gap-1 text-gray-300",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, { className: "w-3 h-3 text-[#C9A86A]" }), t.eventDate || t.event_date]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "•" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "flex items-center gap-1 text-gray-300 truncate max-w-[150px]",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "w-3 h-3 text-gray-500" }), t.eventLocation || t.storeName]
										})
									]
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-right pl-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs font-black text-[#C9A86A] block",
								children: t.price
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[10px] text-gray-500 block mt-1",
								children: t.ticketTier || "Pass"
							})]
						})]
					}, t.id))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-4 pt-3 border-t border-white/10 text-center text-[10px] text-gray-400",
					children: "Saved securely in your Universal Band account history"
				})
			]
		})
	});
};
export { TicketHistoryModal };
