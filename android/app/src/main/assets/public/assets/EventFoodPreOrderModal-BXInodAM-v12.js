import { r as __toESM } from "./rolldown-runtime-SbdDWaPq-v12.js";
import { C as ShoppingBag, Ht as CircleAlert, R as Plus, Vt as CircleCheckBig, c as Utensils, it as LockOpen, kt as CreditCard, n as X, rt as Lock, un as require_react, v as Ticket, x as Sparkles } from "./vendor-icons-O6RP-fHD-v12.js";
import { C as doesUserPersonallyOwnTicket, Cn as query, Dt as isTicketPaid, Ft as safeApiFetch, Kt as getUserAge, Ln as where, N as isEventExpired, Nt as isSafeHttpsPaymentUrl, On as serverTimestamp, Ot as isTicketWaitingPayment, Pn as updateDoc, Sn as onSnapshot, U as resolveCustomerQrId, Zt as calculatePlatformFee, an as collection, cn as db, kn as setDoc, n as useApp, qt as isAlcoholItem, un as doc } from "./index-B7GAm4hK-v12.js";
import { t as MealCustomizerModal } from "./MealCustomizerModal-DB_mDg-b-v12.js";
import { t as PayAtWebViewModal } from "./PayAtWebViewModal-Bzk1onSU-v12.js";
import { t as require_jsx_runtime } from "./vendor-react-BIa8ob-y-v12.js";
// src/components/modals/EventFoodPreOrderModal.tsx
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var EventFoodPreOrderModal = ({ event, isOpen, onClose }) => {
	const { tickets, currentUser, currentWalletBalance, setSelectedBuyingEvent, stores, menuFood, menuAlcohol, menuSoftDrinks, createMallOrder, checkIsStoreOnline } = useApp();
	const [categoryFilter, setCategoryFilter] = (0, import_react.useState)("all");
	const [eventItems, setEventItems] = (0, import_react.useState)([]);
	const [itemsLoading, setItemsLoading] = (0, import_react.useState)(true);
	const [eventCart, setEventCart] = (0, import_react.useState)({});
	const [paymentMethod, setPaymentMethod] = (0, import_react.useState)("PayAt");
	const [customerPhone, setCustomerPhone] = (0, import_react.useState)(currentUser?.phone || "");
	const [customerName, setCustomerName] = (0, import_react.useState)(currentUser?.fullName || currentUser?.name || "");
	const [isSubmitting, setIsSubmitting] = (0, import_react.useState)(false);
	const [errorMessage, setErrorMessage] = (0, import_react.useState)(null);
	const [successOrder, setSuccessOrder] = (0, import_react.useState)(null);
	const [useWalletBalance, setUseWalletBalance] = (0, import_react.useState)(true);
	const [selectedCustomizingEventItem, setSelectedCustomizingEventItem] = (0, import_react.useState)(null);
	const [payAtResult, setPayAtResult] = (0, import_react.useState)(null);
	const payAtOrderFinalizedRef = (0, import_react.useRef)(false);
	const userAge = getUserAge(currentUser);
	const matchingTickets = event ? tickets.filter((t) => t.eventId === event.id && doesUserPersonallyOwnTicket(t, currentUser)) : [];
	const userTicket = matchingTickets.find((t) => isTicketPaid(t)) || null;
	const waitingTicket = !userTicket ? matchingTickets.find((t) => isTicketWaitingPayment(t)) || null : null;
	const hasTicket = Boolean(userTicket);
	const organizerUid = event?.creatorId || event?.organizerId || "";
	const resolvedMenuStoreId = event?.storeId || (organizerUid ? `org_${organizerUid}` : "");
	(0, import_react.useEffect)(() => {
		if (!event || !isOpen) return;
		const getFallbackMenuItems = () => {
			const matchesEventMenu = (item) => resolvedMenuStoreId && item.storeId === resolvedMenuStoreId || organizerUid && item.creatorId === organizerUid;
			return [
				...menuFood,
				...menuAlcohol,
				...menuSoftDrinks
			].filter(matchesEventMenu).map((item) => ({
				id: item.id,
				name: item.name,
				price: parseFloat(String(item.price || "0").replace(/[^0-9.]/g, "")) || 0,
				image: item.imageUrl || "",
				imageUrl: item.imageUrl || "",
				category: item.category === "food" ? "food" : "drink",
				subCategory: item.category === "alcohol" ? "alcohol" : void 0,
				isAlcohol: item.category === "alcohol",
				storeId: resolvedMenuStoreId,
				storeName: event.storeName || event.title || "Event Menu",
				available: true,
				description: item.description,
				ingredients: item.ingredients,
				allowIngredientRemoval: item.allowIngredientRemoval
			}));
		};
		if (!resolvedMenuStoreId) {
			setEventItems(getFallbackMenuItems());
			setItemsLoading(false);
			return;
		}
		setItemsLoading(true);
		const itemsCol = collection(db, "items");
		const qStore = query(itemsCol, where("storeId", "==", resolvedMenuStoreId));
		const unsub = onSnapshot(qStore, (snap) => {
			const list = [];
			const seen = /* @__PURE__ */ new Set();
			snap.forEach((d) => {
				seen.add(d.id);
				list.push({
					id: d.id,
					...d.data()
				});
			});
			for (const fb of getFallbackMenuItems()) if (!seen.has(fb.id)) list.push(fb);
			setEventItems(list);
			setItemsLoading(false);
		}, () => {
			setEventItems(getFallbackMenuItems());
			setItemsLoading(false);
		});
		return () => unsub();
	}, [
		event,
		isOpen,
		resolvedMenuStoreId,
		organizerUid,
		menuFood,
		menuAlcohol,
		menuSoftDrinks
	]);
	if (!isOpen || !event) return null;
	const storeName = stores.find((s) => s.id === event.storeId)?.name || event.location || "Event Vendor";
	const cartEntries = Object.values(eventCart);
	const totalQty = cartEntries.reduce((sum, e) => sum + e.qty, 0);
	const totalAmount = cartEntries.reduce((sum, e) => {
		return sum + (typeof e.item.price === "number" ? e.item.price : parseFloat(String(e.item.price).replace(/[^0-9.]/g, "")) || 0) * e.qty;
	}, 0) + (totalQty > 0 ? calculatePlatformFee(totalQty) : 0);
	const addToEventCart = (item) => {
		if (Boolean(item.isAlcohol === true || item.subCategory === "alcohol" || isAlcoholItem(item)) && userAge < 18) {
			setErrorMessage(`AGE RESTRICTION: You must be 18 or older to order alcohol for events. (Your age: ${userAge})`);
			return;
		}
		setErrorMessage(null);
		setEventCart((prev) => {
			const current = prev[item.id];
			const qty = current ? current.qty + 1 : 1;
			return {
				...prev,
				[item.id]: {
					item,
					qty
				}
			};
		});
	};
	const updateEventCartQty = (itemId, qty) => {
		setEventCart((prev) => {
			if (qty <= 0) {
				const next = { ...prev };
				delete next[itemId];
				return next;
			}
			return {
				...prev,
				[itemId]: {
					...prev[itemId],
					qty
				}
			};
		});
	};
	const handleBuyTicketFirst = () => {
		onClose();
		setSelectedBuyingEvent(event);
	};
	const walletDeduction = useWalletBalance && paymentMethod !== "Wallet" ? Math.min(currentWalletBalance, totalAmount) : paymentMethod === "Wallet" ? Math.min(currentWalletBalance, totalAmount) : 0;
	const externalAmount = paymentMethod === "Wallet" ? 0 : Math.max(0, totalAmount - walletDeduction);
	const finalizePreOrderAfterPayment = async (params) => {
		if (!userTicket) {
			setErrorMessage("Event ticket could not be verified.");
			return null;
		}
		const orderRes = await createMallOrder({
			storeId: resolvedMenuStoreId || event.storeId || "",
			storeName,
			storeLocation: event.location || "Event Grounds",
			customerPhone: params.cleanPhone,
			customerName: params.cleanName,
			collectionDate: event.date || "Event Day",
			paymentMethod: params.method,
			walletAmountToDeduct: params.walletAmountToDeduct,
			customItems: params.customItems,
			eventId: event.id,
			checkoutType: "COLLECTION"
		});
		if (!orderRes.success || !orderRes.order) {
			setErrorMessage(orderRes.error || "Failed to place event food pre-order.");
			return null;
		}
		try {
			await updateDoc(doc(db, "tickets", userTicket.id), {
				hasFoodPreorder: true,
				preorderSummary: params.preorderedItemsSummary,
				preorderOrderId: orderRes.order.id,
				preorderTotal: totalAmount
			});
		} catch (err) {
			console.warn("Ticket preorder sync notice:", err);
		}
		const wId = currentUser?.id && currentUser.id !== "guest_user" ? currentUser.id : "";
		if (wId) for (const item of params.customItems) try {
			const resDoc = {
				walletId: wId,
				customerId: wId,
				customerName: params.cleanName,
				customerPhone: params.cleanPhone,
				customerQrId: resolveCustomerQrId(wId, currentUser?.customerQrId) || void 0,
				storeId: item.storeId,
				storeName: item.storeName,
				eventId: event.id,
				eventName: event.title,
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
		} catch (err) {
			console.warn("Failed to save reservation doc for item:", item.menuItemId, err);
		}
		setSuccessOrder(orderRes.order);
		setEventCart({});
		return orderRes.order;
	};
	const handlePreOrderCheckout = async (e) => {
		e.preventDefault();
		setErrorMessage(null);
		if (!hasTicket || !userTicket) {
			setErrorMessage(waitingTicket ? "Your ticket payment is still WAITING FOR PAYMENT approval. Approve/verify your ticket payment first to unlock pre-orders." : "You must purchase a PAID Event Ticket first to unlock the event food menu.");
			return;
		}
		if (isEventExpired(event)) {
			setErrorMessage("This event has already passed. Food pre-orders are closed.");
			return;
		}
		const storeIdForCheck = event.storeId || "";
		if (storeIdForCheck && !checkIsStoreOnline(storeIdForCheck)) {
			setErrorMessage(`Sales Paused: "${storeName}" has no online staff/owner device right now to accept pre-orders.`);
			return;
		}
		const cleanPhone = customerPhone.trim();
		if (!cleanPhone || cleanPhone.replace(/[^0-9]/g, "").length < 7) {
			setErrorMessage("Phone number is required for event food pre-orders.");
			return;
		}
		if (totalQty === 0) {
			setErrorMessage("Please select at least 1 food or drink item.");
			return;
		}
		if (paymentMethod === "Wallet" && currentWalletBalance < totalAmount) {
			setErrorMessage(`Insufficient wallet balance. Total is R${totalAmount.toFixed(2)}, but your wallet has R${currentWalletBalance.toFixed(2)}. Select Pay@ Gateway to pay with Wallet + Pay@ Gateway.`);
			return;
		}
		setIsSubmitting(true);
		try {
			const customItems = cartEntries.map((e) => ({
				id: `cart_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
				menuItemId: e.item.id,
				name: e.item.name,
				price: typeof e.item.price === "number" ? e.item.price : parseFloat(String(e.item.price).replace(/[^0-9.]/g, "")) || 0,
				quantity: e.qty,
				image: e.item.image || e.item.imageUrl,
				category: e.item.category,
				subCategory: e.item.subCategory,
				isAlcohol: e.item.isAlcohol,
				storeId: resolvedMenuStoreId || event.storeId || "",
				storeName,
				ingredients: e.item.ingredients,
				allowIngredientRemoval: e.item.allowIngredientRemoval,
				removedIngredients: e.removedIngredients
			}));
			const cleanName = customerName.trim() || currentUser?.name || "Guest";
			const preorderedItemsSummary = cartEntries.map((e) => `${e.qty}x ${e.item.name}`).join(", ");
			if (paymentMethod === "PayAt") {
				const payRands = externalAmount > 0 ? externalAmount : totalAmount;
				if (payRands < 5) {
					setErrorMessage(`Pay@ Gateway requires at least R5.00. Remaining total is R${payRands.toFixed(2)} — use Wallet for orders under R5.00.`);
					setIsSubmitting(false);
					return;
				}
				const orderNumber = `FOOD-${Date.now().toString().slice(-8)}`;
				const originBase = typeof window !== "undefined" && window.location?.origin && /^https:\/\/.+/i.test(window.location.origin) ? window.location.origin : "";
				const amountInCents = Math.round(payRands * 100);
				const successUrl = originBase ? `${originBase}/checkout/success?type=food_preorder&ref=${encodeURIComponent(orderNumber)}&amount=${amountInCents}` : void 0;
				const failureUrl = originBase ? `${originBase}/checkout/failed?type=food_preorder&ref=${encodeURIComponent(orderNumber)}&amount=${amountInCents}` : void 0;
				try {
					const res = await safeApiFetch("/api/create-payment", {
						method: "POST",
						headers: { "Content-Type": "application/json" },
						body: JSON.stringify({
							amount: payRands,
							amountInRands: payRands,
							userId: currentUser?.id && currentUser.id !== "guest_user" ? currentUser.id : void 0,
							orderId: orderNumber,
							orderNumber,
							description: `Event Food Pre-Order (${storeName})`,
							customerId: currentUser?.id && currentUser.id !== "guest_user" ? currentUser.id : void 0,
							customerName: cleanName,
							customerPhone: cleanPhone,
							customerEmail: currentUser?.email || void 0,
							successUrl,
							failureUrl,
							cancelUrl: failureUrl ? `${failureUrl}&cancelled=1` : void 0
						})
					});
					const data = await res.json().catch(() => ({}));
					const checkoutUrl = String(data?.checkout_url || data?.paymentUrl || "");
					if (!res.ok || !data.success || !isSafeHttpsPaymentUrl(checkoutUrl)) throw new Error(data?.error || `Pay@ server returned HTTP ${res.status}`);
					const paymentKey = String(data.paymentKey || data.sessionId || "");
					const resolvedMode = data.environment === "staging" ? "sandbox" : "live";
					const resolvedRef = String(data.merchantReference || data.reference || orderNumber);
					try {
						localStorage.setItem("ub_pending_payat_order", JSON.stringify({
							orderType: "food_preorder",
							orderDocId: resolvedRef,
							orderNumber: resolvedRef,
							paymentKey,
							sessionId: paymentKey,
							accountNumber: data.accountNumber,
							expiresAt: data.expiresAt,
							totalRands: payRands,
							mode: resolvedMode,
							paymentUrl: checkoutUrl,
							eventId: event.id,
							eventTitle: event.title,
							eventDate: event.date,
							storeId: resolvedMenuStoreId || event.storeId || "",
							storeName,
							storeLocation: event.location || "Event Grounds",
							ticketId: userTicket?.id || "",
							customerId: currentUser?.id && currentUser.id !== "guest_user" ? currentUser.id : void 0,
							customerQrId: resolveCustomerQrId(currentUser?.id && currentUser.id !== "guest_user" ? currentUser.id : void 0, currentUser?.customerQrId) || void 0,
							customItems,
							cleanPhone,
							cleanName,
							walletDeduction,
							preorderedItemsSummary,
							timestamp: Date.now()
						}));
					} catch {}
					payAtOrderFinalizedRef.current = false;
					setPayAtResult({
						orderDocId: resolvedRef,
						orderNumber: resolvedRef,
						totalRands: payRands,
						paymentUrl: checkoutUrl,
						paymentKey,
						sessionId: paymentKey,
						attachToken: data.attachToken,
						accountNumber: data.accountNumber,
						expiresAt: data.expiresAt,
						mode: resolvedMode,
						customItems,
						cleanPhone,
						cleanName,
						walletDeduction,
						preorderedItemsSummary
					});
				} catch (payErr) {
					setErrorMessage(payErr?.message || "Could not initialize Pay@ Gateway checkout.");
					setIsSubmitting(false);
					return;
				}
				return;
			}
			await finalizePreOrderAfterPayment({
				customItems,
				cleanPhone,
				cleanName,
				method: "wallet",
				walletAmountToDeduct: totalAmount,
				preorderedItemsSummary
			});
		} catch (err) {
			setErrorMessage(err?.message || "Error completing event food pre-order.");
		} finally {
			setIsSubmitting(false);
		}
	};
	const filteredItems = eventItems.filter((i) => {
		const cat = (i.category || "").toLowerCase();
		if (categoryFilter === "food") return cat === "food";
		if (categoryFilter === "drink") return cat === "drink" || cat === "alcohol" || cat === "softdrink";
		return true;
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-3 sm:p-4 overflow-y-auto animate-in fade-in duration-200",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "w-full max-w-md bg-[#161616] text-white rounded-3xl border border-white/10 shadow-2xl overflow-hidden flex flex-col max-h-[92vh] my-auto",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-gradient-to-r from-purple-900 via-indigo-900 to-purple-950 p-4 flex items-center justify-between shrink-0 border-b border-purple-500/30",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "w-9 h-9 rounded-xl bg-purple-500/20 border border-purple-400/40 flex items-center justify-center",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Utensils, { className: "w-5 h-5 text-purple-300" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[9px] font-black uppercase bg-purple-500 text-black px-1.5 py-0.2 rounded",
								children: "MODE 2: EVENT FOOD"
							}), hasTicket ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-[9px] font-black uppercase bg-emerald-500 text-black px-1.5 py-0.2 rounded flex items-center gap-0.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LockOpen, { className: "w-2.5 h-2.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Unlocked" })]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-[9px] font-black uppercase bg-amber-500 text-black px-1.5 py-0.2 rounded flex items-center gap-0.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "w-2.5 h-2.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Ticket Required" })]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-sm font-black tracking-tight text-white mt-0.5",
							children: event.title
						})] })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onClose,
						className: "w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition cursor-pointer",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "p-4 overflow-y-auto space-y-4 flex-1 text-xs",
					children: successOrder ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-center py-6 space-y-4 animate-in zoom-in-95 duration-200",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "w-16 h-16 rounded-full bg-emerald-500 text-black flex items-center justify-center mx-auto shadow-xl shadow-emerald-500/20",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheckBig, { className: "w-10 h-10 stroke-[2.5]" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-[10px] font-black uppercase text-emerald-400 tracking-wider block",
									children: ["PRE-ORDER CONFIRMED FOR ", event.date]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "text-xl font-black text-white mt-1",
									children: "Event Food Pre-Order Paid!"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-gray-300 mt-1 max-w-xs mx-auto",
									children: [
										"Your food & drinks pre-order is attached to your ticket ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
											"(",
											userTicket?.bandCode || userTicket?.id,
											")"
										] }),
										" for ",
										event.title,
										"."
									]
								})
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-[#1F1F1F] p-3.5 rounded-2xl border border-emerald-500/40 text-left space-y-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between font-bold",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-gray-400",
											children: "Order Ref:"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[#FACC15] font-mono",
											children: successOrder.orderNumber
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between font-bold",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-gray-400",
											children: "Event Date:"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-white",
											children: event.date
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between font-bold",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-gray-400",
											children: "Items Pre-Ordered:"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-emerald-400 font-mono",
											children: [successOrder.totalQuantity, " items"]
										})]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: onClose,
								className: "w-full py-3 bg-[#FACC15] hover:bg-yellow-400 text-black font-black text-xs rounded-xl shadow-lg transition cursor-pointer",
								children: "Done / View My Tickets"
							})
						]
					}) : !hasTicket ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-[#1F1F1F] border-2 border-amber-500/40 rounded-3xl p-5 text-center space-y-4 my-auto",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "w-16 h-16 rounded-2xl bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center mx-auto shadow-lg",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "w-8 h-8 stroke-[2.5]" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[10px] font-black uppercase text-amber-400 tracking-wider block mb-1",
									children: waitingTicket ? "PAYMENT APPROVAL REQUIRED" : "TICKET REQUIRED TO PRE-ORDER EVENT FOOD"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "text-lg font-black text-white leading-tight",
									children: waitingTicket ? "Ticket Payment Pending Approval 🔒" : "Event Food Menu Locked 🔒"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-gray-300 mt-2 leading-relaxed",
									children: waitingTicket ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
										"Your ticket ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: waitingTicket.bandCode || waitingTicket.id }),
										" is currently ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "WAITING FOR PAYMENT" }),
										" approval. Once approved (PAID), event food pre-orders unlock automatically!"
									] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
										"To pre-order food & drinks for ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
											"\"",
											event.title,
											"\""
										] }),
										" on ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: event.date }),
										", you must purchase a PAID Event Ticket first."
									] })
								})
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-black/60 p-3 rounded-2xl border border-white/10 text-left space-y-1.5 text-[11px] text-gray-300",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-start gap-2 text-amber-300 font-bold",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-4 h-4 shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Rule: Paid Ticket = Key to unlock event food menu." })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[10px] text-gray-400 pl-6",
									children: waitingTicket ? "Complete your PayShap bank payment and wait for admin/promoter verification to mark your ticket as PAID." : "Once your ticket payment is approved, the event food & drink menu unlocks automatically so you can pre-order for event day!"
								})]
							}),
							waitingTicket ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: onClose,
								className: "w-full py-3.5 px-4 bg-white/10 hover:bg-white/20 text-white font-extrabold text-xs rounded-2xl transition cursor-pointer",
								children: "Close & Wait for Approval"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: handleBuyTicketFirst,
								className: "w-full py-3.5 px-4 bg-[#FACC15] hover:bg-yellow-400 active:scale-95 text-black font-extrabold text-xs rounded-2xl shadow-xl transition flex items-center justify-center gap-2 cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ticket, { className: "w-4 h-4 stroke-[2.5]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
									"Buy Ticket for ",
									event.title,
									" First 🎟️"
								] })]
							})
						]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-emerald-950/60 border border-emerald-500/40 rounded-2xl p-3 flex items-center justify-between text-emerald-300",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LockOpen, { className: "w-4 h-4 text-emerald-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-extrabold text-white text-[11px]",
									children: "Event Ticket Verified 🎟️"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-[10px] text-emerald-300/80",
									children: [
										"Ticket #",
										userTicket?.bandCode || userTicket?.id,
										" unlocks event pre-orders."
									]
								})] })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[10px] font-black uppercase bg-emerald-500 text-black px-2 py-0.5 rounded-full",
								children: "UNLOCKED"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-xs font-black text-gray-400 uppercase tracking-wider",
								children: [
									"Select Event Food (",
									event.date,
									")"
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex gap-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setCategoryFilter("all"),
										className: `text-[10px] font-extrabold px-2.5 py-1 rounded-lg transition cursor-pointer ${categoryFilter === "all" ? "bg-[#FACC15] text-black" : "bg-white/5 text-gray-400"}`,
										children: "All"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setCategoryFilter("food"),
										className: `text-[10px] font-extrabold px-2.5 py-1 rounded-lg transition cursor-pointer ${categoryFilter === "food" ? "bg-[#FACC15] text-black" : "bg-white/5 text-gray-400"}`,
										children: "Food"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setCategoryFilter("drink"),
										className: `text-[10px] font-extrabold px-2.5 py-1 rounded-lg transition cursor-pointer ${categoryFilter === "drink" ? "bg-[#FACC15] text-black" : "bg-white/5 text-gray-400"}`,
										children: "Drinks"
									})
								]
							})]
						}),
						itemsLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "p-8 text-center text-gray-400 text-xs",
							children: "Loading event food menu..."
						}) : filteredItems.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "p-6 text-center text-gray-400 bg-[#1F1F1F] rounded-2xl border border-white/5",
							children: "No items found for this category."
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-2.5",
							children: filteredItems.map((item) => {
								const priceNum = typeof item.price === "number" ? item.price : parseFloat(String(item.price).replace(/[^0-9.]/g, "")) || 0;
								const inCart = eventCart[item.id];
								const inCartQty = inCart ? inCart.qty : 0;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-[#1C1C1C] rounded-2xl p-3 border border-white/10 flex items-center justify-between gap-3 shadow-sm",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
											src: item.image || item.imageUrl || "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=400&q=80",
											alt: item.name,
											className: "w-12 h-12 rounded-xl object-cover shrink-0 border border-white/10"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "min-w-0 flex-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
												className: "text-xs font-black text-white truncate",
												children: item.name
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-[#FACC15] font-extrabold text-xs",
												children: ["R", priceNum.toFixed(2)]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-1.5 shrink-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												onClick: () => setSelectedCustomizingEventItem(item),
												className: "py-1.5 px-2 bg-amber-400 hover:bg-yellow-400 text-black font-black text-[10px] rounded-xl transition cursor-pointer flex items-center gap-1 shadow-xs",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Utensils, { className: "w-3 h-3 text-black" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "🚫 Exclude" })]
											}), inCartQty > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-1 bg-[#0D47A1] text-white rounded-xl p-1",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														type: "button",
														onClick: () => updateEventCartQty(item.id, inCartQty - 1),
														className: "w-6 h-6 rounded-lg bg-white/20 flex items-center justify-center font-bold text-xs",
														children: "-"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-xs font-black px-1",
														children: inCartQty
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														type: "button",
														onClick: () => updateEventCartQty(item.id, inCartQty + 1),
														className: "w-6 h-6 rounded-lg bg-white/20 flex items-center justify-center font-bold text-xs",
														children: "+"
													})
												]
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												onClick: () => addToEventCart(item),
												className: "py-1.5 px-2.5 bg-[#D32F2F] hover:bg-red-700 text-white font-black text-xs rounded-xl transition cursor-pointer shadow-sm flex items-center gap-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-3.5 h-3.5 stroke-[3]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Add" })]
											})]
										})
									]
								}, item.id);
							})
						}),
						totalQty > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							onSubmit: handlePreOrderCheckout,
							className: "bg-[#1C1C1C] rounded-2xl p-3.5 border border-purple-500/40 space-y-3 pt-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between text-xs font-black border-b border-white/10 pb-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-[#FACC15] flex items-center gap-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShoppingBag, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
											"Pre-Order Summary (",
											totalQty,
											")"
										] })]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-base text-white font-black",
										children: ["R", totalAmount.toFixed(2)]
									})]
								}),
								cartEntries.some((e) => e.item.ingredients && e.item.ingredients.length > 0 || e.item.allowIngredientRemoval) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-[#141414] border border-[#FACC15]/30 rounded-xl p-3 space-y-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-[11px] font-black text-[#FACC15] flex items-center gap-1.5 uppercase",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Utensils, { className: "w-3 h-3 text-[#FACC15]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Customize Meal Ingredients" })]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[9px] text-gray-400",
											children: "Tap to cancel unwanted items"
										})]
									}), cartEntries.filter((e) => e.item.ingredients && e.item.ingredients.length > 0 || e.item.allowIngredientRemoval).map((entry) => {
										const allIngs = entry.item.ingredients && entry.item.ingredients.length > 0 ? entry.item.ingredients : [
											"rice",
											"chicken",
											"achaar",
											"salad"
										];
										const removed = entry.removedIngredients || [];
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "bg-black/60 rounded-lg p-2 border border-white/5 space-y-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center justify-between text-[11px] font-bold text-white",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: entry.item.name }), removed.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "text-[9px] font-bold text-rose-400",
													children: ["No ", removed.join(", ")]
												}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[9px] text-emerald-400 font-bold",
													children: "✓ Standard"
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "flex flex-wrap gap-1",
												children: allIngs.map((ing) => {
													const isRemoved = removed.some((r) => r.toLowerCase() === ing.toLowerCase());
													return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
														type: "button",
														onClick: () => {
															const nextRemoved = isRemoved ? removed.filter((r) => r.toLowerCase() !== ing.toLowerCase()) : [...removed, ing];
															setEventCart((prev) => ({
																...prev,
																[entry.item.id]: {
																	...prev[entry.item.id],
																	removedIngredients: nextRemoved
																}
															}));
														},
														className: `py-1 px-2 rounded-lg text-[10px] font-black transition flex items-center gap-1 cursor-pointer select-none active:scale-95 ${isRemoved ? "bg-rose-950/80 border border-rose-500 text-rose-300 line-through" : "bg-zinc-800 border border-white/10 text-white"}`,
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: ing.charAt(0).toUpperCase() + ing.slice(1) }), isRemoved ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-[8px] font-black bg-rose-600 text-white px-1 py-0.2 rounded no-underline",
															children: "CANCELED"
														}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-[8px] text-emerald-400 font-bold",
															children: "✓"
														})]
													}, ing);
												})
											})]
										}, entry.item.id);
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "text-[10px] text-gray-400 font-bold block",
											children: "Select Payment Method:"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "grid grid-cols-2 gap-1.5",
											children: ["PayAt", "Wallet"].map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												onClick: () => setPaymentMethod(m),
												className: `py-1.5 px-2 rounded-xl text-[11px] font-black border transition cursor-pointer text-left ${paymentMethod === m ? "bg-purple-600 text-white border-purple-400 shadow" : "bg-white/5 text-gray-300 border-white/10"}`,
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: m === "PayAt" ? "Pay with Pay@ Gateway" : "Wallet" }), m === "Wallet" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "text-[9px] font-normal opacity-80",
													children: [
														"R",
														currentWalletBalance.toFixed(2),
														" available"
													]
												})]
											}, m))
										}),
										paymentMethod !== "Wallet" && currentWalletBalance > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "bg-purple-950/60 border border-purple-500/30 rounded-xl p-2.5 space-y-1 text-[11px]",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
												className: "flex items-center gap-2 font-bold text-white cursor-pointer",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													type: "checkbox",
													checked: useWalletBalance,
													onChange: (e) => setUseWalletBalance(e.target.checked),
													className: "w-4 h-4 accent-purple-500 rounded cursor-pointer"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
													"Wallet + ",
													paymentMethod,
													" (Split Payment)"
												] })]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text-[10px] text-purple-200 pl-6 leading-tight",
												children: [
													"Uses ",
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: ["R", walletDeduction.toFixed(2)] }),
													" from your wallet + pays ",
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: ["R", externalAmount.toFixed(2)] }),
													" via ",
													paymentMethod,
													"."
												]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "bg-black/50 border border-white/10 rounded-xl p-2.5 text-[11px] space-y-1",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex justify-between text-gray-300",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Items Subtotal + Fee:" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "font-bold text-white",
														children: ["R", totalAmount.toFixed(2)]
													})]
												}),
												walletDeduction > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex justify-between text-emerald-400 font-bold",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Deducted from Wallet:" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["-R", walletDeduction.toFixed(2)] })]
												}),
												externalAmount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex justify-between text-purple-300 font-bold border-t border-white/10 pt-1",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
														"To Pay via ",
														paymentMethod,
														":"
													] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["R", externalAmount.toFixed(2)] })]
												})
											]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-2 gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "text-[10px] text-gray-400 font-bold block mb-1",
										children: "Phone Number *"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "tel",
										required: true,
										value: customerPhone,
										onChange: (e) => setCustomerPhone(e.target.value),
										placeholder: "071 234 5678",
										className: "w-full bg-black/60 border border-white/20 rounded-xl px-2.5 py-1.5 text-xs text-white font-bold focus:outline-none focus:border-purple-400"
									})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "text-[10px] text-gray-400 font-bold block mb-1",
										children: "Customer Name"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										value: customerName,
										onChange: (e) => setCustomerName(e.target.value),
										placeholder: "Name",
										className: "w-full bg-black/60 border border-white/20 rounded-xl px-2.5 py-1.5 text-xs text-white font-bold focus:outline-none focus:border-purple-400"
									})] })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "submit",
									disabled: isSubmitting,
									className: "w-full py-3 bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-700 hover:brightness-110 active:scale-95 text-white font-black text-xs rounded-xl shadow-xl transition cursor-pointer disabled:opacity-50 flex items-center justify-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CreditCard, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isSubmitting ? paymentMethod === "PayAt" ? "Creating secure payment..." : "Processing Pre-Order..." : walletDeduction > 0 && externalAmount > 0 ? `Pay R${totalAmount.toFixed(2)} (R${walletDeduction.toFixed(2)} Wallet + R${externalAmount.toFixed(2)} via ${paymentMethod})` : `Pay R${totalAmount.toFixed(2)} for ${event.date}` })]
								})
							]
						}),
						errorMessage && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-3 rounded-xl bg-rose-950/80 border border-rose-500/40 text-rose-200 text-xs flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "w-4 h-4 text-rose-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: errorMessage })]
						})
					] })
				})]
			}),
			selectedCustomizingEventItem && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MealCustomizerModal, {
				item: selectedCustomizingEventItem,
				storeId: event.storeId || "",
				storeName,
				isOpen: Boolean(selectedCustomizingEventItem),
				onClose: () => setSelectedCustomizingEventItem(null),
				onAddToCart: (item, qty, customization) => {
					setEventCart((prev) => ({
						...prev,
						[item.id]: {
							item,
							qty: (prev[item.id]?.qty || 0) + qty,
							removedIngredients: customization.removedIngredients
						}
					}));
				}
			}),
			payAtResult && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PayAtWebViewModal, {
				isOpen: true,
				orderType: "food_preorder",
				orderDocId: payAtResult.orderDocId,
				orderNumber: payAtResult.orderNumber,
				totalRands: payAtResult.totalRands,
				paymentUrl: payAtResult.paymentUrl,
				paymentKey: payAtResult.paymentKey,
				sessionId: payAtResult.sessionId,
				attachToken: payAtResult.attachToken,
				accountNumber: payAtResult.accountNumber,
				expiresAt: payAtResult.expiresAt,
				mode: payAtResult.mode,
				eventTitle: event.title,
				ticketTier: payAtResult.preorderedItemsSummary,
				attendeeName: payAtResult.cleanName,
				paidItems: payAtResult.customItems.map((ci) => ({
					name: ci.name,
					quantity: ci.quantity || 1,
					price: ci.price * (ci.quantity || 1),
					details: ci.removedIngredients?.length ? `No ${ci.removedIngredients.join(", ")}` : void 0
				})),
				successHeading: "Pre-Order Confirmed!",
				successActionLabel: "View Pre-Order Receipt",
				onPaymentSuccess: async () => {
					if (payAtOrderFinalizedRef.current) return;
					payAtOrderFinalizedRef.current = true;
					const createdOrder = await finalizePreOrderAfterPayment({
						customItems: payAtResult.customItems,
						cleanPhone: payAtResult.cleanPhone,
						cleanName: payAtResult.cleanName,
						method: "payat",
						walletAmountToDeduct: payAtResult.walletDeduction,
						preorderedItemsSummary: payAtResult.preorderedItemsSummary
					});
					if (createdOrder) {
						try {
							localStorage.removeItem("ub_pending_payat_order");
						} catch {}
						return {
							collectionCode: createdOrder.collectionCode,
							orderNumber: createdOrder.orderNumber
						};
					} else payAtOrderFinalizedRef.current = false;
				},
				onViewTicket: () => setPayAtResult(null),
				onClose: () => setPayAtResult(null)
			})
		]
	});
};
export { EventFoodPreOrderModal };
