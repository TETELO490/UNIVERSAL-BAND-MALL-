import { r as __toESM } from "./rolldown-runtime-SbdDWaPq-v12.js";
import { E as ShieldAlert, Lt as CircleX, N as RotateCcw, m as TriangleAlert, sn as ArrowLeft, un as require_react } from "./vendor-icons-O6RP-fHD-v12.js";
import { Ft as safeApiFetch, Pn as updateDoc, bn as isFirestoreQuotaExceeded, cn as db, n as useApp, un as doc, xn as markFirestoreQuotaExceeded, yn as isFirestoreQuotaError } from "./index-B7GAm4hK-v12.js";
import { t as require_jsx_runtime } from "./vendor-react-BIa8ob-y-v12.js";
// src/pages/CheckoutFailedPage.tsx
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var CheckoutFailedPage = () => {
	const { events, setSelectedBuyingEvent, navigateTo } = useApp();
	const [orderRef, setOrderRef] = (0, import_react.useState)("");
	const [reason, setReason] = (0, import_react.useState)("");
	const [eventId, setEventId] = (0, import_react.useState)("");
	const [eventTitle, setEventTitle] = (0, import_react.useState)("");
	const [orderType, setOrderType] = (0, import_react.useState)("ticket");
	const [isCancelled, setIsCancelled] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		let active = true;
		const search = typeof window !== "undefined" ? new URLSearchParams(window.location.search) : null;
		const paramRef = search?.get("ref") || search?.get("reference") || "";
		const paramTicketId = search?.get("ticketId") || "";
		const paramPaymentKey = search?.get("paymentKey") || search?.get("sessionId") || search?.get("id") || "";
		const paramReason = search?.get("reason") || search?.get("message") || search?.get("error") || "";
		const paramType = search?.get("type") || "";
		const cancelledParam = search?.get("cancelled") === "1" || search?.get("status") === "cancelled" || typeof window !== "undefined" && window.location.pathname.includes("/cancelled");
		let pendingOrder = null;
		try {
			const raw = localStorage.getItem("ub_pending_payat_order");
			if (raw) pendingOrder = JSON.parse(raw);
		} catch {}
		const resolvedRef = paramRef || search?.get("orderId") || pendingOrder?.orderNumber || "";
		const resolvedTicketId = paramTicketId || pendingOrder?.ticketId || (pendingOrder?.orderType === "ticket" ? pendingOrder?.orderDocId : "") || "";
		const resolvedPaymentKey = paramPaymentKey || pendingOrder?.paymentKey || pendingOrder?.sessionId || "";
		const resolvedType = paramType || pendingOrder?.orderType || "ticket";
		const signalPayload = {
			type: "PAYAT_OVERLAY_RETURN",
			intent: "cancel",
			orderNumber: resolvedRef,
			ref: resolvedRef,
			paymentKey: resolvedPaymentKey,
			url: typeof window !== "undefined" ? window.location.href : "",
			ts: Date.now()
		};
		try {
			if (typeof BroadcastChannel !== "undefined") {
				const bc = new BroadcastChannel("ub_payat_channel");
				bc.postMessage(signalPayload);
				bc.close();
			}
		} catch {}
		try {
			localStorage.setItem("ub_payat_return_signal", JSON.stringify(signalPayload));
			const activeRaw = localStorage.getItem("ub_payat_modal_active");
			if (activeRaw) {
				const parsedActive = JSON.parse(activeRaw);
				const ageMs = Date.now() - Number(parsedActive?.ts || 0);
				if (ageMs >= 0 && ageMs < 27e5) window.close();
			}
		} catch {}
		setOrderRef(resolvedRef || resolvedTicketId);
		setReason(paramReason);
		setOrderType(resolvedType);
		setIsCancelled(Boolean(cancelledParam));
		if (pendingOrder?.eventId) setEventId(String(pendingOrder.eventId));
		if (pendingOrder?.eventTitle) setEventTitle(String(pendingOrder.eventTitle));
		if (resolvedPaymentKey) safeApiFetch("/api/payat/verify-payment", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				paymentKey: resolvedPaymentKey,
				reference: resolvedRef,
				ticketId: resolvedTicketId || void 0,
				mode: pendingOrder?.mode
			})
		}).then((r) => r.ok ? r.json() : null).then((data) => {
			if (!active || !data) return;
			if (data.status === "CANCELLED" || data.status === "EXPIRED") setIsCancelled(data.status === "CANCELLED");
			const detail = data?.lastFailedResult?.networkErrorMessage || data?.lastFailedResult?.errorCode || (data.status === "EXPIRED" ? "Your payment link expired before payment was completed." : "");
			if (detail && !paramReason) setReason(detail);
		}).catch(() => {});
		if (resolvedType === "ticket" && resolvedTicketId && !isFirestoreQuotaExceeded()) updateDoc(doc(db, "tickets", resolvedTicketId), { paymentStatus: cancelledParam ? "CANCELLED" : "PAYMENT_FAILED" }).catch((e) => {
			if (isFirestoreQuotaError(e)) markFirestoreQuotaExceeded();
		});
		return () => {
			active = false;
		};
	}, []);
	const handleRetryPayment = () => {
		if (orderType === "wallet_topup") {
			navigateTo("/top-up");
			return;
		}
		if (orderType === "store_order" || orderType === "food_reservation") {
			navigateTo("/stores");
			return;
		}
		const targetEvent = eventId ? events.find((e) => e.id === eventId) : null;
		if (targetEvent) {
			navigateTo("/events");
			setSelectedBuyingEvent(targetEvent);
			return;
		}
		navigateTo("/events");
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "min-h-[80vh] flex items-center justify-center p-4 pb-28",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-sm bg-[#161619] border border-red-500/40 rounded-3xl p-6 space-y-5 shadow-2xl text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "w-16 h-16 mx-auto rounded-2xl bg-red-500/15 border border-red-500/40 text-red-400 flex items-center justify-center shadow-lg shadow-red-500/10",
					children: isCancelled ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "w-8 h-8" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "w-9 h-9" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-1.5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-500/15 border border-red-500/30 text-red-300 text-[10px] font-black uppercase tracking-wider",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldAlert, { className: "w-3 h-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isCancelled ? "Checkout Cancelled" : "Payment Failed" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "text-2xl font-black text-white tracking-tight",
							children: isCancelled ? "Payment Cancelled" : "Payment Was Not Completed"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-gray-300 leading-relaxed",
							children: reason || (isCancelled ? "You cancelled the Pay@ Gateway checkout before payment was completed. No charge was made." : "Pay@ Gateway could not authorize this payment. You can retry with Card, EFT, or QR.")
						})
					]
				}),
				(orderRef || eventTitle) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-black/60 border border-white/10 rounded-2xl p-3.5 text-left space-y-1.5 text-xs",
					children: [
						eventTitle && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-gray-400",
								children: "Event"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-white font-bold truncate max-w-[180px]",
								children: eventTitle
							})]
						}),
						orderRef && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-gray-400",
								children: "Reference"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[#FACC15] font-mono font-bold",
								children: orderRef
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-gray-400",
								children: "Status"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-red-400 font-bold",
								children: isCancelled ? "CANCELLED" : "FAILED"
							})]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: handleRetryPayment,
						className: "w-full min-h-[48px] bg-[#FACC15] hover:bg-yellow-400 text-black font-black text-sm rounded-2xl flex items-center justify-center gap-2 transition cursor-pointer shadow-lg shadow-yellow-400/20",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "w-4 h-4 stroke-[2.5]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Try Payment Again" })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => navigateTo("/events"),
						className: "w-full min-h-[44px] bg-white/10 hover:bg-white/15 border border-white/15 text-white font-bold text-xs rounded-2xl flex items-center justify-center gap-1.5 transition cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-3.5 h-3.5 text-[#FACC15]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Back to Events" })]
					})]
				})
			]
		})
	});
};
export { CheckoutFailedPage, CheckoutFailedPage as default };
