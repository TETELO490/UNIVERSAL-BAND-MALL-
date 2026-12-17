import { r as __toESM } from "./rolldown-runtime-SbdDWaPq-v12.js";
import { Bt as CircleCheck, C as ShoppingBag, Q as MapPin, T as ShieldCheck, Xt as Calendar, at as LoaderCircle, o as Wallet, on as ArrowRight, un as require_react, v as Ticket, x as Sparkles } from "./vendor-icons-O6RP-fHD-v12.js";
import { Ft as safeApiFetch, On as serverTimestamp, Pn as updateDoc, U as resolveCustomerQrId, an as collection, bn as isFirestoreQuotaExceeded, cn as db, kn as setDoc, mn as getDoc, n as useApp, un as doc, xn as markFirestoreQuotaExceeded, yn as isFirestoreQuotaError } from "./index-B7GAm4hK-v12.js";
import { t as require_jsx_runtime } from "./vendor-react-BIa8ob-y-v12.js";
// src/pages/CheckoutSuccessPage.tsx
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var CheckoutSuccessPage = () => {
	const { tickets, events, mallOrders, stores, currentUser, updateTicketPaymentStatus, createMallOrder, topUpWallet, setSelectedTicket, setActiveModal, navigateTo } = useApp();
	const [verifying, setVerifying] = (0, import_react.useState)(true);
	const [rechecking, setRechecking] = (0, import_react.useState)(false);
	const [orderType, setOrderType] = (0, import_react.useState)("ticket");
	const [resolvedTicket, setResolvedTicket] = (0, import_react.useState)(null);
	const [resolvedMallOrder, setResolvedMallOrder] = (0, import_react.useState)(null);
	const [resolvedReservation, setResolvedReservation] = (0, import_react.useState)(null);
	const [orderRef, setOrderRef] = (0, import_react.useState)("");
	const [pendingPaymentKey, setPendingPaymentKey] = (0, import_react.useState)("");
	const [pendingTicketId, setPendingTicketId] = (0, import_react.useState)("");
	const [pendingMode, setPendingMode] = (0, import_react.useState)(void 0);
	const [pendingPayload, setPendingPayload] = (0, import_react.useState)(null);
	const [totalRands, setTotalRands] = (0, import_react.useState)(0);
	const [eventTitle, setEventTitle] = (0, import_react.useState)("Event Ticket");
	const [ticketTier, setTicketTier] = (0, import_react.useState)("General");
	const [attendeeName, setAttendeeName] = (0, import_react.useState)("");
	const [paymentNetwork, setPaymentNetwork] = (0, import_react.useState)("");
	const [failedNotice, setFailedNotice] = (0, import_react.useState)(null);
	const [pendingNotice, setPendingNotice] = (0, import_react.useState)(null);
	const [returnedToParentModal, setReturnedToParentModal] = (0, import_react.useState)(false);
	const finalizedRef = (0, import_react.useRef)(false);
	const verifyAndFinalizeCheckout = async (opts, isMounted = () => true) => {
		const { resolvedType, resolvedRef, resolvedTicketId, resolvedPaymentKey, resolvedAmount, resolvedMode, pendingOrder } = opts;
		let verifyData = null;
		try {
			const vRes = await safeApiFetch("/api/payat/verify-payment", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					paymentKey: resolvedPaymentKey || void 0,
					reference: resolvedRef,
					sessionId: resolvedPaymentKey || void 0,
					ticketId: resolvedType === "ticket" ? resolvedTicketId : void 0,
					mode: resolvedMode
				})
			});
			if (vRes.ok) verifyData = await vRes.json().catch(() => null);
		} catch {}
		if (verifyData?.failed) {
			const failMsg = verifyData?.lastFailedResult?.networkErrorMessage || verifyData?.lastFailedResult?.errorCode || `Payment not completed (${verifyData.status || "FAILED"})`;
			if (isMounted()) {
				setFailedNotice(failMsg);
				setPendingNotice(null);
				setVerifying(false);
			}
			return;
		}
		const effectiveTicketId = resolvedType === "ticket" ? resolvedTicketId || String(verifyData?.ticketId || "").trim() : "";
		let alreadyConfirmedInDb = false;
		if (!verifyData?.verified && resolvedType === "ticket" && effectiveTicketId && !isFirestoreQuotaExceeded()) try {
			const snap = await getDoc(doc(db, "tickets", effectiveTicketId));
			if (snap.exists()) {
				const pStatus = String(snap.data()?.paymentStatus || "").toUpperCase();
				if (pStatus === "PAID" || pStatus === "VERIFIED") alreadyConfirmedInDb = true;
			}
		} catch {}
		if (!verifyData?.verified && !alreadyConfirmedInDb) {
			if (isMounted()) {
				setPendingNotice(resolvedPaymentKey || resolvedRef ? `Payment status is currently ${verifyData?.status || "PENDING"}. Complete payment on Pay@ E-Pay or tap "Re-check Confirmation" once approved.` : "No verified Pay@ payment session was found for this checkout link.");
				setVerifying(false);
			}
			return;
		}
		const verifiedNetwork = String(verifyData?.networkName || "").trim();
		const verifiedTxId = String(verifyData?.transactionId || "").trim();
		if (isMounted() && verifiedNetwork) setPaymentNetwork(verifiedNetwork);
		const refNote = `Pay@ E-Pay${verifiedNetwork ? ` (${verifiedNetwork})` : ""} • Ref: ${verifiedTxId || resolvedPaymentKey || resolvedRef || effectiveTicketId}`;
		const finalizedStorageKey = resolvedRef ? `ub_payat_finalized_${resolvedRef}` : "";
		try {
			if (finalizedStorageKey && localStorage.getItem(finalizedStorageKey) === "1") {
				if (isMounted()) {
					if ((resolvedType === "store_order" || resolvedType === "food_preorder") && pendingOrder?.orderPayload?.storeName) {
						const matchedOrder = mallOrders.find((o) => resolvedRef && o.orderNumber === resolvedRef || pendingOrder?.orderPayload?.storeId && o.storeId === pendingOrder.orderPayload.storeId && o.customerPhone === pendingOrder.orderPayload.customerPhone);
						if (matchedOrder) setResolvedMallOrder(matchedOrder);
					} else if (resolvedType === "ticket" && effectiveTicketId) {
						const matchedT = tickets.find((t) => t.id === effectiveTicketId || t.ticketId === effectiveTicketId);
						if (matchedT) setResolvedTicket({
							...matchedT,
							paymentStatus: "PAID",
							status: "valid"
						});
					}
					setPendingNotice(null);
					setVerifying(false);
				}
				return;
			}
		} catch {}
		if (finalizedRef.current) {
			if (isMounted()) {
				setPendingNotice(null);
				setVerifying(false);
			}
			return;
		}
		finalizedRef.current = true;
		try {
			if (finalizedStorageKey) localStorage.setItem(finalizedStorageKey, "1");
		} catch {}
		if (resolvedType === "wallet_topup") {
			const creditAmt = resolvedAmount > 0 ? resolvedAmount : Number(pendingOrder?.totalRands || 0);
			if (creditAmt > 0) await topUpWallet(creditAmt, refNote);
			if (isMounted()) {
				setEventTitle("Wristband Wallet Top-Up");
				setTicketTier(`R${creditAmt.toFixed(2)} Added`);
				setPendingNotice(null);
				setVerifying(false);
			}
			try {
				localStorage.removeItem("ub_pending_payat_order");
			} catch {}
			return;
		}
		if (resolvedType === "store_order") {
			let p = pendingOrder?.orderPayload;
			if (!p) {
				const fallbackStore = stores[0] || {
					id: "store_general",
					name: "Universal Band Mall Store",
					location: "Mall"
				};
				p = {
					storeId: fallbackStore.id,
					storeName: fallbackStore.name,
					storeLocation: fallbackStore.location || "Universal Band Mall",
					storeOwnerId: fallbackStore.ownerId || "",
					customerId: currentUser?.id && currentUser.id !== "guest_user" ? currentUser.id : void 0,
					customerQrId: currentUser?.customerQrId || void 0,
					customerPhone: currentUser?.phone || "0820000000",
					customerName: currentUser?.name || currentUser?.fullName || "Customer",
					collectionDate: "Today",
					walletDeduction: 0,
					checkoutType: "COLLECTION",
					items: [{
						id: `item_paid_${Date.now()}`,
						name: `Store Order (${resolvedRef || resolvedPaymentKey || "Paid"})`,
						price: resolvedAmount > 0 ? resolvedAmount : 10,
						quantity: 1
					}]
				};
			}
			const orderRes = await createMallOrder({
				storeId: p.storeId,
				storeName: p.storeName,
				storeLocation: p.storeLocation,
				storeOwnerId: p.storeOwnerId,
				storeLat: p.storeLat,
				storeLng: p.storeLng,
				customerId: p.customerId || pendingOrder?.customerId,
				customerQrId: p.customerQrId || pendingOrder?.customerQrId,
				customerPhone: p.customerPhone,
				customerName: p.customerName,
				collectionDate: p.collectionDate,
				paymentMethod: "payat",
				walletAmountToDeduct: p.walletDeduction,
				customItems: Array.isArray(p.items) && p.items.length > 0 ? p.items : [{
					id: "fallback",
					name: "Paid Store Order",
					price: resolvedAmount > 0 ? resolvedAmount : 10,
					quantity: 1
				}],
				checkoutType: p.checkoutType || "COLLECTION",
				deliveryType: p.deliveryType,
				deliveryTypeLabel: p.deliveryTypeLabel,
				deliveryAddress: p.deliveryAddress,
				deliveryPhone: p.deliveryPhone,
				deliveryFee: p.deliveryFee,
				deliveryLat: p.deliveryLat,
				deliveryLng: p.deliveryLng,
				gpsAccuracy: p.gpsAccuracy
			});
			if (!orderRes.success || !orderRes.order) {
				finalizedRef.current = false;
				try {
					if (finalizedStorageKey) localStorage.removeItem(finalizedStorageKey);
				} catch {}
				if (isMounted()) {
					setFailedNotice(orderRes.error || "Payment succeeded, but your order could not be saved. Tap Back or contact support.");
					setPendingNotice(null);
					setVerifying(false);
				}
				return;
			}
			if (isMounted()) {
				setResolvedMallOrder(orderRes.order);
				setEventTitle(p.storeName || "Mall Store Order");
				setTicketTier(`Collection Code: ${orderRes.order.collectionCode || orderRes.order.orderNumber}`);
				setAttendeeName(p.customerName || "");
				setPendingNotice(null);
				setVerifying(false);
			}
			try {
				localStorage.removeItem("ub_pending_payat_order");
			} catch {}
			return;
		}
		if (resolvedType === "food_preorder") {
			let customItems = pendingOrder?.customItems;
			if (!Array.isArray(customItems) || customItems.length === 0) customItems = [{
				id: `preorder_${Date.now()}`,
				name: `Event Food Pre-Order (${resolvedRef || "Paid"})`,
				price: resolvedAmount > 0 ? resolvedAmount : 10,
				quantity: 1,
				storeId: pendingOrder?.storeId || stores[0]?.id || ""
			}];
			const orderRes = await createMallOrder({
				storeId: pendingOrder?.storeId || stores[0]?.id || "",
				storeName: pendingOrder?.storeName || "Event Vendor",
				storeLocation: pendingOrder?.storeLocation || "Event Grounds",
				customerId: pendingOrder?.customerId,
				customerQrId: pendingOrder?.customerQrId,
				customerPhone: pendingOrder?.cleanPhone || currentUser?.phone || "0820000000",
				customerName: pendingOrder?.cleanName || currentUser?.name || "Guest",
				collectionDate: pendingOrder?.eventDate || "Event Day",
				paymentMethod: "payat",
				walletAmountToDeduct: pendingOrder?.walletDeduction || 0,
				customItems,
				eventId: pendingOrder?.eventId,
				checkoutType: "COLLECTION"
			});
			if (!orderRes.success || !orderRes.order) {
				finalizedRef.current = false;
				try {
					if (finalizedStorageKey) localStorage.removeItem(finalizedStorageKey);
				} catch {}
				if (isMounted()) {
					setFailedNotice(orderRes.error || "Payment succeeded, but your food pre-order could not be saved.");
					setPendingNotice(null);
					setVerifying(false);
				}
				return;
			}
			if (pendingOrder?.ticketId) try {
				await updateDoc(doc(db, "tickets", pendingOrder.ticketId), {
					hasFoodPreorder: true,
					preorderSummary: pendingOrder.preorderedItemsSummary || "Food Pre-Order",
					preorderOrderId: orderRes.order.id,
					preorderTotal: pendingOrder.totalRands || resolvedAmount
				});
			} catch {}
			const wId = currentUser?.id && currentUser.id !== "guest_user" ? currentUser.id : pendingOrder.customerId || "";
			if (wId) for (const item of pendingOrder.customItems) try {
				const resDoc = {
					walletId: wId,
					customerId: wId,
					customerName: pendingOrder.cleanName || "Guest",
					customerPhone: pendingOrder.cleanPhone || "",
					customerQrId: resolveCustomerQrId(wId, pendingOrder.customerQrId || currentUser?.customerQrId) || void 0,
					storeId: item.storeId,
					storeName: item.storeName,
					eventId: pendingOrder.eventId,
					eventName: pendingOrder.eventTitle,
					itemId: item.menuItemId,
					itemName: item.name,
					quantity: item.quantity,
					price: item.price,
					total: item.price * item.quantity,
					category: item.category,
					subCategory: item.subCategory,
					isAlcohol: item.isAlcohol,
					removedIngredients: item.removedIngredients,
					collectionCode: orderRes.order.collectionCode || orderRes.order.orderNumber,
					status: "reserved_for_event",
					paidAt: serverTimestamp(),
					createdAt: (/* @__PURE__ */ new Date()).toISOString()
				};
				await setDoc(doc(collection(db, "reservations")), resDoc);
			} catch {}
			if (isMounted()) {
				setResolvedMallOrder(orderRes.order);
				setEventTitle(pendingOrder.eventTitle || "Event Food Pre-Order");
				setTicketTier(pendingOrder.preorderedItemsSummary || "Pre-Order Confirmed");
				setAttendeeName(pendingOrder.cleanName || "");
				setPendingNotice(null);
				setVerifying(false);
			}
			try {
				localStorage.removeItem("ub_pending_payat_order");
			} catch {}
			return;
		}
		if (resolvedType === "food_reservation") {
			const rp = pendingOrder?.reservationPayload;
			const tp = pendingOrder?.txPayload;
			if (rp?.id) try {
				await setDoc(doc(db, "reservations", rp.id), {
					...rp,
					paymentMethod: verifiedNetwork ? `Pay@ E-Pay (${verifiedNetwork})` : "Pay@ Gateway",
					paidAt: serverTimestamp()
				});
				if (tp) {
					const txRef = doc(collection(db, "transactions"));
					await setDoc(txRef, {
						...tp,
						timestamp: serverTimestamp(),
						createdAt: (/* @__PURE__ */ new Date()).toISOString()
					});
				}
				if (isMounted()) {
					setResolvedReservation(rp);
					setEventTitle(rp.storeName || "Food Reservation");
					setTicketTier(`${rp.quantity}x ${rp.itemName}`);
					setAttendeeName(rp.customerName || "");
				}
			} catch {}
			if (isMounted()) {
				setPendingNotice(null);
				setVerifying(false);
			}
			try {
				localStorage.removeItem("ub_pending_payat_order");
			} catch {}
			return;
		}
		if (effectiveTicketId) {
			if (!isFirestoreQuotaExceeded()) try {
				await updateDoc(doc(db, "tickets", effectiveTicketId), {
					paymentStatus: "PAID",
					status: "valid",
					paymentMethod: verifiedNetwork ? `Pay@ E-Pay (${verifiedNetwork})` : "Pay@ Gateway",
					selectedBank: verifiedNetwork || "Pay@ Gateway",
					payshapReference: refNote,
					paidAt: (/* @__PURE__ */ new Date()).toISOString()
				});
			} catch (e) {
				if (isFirestoreQuotaError(e)) markFirestoreQuotaExceeded();
			}
			await updateTicketPaymentStatus(effectiveTicketId, "PAID", refNote);
		}
		let foundTicket = tickets.find((t) => effectiveTicketId && (t.id === effectiveTicketId || t.ticketId === effectiveTicketId) || t.id === resolvedRef || resolvedRef && String(t.payshapReference || "").includes(resolvedRef)) || null;
		if (!foundTicket && effectiveTicketId && !isFirestoreQuotaExceeded()) try {
			const snap = await getDoc(doc(db, "tickets", effectiveTicketId));
			if (snap.exists()) foundTicket = {
				id: snap.id,
				...snap.data(),
				paymentStatus: "PAID",
				status: "valid"
			};
		} catch {}
		if (!foundTicket && pendingOrder?.ticketObj) foundTicket = {
			...pendingOrder.ticketObj,
			paymentStatus: "PAID",
			status: "valid"
		};
		const finalTicketDocId = effectiveTicketId || foundTicket?.id;
		if (!effectiveTicketId && finalTicketDocId) {
			if (!isFirestoreQuotaExceeded()) try {
				await updateDoc(doc(db, "tickets", finalTicketDocId), {
					paymentStatus: "PAID",
					status: "valid",
					paymentMethod: verifiedNetwork ? `Pay@ E-Pay (${verifiedNetwork})` : "Pay@ Gateway",
					selectedBank: verifiedNetwork || "Pay@ Gateway",
					payshapReference: refNote,
					paidAt: (/* @__PURE__ */ new Date()).toISOString()
				});
			} catch (e) {
				if (isFirestoreQuotaError(e)) markFirestoreQuotaExceeded();
			}
			await updateTicketPaymentStatus(finalTicketDocId, "PAID", refNote);
		}
		if (isMounted()) {
			setPendingNotice(null);
			if (foundTicket) {
				setResolvedTicket(foundTicket);
				setEventTitle(foundTicket.eventTitle || foundTicket.eventName || eventTitle);
				setTicketTier(foundTicket.ticketTier || ticketTier);
				setAttendeeName(foundTicket.attendeeName || foundTicket.customerName || attendeeName);
			}
			setVerifying(false);
		}
		try {
			localStorage.removeItem("ub_pending_payat_order");
		} catch {}
	};
	(0, import_react.useEffect)(() => {
		let active = true;
		const processSuccessRedirect = async () => {
			try {
				const search = typeof window !== "undefined" ? new URLSearchParams(window.location.search) : null;
				const paramRef = search?.get("ref") || search?.get("reference") || "";
				const paramTicketId = search?.get("ticketId") || "";
				const paramType = search?.get("type") || "";
				const paramPaymentKey = search?.get("paymentKey") || search?.get("sessionId") || search?.get("id") || "";
				const paramAmountCents = Number(search?.get("amount") || 0);
				let pendingOrder = null;
				try {
					const raw = localStorage.getItem("ub_pending_payat_order");
					if (raw) pendingOrder = JSON.parse(raw);
				} catch {}
				const resolvedType = paramType || pendingOrder?.orderType || "ticket";
				const resolvedRef = paramRef || search?.get("orderId") || pendingOrder?.orderNumber || "";
				const resolvedTicketId = resolvedType === "ticket" ? paramTicketId || pendingOrder?.ticketId || pendingOrder?.orderDocId || "" : "";
				const resolvedPaymentKey = paramPaymentKey || pendingOrder?.paymentKey || pendingOrder?.sessionId || "";
				const resolvedMode = pendingOrder?.mode;
				const resolvedAmount = Number.isFinite(paramAmountCents) && paramAmountCents > 0 ? paramAmountCents / 100 : Number(pendingOrder?.totalRands || 0);
				const signalPayload = {
					type: "PAYAT_OVERLAY_RETURN",
					intent: "success",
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
				} catch {}
				let parentModalActive = false;
				try {
					const activeRaw = localStorage.getItem("ub_payat_modal_active");
					if (activeRaw) {
						const parsedActive = JSON.parse(activeRaw);
						const ageMs = Date.now() - Number(parsedActive?.ts || 0);
						const matchesOrder = !resolvedRef || !parsedActive?.orderNumber || parsedActive.orderNumber === resolvedRef || parsedActive.orderDocId === resolvedRef;
						if (ageMs >= 0 && ageMs < 27e5 && matchesOrder) parentModalActive = true;
					}
				} catch {}
				if (active) {
					setOrderType(resolvedType);
					setOrderRef(resolvedRef || resolvedTicketId);
					setPendingPaymentKey(resolvedPaymentKey);
					setPendingTicketId(resolvedTicketId);
					setPendingMode(resolvedMode);
					setPendingPayload(pendingOrder);
					setTotalRands(resolvedAmount);
					if (pendingOrder?.eventTitle) setEventTitle(pendingOrder.eventTitle);
					else if (resolvedType === "wallet_topup") setEventTitle("Wristband Wallet Top-Up");
					else if (resolvedType === "store_order") setEventTitle(pendingOrder?.orderPayload?.storeName || "Mall Store Order");
					else if (resolvedType === "food_reservation") setEventTitle(pendingOrder?.reservationPayload?.storeName || "Food Reservation");
					if (pendingOrder?.ticketTier) setTicketTier(pendingOrder.ticketTier);
					if (pendingOrder?.attendeeName) setAttendeeName(pendingOrder.attendeeName);
				}
				if (parentModalActive) {
					if (active) {
						setReturnedToParentModal(true);
						setVerifying(false);
					}
					try {
						window.close();
					} catch {}
					return;
				}
				await verifyAndFinalizeCheckout({
					resolvedType,
					resolvedRef,
					resolvedTicketId,
					resolvedPaymentKey,
					resolvedAmount,
					resolvedMode,
					pendingOrder
				}, () => active);
			} catch {
				if (active) setVerifying(false);
			}
		};
		processSuccessRedirect();
		return () => {
			active = false;
		};
	}, []);
	const handleManualRecheck = async () => {
		setRechecking(true);
		try {
			await verifyAndFinalizeCheckout({
				resolvedType: orderType,
				resolvedRef: orderRef,
				resolvedTicketId: pendingTicketId,
				resolvedPaymentKey: pendingPaymentKey,
				resolvedAmount: totalRands,
				resolvedMode: pendingMode,
				pendingOrder: pendingPayload
			});
		} finally {
			setRechecking(false);
		}
	};
	const handlePrimaryAction = () => {
		if (orderType === "wallet_topup") {
			navigateTo("/wallet");
			return;
		}
		if (orderType === "store_order") {
			navigateTo("/orders");
			return;
		}
		if (orderType === "food_reservation") {
			navigateTo("/reserved");
			return;
		}
		if (orderType === "food_preorder") {
			navigateTo("/tickets");
			return;
		}
		if (resolvedTicket) {
			setSelectedTicket(resolvedTicket);
			setActiveModal("ticket-detail");
			return;
		}
		navigateTo("/tickets");
	};
	const formattedRands = totalRands > 0 ? `R${totalRands % 1 === 0 ? totalRands.toFixed(0) : totalRands.toFixed(2)}` : resolvedTicket?.price || "";
	const matchedEvent = resolvedTicket?.eventId ? events.find((e) => e.id === resolvedTicket.eventId) : void 0;
	const backFallbackRoute = orderType === "wallet_topup" ? "/wallet" : orderType === "store_order" || orderType === "food_reservation" ? "/stores" : "/events";
	if (returnedToParentModal) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "min-h-[80vh] flex items-center justify-center p-4 pb-28",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-sm bg-[#161619] border border-emerald-500/40 rounded-3xl p-6 space-y-5 shadow-2xl text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "w-16 h-16 mx-auto rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-9 h-9" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-1.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "text-xl font-black text-white",
						children: "Payment Received"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-gray-300 leading-relaxed",
						children: "Your checkout has been sent back to your open Universal Band window. You can close this tab or tap below to return."
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => {
						try {
							window.close();
						} catch {}
						navigateTo(backFallbackRoute);
					},
					className: "w-full min-h-[46px] bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm rounded-2xl transition cursor-pointer",
					children: "Return to App"
				})
			]
		})
	});
	if (failedNotice) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "min-h-[80vh] flex items-center justify-center p-4 pb-28",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-sm bg-[#161619] border border-red-500/40 rounded-3xl p-6 space-y-5 shadow-2xl text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-xl font-black text-white",
					children: "Payment Not Completed"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-red-200 leading-relaxed",
					children: failedNotice
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => navigateTo(backFallbackRoute),
					className: "w-full min-h-[46px] bg-[#FACC15] hover:bg-yellow-400 text-black font-black text-sm rounded-2xl transition cursor-pointer",
					children: "Back"
				})
			]
		})
	});
	if (!verifying && pendingNotice) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "min-h-[80vh] flex items-center justify-center p-4 pb-28",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-sm bg-[#161619] border border-amber-500/40 rounded-3xl p-6 space-y-5 shadow-2xl text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-xl font-black text-white",
					children: "Awaiting Payment Confirmation"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-amber-200 leading-relaxed",
					children: pendingNotice
				}),
				orderRef && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-black/50 border border-white/10 rounded-xl p-2.5 text-xs text-gray-300 font-mono",
					children: ["Ref: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-[#FACC15] font-bold",
						children: orderRef
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2.5",
					children: [(pendingPaymentKey || orderRef) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						disabled: rechecking,
						onClick: handleManualRecheck,
						className: "w-full min-h-[46px] bg-[#FACC15] hover:bg-yellow-400 text-black font-black text-sm rounded-2xl transition cursor-pointer disabled:opacity-50",
						children: rechecking ? "Checking Pay@ Confirmation..." : "Re-check Confirmation"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => navigateTo(backFallbackRoute),
						className: "w-full min-h-[42px] bg-white/10 hover:bg-white/15 border border-white/15 text-white font-bold text-xs rounded-2xl transition cursor-pointer",
						children: "Return"
					})]
				})
			]
		})
	});
	const headingText = verifying ? "Confirming Payment..." : orderType === "wallet_topup" ? "Wallet Topped Up!" : orderType === "store_order" ? "Order Confirmed!" : orderType === "food_preorder" ? "Food Pre-Order Confirmed!" : orderType === "food_reservation" ? "Reservation Confirmed!" : "Your Ticket Is Ready!";
	const subText = verifying ? "Finalizing your Pay@ E-Pay payment confirmation." : orderType === "wallet_topup" ? "Your Wristband Wallet has been credited and is ready to spend." : orderType === "store_order" || orderType === "food_preorder" || orderType === "food_reservation" ? "Thank you! Your paid order has been sent to the vendor." : "Thank you for your purchase. Your ticket pass is active and ready for event entry.";
	const primaryBtnLabel = orderType === "wallet_topup" ? "View My Wallet" : orderType === "store_order" ? "View My Orders" : orderType === "food_reservation" ? "View My Reservations" : orderType === "food_preorder" ? "View My Tickets" : "Show My Ticket Pass";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "min-h-[80vh] flex items-center justify-center p-4 pb-28",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-sm bg-[#161619] border border-emerald-500/40 rounded-3xl p-6 space-y-5 shadow-2xl",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "text-center space-y-2.5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "w-16 h-16 mx-auto rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center shadow-lg shadow-emerald-500/15",
							children: verifying ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-8 h-8 animate-spin text-[#FACC15]" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-9 h-9" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[10px] font-black uppercase tracking-wider",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-3 h-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: verifying ? "Confirming Pay@ E-Pay..." : "Payment Successful" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "text-2xl font-black text-white tracking-tight",
							children: headingText
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-gray-300 leading-relaxed",
							children: subText
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-black/60 border border-white/10 rounded-2xl p-4 space-y-2.5 text-xs",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between border-b border-white/10 pb-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[10px] font-black uppercase tracking-wider text-[#FACC15]",
								children: "Pay@ E-Pay Receipt"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30",
								children: "PAID"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-gray-400",
										children: orderType === "ticket" ? "Event" : "Store / Event"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-white font-bold text-right truncate max-w-[180px]",
										children: eventTitle
									})]
								}),
								(resolvedTicket?.ticketId || resolvedMallOrder?.orderNumber || resolvedReservation?.collectionCode || orderRef) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-gray-400",
										children: "Reference"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[#FACC15] font-mono font-black",
										children: resolvedTicket?.ticketId || resolvedMallOrder?.orderNumber || resolvedReservation?.collectionCode || orderRef
									})]
								}),
								(resolvedMallOrder?.collectionCode || resolvedMallOrder?.deliveryPin) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-gray-400",
										children: resolvedMallOrder?.collectionMethod === "DELIVERY" ? "Delivery PIN" : "Collection Code"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-emerald-300 font-mono font-black",
										children: resolvedMallOrder?.collectionMethod === "DELIVERY" ? resolvedMallOrder.deliveryPin || resolvedMallOrder.collectionCode : resolvedMallOrder.collectionCode
									})]
								}),
								ticketTier && orderType !== "wallet_topup" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-gray-400",
										children: orderType === "ticket" ? "Ticket Tier" : "Summary"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-white font-bold text-right truncate max-w-[180px]",
										children: ticketTier
									})]
								}),
								paymentNetwork && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-gray-400",
										children: "Payment Method"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-white font-bold",
										children: paymentNetwork
									})]
								}),
								attendeeName && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-gray-400",
										children: "Customer"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-white font-bold",
										children: attendeeName
									})]
								}),
								(() => {
									const rawItems = (Array.isArray(resolvedMallOrder?.items) && resolvedMallOrder.items.length > 0 ? resolvedMallOrder.items : null) || (Array.isArray(pendingPayload?.orderPayload?.items) && pendingPayload.orderPayload.items.length > 0 ? pendingPayload.orderPayload.items : null) || (Array.isArray(pendingPayload?.customItems) && pendingPayload.customItems.length > 0 ? pendingPayload.customItems : null) || (resolvedReservation ? [{
										name: resolvedReservation.itemName,
										quantity: resolvedReservation.quantity || 1,
										price: resolvedReservation.price,
										total: resolvedReservation.total,
										removedIngredients: resolvedReservation.removedIngredients
									}] : []) || [];
									const fallbackTicketItems = rawItems.length === 0 && orderType === "ticket" && (resolvedTicket || eventTitle) ? [{
										name: `${resolvedTicket?.eventTitle || eventTitle} (${resolvedTicket?.ticketTier || ticketTier})`,
										quantity: resolvedTicket?.quantity || 1,
										total: totalRands > 0 ? totalRands : void 0
									}] : [];
									const displayItems = rawItems.length > 0 ? rawItems : fallbackTicketItems;
									if (displayItems.length === 0) return null;
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "pt-2 mt-1 border-t border-white/10 space-y-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[10px] font-black uppercase tracking-wider text-[#FACC15] block",
											children: "Items Paid For"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "space-y-1.5 max-h-40 overflow-y-auto pr-1",
											children: displayItems.map((it, idx) => {
												const qty = Number(it.quantity || 1);
												const lineTotal = typeof it.total === "number" ? it.total : typeof it.price === "number" ? it.price * qty : void 0;
												return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-start justify-between gap-2 text-xs",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "min-w-0",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "text-white font-bold block",
															children: [qty > 1 ? `${qty}x ` : "", it.name]
														}), Array.isArray(it.removedIngredients) && it.removedIngredients.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "text-[10px] text-rose-300 block",
															children: ["No ", it.removedIngredients.join(", ")]
														})]
													}), typeof lineTotal === "number" && Number.isFinite(lineTotal) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "text-gray-200 font-mono font-bold shrink-0",
														children: ["R", lineTotal.toFixed(2)]
													})]
												}, `${it.name || "item"}-${idx}`);
											})
										})]
									});
								})(),
								formattedRands && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between gap-2 pt-1.5 border-t border-white/10",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-gray-400",
										children: "Amount Paid"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-emerald-400 font-mono font-black text-sm",
										children: formattedRands
									})]
								})
							]
						}),
						(matchedEvent?.date || resolvedTicket?.eventDate) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 text-[11px] text-gray-300 pt-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, { className: "w-3.5 h-3.5 text-[#FACC15] shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: resolvedTicket?.eventDate || matchedEvent?.date })]
						}),
						(matchedEvent?.location || resolvedTicket?.eventLocation) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 text-[11px] text-gray-300",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "w-3.5 h-3.5 text-[#FACC15] shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "truncate",
								children: resolvedTicket?.eventLocation || matchedEvent?.location
							})]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						disabled: verifying,
						onClick: handlePrimaryAction,
						className: "w-full min-h-[48px] bg-[#FACC15] hover:bg-yellow-400 text-black font-black text-sm rounded-2xl flex items-center justify-center gap-2 transition cursor-pointer shadow-lg shadow-yellow-400/20 disabled:opacity-50",
						children: [orderType === "wallet_topup" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wallet, { className: "w-4 h-4 stroke-[2.5]" }) : orderType === "store_order" || orderType === "food_preorder" || orderType === "food_reservation" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShoppingBag, { className: "w-4 h-4 stroke-[2.5]" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ticket, { className: "w-4 h-4 stroke-[2.5]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: primaryBtnLabel })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => navigateTo(backFallbackRoute),
						className: "w-full min-h-[44px] bg-white/10 hover:bg-white/15 border border-white/15 text-white font-bold text-xs rounded-2xl flex items-center justify-center gap-1.5 transition cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Done" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "w-3.5 h-3.5 text-[#FACC15]" })]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "text-center flex items-center justify-center gap-1.5 text-[10px] text-gray-400",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-3.5 h-3.5 text-emerald-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Secured by Pay@ Gateway" })]
				})
			]
		})
	});
};
export { CheckoutSuccessPage, CheckoutSuccessPage as default };
