import { r as __toESM } from "./rolldown-runtime-SbdDWaPq-v12.js";
import { At as Copy, B as Phone, Bt as CircleCheck, Ft as Clock, S as Smartphone, Tt as ExternalLink, in as Banknote, k as Send, n as X, qt as Check, u as User, un as require_react } from "./vendor-icons-O6RP-fHD-v12.js";
import { Et as getEventPayshapReference, kt as parsePriceNumber } from "./index-B7GAm4hK-v12.js";
import { t as require_jsx_runtime } from "./vendor-react-BIa8ob-y-v12.js";
// src/components/modals/SendPayshapRequestModal.tsx
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var SendPayshapRequestModal = ({ ticket, onClose, onMarkRequestSent }) => {
	const [copiedField, setCopiedField] = (0, import_react.useState)(null);
	const [isMarking, setIsMarking] = (0, import_react.useState)(false);
	const [sentFeedback, setSentFeedback] = (0, import_react.useState)(null);
	if (!ticket) return null;
	const customerName = ticket.attendeeName || ticket.customerName || "Customer";
	const customerPhone = (ticket.attendeePhone || ticket.customerPhone || "").trim();
	const numericAmount = parsePriceNumber(ticket.price);
	const formattedAmount = `R${numericAmount.toFixed(2)}`;
	const amountPlain = numericAmount > 0 ? numericAmount.toFixed(2) : "0";
	const refText = ticket.payshapReference || (ticket.eventTitle || ticket.eventName ? getEventPayshapReference(ticket.eventTitle || ticket.eventName) : `${ticket.ticketId || ticket.id}`);
	const handleCopy = (field, value) => {
		if (!value) return;
		navigator.clipboard?.writeText(value);
		setCopiedField(field);
		setTimeout(() => setCopiedField(null), 2e3);
	};
	const handleOpenTymeBankAndMark = async () => {
		setIsMarking(true);
		try {
			await onMarkRequestSent(ticket.id);
			setSentFeedback("Request Sent - Waiting for customer to approve in their bank app");
			if (customerPhone) try {
				navigator.clipboard?.writeText(customerPhone);
			} catch {}
			if (/android/i.test(navigator.userAgent || "")) {
				const anchor = document.createElement("a");
				anchor.href = "intent://payshap#Intent;package=com.tymebank.app;scheme=tymebank;end";
				anchor.style.display = "none";
				document.body.appendChild(anchor);
				anchor.click();
				document.body.removeChild(anchor);
			}
		} finally {
			setIsMarking(false);
		}
	};
	const handleConfirmSentOnly = async () => {
		setIsMarking(true);
		try {
			await onMarkRequestSent(ticket.id);
			setSentFeedback("Request Sent - Waiting for customer to approve in their bank app");
		} finally {
			setIsMarking(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		onClick: (e) => {
			if (e.target === e.currentTarget) onClose();
		},
		className: "fixed inset-0 z-[70] bg-black/85 backdrop-blur-md flex items-center justify-center p-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-sm bg-[#1A1A1A] border border-amber-500/40 rounded-3xl p-5 text-white shadow-2xl relative animate-in fade-in zoom-in-95 max-h-[92vh] overflow-y-auto space-y-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: onClose,
					"aria-label": "Close PayShap Request Modal",
					className: "absolute top-4 right-4 min-w-[44px] min-h-[44px] rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-gray-300 hover:text-white cursor-pointer",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-5 h-5" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "pr-10",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-amber-300",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "WAITING FOR PAYMENT" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-lg font-extrabold text-white mt-1",
							children: "Send PayShap Request to Customer"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-gray-400 mt-0.5",
							children: "Send a PayShap Request from your TymeBank app for the exact ticket amount. Once the customer pays, confirm the payment manually in the app."
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-[#111111] border border-white/10 rounded-2xl p-4 space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-2 pb-2 border-b border-white/10",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(User, { className: "w-4 h-4 text-[#FACC15] shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[10px] text-gray-400 block",
										children: "Customer Name"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-sm font-bold text-white truncate block",
										children: customerName
									})]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[11px] font-bold text-[#FACC15] shrink-0",
								children: ticket.ticketTier || "Ticket"
							})]
						}),
						ticket.selectedBank && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-2 bg-[#FACC15]/10 rounded-xl p-2.5 border border-[#FACC15]/30",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[11px] font-bold text-[#FACC15]",
								children: "Customer Bank:"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs font-black text-white",
								children: ticket.selectedBank
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-2 bg-black/50 rounded-xl p-2.5 border border-white/10",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Phone, { className: "w-4 h-4 text-[#FACC15] shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[10px] text-gray-400 block",
										children: "Customer Phone Number"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-sm font-mono font-black text-white tabular-nums",
										children: customerPhone || "Not provided"
									})]
								})]
							}), customerPhone && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => handleCopy("phone", customerPhone),
								className: "min-h-[44px] px-3 bg-white/10 hover:bg-white/20 text-white text-xs font-bold rounded-xl flex items-center gap-1 cursor-pointer shrink-0",
								children: [copiedField === "phone" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-3.5 h-3.5 text-emerald-400" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: copiedField === "phone" ? "Copied" : "Copy" })]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-2 bg-black/50 rounded-xl p-2.5 border border-white/10",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Banknote, { className: "w-4 h-4 text-emerald-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[10px] text-gray-400 block",
										children: "Exact PayShap Request Amount"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-lg font-mono font-black text-[#FACC15] tabular-nums",
										children: formattedAmount
									})]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => handleCopy("amount", amountPlain),
								className: "min-h-[44px] px-3 bg-white/10 hover:bg-white/20 text-white text-xs font-bold rounded-xl flex items-center gap-1 cursor-pointer shrink-0",
								children: [copiedField === "amount" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-3.5 h-3.5 text-emerald-400" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: copiedField === "amount" ? "Copied" : "Copy" })]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-2 bg-black/50 rounded-xl p-2.5 border border-[#FACC15]/30",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[10px] text-gray-400 block",
									children: "PayShap Reference"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs font-mono font-black text-[#FACC15] break-all",
									children: refText
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => handleCopy("ref", refText),
								className: "min-h-[44px] px-3 bg-[#FACC15] text-black text-xs font-black rounded-xl flex items-center gap-1 cursor-pointer shrink-0",
								children: [copiedField === "ref" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-3.5 h-3.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: copiedField === "ref" ? "Copied" : "Copy" })]
							})]
						})
					]
				}),
				(sentFeedback || ticket.payshapRequestSent) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-3 rounded-xl bg-amber-950/70 border border-amber-500/40 text-amber-200 text-xs font-bold flex items-start gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 text-amber-300 shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: sentFeedback || "Request Sent - Waiting for customer to approve in their bank app" })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						disabled: isMarking,
						onClick: handleOpenTymeBankAndMark,
						className: "w-full min-h-[48px] bg-[#FACC15] hover:bg-yellow-400 active:scale-[0.99] text-black font-black text-xs rounded-xl flex items-center justify-center gap-2 shadow-lg transition cursor-pointer disabled:opacity-50",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Smartphone, { className: "w-4 h-4 stroke-[2.5]" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Open TymeBank App & Copy Phone" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "w-3.5 h-3.5" })
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						disabled: isMarking,
						onClick: handleConfirmSentOnly,
						className: "w-full min-h-[44px] bg-white/10 hover:bg-white/15 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "w-3.5 h-3.5 text-[#FACC15]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: ticket.payshapRequestSent ? "Request Already Marked Sent" : "Mark Request Sent (Keep Waiting)" })]
					})]
				})
			]
		})
	});
};
export { SendPayshapRequestModal as t };
