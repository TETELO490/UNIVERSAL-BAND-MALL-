import { n as __exportAll, r as __toESM } from "./rolldown-runtime-SbdDWaPq-v12.js";
import { Bt as CircleCheck, Ft as Clock, L as QrCode, Lt as CircleX, P as RefreshCw, S as Smartphone, T as ShieldCheck, Tt as ExternalLink, at as LoaderCircle, kt as CreditCard, m as TriangleAlert, n as X, rt as Lock, un as require_react } from "./vendor-icons-O6RP-fHD-v12.js";
import { Ft as safeApiFetch, Nn as supabase, Nt as isSafeHttpsPaymentUrl, Pn as updateDoc, Sn as onSnapshot, bn as isFirestoreQuotaExceeded, cn as db, mn as getDoc, n as useApp, un as doc, xn as markFirestoreQuotaExceeded, yn as isFirestoreQuotaError } from "./index-B7GAm4hK-v12.js";
import { t as require_jsx_runtime } from "./vendor-react-BIa8ob-y-v12.js";
// src/components/modals/PayAtWebViewModal.tsx
var PayAtWebViewModal_exports = /* @__PURE__ */ __exportAll({ PayAtWebViewModal: () => PayAtWebViewModal });
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var PAYAT_BROADCAST_CHANNEL = "ub_payat_channel";
var PAYAT_ACTIVE_MODAL_KEY = "ub_payat_modal_active";
function detectReturnIntent(rawUrl) {
	const lower = String(rawUrl || "").toLowerCase();
	if (!lower) return null;
	if (lower.includes("payment-success") || lower.includes("success=true") || lower.includes("/checkout/success")) return "success";
	if (lower.includes("payment-cancelled") || lower.includes("cancel=true") || lower.includes("/checkout/failed") || lower.includes("/checkout/cancelled")) return "cancel";
	return null;
}
var PayAtWebViewModal = ({ isOpen, orderDocId, orderNumber, totalRands, paymentUrl, eventTitle, ticketTier, attendeeName, paymentKey, sessionId, attachToken, mode, orderType = "ticket", paidItems, collectionCode, successHeading, successActionLabel, onPaymentSuccess, onViewTicket, onClose }) => {
	const { updateTicketPaymentStatus } = useApp();
	const [viewState, setViewState] = (0, import_react.useState)("checkout");
	const [overlayLaunched, setOverlayLaunched] = (0, import_react.useState)(false);
	const [showCancelPrompt, setShowCancelPrompt] = (0, import_react.useState)(false);
	const [cancelling, setCancelling] = (0, import_react.useState)(false);
	const [checkingStatus, setCheckingStatus] = (0, import_react.useState)(false);
	const [statusMessage, setStatusMessage] = (0, import_react.useState)(null);
	const [verifiedTxId, setVerifiedTxId] = (0, import_react.useState)(null);
	const [verifiedNetwork, setVerifiedNetwork] = (0, import_react.useState)(null);
	const [confirmedMeta, setConfirmedMeta] = (0, import_react.useState)(null);
	const approvedTriggeredRef = (0, import_react.useRef)(false);
	const verifyingLockRef = (0, import_react.useRef)(false);
	const onPaymentSuccessRef = (0, import_react.useRef)(onPaymentSuccess);
	const updateTicketRef = (0, import_react.useRef)(updateTicketPaymentStatus);
	(0, import_react.useEffect)(() => {
		onPaymentSuccessRef.current = onPaymentSuccess;
	}, [onPaymentSuccess]);
	(0, import_react.useEffect)(() => {
		updateTicketRef.current = updateTicketPaymentStatus;
	}, [updateTicketPaymentStatus]);
	(0, import_react.useEffect)(() => {
		if (!isOpen) return;
		setViewState("checkout");
		setOverlayLaunched(false);
		setShowCancelPrompt(false);
		setCancelling(false);
		setCheckingStatus(false);
		setStatusMessage(null);
		setVerifiedTxId(null);
		setVerifiedNetwork(null);
		setConfirmedMeta(null);
		approvedTriggeredRef.current = false;
		verifyingLockRef.current = false;
	}, [
		isOpen,
		paymentUrl,
		orderNumber
	]);
	(0, import_react.useEffect)(() => {
		if (!isOpen || typeof localStorage === "undefined") return;
		try {
			localStorage.setItem(PAYAT_ACTIVE_MODAL_KEY, JSON.stringify({
				orderNumber,
				orderDocId,
				orderType,
				ts: Date.now()
			}));
		} catch {}
		return () => {
			try {
				localStorage.removeItem(PAYAT_ACTIVE_MODAL_KEY);
			} catch {}
		};
	}, [
		isOpen,
		orderNumber,
		orderDocId,
		orderType
	]);
	(0, import_react.useEffect)(() => {
		if (!isOpen || typeof document === "undefined") return;
		const prevBodyOverflow = document.body.style.overflow;
		const prevHtmlOverflow = document.documentElement.style.overflow;
		document.body.style.overflow = "hidden";
		document.documentElement.style.overflow = "hidden";
		return () => {
			document.body.style.overflow = prevBodyOverflow;
			document.documentElement.style.overflow = prevHtmlOverflow;
		};
	}, [isOpen]);
	const activeKey = paymentKey || sessionId || "";
	const safePaymentUrl = isSafeHttpsPaymentUrl(paymentUrl) ? paymentUrl : "";
	const formattedRands = `R${totalRands % 1 === 0 ? totalRands.toFixed(0) : totalRands.toFixed(2)}`;
	const finalizePaidSuccess = (0, import_react.useCallback)(async (txId, network) => {
		if (txId) setVerifiedTxId(txId);
		if (network) setVerifiedNetwork(network);
		if (orderDocId && orderType === "ticket") await updateTicketRef.current(orderDocId, "PAID", `Pay@ Verified (${txId || orderNumber})`).catch(() => {});
		if (onPaymentSuccessRef.current && !approvedTriggeredRef.current) {
			approvedTriggeredRef.current = true;
			const result = await onPaymentSuccessRef.current();
			if (result && typeof result === "object") setConfirmedMeta(result);
		}
		try {
			localStorage.removeItem("ub_pending_payat_order");
			localStorage.removeItem(PAYAT_ACTIVE_MODAL_KEY);
		} catch {}
		setShowCancelPrompt(false);
		setViewState("success");
	}, [
		orderDocId,
		orderNumber,
		orderType
	]);
	const queryBackendPaymentStatus = (0, import_react.useCallback)(async () => {
		const params = new URLSearchParams();
		params.set("orderId", orderNumber || orderDocId || activeKey);
		if (activeKey) params.set("paymentKey", activeKey);
		if (orderNumber) params.set("reference", orderNumber);
		if (orderType === "ticket" && orderDocId) params.set("ticketId", orderDocId);
		if (mode) params.set("mode", mode);
		const res = await safeApiFetch(`/api/check-payment-status?${params.toString()}`, {
			method: "GET",
			cache: "no-store"
		});
		if (!res.ok) return null;
		return res.json().catch(() => null);
	}, [
		orderNumber,
		orderDocId,
		activeKey,
		orderType,
		mode
	]);
	const verifyWithBackendAfterReturn = (0, import_react.useCallback)(async (intent, showBlockingSpinner = true) => {
		if (verifyingLockRef.current) return;
		verifyingLockRef.current = true;
		setShowCancelPrompt(false);
		setCheckingStatus(true);
		if (showBlockingSpinner) {
			setViewState("verifying");
			setStatusMessage(intent === "cancel" ? "Checking final payment status..." : "Confirming payment status with server...");
		}
		try {
			const maxAttempts = intent === "success" ? 3 : 1;
			let lastData = null;
			for (let attempt = 0; attempt < maxAttempts; attempt++) {
				lastData = await queryBackendPaymentStatus().catch(() => null);
				const statusStr = String(lastData?.status || "").toUpperCase();
				if (statusStr === "PAID" || lastData?.paid === true || lastData?.verified === true) {
					await finalizePaidSuccess(lastData?.transactionId || void 0, lastData?.networkName || void 0);
					return;
				}
				if ([
					"CANCELLED",
					"FAILED",
					"EXPIRED"
				].includes(statusStr)) break;
				if (attempt < maxAttempts - 1) await new Promise((resolve) => setTimeout(resolve, 1500));
			}
			if (orderDocId && orderType === "ticket" && !isFirestoreQuotaExceeded()) try {
				const snap = await getDoc(doc(db, "tickets", orderDocId));
				if (snap.exists()) {
					const pStatus = String(snap.data()?.paymentStatus || "").toUpperCase();
					if (pStatus === "PAID" || pStatus === "VERIFIED") {
						await finalizePaidSuccess(snap.data()?.payatTransactionId || void 0, void 0);
						return;
					}
				}
			} catch {}
			const lastStatus = String(lastData?.status || "").toUpperCase();
			const detail = lastData?.lastFailedResult?.networkErrorMessage || lastData?.lastFailedResult?.errorCode || null;
			if (intent === "cancel" || [
				"CANCELLED",
				"FAILED",
				"EXPIRED"
			].includes(lastStatus)) {
				if (orderDocId && orderType === "ticket" && !isFirestoreQuotaExceeded()) await updateDoc(doc(db, "tickets", orderDocId), { paymentStatus: lastStatus === "FAILED" ? "PAYMENT_FAILED" : "CANCELLED" }).catch(() => {});
				setStatusMessage(detail || "Payment Cancelled, try again");
				setViewState("cancelled");
				return;
			}
			if (showBlockingSpinner) {
				setStatusMessage(`Backend reported status ${lastStatus || "PENDING"} (not yet PAID). Complete payment on Pay@ or tap Check Payment Status once finished.`);
				setViewState("pending_confirm");
			}
		} finally {
			setCheckingStatus(false);
			verifyingLockRef.current = false;
		}
	}, [
		queryBackendPaymentStatus,
		finalizePaidSuccess,
		orderDocId,
		orderType
	]);
	(0, import_react.useEffect)(() => {
		if (!isOpen || !orderDocId || orderType !== "ticket" || viewState === "success") return;
		const unsub = onSnapshot(doc(db, "tickets", orderDocId), (snap) => {
			if (snap.exists()) {
				const data = snap.data();
				const pStatus = String(data?.paymentStatus || "").toUpperCase();
				if (pStatus === "PAID" || pStatus === "VERIFIED") finalizePaidSuccess(data?.payatTransactionId || void 0, void 0);
			}
		}, (err) => {
			if (isFirestoreQuotaError(err)) markFirestoreQuotaExceeded();
		});
		return () => unsub();
	}, [
		isOpen,
		orderDocId,
		orderType,
		viewState,
		finalizePaidSuccess
	]);
	(0, import_react.useEffect)(() => {
		if (!isOpen || viewState !== "checkout" && viewState !== "pending_confirm") return;
		const handleSignal = (payload) => {
			if (!payload) return;
			const targetRef = String(payload?.orderNumber || payload?.ref || "");
			if (targetRef && orderNumber && targetRef !== orderNumber && targetRef !== orderDocId) return;
			const intent = payload?.intent === "success" || payload?.intent === "cancel" ? payload.intent : detectReturnIntent(String(payload?.url || ""));
			if (intent) verifyWithBackendAfterReturn(intent, true);
		};
		let bc = null;
		try {
			if (typeof BroadcastChannel !== "undefined") {
				bc = new BroadcastChannel(PAYAT_BROADCAST_CHANNEL);
				bc.onmessage = (ev) => {
					if (ev.data?.type === "PAYAT_OVERLAY_RETURN") handleSignal(ev.data);
				};
			}
		} catch {}
		const handleStorage = (ev) => {
			if (ev.key !== "ub_payat_return_signal" || !ev.newValue) return;
			try {
				handleSignal(JSON.parse(ev.newValue));
			} catch {}
		};
		const handleMessage = (event) => {
			if (event.origin !== window.location.origin) return;
			if (event.data?.type === "PAYAT_IFRAME_RETURN" || event.data?.type === "PAYAT_OVERLAY_RETURN") handleSignal(event.data);
		};
		window.addEventListener("storage", handleStorage);
		window.addEventListener("message", handleMessage);
		return () => {
			try {
				bc?.close();
			} catch {}
			window.removeEventListener("storage", handleStorage);
			window.removeEventListener("message", handleMessage);
		};
	}, [
		isOpen,
		viewState,
		orderNumber,
		orderDocId,
		verifyWithBackendAfterReturn
	]);
	(0, import_react.useEffect)(() => {
		if (!isOpen || !overlayLaunched || viewState !== "checkout" && viewState !== "pending_confirm") return;
		const checkOnReturn = () => {
			if (typeof document !== "undefined" && document.visibilityState === "hidden") return;
			verifyWithBackendAfterReturn("manual", false);
		};
		window.addEventListener("focus", checkOnReturn);
		document.addEventListener("visibilitychange", checkOnReturn);
		return () => {
			window.removeEventListener("focus", checkOnReturn);
			document.removeEventListener("visibilitychange", checkOnReturn);
		};
	}, [
		isOpen,
		overlayLaunched,
		viewState,
		verifyWithBackendAfterReturn
	]);
	(0, import_react.useEffect)(() => {
		if (!isOpen || viewState !== "checkout" && viewState !== "pending_confirm" || !(activeKey || orderNumber)) return;
		const timer = setInterval(() => {
			queryBackendPaymentStatus().then(async (statusData) => {
				if (!statusData) return;
				const s = String(statusData?.status || "").toUpperCase();
				if (s === "PAID" || statusData?.paid === true || statusData?.verified === true) await finalizePaidSuccess(statusData?.transactionId || void 0, statusData?.networkName || void 0);
				else if ([
					"CANCELLED",
					"FAILED",
					"EXPIRED"
				].includes(s) && overlayLaunched) {
					const detail = statusData?.lastFailedResult?.networkErrorMessage || statusData?.lastFailedResult?.errorCode || null;
					setStatusMessage(detail || "Payment Cancelled, try again");
					setViewState("cancelled");
				}
			}).catch(() => {});
		}, overlayLaunched ? 3e3 : 5e3);
		return () => clearInterval(timer);
	}, [
		isOpen,
		viewState,
		overlayLaunched,
		activeKey,
		orderNumber,
		queryBackendPaymentStatus,
		finalizePaidSuccess
	]);
	if (!isOpen) return null;
	const handleConfirmCancelPayment = async () => {
		setCancelling(true);
		try {
			const statusData = await queryBackendPaymentStatus().catch(() => null);
			if (String(statusData?.status || "").toUpperCase() === "PAID" || statusData?.paid === true || statusData?.verified === true) {
				await finalizePaidSuccess(statusData?.transactionId || void 0, statusData?.networkName || void 0);
				return;
			}
			if (activeKey) {
				let authHeader = {};
				try {
					const { data: sessionData } = await supabase.auth.getSession();
					if (sessionData?.session?.access_token) authHeader = { Authorization: `Bearer ${sessionData.session.access_token}` };
				} catch {}
				await safeApiFetch("/api/payat/cancel-payment", {
					method: "POST",
					headers: {
						"Content-Type": "application/json",
						...authHeader
					},
					body: JSON.stringify({
						paymentKey: activeKey,
						mode,
						attachToken
					})
				}).catch(() => {});
			}
			if (orderDocId && orderType === "ticket" && !isFirestoreQuotaExceeded()) await updateDoc(doc(db, "tickets", orderDocId), { paymentStatus: "CANCELLED" }).catch(() => {});
			setShowCancelPrompt(false);
			setStatusMessage("Payment Cancelled, try again");
			setViewState("cancelled");
		} finally {
			setCancelling(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-[80] bg-black/70 backdrop-blur-xs flex items-center justify-center sm:p-4 overflow-hidden overscroll-none",
		role: "dialog",
		"aria-modal": "true",
		"aria-label": "PayAt Checkout",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full h-[100dvh] rounded-none sm:w-[95%] sm:max-w-[500px] sm:h-[80vh] sm:rounded-2xl bg-white text-gray-900 shadow-2xl flex flex-col overflow-hidden relative",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "shrink-0 bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-1.5 text-xs font-extrabold text-gray-900 truncate",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-4 h-4 text-emerald-600 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "truncate",
								children: eventTitle || "Pay@ Checkout"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-[11px] text-gray-500 font-medium truncate",
							children: [
								formattedRands,
								" • Order ",
								orderNumber
							]
						})]
					}), viewState === "success" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => {
							if (onViewTicket) onViewTicket();
							else onClose();
						},
						"aria-label": "Close payment modal",
						className: "w-9 h-9 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700 flex items-center justify-center transition cursor-pointer shrink-0",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
					}) : viewState === "cancelled" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onClose,
						"aria-label": "Close cancelled checkout",
						className: "w-9 h-9 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700 flex items-center justify-center transition cursor-pointer shrink-0",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setShowCancelPrompt(true),
						"aria-label": "Close checkout",
						className: "w-9 h-9 rounded-full bg-gray-100 hover:bg-red-50 hover:text-red-600 text-gray-700 flex items-center justify-center transition cursor-pointer shrink-0",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex-1 min-h-0 relative bg-white overflow-y-auto",
					children: [
						viewState === "checkout" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "min-h-full flex flex-col justify-between p-5 sm:p-6",
							children: safePaymentUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "my-auto space-y-5 max-w-sm mx-auto w-full text-center",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "mx-auto w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center shadow-xs",
										children: overlayLaunched ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-8 h-8 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-8 h-8" })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-1.5",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-black uppercase tracking-wider",
												children: overlayLaunched ? "Waiting for Pay@ Confirmation" : "Secure Pay@ Session Ready"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
												className: "text-xl font-black text-gray-900",
												children: overlayLaunched ? "Complete Payment in Pay@" : `Pay ${formattedRands}`
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs text-gray-600 leading-relaxed",
												children: overlayLaunched ? "Finish paying in the Pay@ window, then switch back here. Your order updates automatically as soon as Pay@ confirms payment." : "Pay@ opens in a secure checkout overlay so your bank 3D-Secure and Capitec Pay approvals work smoothly while your order stays open here."
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "bg-gray-50 border border-gray-200 rounded-2xl p-4 text-left space-y-2.5",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center justify-between text-xs",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-gray-500",
													children: "Order Reference"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-mono font-bold text-gray-900",
													children: orderNumber
												})]
											}),
											eventTitle && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center justify-between text-xs gap-3",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-gray-500 shrink-0",
													children: "Item"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-bold text-gray-900 truncate text-right",
													children: eventTitle
												})]
											}),
											ticketTier && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center justify-between text-xs gap-3",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-gray-500 shrink-0",
													children: "Details"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-semibold text-gray-700 truncate text-right",
													children: ticketTier
												})]
											}),
											paidItems && paidItems.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "pt-2 border-t border-gray-200 space-y-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[10px] font-bold uppercase tracking-wider text-gray-500 block",
													children: "Items in this order"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "space-y-1 max-h-28 overflow-y-auto pr-1",
													children: paidItems.map((pi, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex items-start justify-between gap-2 text-xs",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "min-w-0 text-left",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
																className: "font-bold text-gray-900",
																children: [(pi.quantity || 1) > 1 ? `${pi.quantity}x ` : "", pi.name]
															}), pi.details && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																className: "block text-[10px] text-rose-600",
																children: pi.details
															})]
														}), typeof pi.price === "number" && Number.isFinite(pi.price) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "font-mono font-semibold text-gray-700 shrink-0",
															children: ["R", pi.price.toFixed(2)]
														})]
													}, `${pi.name}-${idx}`))
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center justify-between text-xs pt-2 border-t border-gray-200",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-gray-500 font-semibold",
													children: "Amount Due"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-base font-black text-emerald-700",
													children: formattedRands
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "pt-2 border-t border-gray-200 flex items-center justify-between text-[11px] text-gray-500",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "inline-flex items-center gap-1 font-medium",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CreditCard, { className: "w-3.5 h-3.5 text-emerald-600" }), "Card"]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "inline-flex items-center gap-1 font-medium",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Smartphone, { className: "w-3.5 h-3.5 text-emerald-600" }), "Capitec Pay / EFT"]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "inline-flex items-center gap-1 font-medium",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(QrCode, { className: "w-3.5 h-3.5 text-emerald-600" }), "QR"]
													})
												]
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-2.5",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
												href: safePaymentUrl,
												target: "_blank",
												rel: "noopener noreferrer",
												onClick: () => setOverlayLaunched(true),
												className: "w-full py-3.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] text-white font-black text-sm shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2 transition",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "w-4 h-4 shrink-0" }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: overlayLaunched ? "Re-open Pay@ Checkout" : `Continue to Pay@ (${formattedRands})` }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "w-4 h-4 shrink-0" })
												]
											}),
											overlayLaunched && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												disabled: checkingStatus,
												onClick: () => void verifyWithBackendAfterReturn("manual", true),
												className: "w-full py-3 px-4 rounded-xl bg-gray-900 hover:bg-black text-white font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: `w-4 h-4 ${checkingStatus ? "animate-spin" : ""}` }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: checkingStatus ? "Confirming with Server..." : "I Have Paid — Check Status" })]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => setShowCancelPrompt(true),
												className: "w-full py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-xs transition cursor-pointer",
												children: "Cancel Payment"
											})
										]
									})
								]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "my-auto flex flex-col items-center justify-center p-6 text-center space-y-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "w-8 h-8 text-amber-500" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm font-bold text-gray-900",
										children: "Invalid Checkout URL"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-gray-500",
										children: "Unable to open an insecure or missing Pay@ checkout URL."
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: onClose,
										className: "px-4 py-2 rounded-xl bg-gray-900 text-white text-xs font-bold cursor-pointer",
										children: "Close"
									})
								]
							})
						}),
						viewState === "verifying" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "w-full h-full flex flex-col items-center justify-center p-6 text-center space-y-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-9 h-9 animate-spin text-emerald-600" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "text-base font-extrabold text-gray-900",
									children: "Verifying Payment"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-gray-600 max-w-xs",
									children: statusMessage || "Confirming your payment directly with our backend server..."
								})
							]
						}),
						viewState === "pending_confirm" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "w-full h-full flex flex-col items-center justify-center p-6 text-center space-y-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "w-16 h-16 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "w-8 h-8" })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1.5 max-w-xs",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "text-lg font-black text-gray-900",
										children: "Awaiting Confirmation"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-gray-600 leading-relaxed",
										children: statusMessage || "Payment has not been confirmed as PAID by the server yet. Please verify again."
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "w-full max-w-xs space-y-2 pt-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										disabled: checkingStatus,
										onClick: () => void verifyWithBackendAfterReturn("success", true),
										className: "w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: `w-4 h-4 ${checkingStatus ? "animate-spin" : ""}` }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: checkingStatus ? "Checking..." : "Check Payment Status" })]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setViewState("checkout"),
										className: "w-full py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-bold transition cursor-pointer",
										children: "Back to Checkout"
									})]
								})
							]
						}),
						viewState === "success" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "w-full h-full overflow-y-auto flex flex-col items-center justify-center p-6 text-center space-y-5 bg-gradient-to-b from-emerald-50/70 to-white",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "w-20 h-20 rounded-full bg-emerald-100 border-4 border-emerald-500/20 text-emerald-600 flex items-center justify-center shadow-md",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-11 h-11" })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "inline-block px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black uppercase tracking-wider",
											children: "PAID • Verified"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
											className: "text-2xl font-black text-emerald-700",
											children: successHeading || "Payment Successful"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-xs text-gray-600",
											children: [
												"Your payment of ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
													className: "text-gray-900",
													children: formattedRands
												}),
												" has been confirmed."
											]
										})
									]
								}),
								(confirmedMeta?.collectionCode || confirmedMeta?.deliveryPin || collectionCode) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "w-full max-w-xs bg-emerald-50 border border-emerald-200 rounded-2xl px-4 py-2.5 text-center",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[10px] font-black uppercase tracking-wider text-emerald-700 block",
										children: confirmedMeta?.deliveryPin ? "Delivery PIN" : "Collection Code"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-lg font-black font-mono tracking-widest text-gray-900",
										children: confirmedMeta?.deliveryPin || confirmedMeta?.collectionCode || collectionCode
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "w-full max-w-xs bg-white border border-emerald-200 rounded-2xl p-4 text-left space-y-2 shadow-xs",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex justify-between text-xs",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-gray-500",
												children: "Order ID"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-mono font-bold text-gray-900",
												children: confirmedMeta?.orderNumber || orderNumber
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex justify-between text-xs",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-gray-500",
												children: "Amount"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-bold text-emerald-700",
												children: formattedRands
											})]
										}),
										eventTitle && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex justify-between text-xs gap-3",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-gray-500 shrink-0",
												children: "Store / Event"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-bold text-gray-900 truncate text-right",
												children: eventTitle
											})]
										}),
										ticketTier && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex justify-between text-xs gap-3",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-gray-500 shrink-0",
												children: "Details"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-semibold text-gray-800 truncate text-right",
												children: ticketTier
											})]
										}),
										attendeeName && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex justify-between text-xs gap-3",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-gray-500 shrink-0",
												children: "Customer"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-semibold text-gray-800 truncate text-right",
												children: attendeeName
											})]
										}),
										paidItems && paidItems.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "pt-2 border-t border-emerald-100 space-y-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[10px] font-black uppercase tracking-wider text-emerald-700 block",
												children: "Items Paid For"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "space-y-1.5 max-h-36 overflow-y-auto pr-1",
												children: paidItems.map((pi, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-start justify-between gap-2 text-xs",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "min-w-0",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "font-bold text-gray-900",
															children: [(pi.quantity || 1) > 1 ? `${pi.quantity}x ` : "", pi.name]
														}), pi.details && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "block text-[10px] text-rose-600",
															children: pi.details
														})]
													}), typeof pi.price === "number" && Number.isFinite(pi.price) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "font-mono font-bold text-gray-900 shrink-0",
														children: ["R", pi.price.toFixed(2)]
													})]
												}, `${pi.name}-${idx}`))
											})]
										}),
										(verifiedNetwork || verifiedTxId) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex justify-between text-[11px] pt-1 border-t border-gray-100",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-gray-500",
												children: "Receipt"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "font-mono text-gray-700 truncate max-w-[170px]",
												children: [verifiedNetwork ? `${verifiedNetwork} ` : "", verifiedTxId ? `#${verifiedTxId}` : ""]
											})]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => {
										if (onViewTicket) onViewTicket();
										else onClose();
									},
									className: "w-full max-w-xs py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] text-white font-black text-sm shadow-lg shadow-emerald-600/20 transition cursor-pointer",
									children: successActionLabel || "Continue"
								})
							]
						}),
						viewState === "cancelled" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "w-full h-full flex flex-col items-center justify-center p-6 text-center space-y-5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "w-16 h-16 rounded-full bg-red-50 border border-red-200 text-red-600 flex items-center justify-center",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "w-9 h-9" })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1.5 max-w-xs",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
										className: "text-xl font-black text-gray-900",
										children: "Payment Cancelled, try again"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-gray-600",
										children: statusMessage && statusMessage !== "Payment Cancelled, try again" ? statusMessage : `No funds were confirmed for order ${orderNumber}.`
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "w-full max-w-xs space-y-2",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: onClose,
										className: "w-full py-3 rounded-xl bg-gray-900 hover:bg-black text-white font-bold text-xs transition cursor-pointer",
										children: "Try Again"
									})
								})
							]
						}),
						showCancelPrompt && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "absolute inset-0 z-20 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-5",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "w-full max-w-xs bg-white rounded-2xl p-5 shadow-2xl border border-gray-200 text-center space-y-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "text-base font-black text-gray-900",
										children: "Cancel payment?"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-gray-600",
										children: [
											"Your Pay@ checkout session for ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: formattedRands }),
											" is still in progress."
										]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										disabled: cancelling,
										onClick: () => void handleConfirmCancelPayment(),
										className: "w-full py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-extrabold transition cursor-pointer disabled:opacity-50",
										children: cancelling ? "Cancelling..." : "Yes, Cancel Payment"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										disabled: cancelling,
										onClick: () => setShowCancelPrompt(false),
										className: "w-full py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-bold transition cursor-pointer",
										children: "No, Continue Paying"
									})]
								})]
							})
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "shrink-0 bg-gray-50 border-t border-gray-200 px-4 py-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] flex items-center justify-center gap-1.5 text-[11px] font-semibold text-gray-600",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "w-3 h-3 text-emerald-600 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Secured by PayAt" })]
				})
			]
		})
	});
};
export { PayAtWebViewModal_exports as n, PayAtWebViewModal as t };
