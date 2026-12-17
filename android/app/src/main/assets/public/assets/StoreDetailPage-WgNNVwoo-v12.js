import { r as __toESM } from "./rolldown-runtime-SbdDWaPq-v12.js";
import { A as Search, At as Copy, B as Phone, Bt as CircleCheck, C as ShoppingBag, E as ShieldAlert, Ft as Clock, G as PackageCheck, Gt as ChevronLeft, H as PenLine, Ht as CircleAlert, L as QrCode, P as RefreshCw, Q as MapPin, R as Plus, W as Package, Xt as Calendar, _ as Trash2, a as WifiOff, c as Utensils, d as UserCheck, f as Upload, ft as Image, h as TrendingUp, i as Wifi, l as Users, m as TriangleAlert, n as X, on as ArrowRight, p as Truck, qt as Check, rt as Lock, tn as Bell, u as User, un as require_react, v as Ticket, x as Sparkles } from "./vendor-icons-O6RP-fHD-v12.js";
import { Cn as query, E as getUserOwnedStoreIds, Ft as safeApiFetch, Kt as getUserAge, Ln as where, N as isEventExpired, Nt as isSafeHttpsPaymentUrl, On as serverTimestamp, P as isSameDay, Qt as getDeliveryOptionLabel, S as doesUserOwnReservation, Sn as onSnapshot, Tn as runTransaction, U as resolveCustomerQrId, an as collection, b as confetti_module_default, cn as db, en as resolveStoreDeliveryPricing, h as fileToBase64, j as getDefaultFutureEventDate, k as isUserVerifiedAdminSession, kn as setDoc, ln as deleteDoc, mn as getDoc, n as useApp, pt as getEventTicketStats, qt as isAlcoholItem, rt as ensurePhotosPermission, un as doc, vn as increment, x as doesUserOwnMallOrder } from "./index-B7GAm4hK-v12.js";
import { t as searchCustomerByIdOrPhone } from "./customerDirectory-C4LYbX0F-v12.js";
import { t as PayAtWebViewModal } from "./PayAtWebViewModal-Bzk1onSU-v12.js";
import { t as require_jsx_runtime } from "./vendor-react-BIa8ob-y-v12.js";
import { t as StoreCartDrawer } from "./StoreCartDrawer-CuWTTpnH-v12.js";
import { t as MallOrderSuccessModal } from "./MallOrderSuccessModal-CpjdcfxL-v12.js";
import { t as VendorOrderPickupModal } from "./VendorOrderPickupModal-DDp5xe_2-v12.js";
import { t as DatePickerInput } from "./DatePickerInput-BG3OklKx-v12.js";
import { t as MealCustomizerModal } from "./MealCustomizerModal-DB_mDg-b-v12.js";
import { t as EventQrShareCard } from "./EventQrShareCard-Ckiasd8N-v12.js";
// src/components/modals/FoodReserveModal.tsx
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var FoodReserveModal = ({ item, store, onClose, onSuccess }) => {
	const { currentUser, topUpWallet, navigateTo } = useApp();
	const [quantity, setQuantity] = (0, import_react.useState)(1);
	const [reserveForOther, setReserveForOther] = (0, import_react.useState)(false);
	const [otherPersonIdInput, setOtherPersonIdInput] = (0, import_react.useState)("");
	const [isSearchingRecipient, setIsSearchingRecipient] = (0, import_react.useState)(false);
	const [recipientError, setRecipientError] = (0, import_react.useState)(null);
	const [recipientProfile, setRecipientProfile] = (0, import_react.useState)(null);
	const [showRecipientConfirmModal, setShowRecipientConfirmModal] = (0, import_react.useState)(false);
	const [confirmedRecipient, setConfirmedRecipient] = (0, import_react.useState)(null);
	const [paymentMethod, setPaymentMethod] = (0, import_react.useState)("payat");
	const [isProcessingOrder, setIsProcessingOrder] = (0, import_react.useState)(false);
	const [completedOrder, setCompletedOrder] = (0, import_react.useState)(null);
	const [copiedId, setCopiedId] = (0, import_react.useState)(false);
	const [removedIngredients, setRemovedIngredients] = (0, import_react.useState)([]);
	const [reservationError, setReservationError] = (0, import_react.useState)(null);
	const [payAtResult, setPayAtResult] = (0, import_react.useState)(null);
	const payAtReserveFinalizedRef = import_react.useRef(false);
	const rawPrice = typeof item.price === "string" ? parseFloat(item.price.replace(/[^\d.]/g, "")) : item.price;
	const unitPrice = isNaN(rawPrice) ? 50 : rawPrice;
	const totalPrice = unitPrice * quantity;
	const currentCustomerId = currentUser.idNumber || currentUser.id || "";
	const handleVerifyRecipient = async () => {
		if (!currentUser?.isRegistered || !currentCustomerId || currentCustomerId === "guest_user") {
			setRecipientError("Please sign in with your registered account to look up a recipient.");
			return;
		}
		if (!otherPersonIdInput.trim()) {
			setRecipientError("Please enter the ID Number, Phone, or Customer ID of the recipient");
			return;
		}
		setIsSearchingRecipient(true);
		setRecipientError(null);
		try {
			const found = await searchCustomerByIdOrPhone(otherPersonIdInput.trim());
			if (!found) {
				setRecipientError(`No registered customer found matching "${otherPersonIdInput}". Please check the ID number or phone number.`);
				return;
			}
			setRecipientProfile(found);
			setShowRecipientConfirmModal(true);
		} catch (err) {
			setRecipientError(err?.message || "Error searching customer directory");
		} finally {
			setIsSearchingRecipient(false);
		}
	};
	const handleConfirmRecipient = () => {
		if (recipientProfile) {
			setConfirmedRecipient(recipientProfile);
			setShowRecipientConfirmModal(false);
			setRecipientError(null);
		}
	};
	const finalizeReservationAfterPayment = async (reservationPayload, txPayload, debitWallet) => {
		const resRef = doc(db, "reservations", reservationPayload.id);
		await setDoc(resRef, {
			...reservationPayload,
			paidAt: serverTimestamp()
		});
		if (debitWallet) await topUpWallet(-totalPrice, `Food Reservation (${store.name})`);
		try {
			const txRef = doc(collection(db, "transactions"));
			await setDoc(txRef, {
				...txPayload,
				timestamp: serverTimestamp(),
				createdAt: (/* @__PURE__ */ new Date()).toISOString()
			});
			const existingTx = JSON.parse(localStorage.getItem("ub_spending_history") || "[]");
			existingTx.unshift({
				id: txRef.id,
				userId: currentUser.id,
				date: (/* @__PURE__ */ new Date()).toISOString(),
				type: txPayload.type,
				description: txPayload.description,
				amount: txPayload.amount,
				paymentMethod: txPayload.paymentMethod,
				status: "Paid",
				storeName: store.name,
				reference: reservationPayload.collectionCode
			});
			localStorage.setItem("ub_spending_history", JSON.stringify(existingTx));
		} catch (e) {
			console.warn("Transaction log error:", e);
		}
		try {
			confetti_module_default({
				particleCount: 60,
				spread: 70,
				origin: { y: .6 }
			});
		} catch {}
		setCompletedOrder(reservationPayload);
		onSuccess?.();
	};
	const handleCompleteReservation = async () => {
		setReservationError(null);
		if (!currentCustomerId || currentCustomerId === "guest_user") {
			setReservationError("Please sign in with your registered account before making a reservation.");
			return;
		}
		if (reserveForOther && !confirmedRecipient) {
			setRecipientError("Please verify and confirm the person you are reserving for before proceeding.");
			return;
		}
		if (paymentMethod === "wallet" && currentUser.walletBalance < totalPrice) {
			setReservationError(`Insufficient wallet balance (R${currentUser.walletBalance.toFixed(2)}). Please top up or select Pay@ Gateway.`);
			return;
		}
		if (paymentMethod === "payat" && totalPrice < 5) {
			setReservationError(`Pay@ Gateway requires at least R5.00 (currently R${totalPrice.toFixed(2)}). Use Wallet for items under R5.00.`);
			return;
		}
		setIsProcessingOrder(true);
		try {
			const resRef = doc(collection(db, "reservations"));
			const activeCustomerId = reserveForOther && confirmedRecipient ? confirmedRecipient.idNumber : currentCustomerId;
			const activeCustomerName = reserveForOther && confirmedRecipient ? confirmedRecipient.fullName : currentUser.fullName || currentUser.name;
			const activeCustomerPhoto = reserveForOther && confirmedRecipient ? confirmedRecipient.photo : currentUser.photo;
			const collectionCode = `UB-${Math.floor(1e5 + Math.random() * 9e5)}`;
			const reservationPayload = {
				id: resRef.id,
				walletId: currentUser.id,
				storeId: store.id,
				storeName: store.name,
				itemId: item.id,
				itemName: item.name,
				price: unitPrice,
				quantity,
				total: totalPrice,
				category: item.category || "food",
				subCategory: item.subCategory || "soft",
				isAlcohol: Boolean(item.isAlcohol),
				ingredients: item.ingredients || [],
				allowIngredientRemoval: item.allowIngredientRemoval,
				removedIngredients,
				status: "paid",
				paymentMethod: paymentMethod === "payat" ? "Pay@ Gateway" : "Wallet",
				customerId: activeCustomerId,
				customerName: activeCustomerName,
				customerPhoto: activeCustomerPhoto,
				reservedForOther: Boolean(reserveForOther),
				beneficiaryId: confirmedRecipient ? confirmedRecipient.id : currentUser.id,
				beneficiaryName: confirmedRecipient ? confirmedRecipient.fullName : currentUser.name,
				beneficiaryPhoto: confirmedRecipient ? confirmedRecipient.photo : currentUser.photo,
				collectionCode,
				customerQrId: resolveCustomerQrId(currentUser.id, currentUser.customerQrId) || void 0,
				collectionNote: "Show your Profile ONE QR or ID at the counter to collect"
			};
			const txPayload = {
				userId: currentUser.id,
				customerId: activeCustomerId,
				customerName: activeCustomerName,
				type: item.category === "drink" ? "drink" : "food",
				description: `Reserved ${quantity}x ${item.name} at ${store.name}`,
				amount: totalPrice,
				storeId: store.id,
				storeName: store.name,
				paymentMethod: paymentMethod === "payat" ? "Pay@ Gateway" : "Wallet",
				status: "Paid",
				reference: collectionCode
			};
			if (paymentMethod === "payat") {
				const orderNumber = `RES-${Date.now().toString().slice(-8)}`;
				const originBase = typeof window !== "undefined" && window.location?.origin && /^https:\/\/.+/i.test(window.location.origin) ? window.location.origin : "";
				const amountInCents = Math.round(totalPrice * 100);
				const successUrl = originBase ? `${originBase}/checkout/success?type=food_reservation&ref=${encodeURIComponent(orderNumber)}&amount=${amountInCents}` : void 0;
				const failureUrl = originBase ? `${originBase}/checkout/failed?type=food_reservation&ref=${encodeURIComponent(orderNumber)}&amount=${amountInCents}` : void 0;
				const res = await safeApiFetch("/api/create-payment", {
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({
						amount: totalPrice,
						amountInRands: totalPrice,
						userId: currentUser?.id && currentUser.id !== "guest_user" ? currentUser.id : void 0,
						orderId: orderNumber,
						orderNumber,
						description: `Food Reservation: ${quantity}x ${item.name} (${store.name})`,
						customerId: currentUser?.id && currentUser.id !== "guest_user" ? currentUser.id : void 0,
						customerName: activeCustomerName,
						customerPhone: currentUser.phone || void 0,
						customerEmail: currentUser.email || void 0,
						successUrl,
						failureUrl,
						cancelUrl: failureUrl ? `${failureUrl}&cancelled=1` : void 0
					})
				});
				const data = await res.json().catch(() => ({}));
				const checkoutUrl = String(data?.checkout_url || data?.paymentUrl || "");
				if (!res.ok || !data?.success || !isSafeHttpsPaymentUrl(checkoutUrl)) throw new Error(data?.error || `Pay@ server returned HTTP ${res.status}`);
				const paymentKey = String(data.paymentKey || data.sessionId || "");
				const resolvedRef = String(data.merchantReference || data.reference || orderNumber);
				const resolvedMode = data.environment === "staging" ? "sandbox" : "live";
				try {
					localStorage.setItem("ub_pending_payat_order", JSON.stringify({
						orderType: "food_reservation",
						orderDocId: resolvedRef,
						orderNumber: resolvedRef,
						paymentKey,
						sessionId: paymentKey,
						accountNumber: data.accountNumber,
						expiresAt: data.expiresAt,
						totalRands: totalPrice,
						mode: resolvedMode,
						paymentUrl: checkoutUrl,
						reservationPayload,
						txPayload,
						timestamp: Date.now()
					}));
				} catch {}
				payAtReserveFinalizedRef.current = false;
				setPayAtResult({
					orderDocId: resolvedRef,
					orderNumber: resolvedRef,
					totalRands: totalPrice,
					paymentUrl: checkoutUrl,
					paymentKey,
					sessionId: paymentKey,
					attachToken: data.attachToken,
					accountNumber: data.accountNumber,
					expiresAt: data.expiresAt,
					mode: resolvedMode,
					reservationPayload,
					txPayload
				});
				return;
			}
			await finalizeReservationAfterPayment(reservationPayload, txPayload, true);
		} catch (err) {
			setReservationError("Error creating reservation: " + (err?.message || "Unknown error"));
		} finally {
			setIsProcessingOrder(false);
		}
	};
	const handleCopyId = (idStr) => {
		navigator.clipboard.writeText(idStr);
		setCopiedId(true);
		setTimeout(() => setCopiedId(false), 2500);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md overflow-y-auto animate-in fade-in duration-200",
		children: [
			showRecipientConfirmModal && recipientProfile && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-black/90 backdrop-blur-lg animate-in zoom-in-95 duration-200",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-[#181818] border-2 border-[#FACC15] rounded-3xl w-full max-w-sm p-6 shadow-2xl text-center",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "w-20 h-20 rounded-full mx-auto mb-4 p-1 border-2 border-[#FACC15] relative shadow-lg bg-[#242424] flex items-center justify-center",
							children: [recipientProfile.photo ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: recipientProfile.photo,
								alt: recipientProfile.fullName,
								className: "w-full h-full object-cover rounded-full"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-2xl font-black text-[#FACC15]",
								children: (recipientProfile.fullName || "C").charAt(0).toUpperCase()
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "absolute -bottom-1 -right-1 bg-[#FACC15] text-black text-[10px] font-black px-2 py-0.5 rounded-full shadow",
								children: "MATCH"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[11px] font-black uppercase tracking-widest text-[#FACC15]",
							children: "Verified Recipient Profile"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-xl font-black text-white mt-1 mb-1",
							children: recipientProfile.fullName
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-[#111] border border-white/10 rounded-2xl p-3 my-4 space-y-1.5 text-xs text-left",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-gray-400",
										children: "ID Number:"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-white font-mono font-bold",
										children: recipientProfile.idNumber
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-gray-400",
										children: "Phone:"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-white font-bold",
										children: recipientProfile.phone
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-gray-400",
										children: "Customer ID:"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[#FACC15] font-bold",
										children: recipientProfile.id
									})]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm font-bold text-gray-200 mb-6",
							children: [
								"Confirm you want to reserve for ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[#FACC15]",
									children: recipientProfile.fullName
								}),
								"?"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setShowRecipientConfirmModal(false),
								className: "w-full py-3 rounded-2xl bg-white/10 hover:bg-white/15 text-gray-300 font-extrabold text-xs transition cursor-pointer",
								children: "No, Change"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: handleConfirmRecipient,
								className: "w-full py-3 rounded-2xl bg-[#FACC15] hover:bg-yellow-400 text-black font-black text-xs transition shadow-lg shadow-yellow-400/20 cursor-pointer",
								children: "Yes, Confirm"
							})]
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-[#141414] border border-white/10 rounded-3xl w-full max-w-md shadow-2xl overflow-hidden my-auto max-h-[94vh] flex flex-col",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-4 border-b border-white/10 flex items-center justify-between bg-[#1A1A1A]",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "w-9 h-9 rounded-xl bg-[#FACC15]/20 border border-[#FACC15]/40 text-[#FACC15] flex items-center justify-center",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Utensils, { className: "w-5 h-5" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-base font-black text-white leading-tight",
							children: completedOrder ? "Reservation Ticket" : "Food & Drinks Reservation"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] text-gray-400",
							children: store.name
						})] })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onClose,
						className: "w-8 h-8 rounded-full bg-white/5 hover:bg-white/15 text-gray-300 hover:text-white flex items-center justify-center transition cursor-pointer",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "p-4 sm:p-5 overflow-y-auto space-y-4 flex-1",
					children: completedOrder ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-4 text-center animate-in zoom-in-95 duration-200",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "w-14 h-14 rounded-full bg-emerald-500/20 border-2 border-emerald-500 text-emerald-400 flex items-center justify-center mx-auto",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-8 h-8" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-xl font-black text-white",
								children: "Reservation Confirmed!"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-gray-400 mt-0.5",
								children: ["Your order is registered at ", store.name]
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-gradient-to-b from-[#1E1E1E] to-[#161616] border-2 border-[#FACC15] rounded-2xl p-4 shadow-xl text-left space-y-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[10px] font-black uppercase tracking-wider text-[#FACC15]",
											children: "COLLECTION CUSTOMER ID"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "bg-emerald-950 text-emerald-400 border border-emerald-500/30 text-[10px] font-black px-2 py-0.5 rounded-full",
											children: "PAID • VALID"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between bg-black/60 p-3 rounded-xl border border-white/10",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[10px] text-gray-400 block font-semibold",
											children: "CUSTOMER ID NUMBER"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-lg font-mono font-black text-white tracking-wider",
											children: completedOrder.customerId
										})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => handleCopyId(completedOrder.customerId),
											className: "p-2 rounded-lg bg-white/10 hover:bg-white/20 text-[#FACC15] transition cursor-pointer",
											title: "Copy ID",
											children: copiedId ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-4 h-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "w-4 h-4" })
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "bg-[#FACC15]/10 border border-[#FACC15]/30 rounded-xl p-3 text-center",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs font-black text-[#FACC15]",
											children: "\"Use this ID to collect your food if you don't have QR or NFC\""
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-3 pt-1 border-t border-white/10",
										children: [completedOrder.customerPhoto ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
											src: completedOrder.customerPhoto,
											alt: completedOrder.customerName,
											className: "w-10 h-10 rounded-full object-cover border border-[#FACC15]"
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "w-10 h-10 rounded-full bg-[#FACC15]/20 border border-[#FACC15] flex items-center justify-center font-black text-sm text-[#FACC15] shrink-0",
											children: (completedOrder.customerName || "C").charAt(0).toUpperCase()
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[10px] text-gray-400 block",
											children: "Collect Person / Beneficiary"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-sm font-bold text-white",
											children: completedOrder.customerName
										})] })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "bg-black/40 border border-[#FACC15]/30 rounded-xl p-3 my-2 text-center space-y-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs font-bold text-white",
											children: "Added to your permanent Profile ONE QR."
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => {
												onClose();
												navigateTo("/profile");
											},
											className: "w-full min-h-[44px] py-2.5 px-3 rounded-xl bg-[#FACC15] text-black font-black text-xs cursor-pointer",
											children: "Show My ONE QR on Profile"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-center",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[11px] text-gray-400",
											children: "Order Reference:"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xs font-mono font-bold text-[#FACC15] ml-1.5",
											children: completedOrder.collectionCode
										})]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-2 gap-2.5 pt-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => {
										onClose();
										navigateTo("/reserved");
									},
									className: "w-full py-3 rounded-xl bg-[#262626] hover:bg-[#333] text-white font-bold text-xs transition cursor-pointer",
									children: "View All Reserved"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: onClose,
									className: "w-full py-3 rounded-xl bg-[#FACC15] hover:bg-yellow-400 text-black font-black text-xs transition cursor-pointer",
									children: "Done"
								})]
							})
						]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-[#1A1A1A] border border-white/10 rounded-2xl p-3.5 flex items-center gap-3.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "w-16 h-16 rounded-xl overflow-hidden bg-zinc-800 shrink-0",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
										src: item.imageUrl || item.image || "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=400&q=80",
										alt: item.name,
										className: "w-full h-full object-cover"
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex-1 min-w-0",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[10px] font-black uppercase text-[#FACC15] block",
											children: item.category || "Food"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
											className: "text-sm font-black text-white truncate",
											children: item.name
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between mt-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-xs font-bold text-gray-400",
												children: ["Unit: R", unitPrice.toFixed(0)]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-sm font-black text-[#FACC15]",
												children: ["Total: R", totalPrice.toFixed(0)]
											})]
										})
									]
								})]
							}),
							(() => {
								const mealIngredients = item.ingredients && item.ingredients.length > 0 ? item.ingredients : item.category === "food" ? [
									"rice",
									"chicken",
									"achaar",
									"salad"
								] : [];
								if (mealIngredients.length === 0) return null;
								const isCustomizable = item.allowIngredientRemoval !== false;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-[#1C1A14] border-2 border-[#FACC15]/40 rounded-2xl p-4 space-y-2.5 shadow-lg",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "w-7 h-7 rounded-lg bg-[#FACC15] text-black flex items-center justify-center font-black",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Utensils, { className: "w-4 h-4" })
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-xs font-black text-white block uppercase tracking-wide",
													children: "Meal Ingredients Customization"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[10px] text-gray-300",
													children: "Press any ingredient to cancel it from your meal before checking out"
												})] })]
											}), isCustomizable ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[10px] font-black uppercase text-black bg-[#FACC15] px-2 py-0.5 rounded-full shadow",
												children: "Tap to Cancel"
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[10px] text-gray-400",
												children: "Fixed recipe"
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "flex flex-wrap gap-2 pt-1",
											children: mealIngredients.map((ing) => {
												const isRemoved = removedIngredients.includes(ing.toLowerCase());
												return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													disabled: !isCustomizable,
													onClick: () => {
														setRemovedIngredients((prev) => prev.includes(ing.toLowerCase()) ? prev.filter((i) => i !== ing.toLowerCase()) : [...prev, ing.toLowerCase()]);
													},
													className: `px-3 py-2 rounded-xl text-xs font-black transition flex items-center gap-1.5 cursor-pointer active:scale-95 select-none ${isRemoved ? "bg-rose-950/80 border-2 border-rose-500 text-rose-200 line-through" : "bg-zinc-800/90 hover:bg-zinc-700 border-2 border-emerald-500/60 text-white"}`,
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: ing.charAt(0).toUpperCase() + ing.slice(1) }), isRemoved ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-[9px] bg-rose-600 text-white px-1.5 py-0.2 rounded font-black no-underline",
														children: "CANCELED"
													}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-[9px] font-black text-emerald-400",
														children: "✓ Keep"
													})]
												}, ing);
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-[11px] p-2.5 rounded-xl bg-black/60 border border-white/10 font-bold",
											children: removedIngredients.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-rose-400",
												children: [
													"🚫 Kitchen instruction: Do NOT include ",
													removedIngredients.map((i) => i.charAt(0).toUpperCase() + i.slice(1)).join(", "),
													"."
												]
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-emerald-400",
												children: [
													"✓ All standard ingredients (",
													mealIngredients.join(", "),
													") will be included."
												]
											})
										})
									]
								});
							})(),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between bg-[#1A1A1A] border border-white/10 rounded-2xl p-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs font-bold text-gray-300",
									children: "Quantity"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => setQuantity(Math.max(1, quantity - 1)),
											className: "w-8 h-8 rounded-lg bg-[#262626] hover:bg-[#333] text-white font-bold flex items-center justify-center transition cursor-pointer",
											children: "-"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-sm font-black text-white w-6 text-center",
											children: quantity
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => setQuantity(quantity + 1),
											className: "w-8 h-8 rounded-lg bg-[#262626] hover:bg-[#333] text-white font-bold flex items-center justify-center transition cursor-pointer",
											children: "+"
										})
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-[#1A1A1A] border border-white/10 rounded-2xl p-4 space-y-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(User, { className: "w-4 h-4 text-[#FACC15]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xs font-black text-white block",
											children: "Reserve for someone else"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[10px] text-gray-400",
											children: "Transfer collection authorization to another person"
										})] })]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "relative inline-flex items-center cursor-pointer",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "checkbox",
											checked: reserveForOther,
											onChange: (e) => {
												setReserveForOther(e.target.checked);
												if (!e.target.checked) setConfirmedRecipient(null);
											},
											className: "sr-only peer"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "w-11 h-6 bg-zinc-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#FACC15]" })]
									})]
								}), !reserveForOther ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-[#121212] border border-white/5 rounded-xl p-3 space-y-1",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[10px] uppercase font-bold text-gray-400 block",
											children: "Your Unique Customer ID"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-sm font-mono font-bold text-white tracking-wider",
												children: currentCustomerId
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[10px] text-emerald-400 font-bold bg-emerald-950/60 px-2 py-0.5 rounded-full border border-emerald-500/30",
												children: "Auto-Assigned"
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[10px] text-gray-400 italic pt-1 border-t border-white/5",
											children: "\"Use this ID to collect your food if you don't have QR or NFC\""
										})
									]
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-3 pt-2 border-t border-white/10 animate-in fade-in duration-200",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "block text-[11px] font-black text-gray-300 uppercase tracking-wider mb-1.5",
											children: "Enter ID of person you are reserving for *"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "text",
												value: otherPersonIdInput,
												onChange: (e) => setOtherPersonIdInput(e.target.value),
												placeholder: "e.g. 9901015000087 or 0821234567",
												className: "flex-1 bg-[#121212] border border-white/15 rounded-xl px-3.5 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-[#FACC15] text-xs font-semibold"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												onClick: handleVerifyRecipient,
												disabled: isSearchingRecipient,
												className: "bg-[#FACC15] hover:bg-yellow-400 text-black font-black px-3.5 py-2.5 rounded-xl text-xs flex items-center gap-1 transition cursor-pointer disabled:opacity-50",
												children: [isSearchingRecipient ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "w-3.5 h-3.5 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-3.5 h-3.5 stroke-[2.5]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Verify" })]
											})]
										})] }),
										recipientError && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "p-2.5 rounded-xl bg-red-950/60 border border-red-500/40 text-red-200 text-xs flex items-center gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "w-4 h-4 shrink-0 text-red-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: recipientError })]
										}),
										confirmedRecipient && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "bg-emerald-950/60 border border-emerald-500/40 rounded-xl p-3 flex items-center justify-between",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-2.5",
												children: [confirmedRecipient.photo ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
													src: confirmedRecipient.photo,
													alt: confirmedRecipient.fullName,
													className: "w-9 h-9 rounded-full object-cover border border-emerald-400"
												}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "w-9 h-9 rounded-full bg-emerald-500/20 border border-emerald-400 flex items-center justify-center text-xs font-black text-emerald-300 shrink-0",
													children: (confirmedRecipient.fullName || "C").charAt(0).toUpperCase()
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-[10px] uppercase font-bold text-emerald-400 block",
														children: "Confirmed Recipient"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-xs font-black text-white",
														children: confirmedRecipient.fullName
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "text-[10px] text-gray-400 block font-mono",
														children: ["ID: ", confirmedRecipient.idNumber]
													})
												] })]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => setConfirmedRecipient(null),
												className: "text-[10px] text-gray-400 hover:text-white underline cursor-pointer",
												children: "Change"
											})]
										})
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "pt-2 border-t border-white/10 space-y-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "grid grid-cols-2 gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => setPaymentMethod("payat"),
											className: `p-2.5 rounded-xl border text-left transition cursor-pointer ${paymentMethod === "payat" ? "bg-[#FACC15] text-black border-[#FACC15] shadow-md" : "bg-[#1A1A1A] text-gray-200 border-white/15 hover:bg-white/10"}`,
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-xs font-black",
												children: "Pay@ Gateway"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-[10px] opacity-80",
												children: "Card, EFT, QR"
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => setPaymentMethod("wallet"),
											className: `p-2.5 rounded-xl border text-left transition cursor-pointer ${paymentMethod === "wallet" ? "bg-[#FACC15] text-black border-[#FACC15] shadow-md" : "bg-[#1A1A1A] text-gray-200 border-white/15 hover:bg-white/10"}`,
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-xs font-black",
												children: "Wallet"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "text-[10px] opacity-80",
												children: ["R", currentUser.walletBalance.toFixed(2)]
											})]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between text-sm font-black",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-gray-300",
											children: "Total Due:"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-[#FACC15] text-lg",
											children: ["R", totalPrice.toFixed(2)]
										})]
									}),
									removedIngredients.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "bg-rose-950/60 border border-rose-500/50 rounded-xl p-2.5 text-xs text-rose-300 flex items-center justify-between",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "font-bold flex items-center gap-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "❌ Excluded from meal:" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
												className: "text-white",
												children: removedIngredients.map((i) => i.charAt(0).toUpperCase() + i.slice(1)).join(", ")
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[10px] text-[#FACC15] underline cursor-pointer",
											onClick: () => setRemovedIngredients([]),
											children: "Reset"
										})]
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "bg-emerald-950/40 border border-emerald-500/30 rounded-xl p-2 text-[11px] text-emerald-400 font-bold flex items-center gap-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Standard Recipe: All ingredients included." })]
									}),
									reservationError && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "p-2.5 rounded-xl bg-red-950/60 border border-red-500/40 text-red-200 text-xs flex items-center gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "w-4 h-4 shrink-0 text-red-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: reservationError })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: handleCompleteReservation,
										disabled: isProcessingOrder || reserveForOther && !confirmedRecipient,
										className: "w-full py-3.5 rounded-2xl bg-[#FACC15] hover:bg-yellow-400 active:scale-98 text-black font-black text-xs transition shadow-lg shadow-yellow-400/20 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50",
										children: isProcessingOrder ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "w-4 h-4 animate-spin" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: paymentMethod === "payat" ? "Creating secure payment..." : "Reserving Order..." })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: paymentMethod === "payat" ? `Pay R${totalPrice.toFixed(2)} via Pay@ Gateway` : `Pay R${totalPrice.toFixed(2)} with Wallet` }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "w-4 h-4 stroke-[3]" })] })
									})
								]
							})
						]
					})
				})]
			}),
			payAtResult && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PayAtWebViewModal, {
				isOpen: true,
				orderType: "food_reservation",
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
				eventTitle: store.name,
				ticketTier: `${quantity}x ${item.name}`,
				attendeeName: payAtResult.reservationPayload.customerName,
				paidItems: [{
					name: item.name,
					quantity,
					price: totalPrice
				}],
				collectionCode: payAtResult.reservationPayload?.collectionCode,
				successHeading: "Reservation Confirmed!",
				successActionLabel: "View Reservation Pass",
				onPaymentSuccess: async () => {
					if (payAtReserveFinalizedRef.current) return;
					payAtReserveFinalizedRef.current = true;
					await finalizeReservationAfterPayment(payAtResult.reservationPayload, payAtResult.txPayload, false);
					try {
						localStorage.removeItem("ub_pending_payat_order");
					} catch {}
				},
				onViewTicket: () => setPayAtResult(null),
				onClose: () => setPayAtResult(null)
			})
		]
	});
};
// src/components/mall/StoreOwnerMessagesModal.tsx
var StoreOwnerMessagesModal = ({ storeId, storeName, isOpen, onClose, onOpenScanner }) => {
	const { storeMessages, markStoreMessageRead, mallOrders, markOrderReady, currentUser, stores } = useApp();
	const [copiedPhone, setCopiedPhone] = import_react.useState(null);
	const [markingReadyId, setMarkingReadyId] = import_react.useState(null);
	if (!isOpen) return null;
	const roleLower = (currentUser?.role || "").toLowerCase();
	const isVerifiedAdmin = isUserVerifiedAdminSession(currentUser);
	const ownedStoreIds = getUserOwnedStoreIds(currentUser, stores);
	const targetStore = stores.find((s) => s.id === storeId);
	const uid = currentUser?.id && currentUser.id !== "guest_user" ? currentUser.id : "";
	const assignedToThisStore = Boolean(storeId && (currentUser?.assignedStoreId && currentUser.assignedStoreId === storeId || !currentUser?.assignedStoreId && currentUser?.assignedStoreName && storeName && currentUser.assignedStoreName === storeName));
	const ownsThisStore = Boolean(storeId && (ownedStoreIds.has(storeId) || uid && targetStore && (targetStore.ownerId === uid || targetStore.promoterId === uid)));
	const isManager = Boolean((roleLower === "manager" || roleLower === "store manager") && (assignedToThisStore || ownsThisStore));
	const isWorker = Boolean((roleLower === "worker" || roleLower === "staff" || roleLower === "shop worker") && (assignedToThisStore || ownsThisStore));
	const isOwner = Boolean(isVerifiedAdmin || ownsThisStore && !isManager && !isWorker || assignedToThisStore && (roleLower === "promoter" || roleLower === "event organiser" || roleLower === "organizer" || roleLower === "owner" || roleLower === "seller" || roleLower === "vendor"));
	const isAuthorizedForStore = isVerifiedAdmin || isOwner || isManager || isWorker;
	const canViewSales = isVerifiedAdmin || isOwner || isManager;
	const messages = isAuthorizedForStore ? storeMessages.filter((m) => storeId ? m.storeId ? m.storeId === storeId : Boolean(storeName) && m.storeName === storeName : isVerifiedAdmin) : [];
	const todayOrders = messages.filter((m) => m.type === "ORDER_TODAY");
	const storeOrdersList = isAuthorizedForStore ? mallOrders.filter((o) => (storeId ? o.storeId ? o.storeId === storeId : Boolean(storeName) && o.storeName === storeName : isVerifiedAdmin) && o.status !== "cancelled" && o.paymentStatus !== "WAITING FOR PAYMENT" && o.paymentStatus !== "PENDING_PAYMENT") : [];
	const todayDateStr = (/* @__PURE__ */ new Date()).toISOString().split("T")[0];
	const todayMallOrders = storeOrdersList.filter((o) => o.isTodayCollection || o.paidAt?.startsWith(todayDateStr));
	const todayTotalRevenue = todayMallOrders.reduce((sum, o) => sum + (o.total || 0), 0);
	todayMallOrders.reduce((sum, o) => sum + (o.totalQuantity || 0), 0);
	const todayCollectedCount = todayMallOrders.filter((o) => o.status === "collected" || o.status === "delivered").length;
	todayMallOrders.filter((o) => o.status !== "collected" && o.status !== "delivered").length;
	const handleCopyPhone = (phone) => {
		navigator.clipboard?.writeText(phone);
		setCopiedPhone(phone);
		setTimeout(() => setCopiedPhone(null), 2e3);
	};
	const handlePressOrderReady = async (orderId) => {
		if (!orderId || markingReadyId) return;
		setMarkingReadyId(orderId);
		try {
			await markOrderReady(orderId);
		} catch (e) {
			console.warn("Error marking order ready:", e);
		} finally {
			setMarkingReadyId(null);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4 animate-in fade-in duration-200",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-md bg-white text-black rounded-3xl overflow-hidden shadow-2xl border border-gray-100 flex flex-col max-h-[92vh]",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-[#0D47A1] text-white p-4 flex items-center justify-between shrink-0 shadow-md",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center relative",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, { className: "w-5 h-5 text-white" }), todayOrders.some((m) => !m.read) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "absolute -top-1 -right-1 w-3 h-3 bg-[#D32F2F] rounded-full border-2 border-[#0D47A1] animate-pulse" })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							className: "text-sm font-black tracking-tight leading-tight",
							children: [storeName, " Orders & Kitchen"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-[10px] text-blue-200",
							children: [
								isOwner ? "Store Owner Access" : isManager ? "Store Manager Access" : "Store Staff / Kitchen Access",
								" • ",
								messages.length,
								" Alerts"
							]
						})] })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onClose,
						className: "w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition cursor-pointer",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "p-4 overflow-y-auto space-y-3.5",
					children: !isAuthorizedForStore ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-8 text-center bg-red-50 border border-red-200 rounded-2xl space-y-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldAlert, { className: "w-8 h-8 text-red-600 mx-auto" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-black text-red-900",
								children: "Access Restricted"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-[11px] text-red-700",
								children: [
									"Only the assigned store owner, manager, or shop worker can view orders and customer details for ",
									storeName,
									"."
								]
							})
						]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						canViewSales ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-gradient-to-br from-gray-900 to-black text-white p-3.5 rounded-2xl border border-yellow-500/30 shadow-lg space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-xs font-black text-[#FACC15] flex items-center gap-1.5 uppercase tracking-wider",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrendingUp, { className: "w-4 h-4 text-[#FACC15]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Daily Sales Tracking (Owner & Manager)" })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[10px] bg-yellow-400/20 text-yellow-300 font-extrabold px-2 py-0.5 rounded-full border border-yellow-400/30",
									children: "Today"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-3 gap-2 pt-1 text-center",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "bg-white/5 p-2 rounded-xl border border-white/10",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[10px] text-gray-400 block font-medium",
											children: "Revenue"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-sm font-black text-[#FACC15]",
											children: ["R", todayTotalRevenue.toFixed(0)]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "bg-white/5 p-2 rounded-xl border border-white/10",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[10px] text-gray-400 block font-medium",
											children: "Orders"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-sm font-black text-white",
											children: todayMallOrders.length
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "bg-white/5 p-2 rounded-xl border border-white/10",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[10px] text-gray-400 block font-medium",
											children: "Collected"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-sm font-black text-emerald-400",
											children: todayCollectedCount
										})]
									})
								]
							})]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-gray-100 border border-gray-200 rounded-2xl p-2.5 text-xs text-gray-600 flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "w-4 h-4 text-gray-500 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-[11px] font-bold",
									children: ["Daily Sales Tracking: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Store Owner Only" })]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[10px] bg-gray-200 text-gray-600 px-2 py-0.5 rounded font-black",
								children: "Worker Mode"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-blue-50 border border-blue-200 rounded-2xl p-2.5 text-xs text-blue-900 flex items-start gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-4 h-4 text-[#0D47A1] shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-[11px] leading-snug",
								children: [
									"When an order is received, prepare the items. When finished, press ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "\"Order Ready\"" }),
									" so the customer receives their ready notification for pickup!"
								]
							})]
						}),
						messages.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-10 text-center text-gray-500 bg-gray-50 rounded-2xl border border-dashed border-gray-300 space-y-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShoppingBag, { className: "w-8 h-8 text-gray-400 mx-auto" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-bold text-gray-700",
									children: "No incoming orders yet"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[11px] text-gray-500 max-w-xs mx-auto",
									children: "Customer orders for this store will appear here in real-time."
								})
							]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-3",
							children: messages.map((msg, index) => {
								msg.type;
								msg.type;
								const linkedOrder = mallOrders.find((o) => o.id === msg.orderId || msg.title && msg.title.includes(o.orderNumber));
								const orderStatus = linkedOrder?.status || "new_order";
								const isNewOrder = orderStatus === "new_order" || !linkedOrder?.status && msg.type === "ORDER_TODAY";
								const isReady = orderStatus === "ready_for_pickup";
								const isDriverAssigned = orderStatus === "driver_assigned";
								const isCollectedByDriver = orderStatus === "collected_by_driver" || orderStatus === "out_for_delivery";
								const isDelivered = orderStatus === "delivered";
								const isCollected = orderStatus === "collected" || isDelivered;
								const isDelivery = linkedOrder?.collectionMethod === "DELIVERY";
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: `rounded-2xl p-3.5 border transition space-y-2.5 ${isDelivered ? "bg-emerald-50/80 border-emerald-300" : isCollectedByDriver ? "bg-blue-50/70 border-blue-300" : isDriverAssigned ? "bg-amber-50/70 border-amber-300" : isReady ? "bg-yellow-50/70 border-yellow-300" : "bg-red-50/60 border-red-200 shadow-sm"}`,
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-start justify-between gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-1.5 flex-wrap",
												children: [isDelivered ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "bg-emerald-600 text-white text-[9px] font-black px-2 py-0.5 rounded-full flex items-center gap-1",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-3 h-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "ORDER DELIVERED" })]
												}) : isCollectedByDriver ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "bg-blue-600 text-white text-[9px] font-black px-2 py-0.5 rounded-full flex items-center gap-1",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "🛵" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "COLLECTED BY DRIVER" })]
												}) : isDriverAssigned ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "bg-amber-600 text-white text-[9px] font-black px-2 py-0.5 rounded-full flex items-center gap-1",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "🛵" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["DRIVER ASSIGNED - ", linkedOrder?.deliveryDriverName || "Driver"] })]
												}) : isReady ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "bg-yellow-500 text-black text-[9px] font-black px-2 py-0.5 rounded-full flex items-center gap-1",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "w-3 h-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "READY FOR PICKUP" })]
												}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "bg-[#D32F2F] text-white text-[9px] font-black px-2 py-0.5 rounded-full animate-pulse flex items-center gap-1",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "🚨" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "NEW ORDER" })]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "text-[10px] text-gray-500 flex items-center gap-1",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "w-3 h-3 text-gray-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: msg.createdAt ? new Date(msg.createdAt).toLocaleTimeString([], {
														hour: "2-digit",
														minute: "2-digit"
													}) : "Today" })]
												})]
											}), !msg.read && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => markStoreMessageRead(msg.id),
												className: "text-[10px] text-[#0D47A1] hover:underline font-bold cursor-pointer",
												children: "Mark Read"
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between text-xs bg-white p-2.5 rounded-xl border border-gray-200",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-black text-gray-900 block",
													children: msg.customerName
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center gap-2 text-gray-600 text-[11px] mt-0.5",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Phone, { className: "w-3 h-3 text-[#D32F2F]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "font-mono font-bold",
														children: msg.customerPhone
													})]
												}),
												isDelivery && linkedOrder?.deliveryAddress && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center gap-2 text-gray-800 text-[11px] mt-1 font-bold",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-gray-500",
														children: "📍"
													}), linkedOrder.deliveryAddress]
												})
											] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-1.5",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => handleCopyPhone(msg.customerPhone),
													className: "p-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 transition cursor-pointer",
													title: "Copy phone",
													children: copiedPhone === msg.customerPhone ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-3.5 h-3.5 text-emerald-600" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "w-3.5 h-3.5" })
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
													href: `tel:${msg.customerPhone}`,
													className: "py-1 px-2.5 bg-[#0D47A1] hover:bg-blue-900 text-white font-bold text-[10px] rounded-lg transition flex items-center gap-1 cursor-pointer",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Phone, { className: "w-3 h-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Call" })]
												})]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "bg-white p-2.5 rounded-xl border border-gray-200 text-xs text-gray-800 space-y-1",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center justify-between font-bold text-gray-900 pb-1 border-b border-gray-100",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
														"Items to Prepare (",
														msg.totalQuantity || 1,
														"):"
													] }), canViewSales ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "text-[#D32F2F]",
														children: ["R", (msg.totalAmount || 0).toFixed(2)]
													}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-gray-400 text-[10px] font-bold",
														children: "(Paid)"
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-[11px] text-gray-700 font-medium leading-relaxed",
													children: msg.itemsSummary || msg.message
												}),
												isDelivery && typeof linkedOrder?.deliveryFee === "number" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "text-[11px] font-bold text-amber-700",
													children: [
														getDeliveryOptionLabel(linkedOrder.deliveryType, linkedOrder.deliveryTypeLabel),
														" Fee: R",
														linkedOrder.deliveryFee.toFixed(2)
													]
												})
											]
										}),
										isDelivery && linkedOrder?.deliveryDriverName && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "bg-blue-50/80 p-2.5 rounded-xl border border-blue-200 text-xs text-blue-900 space-y-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center justify-between font-bold",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "flex items-center gap-1.5",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "🛵" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Assigned Driver: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: linkedOrder.deliveryDriverName })] })]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "bg-[#0D47A1] text-white text-[9px] px-2 py-0.5 rounded-full font-bold",
													children: linkedOrder.status === "out_for_delivery" ? "ON ROAD" : "AT STORE"
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center justify-between text-[11px] text-blue-800",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Plate: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: linkedOrder.deliveryDriverPlate || "Courier" })] }), linkedOrder.deliveryDriverPhone && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
													href: `tel:${linkedOrder.deliveryDriverPhone}`,
													className: "font-bold underline",
													children: linkedOrder.deliveryDriverPhone
												})]
											})]
										}),
										isCollectedByDriver && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "bg-emerald-50 border border-emerald-300 p-2.5 rounded-xl text-xs text-emerald-900 font-bold flex items-center gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 text-emerald-600 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Driver has collected the order. Shop has done its part." })]
										}),
										!isCollected && !isCollectedByDriver && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "pt-1 flex items-center gap-2",
											children: [isNewOrder ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												disabled: Boolean(markingReadyId),
												onClick: () => handlePressOrderReady(msg.orderId),
												className: "flex-1 py-2.5 px-3 bg-[#10B981] hover:bg-emerald-600 active:scale-95 text-white font-black text-xs rounded-xl shadow-md transition flex items-center justify-center gap-1.5 cursor-pointer",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PackageCheck, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: markingReadyId === msg.orderId ? "Updating..." : "Order Complete / Order Ready" })]
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex-1 py-2 px-3 bg-yellow-100 border border-yellow-300 text-yellow-950 font-extrabold text-xs rounded-xl flex items-center justify-center gap-1.5",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "w-4 h-4 text-yellow-700" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isDriverAssigned ? `Driver ${linkedOrder?.deliveryDriverName || "Assigned"} is on the way` : "Ready for Pickup (Waiting for Driver)" })]
											}), onOpenScanner && isDriverAssigned && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												onClick: () => {
													onClose();
													onOpenScanner();
												},
												className: "py-2.5 px-3 rounded-xl bg-[#0D47A1] hover:bg-blue-900 text-white font-bold text-xs shadow transition cursor-pointer flex items-center gap-1.5",
												title: "Open Scanner for Driver Handover",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(QrCode, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Scan Driver QR" })]
											})]
										})
									]
								}, `${msg.id}-${index}`);
							})
						})
					] })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "p-3 bg-gray-50 border-t border-gray-200 shrink-0 text-center",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onClose,
						className: "w-full py-2.5 px-4 bg-gray-200 hover:bg-gray-300 text-gray-800 font-black text-xs rounded-xl transition cursor-pointer",
						children: "Close"
					})
				})
			]
		})
	});
};
// src/components/mall/StoreWorkersModal.tsx
var StoreWorkersModal = ({ storeId, storeName, isOpen, onClose }) => {
	const { storeWorkers, createStoreWorker, deleteStoreWorker } = useApp();
	const [staffRole, setStaffRole] = (0, import_react.useState)("Worker");
	const [showAddForm, setShowAddForm] = (0, import_react.useState)(false);
	const [workerName, setWorkerName] = (0, import_react.useState)("");
	const [workerEmail, setWorkerEmail] = (0, import_react.useState)("");
	const [workerPhone, setWorkerPhone] = (0, import_react.useState)("");
	const [workerPassword, setWorkerPassword] = (0, import_react.useState)("");
	const [isSubmitting, setIsSubmitting] = (0, import_react.useState)(false);
	const [errorMessage, setErrorMessage] = (0, import_react.useState)(null);
	const [successMessage, setSuccessMessage] = (0, import_react.useState)(null);
	const [copiedId, setCopiedId] = (0, import_react.useState)(null);
	if (!isOpen) return null;
	const currentStoreWorkers = storeWorkers.filter((w) => w.storeId === storeId || w.storeName === storeName);
	const handleCreateWorker = async (e) => {
		e.preventDefault();
		setErrorMessage(null);
		setSuccessMessage(null);
		if (!workerName.trim() || !workerEmail.trim()) {
			setErrorMessage("Staff full name and email are required.");
			return;
		}
		if (workerPassword.trim().length < 6) {
			setErrorMessage("Please enter a staff password of at least 6 characters.");
			return;
		}
		setIsSubmitting(true);
		try {
			const res = await createStoreWorker({
				storeId,
				storeName,
				name: workerName.trim(),
				email: workerEmail.trim(),
				phone: workerPhone.trim(),
				password: workerPassword.trim(),
				role: staffRole
			});
			if (!res.success) {
				setErrorMessage(res.error || "Failed to create staff account.");
				setIsSubmitting(false);
				return;
			}
			setSuccessMessage(`${staffRole} account created for ${workerName.trim()}! Login credentials ready.`);
			setWorkerName("");
			setWorkerEmail("");
			setWorkerPhone("");
			setWorkerPassword("");
			setStaffRole("Worker");
			setShowAddForm(false);
		} catch (err) {
			setErrorMessage(err?.message || "Error creating staff account.");
		} finally {
			setIsSubmitting(false);
		}
	};
	const handleCopyCredentials = (worker) => {
		const creds = `Universal Band Mall Staff Login:\nStore: ${storeName}\nName: ${worker.name}\nEmail: ${worker.email}\nPassword: (set by manager — use Reset Password if forgotten)\nRole: ${worker.role || "Worker"}`;
		navigator.clipboard?.writeText(creds);
		setCopiedId(worker.id);
		setTimeout(() => setCopiedId(null), 2500);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4 animate-in fade-in duration-200",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-md bg-white text-black rounded-3xl overflow-hidden shadow-2xl border border-gray-100 flex flex-col max-h-[92vh]",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-[#0D47A1] text-white p-4 flex items-center justify-between shrink-0 shadow-md",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "w-5 h-5 text-white" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-sm font-black tracking-tight leading-tight",
							children: "Store Workers & Managers"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-[10px] text-blue-200",
							children: [
								storeName,
								" • ",
								currentStoreWorkers.length,
								" Staff Member",
								currentStoreWorkers.length === 1 ? "" : "s"
							]
						})] })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onClose,
						className: "w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition cursor-pointer",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-4 overflow-y-auto space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-blue-50 border border-blue-200 rounded-2xl p-3 text-xs text-blue-950 space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-1.5 font-black text-blue-900",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-4 h-4 text-[#0D47A1] shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Customer + Staff Role Structure" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-[11px] text-blue-900 leading-relaxed",
								children: [
									"• ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Customer Base:" }),
									" Workers and managers are based on the customer role. They can use the app normally, buy items, and top up their wristband wallet.",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
									"• ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Workers & Managers:" }),
									" Receive menu orders, mark orders ready, and scan tickets.",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
									"• ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Daily Sales Tracking:" }),
									" Both the ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Store Owner" }),
									" and ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Managers" }),
									" can view daily sales and revenue. (Workers do not see sales)."
								]
							})]
						}),
						successMessage && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-3 bg-emerald-50 border border-emerald-300 text-emerald-800 rounded-xl text-xs flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-4 h-4 text-emerald-600 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: successMessage })]
						}),
						errorMessage && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-3 bg-red-50 border border-red-300 text-red-800 rounded-xl text-xs flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "w-4 h-4 text-red-600 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: errorMessage })]
						}),
						!showAddForm ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setShowAddForm(true),
							className: "w-full py-2.5 px-3 bg-[#D32F2F] hover:bg-red-700 text-white font-black text-xs rounded-xl shadow transition active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-4 h-4 stroke-[3]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Create Worker or Manager Account" })]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							onSubmit: handleCreateWorker,
							className: "bg-gray-50 rounded-2xl p-3.5 border-2 border-gray-200 space-y-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-xs font-black text-gray-900 flex items-center gap-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserCheck, { className: "w-4 h-4 text-[#0D47A1]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "New Staff Account" })]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setShowAddForm(false),
										className: "text-xs text-gray-500 hover:text-black font-bold",
										children: "Cancel"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-[11px] font-bold text-gray-700 block mb-1",
									children: "Role Type *"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-2 gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setStaffRole("Worker"),
										className: `py-2 px-3 rounded-xl text-xs font-black border transition cursor-pointer ${staffRole === "Worker" ? "bg-[#0D47A1] text-white border-[#0D47A1] shadow" : "bg-white text-gray-700 border-gray-300"}`,
										children: "Worker (Receives Orders & Scans)"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setStaffRole("Manager"),
										className: `py-2 px-3 rounded-xl text-xs font-black border transition cursor-pointer ${staffRole === "Manager" ? "bg-[#0D47A1] text-white border-[#0D47A1] shadow" : "bg-white text-gray-700 border-gray-300"}`,
										children: "Manager (Daily Sales + Orders)"
									})]
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-[11px] font-bold text-gray-700 block mb-1",
									children: "Full Name *"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									required: true,
									placeholder: "e.g. Sipho Ndlovu",
									value: workerName,
									onChange: (e) => setWorkerName(e.target.value),
									className: "w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs text-gray-900 font-bold focus:outline-none focus:border-[#0D47A1]"
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-2 gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "text-[11px] font-bold text-gray-700 block mb-1",
										children: "Email Address *"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "email",
										required: true,
										placeholder: "staff@ubmall.co.za",
										value: workerEmail,
										onChange: (e) => setWorkerEmail(e.target.value),
										className: "w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs text-gray-900 font-bold focus:outline-none focus:border-[#0D47A1]"
									})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "text-[11px] font-bold text-gray-700 block mb-1",
										children: "Phone Number"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "tel",
										placeholder: "071 234 5678",
										value: workerPhone,
										onChange: (e) => setWorkerPhone(e.target.value),
										className: "w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs text-gray-900 font-bold focus:outline-none focus:border-[#0D47A1]"
									})] })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-[11px] font-bold text-gray-700 block mb-1",
									children: "Staff Password (min 6 characters) *"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "password",
									required: true,
									minLength: 6,
									placeholder: "Enter initial staff password",
									value: workerPassword,
									onChange: (e) => setWorkerPassword(e.target.value),
									className: "w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs text-gray-900 font-mono font-bold focus:outline-none focus:border-[#0D47A1]"
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "submit",
									disabled: isSubmitting,
									className: "w-full py-2.5 px-3 bg-[#0D47A1] hover:bg-blue-900 text-white font-black text-xs rounded-xl shadow transition active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isSubmitting ? "Creating Staff Account..." : `Save & Register ${staffRole}` })
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-xs font-black text-gray-700 flex items-center justify-between",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
									"ACTIVE STORE WORKERS (",
									currentStoreWorkers.length,
									")"
								] })
							}), currentStoreWorkers.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-6 text-center text-gray-500 bg-gray-50 rounded-2xl border border-dashed border-gray-300 text-xs space-y-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "w-6 h-6 text-gray-400 mx-auto" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-bold text-gray-700",
										children: "No worker accounts created yet"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] text-gray-500",
										children: "Tap \"Create Account for Worker\" above to add staff who can prepare and fulfill orders."
									})
								]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "space-y-2",
								children: currentStoreWorkers.map((worker) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-gray-50 rounded-2xl p-3 border border-gray-200 flex items-center justify-between gap-2 shadow-xs",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0 flex-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-xs font-black text-gray-900 truncate",
												children: worker.name
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[9px] bg-blue-100 text-[#0D47A1] font-black px-1.5 py-0.2 rounded",
												children: "Worker"
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-[10px] text-gray-500 truncate mt-0.5",
											children: [
												worker.email,
												" ",
												worker.phone ? `• ${worker.phone}` : ""
											]
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-1.5 shrink-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => handleCopyCredentials(worker),
											className: "p-1.5 rounded-lg bg-white border border-gray-200 hover:bg-gray-100 text-gray-700 transition cursor-pointer",
											title: "Copy login details for worker",
											children: copiedId === worker.id ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-3.5 h-3.5 text-emerald-600" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "w-3.5 h-3.5" })
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => deleteStoreWorker(worker.id),
											className: "p-1.5 rounded-lg bg-white border border-gray-200 hover:bg-red-50 text-gray-400 hover:text-red-600 transition cursor-pointer",
											title: "Delete worker",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-3.5 h-3.5" })
										})]
									})]
								}, worker.id))
							})]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "p-3 bg-gray-50 border-t border-gray-200 shrink-0 text-center",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onClose,
						className: "w-full py-2.5 px-4 bg-gray-200 hover:bg-gray-300 text-gray-800 font-black text-xs rounded-xl transition cursor-pointer",
						children: "Close"
					})
				})
			]
		})
	});
};
// src/pages/StoreDetailPage.tsx
var StoreDetailPage = () => {
	const { selectedStoreId, stores, events, tickets, currentUser, navigateTo, setSelectedBuyingEvent, setActiveModal, addNewEvent, updateEvent, eventActionError, setEventActionError, deleteStore, deleteEvent, carts, addToCart, removeFromCart, updateCartQuantity, getCartSummary, mallOrders, storeMessages, activePickupOrder, setActivePickupOrder, storeWorkers, storePresence, updateStorePresence, checkIsStoreOnline, addWalletTransaction, updateStore, deliveryPricing } = useApp();
	const [showDeleteStoreConfirm, setShowDeleteStoreConfirm] = (0, import_react.useState)(false);
	const [isDeletingStore, setIsDeletingStore] = (0, import_react.useState)(false);
	const [confirmDeleteEventId, setConfirmDeleteEventId] = (0, import_react.useState)(null);
	const [isDeletingEvent, setIsDeletingEvent] = (0, import_react.useState)(false);
	const [showDeliveryPricingModal, setShowDeliveryPricingModal] = (0, import_react.useState)(false);
	const [dpOnRoad, setDpOnRoad] = (0, import_react.useState)("");
	const [dpHouse, setDpHouse] = (0, import_react.useState)("");
	const [dpCallOut, setDpCallOut] = (0, import_react.useState)("");
	const [isSavingDeliveryPrices, setIsSavingDeliveryPrices] = (0, import_react.useState)(false);
	const [isCartOpen, setIsCartOpen] = (0, import_react.useState)(false);
	const [isPickupModalOpen, setIsPickupModalOpen] = (0, import_react.useState)(false);
	const [isMessagesModalOpen, setIsMessagesModalOpen] = (0, import_react.useState)(false);
	const [isSuccessModalOpen, setIsSuccessModalOpen] = (0, import_react.useState)(false);
	const [confirmedOrder, setConfirmedOrder] = (0, import_react.useState)(null);
	const [isWorkersModalOpen, setIsWorkersModalOpen] = (0, import_react.useState)(false);
	const [mainTab, setMainTab] = (0, import_react.useState)(() => {
		if (typeof window !== "undefined" && (window.location.search.includes("tab=events") || window.location.hash === "#events")) return "EVENTS";
		return "MENU";
	});
	(0, import_react.useEffect)(() => {
		if (typeof window !== "undefined" && (window.location.search.includes("tab=events") || window.location.hash === "#events")) setMainTab("EVENTS");
	}, []);
	const [categoryFilter, setCategoryFilter] = (0, import_react.useState)("all");
	const [drinkSubFilter, setDrinkSubFilter] = (0, import_react.useState)("all");
	const [storeItems, setStoreItems] = (0, import_react.useState)([]);
	const [itemsLoading, setItemsLoading] = (0, import_react.useState)(true);
	const [reservingItemId, setReservingItemId] = (0, import_react.useState)(null);
	const [selectedReserveItem, setSelectedReserveItem] = (0, import_react.useState)(null);
	const [userStoreReservations, setUserStoreReservations] = (0, import_react.useState)([]);
	const [toast, setToast] = (0, import_react.useState)(null);
	const [showAddModal, setShowAddModal] = (0, import_react.useState)(false);
	const [itemName, setItemName] = (0, import_react.useState)("");
	const [price, setPrice] = (0, import_react.useState)("");
	const [category, setCategory] = (0, import_react.useState)("Food");
	const [subCategory, setSubCategory] = (0, import_react.useState)("soft");
	const [imageUrl, setImageUrl] = (0, import_react.useState)("");
	const [itemImageFileName, setItemImageFileName] = (0, import_react.useState)("");
	const itemFileInputRef = (0, import_react.useRef)(null);
	const posterFileInputRef = (0, import_react.useRef)(null);
	const handleItemImageFileChange = async (e) => {
		const file = e.target.files?.[0];
		if (!file) return;
		try {
			setItemImageFileName(file.name);
			const base64 = await fileToBase64(file, {
				maxWidth: 800,
				maxHeight: 800,
				quality: .85
			});
			setImageUrl(base64);
		} catch (err) {
			console.error("Image upload error:", err);
			setToast({
				message: "Failed to process image. Please try another photo.",
				type: "error"
			});
		}
	};
	const [itemIngredientsText, setItemIngredientsText] = (0, import_react.useState)("rice, chicken, achaar, salad");
	const [itemAllowRemoval, setItemAllowRemoval] = (0, import_react.useState)(true);
	const [selectedCustomizingItem, setSelectedCustomizingItem] = (0, import_react.useState)(null);
	const [isSubmitting, setIsSubmitting] = (0, import_react.useState)(false);
	const [deletingItemId, setDeletingItemId] = (0, import_react.useState)(null);
	const [showAddEventModal, setShowAddEventModal] = (0, import_react.useState)(false);
	const [editingStoreEvent, setEditingStoreEvent] = (0, import_react.useState)(null);
	const [eventName, setEventName] = (0, import_react.useState)("");
	const [eventDateTime, setEventDateTime] = (0, import_react.useState)("");
	const [eventDescription, setEventDescription] = (0, import_react.useState)("");
	const [eventPosterImage, setEventPosterImage] = (0, import_react.useState)("");
	const [eventPosterPreview, setEventPosterPreview] = (0, import_react.useState)("");
	const [eventTicketPrice, setEventTicketPrice] = (0, import_react.useState)("");
	const [ticketsAvailable, setTicketsAvailable] = (0, import_react.useState)("200");
	const [eventStatus, setEventStatus] = (0, import_react.useState)("Open");
	const [isSubmittingEvent, setIsSubmittingEvent] = (0, import_react.useState)(false);
	const [isUploadingEventPoster, setIsUploadingEventPoster] = (0, import_react.useState)(false);
	const openNewStoreEventModal = () => {
		setEventActionError(null);
		setEditingStoreEvent(null);
		setEventName("");
		setEventDateTime(getDefaultFutureEventDate(1, 18, 0));
		setEventDescription("");
		setEventPosterImage("");
		setEventPosterPreview("");
		setEventTicketPrice("");
		setTicketsAvailable("200");
		setEventStatus("Open");
		setShowAddEventModal(true);
	};
	const openEditStoreEventModal = (ev) => {
		setEditingStoreEvent(ev);
		setEventName(ev.title || "");
		setEventDateTime(ev.date || "");
		setEventDescription(ev.description || "");
		setEventPosterImage(ev.imageUrl || "");
		setEventPosterPreview(ev.imageUrl || "");
		setEventTicketPrice(String(ev.price || "").replace(/^R/i, "").trim());
		setTicketsAvailable(ev.ticketsAvailable !== void 0 && ev.ticketsAvailable !== null ? String(ev.ticketsAvailable) : "200");
		setEventStatus(ev.status === "Closed" ? "Closed" : "Open");
		setShowAddEventModal(true);
	};
	const handleDeleteStore = async () => {
		if (!store?.id) return;
		setIsDeletingStore(true);
		await deleteStore(store.id);
		setIsDeletingStore(false);
		setShowDeleteStoreConfirm(false);
		navigateTo("/");
	};
	const handleDeleteEvent = async (eventId, eventTitle) => {
		setIsDeletingEvent(true);
		await deleteEvent(eventId);
		setIsDeletingEvent(false);
		setConfirmDeleteEventId(null);
		setToast({
			message: `Event "${eventTitle}" deleted successfully.`,
			type: "success"
		});
	};
	const handleImageFileUpload = async (e) => {
		const file = e.target.files?.[0];
		if (!file) return;
		if (!file.type.startsWith("image/")) {
			setToast({
				message: "Please upload a valid image file (PNG, JPG, JPEG, WEBP).",
				type: "error"
			});
			return;
		}
		setIsUploadingEventPoster(true);
		try {
			const optimizedBase64 = await fileToBase64(file, {
				maxWidth: 1080,
				maxHeight: 1080,
				quality: .82,
				maxBytes: 460800
			});
			setEventPosterImage(optimizedBase64);
			setEventPosterPreview(optimizedBase64);
		} catch (err) {
			setToast({
				message: err?.message || "Image is too large to process. Please select a smaller photo.",
				type: "error"
			});
		} finally {
			setIsUploadingEventPoster(false);
			e.target.value = "";
		}
	};
	const store = selectedStoreId ? stores.find((s) => s.id === selectedStoreId) : stores[0];
	const currentWalletId = currentUser?.id && currentUser.id !== "guest_user" ? currentUser.id : "";
	const userAge = getUserAge(currentUser);
	const roleLower = (currentUser?.role || "").toLowerCase();
	const isVerifiedAdmin = isUserVerifiedAdminSession(currentUser);
	const matchesStoreAssignment = Boolean(store?.id && currentUser?.assignedStoreId && currentUser.assignedStoreId === store.id);
	const ownsStoreRecord = Boolean(store && (currentWalletId && store.ownerId === currentWalletId || currentWalletId && store.promoterId === currentWalletId));
	const isManager = Boolean((roleLower === "manager" || roleLower === "store manager") && (matchesStoreAssignment || ownsStoreRecord));
	const isWorker = Boolean((roleLower === "worker" || roleLower === "staff" || roleLower === "shop worker") && (matchesStoreAssignment || ownsStoreRecord));
	const isOwner = Boolean(isVerifiedAdmin || ownsStoreRecord || matchesStoreAssignment && !isManager && !isWorker);
	const isStoreStaff = isOwner || isManager || isWorker;
	(0, import_react.useEffect)(() => {
		if (!store?.id || !isStoreStaff) return;
		updateStorePresence(store.id, true);
		const interval = setInterval(() => {
			if (typeof document === "undefined" || document.visibilityState === "visible") updateStorePresence(store.id, true);
		}, 3e5);
		return () => clearInterval(interval);
	}, [store?.id, isStoreStaff]);
	const isShopOnline = checkIsStoreOnline(store?.id || "");
	(0, import_react.useEffect)(() => {
		if (!store?.id) return;
		let unsubItems;
		let unsubRes;
		const setupStoreData = async () => {
			try {
				const itemsCol = collection(db, "items");
				const qStore = query(itemsCol, where("storeId", "==", store.id));
				unsubItems = onSnapshot(qStore, (snapshot) => {
					const list = [];
					snapshot.forEach((d) => {
						list.push({
							id: d.id,
							...d.data()
						});
					});
					setStoreItems(list);
					setItemsLoading(false);
				}, (error) => {
					console.warn("Error listening to store items:", error);
					setStoreItems([]);
					setItemsLoading(false);
				});
				if (currentWalletId) {
					const qRes = query(collection(db, "reservations"), where("walletId", "==", currentWalletId), where("storeId", "==", store.id));
					unsubRes = onSnapshot(qRes, (snap) => {
						const resList = [];
						snap.forEach((d) => {
							const data = d.data();
							if (doesUserOwnReservation(data, currentUser)) resList.push({
								id: d.id,
								...data
							});
						});
						setUserStoreReservations(resList);
					}, (err) => {
						console.warn("Store reservations listener warning:", err);
					});
				} else setUserStoreReservations([]);
			} catch (err) {
				console.warn("Error setting up store detail data:", err);
				setStoreItems([]);
				setItemsLoading(false);
			}
		};
		setupStoreData();
		return () => {
			if (unsubItems) unsubItems();
			if (unsubRes) unsubRes();
		};
	}, [
		store?.id,
		store?.name,
		store?.ownerId,
		currentWalletId
	]);
	if (!store) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "max-w-md mx-auto pt-12 px-4 pb-28 text-center",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bg-[#1A1A1A] border border-white/10 rounded-3xl p-8 space-y-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-base font-black text-white",
					children: "Store Not Found"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-gray-400",
					children: "This store has not been published yet or is no longer available."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => navigateTo("/"),
					className: "px-5 py-2.5 bg-[#FACC15] text-black font-black text-xs rounded-xl cursor-pointer",
					children: "Back to Mall"
				})
			]
		})
	});
	const storeEvents = events.filter((ev) => {
		if (!Boolean(ev.storeId && store?.id && ev.storeId.trim().toLowerCase() === store.id.trim().toLowerCase())) return false;
		if (isStoreStaff) return true;
		return !isEventExpired(ev);
	});
	const handleBuyTicket = (event) => {
		if (isEventExpired(event)) {
			setToast({
				message: "This event has already passed. Tickets are no longer available for purchase.",
				type: "error"
			});
			return;
		}
		setSelectedBuyingEvent(event);
	};
	const parseNumericPrice = (p) => {
		if (typeof p === "number") return p;
		const clean = String(p).replace(/[^0-9.]/g, "");
		return parseFloat(clean) || 0;
	};
	const storeCartSummary = getCartSummary(store.id);
	const storeCartItems = carts[store.id] || [];
	const storeMessagesList = isStoreStaff ? storeMessages.filter((m) => m.storeId ? m.storeId === store.id : m.storeName === store.name) : [];
	const unreadMessagesCount = storeMessagesList.filter((m) => !m.read).length;
	storeMessagesList.filter((m) => m.type === "ORDER_TODAY").length;
	const activeCustomerOrders = currentWalletId ? mallOrders.filter((o) => o.storeId === store.id && doesUserOwnMallOrder(o, currentUser) && o.status !== "collected") : [];
	const handleReserveItem = async (item) => {
		if (reservingItemId) return;
		if (!currentWalletId) {
			setToast({
				message: "Please log in or create an account to reserve items.",
				type: "error"
			});
			return;
		}
		const isAlcohol = Boolean(item.isAlcohol === true || item.subCategory === "alcohol" || isAlcoholItem(item));
		if (isAlcohol && userAge < 18) {
			setToast({
				message: `AGE RESTRICTION: You must be 18 or older to reserve alcohol. User age is ${userAge}.`,
				type: "error"
			});
			return;
		}
		const itemPrice = parseNumericPrice(item.price);
		const wRef = doc(db, "wallets", currentWalletId);
		const uRef = doc(db, "users", currentWalletId);
		const rRef = doc(collection(db, "reservations"));
		const txRef = doc(collection(db, "transactions"));
		setReservingItemId(item.id);
		setToast(null);
		try {
			if (!(await getDoc(wRef)).exists()) await setDoc(wRef, {
				userId: currentWalletId,
				balance: currentUser.walletBalance,
				updatedAt: (/* @__PURE__ */ new Date()).toISOString()
			});
			const nextBalance = await runTransaction(db, async (t) => {
				const w = await t.get(wRef);
				const curBal = w.exists() ? Number(w.data().balance ?? 0) : currentUser.walletBalance;
				if (curBal < itemPrice) throw new Error("low funds");
				const updatedBal = Math.round(Math.max(0, curBal - itemPrice) * 100) / 100;
				t.update(wRef, {
					balance: increment(-itemPrice),
					updatedAt: (/* @__PURE__ */ new Date()).toISOString()
				});
				t.set(uRef, { walletBalance: updatedBal }, { merge: true });
				t.set(rRef, {
					walletId: currentWalletId,
					storeId: store.id,
					storeName: store.name,
					itemId: item.id,
					itemName: item.name,
					price: itemPrice,
					total: itemPrice,
					category: item.category || "drink",
					subCategory: item.subCategory || (isAlcohol ? "alcohol" : "soft"),
					isAlcohol,
					status: "paid",
					paymentStatus: "PAID",
					paidAt: serverTimestamp()
				});
				t.set(txRef, {
					userId: currentWalletId,
					customerId: currentUser.idNumber || currentWalletId,
					customerName: currentUser.fullName || currentUser.name,
					type: (item.category || "drink").toLowerCase() === "food" ? "food" : "drink",
					description: `Reserved ${item.name} at ${store.name}`,
					amount: itemPrice,
					storeId: store.id,
					storeName: store.name,
					paymentMethod: "Wallet",
					status: "Paid",
					reference: rRef.id,
					timestamp: serverTimestamp(),
					createdAt: (/* @__PURE__ */ new Date()).toISOString()
				});
				return updatedBal;
			});
			localStorage.setItem("wallet_balance", String(nextBalance));
			addWalletTransaction({
				type: "purchase",
				title: `Reserved: ${item.name}`,
				subtitle: `${store.name} • Counter Pickup`,
				amount: -itemPrice,
				reference: rRef.id
			});
			setToast({
				message: `Reserved & Paid R${itemPrice.toFixed(0)}! To collect at ${store.name}.`,
				type: "success"
			});
		} catch (err) {
			console.warn("Reserve error:", err);
			if (err?.message?.includes?.("low funds") || err === "low funds") setToast({
				message: `Low funds! R${itemPrice.toFixed(0)} exceeds wallet balance (R${currentUser.walletBalance.toFixed(2)}).`,
				type: "error"
			});
			else setToast({
				message: String(err?.message || err || "Reservation failed"),
				type: "error"
			});
		} finally {
			setReservingItemId(null);
		}
	};
	const handleAddItemSubmit = async (e) => {
		e.preventDefault();
		if (!itemName.trim() || !price) {
			setToast({
				message: "Please enter item name and price",
				type: "error"
			});
			return;
		}
		const parsedPrice = parseFloat(price);
		if (isNaN(parsedPrice) || parsedPrice <= 0) {
			setToast({
				message: "Please enter a valid price",
				type: "error"
			});
			return;
		}
		setIsSubmitting(true);
		try {
			const newItemRef = doc(collection(db, "items"));
			const isDrink = category.toLowerCase() === "drink";
			const itemSubCategory = isDrink ? subCategory : void 0;
			const isAlcohol = isDrink ? subCategory === "alcohol" : false;
			const fallbackImage = !isDrink ? "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=400&q=80" : isAlcohol ? "https://images.unsplash.com/photo-1608270119332-9cb76f1837b0?auto=format&fit=crop&w=400&q=80" : "https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&w=400&q=80";
			const finalImageUrl = imageUrl.trim() || fallbackImage;
			const newDoc = {
				storeId: store.id,
				storeName: store.name,
				name: itemName.trim(),
				price: parsedPrice,
				category: isDrink ? "drink" : "food",
				imageUrl: finalImageUrl,
				image: finalImageUrl,
				createdAt: serverTimestamp(),
				ownerId: currentWalletId,
				available: true
			};
			if (isDrink) {
				newDoc.subCategory = itemSubCategory;
				newDoc.isAlcohol = isAlcohol;
			} else {
				const parsedIngredients = itemIngredientsText.split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
				newDoc.ingredients = parsedIngredients.length > 0 ? parsedIngredients : [
					"rice",
					"chicken",
					"achaar",
					"salad"
				];
				newDoc.allowIngredientRemoval = itemAllowRemoval;
			}
			await setDoc(newItemRef, newDoc);
			setStoreItems((prev) => [{
				id: newItemRef.id,
				...newDoc
			}, ...prev]);
			setShowAddModal(false);
			setItemName("");
			setPrice("");
			setCategory("Food");
			setSubCategory("soft");
			setImageUrl("");
			setItemIngredientsText("rice, chicken, achaar, salad");
			setItemAllowRemoval(true);
			setToast({
				message: `Added "${itemName.trim()}" to ${store.name}!`,
				type: "success"
			});
		} catch (err) {
			console.warn("Error adding item:", err);
			setToast({
				message: String(err?.message || err || "Failed to add item"),
				type: "error"
			});
		} finally {
			setIsSubmitting(false);
		}
	};
	const handleDeleteItem = async (itemId, name) => {
		if (deletingItemId === itemId) return;
		setDeletingItemId(itemId);
		try {
			await deleteDoc(doc(db, "items", itemId));
			setStoreItems((prev) => prev.filter((i) => i.id !== itemId));
			setToast({
				message: `Deleted "${name}"`,
				type: "success"
			});
		} catch (err) {
			console.warn("Error deleting item:", err);
			setToast({
				message: String(err?.message || err || "Failed to delete item"),
				type: "error"
			});
		} finally {
			setDeletingItemId(null);
		}
	};
	const handleAddEventSubmit = async (e) => {
		e.preventDefault();
		setEventActionError(null);
		if (isUploadingEventPoster) {
			setToast({
				message: "Please wait while your poster image finishes optimizing.",
				type: "error"
			});
			return;
		}
		if (!eventName.trim() || !eventDateTime.trim() || !eventTicketPrice.trim()) {
			setToast({
				message: "Please enter Event Name, Date & Time, and Ticket Price",
				type: "error"
			});
			return;
		}
		if (!editingStoreEvent && isEventExpired(eventDateTime.trim())) {
			setToast({
				message: `Date "${eventDateTime.trim()}" is already in the past. Please choose a future date & time.`,
				type: "error"
			});
			return;
		}
		const parsedLimit = Math.floor(Number(ticketsAvailable));
		if (!Number.isFinite(parsedLimit) || parsedLimit < 1) {
			setToast({
				message: "Please enter a valid Ticket Sales Limit (min 1).",
				type: "error"
			});
			return;
		}
		if (editingStoreEvent) {
			const currentStats = getEventTicketStats(editingStoreEvent, tickets);
			if (parsedLimit < currentStats.soldCount) {
				setToast({
					message: `${currentStats.soldCount} tickets already sold. Limit must be at least ${currentStats.soldCount}.`,
					type: "error"
				});
				return;
			}
		}
		const conflicting = events.find((e) => e.id !== editingStoreEvent?.id && e.storeId === store.id && isSameDay(e.date, eventDateTime));
		if (conflicting) {
			setToast({
				message: `Schedule Conflict: ${store.name} already has an event ("${conflicting.title}") on this date. A store cannot have two events on the same day.`,
				type: "error"
			});
			return;
		}
		setIsSubmittingEvent(true);
		try {
			const formattedPrice = eventTicketPrice.trim().startsWith("R") ? eventTicketPrice.trim() : `R${eventTicketPrice.trim()}`;
			const numericPrice = parseFloat(formattedPrice.replace(/[^0-9.]/g, "")) || 150;
			const finalPoster = eventPosterImage || eventPosterPreview || "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=800&q=80";
			if (editingStoreEvent) {
				if (await updateEvent(editingStoreEvent.id, {
					title: eventName.trim(),
					date: eventDateTime.trim(),
					price: formattedPrice,
					generalPrice: numericPrice,
					imageUrl: finalPoster,
					status: eventStatus,
					description: eventDescription.trim() || `Official live event hosted at ${store.name}.`,
					ticketsAvailable: parsedLimit
				})) {
					setToast({
						message: `Event "${eventName.trim()}" updated successfully!`,
						type: "success"
					});
					setEditingStoreEvent(null);
					setShowAddEventModal(false);
				} else setToast({
					message: eventActionError || "Failed to update event. Please check your poster image and date.",
					type: "error"
				});
			} else {
				const newEventData = {
					storeId: store.id,
					title: eventName.trim(),
					date: eventDateTime.trim(),
					location: store.location || store.name,
					price: formattedPrice,
					generalPrice: numericPrice,
					imageUrl: finalPoster,
					status: eventStatus,
					category: "Events",
					creatorId: currentUser.id,
					description: eventDescription.trim() || `Official live event hosted at ${store.name}.`,
					ticketsAvailable: parsedLimit,
					ticketsSold: 0
				};
				if (await addNewEvent(newEventData)) {
					setToast({
						message: `Event "${eventName.trim()}" published successfully for ${store.name}!`,
						type: "success"
					});
					setEventName("");
					setEventDateTime("");
					setEventDescription("");
					setEventPosterImage("");
					setEventPosterPreview("");
					setEventTicketPrice("");
					setTicketsAvailable("200");
					setEventStatus("Open");
					setShowAddEventModal(false);
				} else setToast({
					message: eventActionError || "Failed to publish event. Please check your poster image size and future date.",
					type: "error"
				});
			}
		} catch (err) {
			console.warn("Error saving event:", err);
			setToast({
				message: String(err?.message || err || "Failed to save event"),
				type: "error"
			});
		} finally {
			setIsSubmittingEvent(false);
		}
	};
	if (!store) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "p-8 text-center text-white",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Store not found." }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			onClick: () => navigateTo("/"),
			className: "mt-4 text-[#FACC15] font-bold text-sm",
			children: "← Back to Stores"
		})]
	});
	const filteredItems = storeItems.filter((i) => {
		const itemCat = (i.category || "").toLowerCase();
		if (categoryFilter === "food") return itemCat === "food";
		if (categoryFilter === "drink") {
			if (!(itemCat === "drink" || itemCat === "alcohol" || itemCat === "softdrink")) return false;
			if (drinkSubFilter === "all") return true;
			const isAlc = Boolean(i.isAlcohol === true || i.subCategory === "alcohol" || itemCat === "alcohol" || isAlcoholItem(i));
			if (drinkSubFilter === "soft") return i.subCategory === "soft" || !isAlc;
			if (drinkSubFilter === "alcohol") return i.subCategory === "alcohol" || isAlc;
			return true;
		}
		return true;
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "pb-24 pt-3 px-4 max-w-md mx-auto relative",
		children: [
			toast && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed top-16 left-1/2 -translate-x-1/2 z-50 w-[90%] max-w-sm animate-in fade-in slide-in-from-top-4 duration-200",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: `px-4 py-3 rounded-2xl font-black text-xs shadow-2xl flex items-center justify-between border-2 ${toast.type === "success" ? "bg-[#FACC15] text-black border-black" : "bg-rose-500 text-white border-rose-700"}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [toast.type === "success" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "w-5 h-5 rounded-full bg-black text-[#FACC15] flex items-center justify-center text-[10px]",
							children: "✓"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "w-5 h-5 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: toast.message })]
					}), toast.type === "error" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setActiveModal("wallet"),
						className: "ml-2 bg-black text-white px-2 py-0.5 rounded text-[10px] cursor-pointer",
						children: "Top Up"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setToast(null),
						className: "text-black font-black text-sm ml-2 cursor-pointer",
						children: "✕"
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between mb-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					onClick: () => navigateTo("/"),
					className: "inline-flex items-center gap-1.5 text-xs font-semibold text-gray-400 hover:text-white transition-colors focus:outline-none cursor-pointer",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: "w-4 h-4 text-[#FACC15]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Back to Stores" })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-1.5 flex-wrap justify-end",
					children: [
						activeCustomerOrders.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => {
								setConfirmedOrder(activeCustomerOrders[0]);
								setIsSuccessModalOpen(true);
							},
							className: "inline-flex items-center gap-1 text-[11px] font-black text-black bg-emerald-400 hover:bg-emerald-300 px-2.5 py-1 rounded-xl transition cursor-pointer shadow-sm",
							title: "View what you paid for and collection code",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Package, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								"Paid (",
								activeCustomerOrders.length,
								")"
							] })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => navigateTo("/profile"),
							className: "inline-flex items-center gap-1 text-[11px] font-black text-white bg-[#0D47A1] hover:bg-blue-800 border border-blue-400/40 px-2.5 py-1 rounded-xl transition cursor-pointer shadow-sm",
							title: "Open My Profile ONE QR for collection",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(User, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "ONE QR" })]
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setIsCartOpen(true),
							className: `inline-flex items-center gap-1 text-[11px] font-black px-2.5 py-1 rounded-xl transition cursor-pointer shadow-sm ${storeCartSummary.totalQuantity > 0 ? "bg-[#D32F2F] hover:bg-red-700 text-white" : "bg-white/10 hover:bg-white/20 text-gray-200 border border-white/10"}`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShoppingBag, { className: "w-3.5 h-3.5" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Cart" }),
								storeCartSummary.totalQuantity > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "bg-white text-[#D32F2F] text-[9px] font-black px-1.5 py-0.2 rounded-full",
									children: storeCartSummary.totalQuantity
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: `text-[10px] font-extrabold px-2 py-0.5 rounded-lg border ${userAge >= 18 ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30" : "bg-rose-500/15 text-rose-300 border-rose-500/40"}`,
							children: [
								"Age: ",
								userAge,
								" ",
								userAge < 18 ? "(Minor)" : "(18+)"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: () => navigateTo("/reserved"),
							className: "inline-flex items-center gap-1 text-[11px] font-bold text-[#FACC15] bg-[#FACC15]/10 hover:bg-[#FACC15]/20 border border-[#FACC15]/30 px-2.5 py-1 rounded-xl transition cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Utensils, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Reserved Food" })]
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-[#1A1A1A] rounded-2xl p-4 border border-white/5 shadow-md flex items-center gap-3.5 mb-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: store.imageUrl,
					alt: store.name,
					className: "w-[64px] h-[64px] rounded-2xl object-cover border border-white/10 shrink-0"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0 flex-1",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
								className: "text-lg font-bold text-white tracking-tight truncate",
								children: store.name
							}), isOwner ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[9px] font-extrabold uppercase bg-[#FACC15]/20 text-[#FACC15] border border-[#FACC15]/40 px-1.5 py-0.5 rounded",
								children: "Owner"
							}) : isManager ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[9px] font-extrabold uppercase bg-blue-500/20 text-blue-300 border border-blue-500/40 px-1.5 py-0.5 rounded",
								children: "Manager"
							}) : isWorker ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[9px] font-extrabold uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 px-1.5 py-0.5 rounded",
								children: "Worker"
							}) : null]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-1 text-xs text-gray-400 mt-0.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "w-3.5 h-3.5 text-[#FACC15] shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "truncate",
								children: store.location
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 mt-1.5 flex-wrap",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: `inline-flex items-center gap-1 text-[10px] font-black px-2 py-0.5 rounded-full border shadow-sm ${isShopOnline ? "bg-emerald-950/80 text-emerald-300 border-emerald-500/40" : "bg-rose-950/80 text-rose-300 border-rose-500/40 animate-pulse"}`,
									children: isShopOnline ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wifi, { className: "w-3 h-3 text-emerald-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Phone Online • Open for Orders" })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WifiOff, { className: "w-3 h-3 text-rose-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Phone Offline • Sales Paused" })] })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "inline-block text-[10px] font-bold text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded-full border border-emerald-500/30",
									children: "NFC Cashless Venue"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "inline-block text-[10px] font-extrabold text-[#FACC15] bg-white/5 px-2 py-0.5 rounded-full border border-white/10",
									children: "Exclusive Menu"
								})
							]
						})
					]
				})]
			}),
			activeCustomerOrders.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mb-4 space-y-2",
				children: activeCustomerOrders.map((ord) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					onClick: () => {
						setConfirmedOrder(ord);
						setIsSuccessModalOpen(true);
					},
					className: "bg-emerald-950/40 hover:bg-emerald-950/60 border border-emerald-500/40 rounded-2xl p-3.5 cursor-pointer transition space-y-2 shadow-md",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Package, { className: "w-4 h-4 text-emerald-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-xs font-black text-white truncate",
									children: ["Paid Order • ", ord.orderNumber]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-[11px] font-black font-mono text-[#FACC15] shrink-0",
								children: ["Code: ", ord.collectionMethod === "DELIVERY" ? ord.deliveryPin || ord.collectionCode : ord.collectionCode]
							})]
						}),
						Array.isArray(ord.items) && ord.items.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-[11px] text-gray-200 space-y-0.5 pl-6",
							children: ord.items.map((it, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "truncate",
									children: [
										it.quantity || 1,
										"x ",
										it.name
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-mono text-emerald-300 shrink-0",
									children: ["R", (Number(it.price || 0) * Number(it.quantity || 1)).toFixed(2)]
								})]
							}, `${it.id || it.name}-${idx}`))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between text-[10px] text-emerald-300 font-bold pl-6 pt-1 border-t border-emerald-500/20",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Tap to open Collection Pass" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "font-mono text-white",
								children: ["Total: R", Number(ord.total || 0).toFixed(2)]
							})]
						})
					]
				}, ord.id))
			}),
			!isShopOnline && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-4 p-3 rounded-2xl bg-rose-950/60 border border-rose-500/50 text-rose-200 text-xs flex items-center justify-between gap-3 shadow-md animate-in fade-in",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WifiOff, { className: "w-4 h-4 text-rose-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-extrabold text-white text-[11px]",
						children: "Store Phone Is Currently Offline"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[10px] text-rose-300",
						children: "Sales are temporarily paused because no shop phone is active to receive orders."
					})] })]
				}), isStoreStaff && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => updateStorePresence(store.id, true),
					className: "py-1 px-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-[10px] rounded-lg shrink-0 cursor-pointer shadow transition",
					children: "Bring Online"
				})]
			}),
			isStoreStaff && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-[#151515] border border-[#FACC15]/30 rounded-2xl p-3.5 mb-4 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "text-xs font-black text-[#FACC15] flex items-center gap-1.5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-3.5 h-3.5" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isOwner ? "Store Owner Controls" : isManager ? "Store Manager Controls" : "Shop Staff & Kitchen Orders" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[9px] font-extrabold px-1.5 py-0.2 rounded bg-white/10 text-gray-300 ml-1",
							children: isOwner ? "Owner Mode" : isManager ? "Manager Mode" : "Worker Mode"
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-[10px] text-gray-400 mt-0.5",
					children: isOwner ? `Manage workers, daily sales, menu items & live events for ${store.name}` : isManager ? `View daily sales, receive customer orders, notify when order ready & scan pickups` : `Receive customer orders, notify when order ready & scan pickups`
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 flex-wrap",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setIsMessagesModalOpen(true),
							className: "bg-[#0D47A1] hover:bg-blue-800 text-white font-extrabold text-xs px-3.5 py-2 rounded-xl flex items-center gap-1.5 shadow transition cursor-pointer relative",
							title: "Store Orders & Alerts",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, { className: "w-4 h-4 text-white" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Today Orders & Alerts" }),
								unreadMessagesCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "bg-[#D32F2F] text-white text-[9px] font-black px-1.5 py-0.2 rounded-full border border-white",
									children: unreadMessagesCount
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setIsPickupModalOpen(true),
							className: "bg-[#D32F2F] hover:bg-red-700 text-white font-extrabold text-xs px-3.5 py-2 rounded-xl flex items-center gap-1.5 shadow transition cursor-pointer",
							title: "Scan Customer QR or Lookup Phone Number",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(QrCode, { className: "w-4 h-4 text-white" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Pickup Scanner" })]
						}),
						isOwner && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setIsWorkersModalOpen(true),
							className: "bg-purple-600 hover:bg-purple-500 active:scale-95 text-white font-extrabold text-xs px-3.5 py-2 rounded-xl flex items-center gap-1.5 shadow transition cursor-pointer",
							title: "Create worker accounts for staff",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "w-4 h-4 stroke-[2.5]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "👥 Staff Accounts" })]
						}),
						isOwner && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setShowAddModal(true),
								className: "bg-[#FACC15] hover:bg-yellow-400 active:scale-95 text-black font-extrabold text-xs px-3.5 py-2 rounded-xl flex items-center gap-1.5 shadow transition cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-4 h-4 stroke-[3]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Add Food / Drink" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setShowAddEventModal(true),
								className: "bg-[#FACC15] hover:bg-yellow-400 active:scale-95 text-black font-extrabold text-xs px-3.5 py-2 rounded-xl flex items-center gap-1.5 shadow transition cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, { className: "w-4 h-4 stroke-[3]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Add an Event" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									const current = resolveStoreDeliveryPricing(store, deliveryPricing);
									setDpOnRoad(String(current.onRoad));
									setDpHouse(String(current.house));
									setDpCallOut(String(current.callOut));
									setShowDeliveryPricingModal(true);
								},
								className: "bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-extrabold text-xs px-3.5 py-2 rounded-xl flex items-center gap-1.5 shadow transition cursor-pointer",
								title: "Set 3 delivery option prices: On-Road, To House, Call Out",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Truck, { className: "w-4 h-4 stroke-[2.5]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Delivery Prices" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setShowDeleteStoreConfirm(true),
								className: "bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-400 hover:text-rose-300 font-extrabold text-xs px-3 py-2 rounded-xl flex items-center gap-1.5 transition cursor-pointer",
								title: "Delete Store / Venue",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Delete Venue" })]
							})
						] })
					]
				})]
			}),
			showDeleteStoreConfirm && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-4 p-4 rounded-2xl bg-rose-950/70 border border-rose-500/50 shadow-xl space-y-3 animate-in fade-in zoom-in-95",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-start gap-2.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "w-5 h-5 text-rose-400 shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", {
						className: "text-sm font-black text-white",
						children: [
							"Delete \"",
							store.name,
							"\"?"
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-rose-200 mt-1 leading-relaxed",
						children: "This action is permanent and will delete this venue along with all its events and menu listings."
					})] })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 pt-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: handleDeleteStore,
						disabled: isDeletingStore,
						className: "flex-1 py-2 px-3 bg-rose-600 hover:bg-rose-500 text-white font-black text-xs rounded-xl cursor-pointer transition shadow-md",
						children: isDeletingStore ? "Deleting..." : "Yes, Delete This Store"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setShowDeleteStoreConfirm(false),
						className: "py-2 px-4 bg-white/10 hover:bg-white/20 text-gray-300 font-bold text-xs rounded-xl cursor-pointer transition",
						children: "Cancel"
					})]
				})]
			}),
			storeEvents.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				onClick: () => setMainTab("EVENTS"),
				className: "mb-4 p-3 rounded-2xl bg-gradient-to-r from-yellow-500/20 via-[#FACC15]/10 to-transparent border border-[#FACC15]/40 flex items-center justify-between cursor-pointer hover:border-[#FACC15] transition shadow-md active:scale-[0.99]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "w-8 h-8 rounded-xl bg-[#FACC15] text-black flex items-center justify-center font-bold shrink-0",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, { className: "w-4 h-4 stroke-[2.5]" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-xs font-black text-white",
						children: [
							storeEvents.length,
							" Live Event",
							storeEvents.length > 1 ? "s" : "",
							" at ",
							store.name
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[10px] text-gray-300",
						children: "Exclusive passes & tickets for this venue"
					})] })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-xs font-black text-[#FACC15] bg-black/60 px-3 py-1.5 rounded-xl border border-[#FACC15]/30",
					children: mainTab === "EVENTS" ? "Viewing Below ↓" : "View Events ➔"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2 p-1.5 bg-[#141414] rounded-2xl border border-white/10 mb-4 shadow-lg",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => setMainTab("MENU"),
					className: `flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${mainTab === "MENU" ? "bg-[#FACC15] text-black shadow-md shadow-yellow-400/20 scale-[1.01]" : "text-gray-400 hover:text-white bg-transparent hover:bg-white/5"}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Utensils, { className: `w-4 h-4 ${mainTab === "MENU" ? "stroke-[2.5]" : "stroke-2"}` }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Daily Menu" })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => setMainTab("EVENTS"),
					className: `flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${mainTab === "EVENTS" ? "bg-[#FACC15] text-black shadow-md shadow-yellow-400/20 scale-[1.01]" : "text-gray-400 hover:text-white bg-transparent hover:bg-white/5"}`,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, { className: `w-4 h-4 ${mainTab === "EVENTS" ? "stroke-[2.5]" : "stroke-2"}` }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Events" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: `text-[10px] px-2 py-0.5 rounded-full font-bold ml-0.5 ${mainTab === "EVENTS" ? "bg-black text-[#FACC15]" : storeEvents.length > 0 ? "bg-[#FACC15] text-black font-black" : "bg-white/10 text-gray-400"}`,
							children: storeEvents.length
						})
					]
				})]
			}),
			mainTab === "MENU" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "animate-in fade-in duration-200",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between mb-2.5 gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							className: "text-xs font-bold tracking-widest text-[#FACC15] uppercase",
							children: [store.name, " - DAILY MENU - Order for today"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] text-gray-400",
							children: "To collect at counter today"
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => {
										setCategoryFilter("all");
										setDrinkSubFilter("all");
									},
									className: `text-[10px] font-bold px-2 py-1 rounded-lg transition cursor-pointer ${categoryFilter === "all" ? "bg-[#FACC15] text-black font-extrabold" : "bg-white/5 text-gray-400 hover:text-white"}`,
									children: "All"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => {
										setCategoryFilter("food");
										setDrinkSubFilter("all");
									},
									className: `text-[10px] font-bold px-2 py-1 rounded-lg transition cursor-pointer ${categoryFilter === "food" ? "bg-[#FACC15] text-black font-extrabold" : "bg-white/5 text-gray-400 hover:text-white"}`,
									children: "Food"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setCategoryFilter("drink"),
									className: `text-[10px] font-bold px-2.5 py-1 rounded-lg transition cursor-pointer ${categoryFilter === "drink" ? "bg-[#FACC15] text-black font-extrabold" : "bg-white/5 text-gray-400 hover:text-white"}`,
									children: "Drinks"
								})
							]
						})]
					}),
					categoryFilter === "drink" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-1.5 p-1 bg-[#141414] rounded-xl border border-white/5 mb-3.5 animate-in fade-in duration-150",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setDrinkSubFilter("all"),
								className: `flex-1 py-1.5 px-2 rounded-lg text-[11px] font-bold transition cursor-pointer text-center ${drinkSubFilter === "all" ? "bg-[#FACC15] text-black shadow font-black" : "text-gray-400 hover:text-white"}`,
								children: "All"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setDrinkSubFilter("soft"),
								className: `flex-1 py-1.5 px-2 rounded-lg text-[11px] font-bold transition cursor-pointer text-center ${drinkSubFilter === "soft" ? "bg-[#FACC15] text-black shadow font-black" : "text-gray-400 hover:text-white"}`,
								children: "Soft Drinks"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setDrinkSubFilter("alcohol"),
								className: `flex-1 py-1.5 px-2 rounded-lg text-[11px] font-bold transition cursor-pointer text-center flex items-center justify-center gap-1 ${drinkSubFilter === "alcohol" ? "bg-[#FACC15] text-black shadow font-black" : "text-gray-400 hover:text-white"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Alcohol" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[9px] bg-rose-500/20 text-rose-400 border border-rose-500/30 px-1 rounded font-black",
									children: "18+"
								})]
							})
						]
					}),
					itemsLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-8 text-center text-gray-400 text-xs",
						children: [
							"Loading ",
							store.name,
							" menu..."
						]
					}) : filteredItems.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-8 text-center text-gray-400 text-xs bg-[#1A1A1A] rounded-2xl border border-white/5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mb-2",
							children: "No items found matching the selected filter."
						}), isOwner && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setShowAddModal(true),
							className: "mt-2 bg-[#FACC15] hover:bg-yellow-400 text-black font-extrabold text-xs px-3.5 py-1.5 rounded-xl inline-flex items-center gap-1 shadow cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-3.5 h-3.5 stroke-[3]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Add New Item" })]
						})]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-4",
						children: [userStoreReservations.filter((r) => r.status !== "cancelled" && r.status !== "refunded").length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-[#181818] border border-[#FACC15]/30 rounded-2xl p-3.5 shadow-lg",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between mb-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-2 h-2 rounded-full bg-emerald-400 animate-pulse" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-[11px] font-black text-[#FACC15] uppercase tracking-wider",
										children: ["Your Reserved Items at ", store.name]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-[10px] text-gray-400 font-mono",
									children: [userStoreReservations.filter((r) => r.status !== "cancelled" && r.status !== "refunded").length, " active"]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "space-y-2",
								children: userStoreReservations.filter((r) => r.status !== "cancelled" && r.status !== "refunded").map((res) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									onClick: () => navigateTo("/profile"),
									className: "bg-[#202020] hover:bg-[#252525] p-2.5 rounded-xl border border-white/5 hover:border-[#FACC15]/40 flex items-center justify-between transition cursor-pointer group",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs font-black text-white group-hover:text-[#FACC15] transition block",
										children: res.itemName
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-[10px] text-gray-400",
										children: [
											"Qty: ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
												className: "text-white font-mono",
												children: res.quantity || 1
											}),
											" · ",
											res.status || "PAID"
										]
									})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-1 text-[10px] font-black text-black bg-[#FACC15] px-2.5 py-1 rounded-lg shadow",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(User, { className: "w-3 h-3 stroke-[2.5]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Profile QR" })]
									})]
								}, res.id))
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-2 gap-3",
							children: filteredItems.map((item) => {
								const numericPrice = parseNumericPrice(item.price);
								const matchingRes = userStoreReservations.find((r) => (r.itemId === item.id || r.itemName === item.name) && r.status !== "cancelled" && r.status !== "refunded");
								const isItemReserved = Boolean(matchingRes);
								item.id;
								const isDeleting = deletingItemId === item.id;
								const isAlcohol = Boolean(item.isAlcohol === true || item.subCategory === "alcohol" || isAlcoholItem(item));
								const isAgeRestricted = isAlcohol && userAge < 18;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-[#1A1A1A] rounded-2xl overflow-hidden border border-white/5 shadow-xl flex flex-col justify-between group relative",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "h-28 w-full bg-zinc-800 relative overflow-hidden shrink-0",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
												src: item.image || item.imageUrl || "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=400&q=80",
												alt: item.name,
												className: "w-full h-full object-cover",
												loading: "lazy",
												onError: (e) => {
													e.target.src = "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=400&q=80";
												}
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "absolute top-2 left-2 flex flex-col gap-1 items-start",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "bg-black/80 backdrop-blur-sm text-white text-[9px] font-black px-2 py-0.5 rounded uppercase",
													children: item.subCategory ? item.subCategory.toUpperCase() : item.category || "FOOD"
												}), isAlcohol && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "bg-rose-600/90 text-white text-[8px] font-black px-1.5 py-0.2 rounded shadow",
													children: "18+ ALCOHOL"
												})]
											}),
											isItemReserved && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "absolute top-2 right-2",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "bg-[#FACC15] text-black text-[9px] font-black px-2 py-0.5 rounded shadow",
													children: "RESERVED ✓"
												})
											})
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "p-3 flex-1 flex flex-col justify-between",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center justify-between gap-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
													className: "font-bold text-white text-xs tracking-tight line-clamp-1",
													children: item.name
												}), item.allowIngredientRemoval && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "text-[9px] font-black text-amber-950 bg-amber-400 px-1.5 py-0.5 rounded shadow-xs shrink-0 flex items-center gap-1",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Utensils, { className: "w-2.5 h-2.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Cancel Items" })]
												})]
											}),
											item.description && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-[10px] text-gray-400 line-clamp-2 mt-0.5 leading-snug",
												children: item.description
											}),
											item.ingredients && item.ingredients.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "flex flex-wrap gap-1 mt-1.5",
												children: item.ingredients.map((ing) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[9px] font-medium text-gray-300 bg-white/5 px-1.5 py-0.5 rounded border border-white/5",
													children: ing
												}, ing))
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "text-[#FACC15] font-black text-sm mt-1",
												children: ["R", numericPrice.toFixed(0)]
											})
										] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-2.5 pt-2 border-t border-white/5 space-y-1.5",
											children: [(() => {
												const inCartItem = storeCartItems.find((ci) => ci.menuItemId === item.id);
												const inCartQty = inCartItem?.quantity || 0;
												if (isAgeRestricted) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													onClick: () => handleReserveItem(item),
													className: "w-full py-2 px-1.5 rounded-xl bg-rose-950/60 hover:bg-rose-900/60 border border-rose-500/40 text-rose-300 font-black text-[10px] flex items-center justify-center gap-1 transition cursor-pointer",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldAlert, { className: "w-3 h-3 text-rose-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
														"18+ Restrict (Age ",
														userAge,
														")"
													] })]
												});
												if (inCartQty > 0) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "space-y-1",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex items-center justify-between bg-[#0D47A1] text-white rounded-xl p-1 shadow-md",
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
																type: "button",
																onClick: () => updateCartQuantity(store.id, item.id, inCartQty - 1),
																className: "w-7 h-7 rounded-lg bg-white/20 hover:bg-white/30 flex items-center justify-center font-black text-xs cursor-pointer",
																children: "-"
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
																className: "text-xs font-black px-1",
																children: [inCartQty, " in Cart"]
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
																type: "button",
																onClick: () => updateCartQuantity(store.id, item.id, inCartQty + 1),
																className: "w-7 h-7 rounded-lg bg-white/20 hover:bg-white/30 flex items-center justify-center font-black text-xs cursor-pointer",
																children: "+"
															})
														]
													}), item.allowIngredientRemoval && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
														type: "button",
														onClick: () => setSelectedCustomizingItem(item),
														className: "w-full py-1.5 px-2 rounded-xl bg-amber-400 text-black hover:bg-yellow-400 text-[10px] font-black flex items-center justify-center gap-1 shadow-xs transition cursor-pointer",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Utensils, { className: "w-3 h-3 text-black" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: inCartItem?.removedIngredients && inCartItem.removedIngredients.length > 0 ? `Customized (No ${inCartItem.removedIngredients.join(", ")}) - Edit` : "Customize Recipe (Cancel Items)" })]
													})]
												});
												if (item.allowIngredientRemoval || item.category === "food" && item.ingredients && item.ingredients.length > 0) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													onClick: () => setSelectedCustomizingItem(item),
													className: "w-full py-2.5 px-2 rounded-xl bg-[#D32F2F] hover:bg-red-700 active:scale-95 text-white font-black text-xs flex items-center justify-center gap-1.5 shadow-md transition cursor-pointer touch-manipulation",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Utensils, { className: "w-3.5 h-3.5 text-[#FACC15]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Select Ingredients & Add • R", numericPrice.toFixed(0)] })]
												});
												return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													onClick: () => addToCart(store.id, store.name, item, 1),
													className: "w-full py-2 px-2 rounded-xl bg-[#D32F2F] hover:bg-red-700 active:scale-95 text-white font-black text-xs flex items-center justify-center gap-1 shadow-md transition cursor-pointer touch-manipulation",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-3.5 h-3.5 stroke-[3]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Add to Cart • R", numericPrice.toFixed(0)] })]
												});
											})(), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-1.5 pt-0.5",
												children: [isItemReserved && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													onClick: () => navigateTo("/profile"),
													className: "flex-1 py-1 px-1.5 rounded-lg bg-[#FACC15] text-black text-[9px] font-black flex items-center justify-center gap-1 shadow transition cursor-pointer",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(User, { className: "w-2.5 h-2.5 stroke-[2.5]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Paid · Profile QR" })]
												}), isOwner && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => handleDeleteItem(item.id, item.name),
													disabled: isDeleting,
													title: `Delete ${item.name}`,
													className: "p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/25 active:scale-95 border border-rose-500/30 text-rose-400 transition cursor-pointer ml-auto disabled:opacity-50",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-3 h-3" })
												})]
											})]
										})]
									})]
								}, item.id);
							})
						})]
					})
				]
			}),
			mainTab === "EVENTS" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-4 animate-in fade-in duration-200",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, { className: "w-4 h-4 text-[#FACC15]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							className: "text-sm font-black text-white uppercase tracking-wider",
							children: ["Events at ", store.name]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] text-gray-400 mt-0.5",
						children: "Exclusive live events & ticket passes for this venue"
					})] }), isOwner && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: openNewStoreEventModal,
						className: "bg-[#FACC15] hover:bg-yellow-400 active:scale-95 text-black font-extrabold text-[11px] px-3 py-1.5 rounded-xl flex items-center gap-1 shadow cursor-pointer transition",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-3.5 h-3.5 stroke-[3]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Add Event" })]
					})]
				}), storeEvents.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-[#161616] rounded-2xl p-8 border border-white/5 text-center shadow-md",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, { className: "w-10 h-10 text-gray-600 mx-auto mb-2" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-white font-bold text-sm mb-1",
							children: [
								"No Events Listed for ",
								store.name,
								" Yet"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-gray-400 text-xs mb-4",
							children: "Events hosted at this venue will appear here."
						}),
						isOwner && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: openNewStoreEventModal,
							className: "bg-[#FACC15] hover:bg-yellow-400 text-black font-extrabold text-xs px-4 py-2 rounded-xl inline-flex items-center gap-1.5 shadow cursor-pointer transition",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-3.5 h-3.5 stroke-[3]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Create First Event" })]
						})
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "space-y-4",
					children: storeEvents.map((event) => {
						const stats = getEventTicketStats(event, tickets);
						const isClosed = event.status === "Closed";
						const salesBlocked = stats.isSoldOut || isClosed;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-[#181818] hover:bg-[#202020] rounded-2xl overflow-hidden border border-white/10 hover:border-[#FACC15]/40 shadow-xl transition-all group",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "w-full h-36 bg-zinc-800 relative overflow-hidden",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
										src: event.imageUrl || "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=800&q=80",
										alt: event.title,
										className: "w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "absolute top-2.5 right-2.5 flex items-center gap-1.5",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: `text-[9px] font-bold px-2 py-0.5 rounded-full shadow backdrop-blur-sm border ${stats.isSoldOut ? "bg-rose-950/90 text-rose-300 border-rose-500/50" : isClosed ? "bg-amber-950/90 text-amber-300 border-amber-500/50" : "bg-emerald-950/90 text-emerald-400 border-emerald-500/40"}`,
											children: stats.isSoldOut ? `SOLD OUT (${stats.soldCount}/${stats.maxLimit})` : isClosed ? "Sales Closed" : stats.hasLimit ? `${stats.remaining} / ${stats.maxLimit} Tickets Left` : "Open Entry"
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "absolute bottom-2 left-2.5",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "bg-black/85 backdrop-blur-sm text-[#FACC15] text-[9px] font-extrabold px-2 py-0.5 rounded-md border border-white/10",
											children: [store.name, " EXCLUSIVE"]
										})
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-3 space-y-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-start justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
											className: "text-base font-black text-white leading-snug group-hover:text-[#FACC15] transition",
											children: event.title
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-lg font-black text-[#FACC15] shrink-0 font-mono",
											children: event.price
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2.5 text-xs text-gray-300 flex-wrap",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-1 text-[#FACC15]",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-semibold",
													children: event.date
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "•" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-1 text-gray-400",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: event.location || store.location })]
											})
										]
									}),
									event.description && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-gray-400 leading-relaxed pt-1",
										children: event.description
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "pt-2.5 border-t border-white/5 flex items-center justify-between gap-2 flex-wrap",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[10px] font-bold text-gray-500",
											children: stats.hasLimit ? `Sold: ${stats.soldCount} / ${stats.maxLimit}` : `Venue ID: ${store.id}`
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2 flex-wrap",
											children: [
												isOwner && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													onClick: () => openEditStoreEventModal(event),
													className: "py-2 px-2.5 rounded-xl bg-white/10 hover:bg-[#FACC15] hover:text-black text-gray-200 border border-white/15 transition cursor-pointer flex items-center gap-1 text-xs font-bold",
													title: "Edit this event",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PenLine, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Edit" })]
												}),
												isOwner && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													onClick: () => setConfirmDeleteEventId(event.id),
													className: "py-2 px-2.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 hover:text-rose-300 border border-rose-500/20 transition cursor-pointer flex items-center gap-1 text-xs font-bold",
													title: "Delete this event",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Delete" })]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													onClick: () => setSelectedBuyingEvent(event),
													className: "py-2 px-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs flex items-center gap-1.5 transition cursor-pointer border border-white/10",
													title: "View event menu and pre-order food & drinks",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Utensils, { className: "w-3.5 h-3.5 text-[#FACC15]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Menu" })]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													disabled: salesBlocked,
													onClick: () => handleBuyTicket(event),
													className: `px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 transition shadow font-extrabold ${salesBlocked ? "bg-zinc-800 text-gray-500 border border-zinc-700 cursor-not-allowed" : "bg-[#FACC15] hover:bg-yellow-400 active:scale-95 text-black cursor-pointer"}`,
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ticket, { className: "w-3.5 h-3.5 stroke-[2.5]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: stats.isSoldOut ? "Sold Out" : isClosed ? "Closed" : "Buy Ticket / Pass" })]
												})
											]
										})]
									}),
									confirmDeleteEventId === event.id && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mt-2 p-3 bg-rose-950/70 border border-rose-500/50 rounded-xl space-y-2 animate-in fade-in",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-1.5 text-xs text-rose-200 font-bold",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "w-3.5 h-3.5 text-rose-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
												"Are you sure you want to delete event \"",
												event.title,
												"\"?"
											] })]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => handleDeleteEvent(event.id, event.title),
												disabled: isDeletingEvent,
												className: "flex-1 py-1.5 px-3 bg-rose-600 hover:bg-rose-500 text-white font-black text-xs rounded-lg cursor-pointer transition shadow",
												children: isDeletingEvent ? "Deleting..." : "Yes, Delete Event"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => setConfirmDeleteEventId(null),
												className: "py-1.5 px-3 bg-white/10 hover:bg-white/20 text-gray-300 font-bold text-xs rounded-lg cursor-pointer transition",
												children: "Cancel"
											})]
										})]
									}),
									isOwner && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "pt-2",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EventQrShareCard, {
											event,
											compact: true
										})
									})
								]
							})]
						}, event.id);
					})
				})]
			}),
			showAddModal && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-[#1A1A1A] border border-white/10 rounded-3xl p-5 max-w-sm w-full shadow-2xl text-white animate-in zoom-in-95 duration-200",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between pb-3 border-b border-white/10 mb-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "w-8 h-8 rounded-xl bg-[#FACC15]/20 text-[#FACC15] flex items-center justify-center",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Utensils, { className: "w-4 h-4" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-sm font-black text-white",
								children: "Add Food / Drink"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[10px] text-gray-400",
								children: store.name
							})] })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setShowAddModal(false),
							className: "text-gray-400 hover:text-white p-1 rounded-lg transition cursor-pointer",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: handleAddItemSubmit,
						className: "space-y-3.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block text-[11px] font-bold text-gray-300 mb-1",
								children: "Item Name"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								required: true,
								placeholder: "e.g. Flame Grilled Wings or Corona",
								value: itemName,
								onChange: (e) => setItemName(e.target.value),
								className: "w-full bg-[#121212] border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white placeholder:text-gray-600 focus:border-[#FACC15] focus:outline-none transition"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block text-[11px] font-bold text-gray-300 mb-1",
								children: "Price (Rands)"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "absolute left-3 top-2.5 text-xs font-bold text-[#FACC15]",
									children: "R"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "number",
									step: "0.01",
									min: "1",
									required: true,
									placeholder: "e.g. 75",
									value: price,
									onChange: (e) => setPrice(e.target.value),
									className: "w-full bg-[#121212] border border-white/10 rounded-xl pl-8 pr-3 py-2.5 text-xs text-white placeholder:text-gray-600 focus:border-[#FACC15] focus:outline-none transition font-mono font-bold"
								})]
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block text-[11px] font-bold text-gray-300 mb-1",
								children: "Category"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								value: category,
								onChange: (e) => setCategory(e.target.value),
								className: "w-full bg-[#121212] border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white focus:border-[#FACC15] focus:outline-none transition",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "Food",
									children: "Food"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "Drink",
									children: "Drink"
								})]
							})] }),
							category.toLowerCase() === "drink" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "animate-in fade-in duration-150",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block text-[11px] font-bold text-[#FACC15] mb-1",
										children: "Drink Sub-Type"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										value: subCategory,
										onChange: (e) => setSubCategory(e.target.value),
										className: "w-full bg-[#121212] border border-[#FACC15]/40 rounded-xl px-3 py-2.5 text-xs text-white focus:border-[#FACC15] focus:outline-none transition font-semibold",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "soft",
											children: "Soft Drink"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "alcohol",
											children: "Alcohol (18+)"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[10px] text-gray-400 mt-1",
										children: subCategory === "alcohol" ? "Alcohol items require users to be 18+ and show ID at collection." : "Soft drinks are available for all ages."
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "block text-[11px] font-bold text-gray-300 mb-1 flex items-center justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Item Picture (Upload from Phone)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[10px] text-emerald-400",
										children: "Gallery & Camera"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									ref: itemFileInputRef,
									type: "file",
									accept: "image/*",
									onChange: handleItemImageFileChange,
									className: "hidden"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									onClick: async () => {
										if (!(await ensurePhotosPermission()).granted) return;
										itemFileInputRef.current?.click();
									},
									className: "border-2 border-dashed border-white/20 hover:border-[#FACC15] rounded-xl p-3 text-center cursor-pointer transition bg-[#121212] hover:bg-[#1a1a1a] flex items-center gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center shrink-0",
										children: imageUrl && imageUrl.startsWith("data:") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
											src: imageUrl,
											alt: "Preview",
											className: "w-10 h-10 object-cover rounded-lg"
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, { className: "w-5 h-5 text-[#FACC15]" })
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-left flex-1 min-w-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs font-bold text-white truncate",
											children: itemImageFileName ? `Selected: ${itemImageFileName}` : "Choose Photo or Take Picture"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[10px] text-gray-400",
											children: "Tap to open phone gallery or camera"
										})]
									})]
								})
							] }),
							category === "Food" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2.5 animate-in fade-in duration-150",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between mb-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "text-[11px] font-bold text-gray-300",
											children: "Meal Ingredients"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[10px] text-gray-400",
											children: "comma-separated"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										placeholder: "e.g. rice, chicken, achaar, salad",
										value: itemIngredientsText,
										onChange: (e) => setItemIngredientsText(e.target.value),
										className: "w-full bg-[#121212] border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder:text-gray-600 focus:border-[#FACC15] focus:outline-none transition"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex flex-wrap gap-1 mt-1.5",
										children: [
											"rice",
											"chicken",
											"achaar",
											"salad",
											"chips",
											"polony",
											"cheese",
											"beef patty"
										].map((chip) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => {
												const current = itemIngredientsText.split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
												if (!current.includes(chip)) setItemIngredientsText(current.concat(chip).join(", "));
											},
											className: "px-2 py-0.5 rounded-lg bg-white/5 hover:bg-white/15 text-gray-300 hover:text-white text-[10px] font-medium border border-white/10 transition cursor-pointer",
											children: ["+", chip]
										}, chip))
									})
								] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-[#121212] p-2.5 rounded-xl border border-white/10 flex items-center justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										htmlFor: "storeAllowRemovalToggle",
										className: "text-white font-bold text-xs block cursor-pointer",
										children: "Allow Ingredient Removal"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[10px] text-gray-400",
										children: "Customers can uncheck ingredients (e.g. \"No salad\", \"No achaar\")"
									})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "relative inline-flex items-center cursor-pointer shrink-0 ml-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											id: "storeAllowRemovalToggle",
											type: "checkbox",
											checked: itemAllowRemoval,
											onChange: (e) => setItemAllowRemoval(e.target.checked),
											className: "sr-only peer"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "w-10 h-6 bg-zinc-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#FACC15]" })]
									})]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "pt-2 flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setShowAddModal(false),
									className: "flex-1 py-2.5 rounded-xl border border-white/10 text-xs font-bold text-gray-400 hover:text-white transition cursor-pointer",
									children: "Cancel"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "submit",
									disabled: isSubmitting,
									className: "flex-1 py-2.5 rounded-xl bg-[#FACC15] hover:bg-yellow-400 active:scale-95 text-black font-extrabold text-xs transition cursor-pointer shadow disabled:opacity-50",
									children: isSubmitting ? "Adding..." : "Add Item"
								})]
							})
						]
					})]
				})
			}),
			showAddEventModal && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-[#1A1A1A] border border-white/10 rounded-3xl p-5 max-w-sm w-full shadow-2xl text-white animate-in zoom-in-95 duration-200 my-auto max-h-[92vh] flex flex-col",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between pb-3 border-b border-white/10 mb-3 shrink-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "w-8 h-8 rounded-xl bg-[#FACC15] text-black flex items-center justify-center font-bold",
								children: editingStoreEvent ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PenLine, { className: "w-4 h-4 stroke-[2.5]" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, { className: "w-4 h-4 stroke-[2.5]" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-sm font-black text-white",
								children: editingStoreEvent ? "Edit Event" : "Add an Event"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[10px] text-[#FACC15] font-semibold",
								children: store.name
							})] })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => {
								setEventActionError(null);
								setEditingStoreEvent(null);
								setShowAddEventModal(false);
							},
							className: "w-7 h-7 rounded-full bg-white/5 hover:bg-white/15 text-gray-400 hover:text-white flex items-center justify-center transition cursor-pointer",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: handleAddEventSubmit,
						className: "space-y-3 text-xs overflow-y-auto pr-1 flex-1",
						children: [
							eventActionError && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-2.5 bg-red-950/80 border border-red-500/40 rounded-xl text-red-200 text-[11px] flex items-start gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "w-4 h-4 text-red-400 shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: eventActionError })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block text-[11px] font-bold text-gray-300 mb-1",
								children: "Event Name *"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								required: true,
								placeholder: "e.g. All White Spring Festival",
								value: eventName,
								onChange: (e) => setEventName(e.target.value),
								className: "w-full bg-[#121212] border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white placeholder:text-gray-600 focus:border-[#FACC15] focus:outline-none transition font-semibold"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DatePickerInput, {
								label: "Event Date & Time",
								value: eventDateTime,
								onChange: (val) => setEventDateTime(val),
								includeTime: true,
								required: true
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block text-[11px] font-bold text-gray-300 mb-1",
								children: "Event Description *"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
								rows: 2,
								required: true,
								placeholder: "Describe DJ lineup, themes, VIP table booking, and gate policies...",
								value: eventDescription,
								onChange: (e) => setEventDescription(e.target.value),
								className: "w-full bg-[#121212] border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder:text-gray-600 focus:border-[#FACC15] focus:outline-none transition leading-relaxed resize-none"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "block text-[11px] font-bold text-gray-300 mb-1",
									children: "Event Poster Image (Upload or URL)"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2 mb-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										disabled: isUploadingEventPoster,
										onClick: async () => {
											if (!(await ensurePhotosPermission()).granted) return;
											posterFileInputRef.current?.click();
										},
										className: "flex-1 bg-[#222] hover:bg-[#2A2A2A] border border-white/10 hover:border-[#FACC15]/40 text-gray-200 text-xs font-bold py-2.5 px-3 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer transition disabled:opacity-60",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, { className: "w-3.5 h-3.5 text-[#FACC15]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isUploadingEventPoster ? "Optimizing Poster..." : "Upload Poster from Device" })]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										ref: posterFileInputRef,
										id: "event-poster-upload-input",
										type: "file",
										accept: "image/*",
										disabled: isUploadingEventPoster,
										onChange: handleImageFileUpload,
										className: "hidden"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "relative mb-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "url",
										placeholder: "Or paste poster URL (https://...)",
										value: eventPosterImage,
										onChange: (e) => {
											setEventPosterImage(e.target.value);
											setEventPosterPreview(e.target.value);
										},
										className: "w-full bg-[#121212] border border-white/10 rounded-xl pl-8 pr-3 py-2 text-[11px] text-white placeholder:text-gray-600 focus:border-[#FACC15] focus:outline-none transition"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Image, { className: "w-3.5 h-3.5 text-gray-500 absolute left-3 top-2.5 pointer-events-none" })]
								}),
								eventPosterPreview ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "relative rounded-xl overflow-hidden border-2 border-[#FACC15] h-28 w-full bg-black/50 mb-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
											src: eventPosterPreview,
											alt: "Poster Preview",
											className: "w-full h-full object-cover"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "absolute top-1.5 left-1.5 bg-black/80 backdrop-blur-sm text-[#FACC15] text-[9px] font-black px-2 py-0.5 rounded",
											children: "LIVE PREVIEW"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => {
												setEventPosterImage("");
												setEventPosterPreview("");
											},
											className: "absolute top-1.5 right-1.5 bg-black/80 hover:bg-black text-rose-400 p-1 rounded-full border border-white/20 transition cursor-pointer",
											title: "Remove image",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-3.5 h-3.5" })
										})
									]
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "p-2 bg-[#121212] rounded-xl border border-white/5 text-[10px] text-gray-500 text-center",
									children: "No image uploaded. A curated nightlife poster will be used as default."
								})
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-2 gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "block text-[11px] font-bold text-gray-300 mb-1",
									children: "Ticket Price *"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "relative",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "absolute left-3 top-2.5 text-[#FACC15] font-bold text-xs font-mono",
										children: "R"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										required: true,
										placeholder: "150",
										value: eventTicketPrice,
										onChange: (e) => setEventTicketPrice(e.target.value),
										className: "w-full bg-[#121212] border border-white/10 rounded-xl pl-7 pr-3 py-2 text-xs text-white placeholder:text-gray-600 focus:border-[#FACC15] focus:outline-none transition font-mono font-bold"
									})]
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "block text-[11px] font-bold text-gray-300 mb-1",
									children: "Ticket Sales Limit *"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "number",
									min: editingStoreEvent ? Math.max(1, getEventTicketStats(editingStoreEvent, tickets).soldCount) : 1,
									required: true,
									placeholder: "200",
									value: ticketsAvailable,
									onChange: (e) => setTicketsAvailable(e.target.value),
									className: "w-full bg-[#121212] border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder:text-gray-600 focus:border-[#FACC15] focus:outline-none transition font-mono font-bold"
								})] })]
							}),
							editingStoreEvent && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between gap-2 bg-[#121212] px-3 py-2 rounded-xl border border-white/10",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[11px] font-bold text-gray-300",
									children: "Ticket Sales Status:"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									value: eventStatus,
									onChange: (e) => setEventStatus(e.target.value),
									className: "bg-[#1A1A1A] text-white px-2.5 py-1 rounded-lg border border-white/15 text-xs font-bold focus:outline-none focus:border-[#FACC15]",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "Open",
										children: "Open"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "Closed",
										children: "Closed"
									})]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "pt-2 flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => {
										setEditingStoreEvent(null);
										setShowAddEventModal(false);
									},
									className: "flex-1 py-2.5 rounded-xl border border-white/10 text-xs font-bold text-gray-400 hover:text-white transition cursor-pointer",
									children: "Cancel"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "submit",
									disabled: isSubmittingEvent,
									className: "flex-1 py-2.5 rounded-xl bg-[#FACC15] hover:bg-yellow-400 active:scale-95 text-black font-extrabold text-xs transition cursor-pointer shadow disabled:opacity-50 flex items-center justify-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, { className: "w-3.5 h-3.5 stroke-[2.5]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isSubmittingEvent ? editingStoreEvent ? "Saving..." : "Publishing..." : editingStoreEvent ? "Save Changes" : "Save & Publish" })]
								})]
							})
						]
					})]
				})
			}),
			selectedReserveItem && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FoodReserveModal, {
				item: selectedReserveItem,
				store,
				onClose: () => setSelectedReserveItem(null)
			}),
			storeCartSummary.totalQuantity > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed bottom-14 left-0 right-0 z-40 px-4 py-2 flex justify-center pointer-events-none",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-md bg-[#0D47A1] text-white rounded-2xl p-3 shadow-2xl border-2 border-white/20 flex items-center justify-between gap-3 pointer-events-auto animate-in slide-in-from-bottom duration-200",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center relative",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShoppingBag, { className: "w-5 h-5 text-white" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "absolute -top-1 -right-1 w-4 h-4 bg-[#D32F2F] text-white text-[9px] font-black rounded-full flex items-center justify-center border border-white",
								children: storeCartSummary.totalQuantity
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-xs font-black truncate max-w-[130px] sm:max-w-[160px]",
							children: [store.name, " Cart"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-[10px] text-blue-200",
							children: [
								storeCartSummary.totalQuantity,
								" items • R",
								storeCartSummary.subtotal.toFixed(2),
								" (+ R",
								storeCartSummary.platformFee,
								" fee)"
							]
						})] })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setIsCartOpen(true),
						className: "py-2.5 px-3.5 bg-[#D32F2F] hover:bg-red-700 active:scale-95 text-white font-black text-xs rounded-xl shadow-lg transition flex items-center gap-1.5 cursor-pointer shrink-0",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["View Cart • R", storeCartSummary.total.toFixed(2)] })
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StoreCartDrawer, {
				storeId: store.id,
				storeName: store.name,
				storeLocation: store.location,
				storeOwnerId: store.ownerId,
				isOpen: isCartOpen,
				onClose: () => setIsCartOpen(false),
				onOrderCreated: (order) => {
					setConfirmedOrder(order);
					setIsSuccessModalOpen(true);
				}
			}),
			selectedCustomizingItem && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MealCustomizerModal, {
				item: selectedCustomizingItem,
				storeId: store.id,
				storeName: store.name,
				isOpen: Boolean(selectedCustomizingItem),
				onClose: () => setSelectedCustomizingItem(null),
				onAddToCart: (item, qty, customization) => {
					addToCart(store.id, store.name, item, qty, customization);
					setToast({
						message: customization.removedIngredients.length > 0 ? `Added customized ${item.name} (No ${customization.removedIngredients.join(", ")})` : `Added ${item.name} to cart`,
						type: "success"
					});
				}
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MallOrderSuccessModal, {
				order: confirmedOrder,
				isOpen: isSuccessModalOpen,
				onClose: () => setIsSuccessModalOpen(false)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(VendorOrderPickupModal, {
				storeId: store.id,
				storeName: store.name,
				isOpen: isPickupModalOpen,
				onClose: () => setIsPickupModalOpen(false)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StoreOwnerMessagesModal, {
				storeId: store.id,
				storeName: store.name,
				isOpen: isMessagesModalOpen,
				onClose: () => setIsMessagesModalOpen(false),
				onOpenScanner: () => setIsPickupModalOpen(true)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StoreWorkersModal, {
				storeId: store.id,
				storeName: store.name,
				isOpen: isWorkersModalOpen,
				onClose: () => setIsWorkersModalOpen(false)
			}),
			showDeliveryPricingModal && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-[#151515] border border-[#FACC15]/40 rounded-3xl w-full max-w-md p-5 space-y-4 shadow-2xl",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "w-9 h-9 rounded-xl bg-emerald-600/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Truck, { className: "w-5 h-5" })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "text-sm font-black text-white",
									children: "Delivery Prices (3 Options)"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[11px] text-gray-400",
									children: store.name
								})] })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setShowDeliveryPricingModal(false),
								className: "w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-gray-300 flex items-center justify-center cursor-pointer",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-gray-300 leading-relaxed",
							children: "Set the 3 delivery fees customers can choose from at checkout:"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							onSubmit: async (e) => {
								e.preventDefault();
								const nextPrices = {
									onRoad: Math.max(0, Number(dpOnRoad) || 0),
									house: Math.max(0, Number(dpHouse) || 0),
									callOut: Math.max(0, Number(dpCallOut) || 0)
								};
								setIsSavingDeliveryPrices(true);
								await updateStore(store.id, { deliveryPrices: nextPrices });
								setIsSavingDeliveryPrices(false);
								setShowDeliveryPricingModal(false);
								setToast({
									message: `Saved delivery prices: On-Road R${nextPrices.onRoad.toFixed(2)}, House R${nextPrices.house.toFixed(2)}, Call Out R${nextPrices.callOut.toFixed(2)}`,
									type: "success"
								});
							},
							className: "space-y-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "text-[11px] font-black text-gray-200 block",
											children: "1. On-Road Delivery (ZAR)"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "number",
											min: "0",
											step: "0.01",
											required: true,
											value: dpOnRoad,
											onChange: (e) => setDpOnRoad(e.target.value),
											className: "w-full bg-black/70 border border-white/15 rounded-xl px-3 py-2.5 text-sm font-black text-white focus:outline-none focus:border-[#FACC15]"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[10px] text-gray-400 block",
											children: "Customer meets the courier along the main road"
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "text-[11px] font-black text-gray-200 block",
											children: "2. Delivery to Your House (ZAR)"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "number",
											min: "0",
											step: "0.01",
											required: true,
											value: dpHouse,
											onChange: (e) => setDpHouse(e.target.value),
											className: "w-full bg-black/70 border border-white/15 rounded-xl px-3 py-2.5 text-sm font-black text-white focus:outline-none focus:border-[#FACC15]"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[10px] text-gray-400 block",
											children: "Direct drop-off to the customer's house / gate"
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "text-[11px] font-black text-gray-200 block",
											children: "3. Call Out (ZAR)"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "number",
											min: "0",
											step: "0.01",
											required: true,
											value: dpCallOut,
											onChange: (e) => setDpCallOut(e.target.value),
											className: "w-full bg-black/70 border border-white/15 rounded-xl px-3 py-2.5 text-sm font-black text-white focus:outline-none focus:border-[#FACC15]"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[10px] text-gray-400 block",
											children: "Special call-out delivery service"
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2 pt-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => {
											setDpOnRoad(String(deliveryPricing.onRoad));
											setDpHouse(String(deliveryPricing.house));
											setDpCallOut(String(deliveryPricing.callOut));
										},
										className: "px-3 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-gray-200 font-bold text-xs transition cursor-pointer",
										children: "Reset to Default"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "submit",
										disabled: isSavingDeliveryPrices,
										className: "flex-1 py-2.5 px-4 rounded-xl bg-[#FACC15] hover:bg-yellow-400 text-black font-black text-xs transition cursor-pointer disabled:opacity-50",
										children: isSavingDeliveryPrices ? "Saving..." : "Save 3 Delivery Prices"
									})]
								})
							]
						})
					]
				})
			})
		]
	});
};
export { StoreDetailPage, StoreDetailPage as default };
