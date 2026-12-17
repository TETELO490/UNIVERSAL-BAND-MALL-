import { r as __toESM } from "./rolldown-runtime-SbdDWaPq-v12.js";
import { B as Phone, T as ShieldCheck, _t as Globe, f as Upload, in as Banknote, jt as Contact, kt as CreditCard, n as X, u as User, un as require_react } from "./vendor-icons-O6RP-fHD-v12.js";
import { A as formatEventDate, Ft as safeApiFetch, N as isEventExpired, Nt as isSafeHttpsPaymentUrl, Pn as updateDoc, bn as isFirestoreQuotaExceeded, cn as db, it as pickRealContact, mn as getDoc, n as useApp, pt as getEventTicketStats, un as doc, xn as markFirestoreQuotaExceeded, yn as isFirestoreQuotaError } from "./index-B7GAm4hK-v12.js";
import { t as PayAtWebViewModal } from "./PayAtWebViewModal-Bzk1onSU-v12.js";
import { t as require_jsx_runtime } from "./vendor-react-BIa8ob-y-v12.js";
// src/components/modals/BuyTicketModal.tsx
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var BuyTicketModal = () => {
	const { selectedBuyingEvent, setSelectedBuyingEvent, events, tickets, currentUser, buyTicket, buyTicketWithPayShap, updateTicketPaymentStatus, setSelectedTicket, setActiveModal } = useApp();
	const [paymentMode, setPaymentMode] = (0, import_react.useState)("payat");
	const [payAtResult, setPayAtResult] = (0, import_react.useState)(null);
	const [fullName, setFullName] = (0, import_react.useState)(currentUser.fullName || currentUser.name || "");
	const [phone, setPhone] = (0, import_react.useState)(currentUser.phone || "");
	const [payerName, setPayerName] = (0, import_react.useState)(currentUser.fullName || currentUser.name || "");
	const [proofImage, setProofImage] = (0, import_react.useState)("");
	const [quantity, setQuantity] = (0, import_react.useState)(1);
	const [loading, setLoading] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)(null);
	const [copiedCapitec, setCopiedCapitec] = (0, import_react.useState)(false);
	const liveEvent = (0, import_react.useMemo)(() => {
		if (!selectedBuyingEvent) return null;
		return events.find((e) => e.id === selectedBuyingEvent.id) || selectedBuyingEvent;
	}, [events, selectedBuyingEvent]);
	const ticketStats = (0, import_react.useMemo)(() => getEventTicketStats(liveEvent, tickets), [liveEvent, tickets]);
	const availableTiers = (0, import_react.useMemo)(() => {
		return ticketStats.availableTiers;
	}, [ticketStats]);
	const [selectedTierId, setSelectedTierId] = (0, import_react.useState)(() => availableTiers[0]?.id || "general");
	(0, import_react.useEffect)(() => {
		if (availableTiers.length > 0 && !availableTiers.some((t) => t.id === selectedTierId)) setSelectedTierId(availableTiers[0].id);
	}, [availableTiers, selectedTierId]);
	(0, import_react.useEffect)(() => {
		if (ticketStats.hasLimit && ticketStats.remaining !== null && ticketStats.remaining > 0 && quantity > ticketStats.remaining) setQuantity(ticketStats.remaining);
	}, [
		ticketStats.hasLimit,
		ticketStats.remaining,
		quantity
	]);
	if (!liveEvent) return null;
	const isExpired = isEventExpired(liveEvent);
	const isClosed = liveEvent.status === "Closed";
	const isSoldOut = ticketStats.isSoldOut;
	const selectedTierObj = availableTiers.find((t) => t.id === selectedTierId) || availableTiers[0] || {
		id: "general",
		name: "General Admission",
		shortName: "GENERAL",
		price: parseFloat(liveEvent.price.replace(/[^0-9.]/g, "")) || 0,
		formattedPrice: liveEvent.price || "R0",
		badge: "🎟️ GENERAL"
	};
	const totalCost = selectedTierObj.price * quantity;
	const balanceAfter = currentUser.walletBalance - totalCost;
	const purchaseBlocked = isExpired || isClosed || isSoldOut;
	const handlePickFromContacts = async () => {
		const contact = await pickRealContact();
		if (!contact.granted || contact.cancelled) return;
		if (contact.name && !fullName.trim()) setFullName(contact.name);
		if (contact.phone) setPhone(contact.phone);
	};
	const handlePurchase = async (e) => {
		e.preventDefault();
		if (isExpired) {
			setError("This event has already passed. Tickets are no longer available for purchase.");
			return;
		}
		if (isClosed) {
			setError("Ticket sales for this event are currently closed.");
			return;
		}
		if (isSoldOut) {
			setError("Sold Out! All tickets for this event have been sold.");
			return;
		}
		if (ticketStats.hasLimit && ticketStats.remaining !== null && quantity > ticketStats.remaining) {
			setError(`Only ${ticketStats.remaining} ticket(s) remaining for this event.`);
			return;
		}
		if (!fullName.trim()) {
			setError("Please enter attendee full name.");
			return;
		}
		if (paymentMode === "capitec" && !payerName.trim()) {
			setError("Please enter the name of the person paying (Payer Name).");
			return;
		}
		const cleanPhone = phone.replace(/\s+/g, "");
		if (!cleanPhone || cleanPhone.length < 9) {
			setError("Please provide a valid attendee mobile phone number (min 9-10 digits).");
			return;
		}
		setLoading(true);
		setError(null);
		if (paymentMode === "payat") {
			if (totalCost < 5) {
				setError(`Pay@ Gateway requires at least R5.00. Your total is R${totalCost.toFixed(2)} — select Wallet for orders under R5.00.`);
				setLoading(false);
				return;
			}
			const orderNumber = `UB-${Date.now().toString(36).toUpperCase()}`;
			try {
				const originBase = typeof window !== "undefined" && window.location?.origin && /^https:\/\/.+/i.test(window.location.origin) ? window.location.origin : "";
				const settingsSnap = !isFirestoreQuotaExceeded() ? await Promise.race([getDoc(doc(db, "app_settings", "payat_public")), new Promise((resolve) => setTimeout(() => resolve(null), 2500))]).catch((e) => {
					if (isFirestoreQuotaError(e)) markFirestoreQuotaExceeded();
					return null;
				}) : null;
				let savedMerchantId = "";
				let savedTerminalId = "TERM-001";
				let savedApiUrl = "";
				let savedMode;
				if (settingsSnap && typeof settingsSnap.exists === "function" && settingsSnap.exists()) {
					const sData = settingsSnap.data() || {};
					const rawMerchantId = String(sData.merchantId || "").trim();
					savedMerchantId = !rawMerchantId || rawMerchantId === "11700_951424" ? "951424" : rawMerchantId;
					const rawTerminalId = String(sData.terminalId || "TERM-001").trim();
					savedTerminalId = !rawTerminalId || rawTerminalId === savedMerchantId || rawTerminalId === "11700_951424" || rawTerminalId === "951424" ? "TERM-001" : rawTerminalId;
					if (sData.mode === "sandbox" || sData.mode === "live") savedMode = sData.mode;
					const candidateUrl = String(sData.apiUrl || "").trim();
					if (candidateUrl && /^https?:\/\//i.test(candidateUrl) && !candidateUrl.toLowerCase().includes("payat.io/qr") && !candidateUrl.toLowerCase().includes("go.payat.co.za")) savedApiUrl = candidateUrl;
				}
				const amountInCents = Math.round(totalCost * 100);
				const successUrl = originBase ? `${originBase}/checkout/success?ref=${encodeURIComponent(orderNumber)}&amount=${amountInCents}` : void 0;
				const failureUrl = originBase ? `${originBase}/checkout/failed?ref=${encodeURIComponent(orderNumber)}&amount=${amountInCents}` : void 0;
				const res = await safeApiFetch("/api/create-payment", {
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({
						amount: totalCost,
						amountInRands: totalCost,
						userId: currentUser?.id && currentUser.id !== "guest_user" ? currentUser.id : void 0,
						orderId: orderNumber,
						orderNumber,
						description: `${liveEvent.title} (${selectedTierObj.name}) x${quantity}`,
						customerId: currentUser?.id && currentUser.id !== "guest_user" ? currentUser.id : void 0,
						customerName: fullName.trim(),
						customerPhone: phone.trim(),
						customerEmail: currentUser?.email || void 0,
						merchantId: savedMerchantId || void 0,
						terminalId: savedTerminalId,
						apiUrl: savedApiUrl || void 0,
						mode: savedMode,
						successUrl,
						failureUrl,
						cancelUrl: failureUrl ? `${failureUrl}&cancelled=1` : void 0
					})
				});
				const rawBody = await res.text().catch(() => "");
				let data = {};
				try {
					data = rawBody ? JSON.parse(rawBody) : {};
				} catch {
					data = {};
				}
				const checkoutUrl = String(data?.checkout_url || data?.paymentUrl || "");
				if (!res.ok || !data?.success || !isSafeHttpsPaymentUrl(checkoutUrl)) {
					setError(data?.error || (rawBody && !rawBody.trim().startsWith("<") ? rawBody.slice(0, 180) : `Pay@ checkout server returned HTTP ${res.status || "network error"}. Please retry in a moment.`));
					return;
				}
				const paymentUrl = checkoutUrl;
				const paymentKey = String(data.paymentKey || data.sessionId || "");
				const resolvedRef = String(data.merchantReference || data.reference || orderNumber);
				const resolvedMode = data.environment === "staging" ? "sandbox" : "live";
				const ticketRes = await buyTicketWithPayShap(liveEvent, {
					fullName: fullName.trim(),
					phone: phone.trim(),
					quantity,
					ticketTier: selectedTierObj.name,
					tierPrice: selectedTierObj.formattedPrice,
					payshapReference: `Pay@ E-Pay (${resolvedRef})`,
					selectedBank: "Pay@ Gateway"
				});
				const ticketId = ticketRes?.ticket?.id || "";
				if (ticketId && (paymentKey || resolvedRef)) await Promise.race([safeApiFetch("/api/payat/attach-ticket", {
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({
						paymentKey,
						reference: resolvedRef,
						ticketId,
						attachToken: data.attachToken
					})
				}).catch(() => {}), new Promise((resolve) => setTimeout(resolve, 1e3))]);
				try {
					localStorage.setItem("ub_pending_payat_order", JSON.stringify({
						orderDocId: ticketId || resolvedRef,
						ticketId,
						ticketObj: ticketRes?.ticket,
						orderNumber: resolvedRef,
						paymentKey,
						sessionId: paymentKey,
						accountNumber: data.accountNumber,
						expiresAt: data.expiresAt,
						mode: resolvedMode,
						eventId: liveEvent.id,
						totalRands: totalCost,
						eventTitle: liveEvent.title,
						ticketTier: selectedTierObj.name,
						attendeeName: fullName.trim(),
						paymentUrl,
						timestamp: Date.now()
					}));
				} catch {}
				setPayAtResult({
					orderDocId: ticketId || resolvedRef,
					ticketId,
					ticketObj: ticketRes?.ticket,
					orderNumber: resolvedRef,
					totalRands: totalCost,
					paymentUrl,
					paymentKey,
					sessionId: paymentKey,
					attachToken: data.attachToken,
					accountNumber: data.accountNumber,
					expiresAt: data.expiresAt,
					mode: resolvedMode,
					eventTitle: liveEvent.title,
					ticketTier: selectedTierObj.name,
					attendeeName: fullName.trim(),
					quantity
				});
			} catch (err) {
				setError(err?.message || "Failed to initialize Pay@ Gateway checkout.");
			} finally {
				setLoading(false);
			}
		} else if (paymentMode === "capitec") {
			const res = await buyTicketWithPayShap(liveEvent, {
				fullName: fullName.trim(),
				phone: phone.trim(),
				quantity,
				ticketTier: selectedTierObj.name,
				tierPrice: selectedTierObj.formattedPrice,
				payshapReference: `Capitec Transfer - Payer: ${payerName.trim()}`,
				selectedBank: "Capitec Bank"
			});
			setLoading(false);
			if (res.success && res.ticket) {
				if (proofImage && res.ticket.id && !isFirestoreQuotaExceeded()) try {
					await updateDoc(doc(db, "tickets", res.ticket.id), {
						proofImage,
						payerName: payerName.trim(),
						paymentMethod: "Capitec Direct Transfer"
					});
				} catch (e) {
					if (isFirestoreQuotaError(e)) markFirestoreQuotaExceeded();
				}
				setSelectedBuyingEvent(null);
				setSelectedTicket(res.ticket);
				setActiveModal("ticket-detail");
			} else if (res.error) setError(res.error);
		} else {
			const res = await buyTicket(liveEvent, {
				fullName: fullName.trim(),
				phone: phone.trim(),
				quantity,
				ticketTier: selectedTierObj.name,
				tierPrice: selectedTierObj.formattedPrice
			});
			setLoading(false);
			if (res.success && res.ticket) {
				setSelectedBuyingEvent(null);
				setSelectedTicket(res.ticket);
				setActiveModal("ticket-detail");
			} else if (res.error) setError(res.error);
		}
	};
	if (payAtResult) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PayAtWebViewModal, {
		isOpen: true,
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
		eventTitle: payAtResult.eventTitle,
		ticketTier: payAtResult.ticketTier,
		attendeeName: payAtResult.attendeeName,
		paidItems: [{
			name: `${payAtResult.eventTitle} (${payAtResult.ticketTier})`,
			quantity: payAtResult.quantity || 1,
			price: payAtResult.totalRands
		}],
		successHeading: "Your Ticket Is Ready!",
		successActionLabel: "View My Ticket Pass",
		onPaymentSuccess: () => {
			if (payAtResult.ticketId) updateTicketPaymentStatus(payAtResult.ticketId, "PAID", `Pay@ Live Gateway Verified (${payAtResult.orderNumber})`);
		},
		onViewTicket: () => {
			const rawTicket = tickets.find((t) => payAtResult.ticketId && (t.id === payAtResult.ticketId || t.ticketId === payAtResult.ticketId) || t.id === payAtResult.orderDocId) || payAtResult.ticketObj;
			const tObj = rawTicket ? {
				...rawTicket,
				paymentStatus: "PAID",
				status: "valid"
			} : null;
			setPayAtResult(null);
			setSelectedBuyingEvent(null);
			if (tObj) {
				setSelectedTicket(tObj);
				setActiveModal("ticket-detail");
			}
		},
		onClose: () => {
			setPayAtResult(null);
			setSelectedBuyingEvent(null);
		}
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-sm bg-[#1A1A1A] rounded-2xl border border-white/10 p-5 shadow-2xl relative animate-in fade-in zoom-in-95 max-h-[92vh] overflow-y-auto",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setSelectedBuyingEvent(null),
					className: "absolute top-4 right-4 text-gray-400 hover:text-white p-1 rounded-lg focus:outline-none cursor-pointer",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-5 h-5" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2.5 mb-3.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "w-8 h-8 rounded-full bg-[#FACC15] flex items-center justify-center text-black font-black text-xs",
						children: "UB"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-base font-bold text-white tracking-tight",
						children: "Buy Event Ticket"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] text-gray-400",
						children: "Pay@ Gateway, Capitec & Pass"
					})] })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-[#121212] rounded-2xl p-3.5 border border-white/5 mb-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[10px] font-extrabold uppercase tracking-wider text-[#FACC15]",
								children: liveEvent.title
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[9px] font-mono text-gray-400 bg-white/5 px-1.5 py-0.5 rounded",
								children: formatEventDate(liveEvent.date)
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-gray-400 mt-0.5",
							children: [
								liveEvent.location,
								" • ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
									className: "text-white",
									children: selectedTierObj.formattedPrice
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-3 pt-2.5 border-t border-white/10 space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[10px] font-bold text-gray-300 uppercase tracking-wider block",
								children: "Select Ticket Tier:"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid grid-cols-2 gap-1.5",
								children: availableTiers.map((tier) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setSelectedTierId(tier.id),
									className: `p-2.5 rounded-xl text-left border transition cursor-pointer flex flex-col justify-between ${selectedTierId === tier.id ? "bg-[#FACC15] text-black border-[#FACC15] font-black shadow-md" : "bg-[#1E1E1E] text-white border-white/10 hover:border-white/30"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[10px] font-black uppercase tracking-tight truncate",
											children: tier.badge
										}), tier.remaining <= 10 && tier.remaining > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-[9px] bg-rose-500/20 text-rose-300 font-bold px-1 rounded",
											children: [
												"Only ",
												tier.remaining,
												" left!"
											]
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between mt-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xs font-black",
											children: tier.formattedPrice
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-[9px] opacity-75 font-mono",
											children: [
												tier.soldCount,
												"/",
												tier.maxLimit,
												" sold"
											]
										})]
									})]
								}, tier.id))
							})]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-3 gap-1 p-1 bg-black/60 rounded-xl border border-white/10 text-[10px] mb-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setPaymentMode("payat"),
							className: `py-2 px-1.5 rounded-lg font-bold flex items-center justify-center gap-1 transition cursor-pointer ${paymentMode === "payat" ? "bg-[#FACC15] text-black font-black" : "text-gray-400 hover:text-white"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Globe, { className: "w-3.5 h-3.5 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "truncate",
								children: "Pay@ Gateway"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setPaymentMode("capitec"),
							className: `py-2 px-1.5 rounded-lg font-bold flex items-center justify-center gap-1 transition cursor-pointer ${paymentMode === "capitec" ? "bg-white/20 text-white font-black" : "text-gray-400 hover:text-white"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-3.5 h-3.5 shrink-0 text-[#FACC15]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "truncate",
								children: "Capitec"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setPaymentMode("wallet"),
							className: `py-2 px-1.5 rounded-lg font-bold flex items-center justify-center gap-1 transition cursor-pointer ${paymentMode === "wallet" ? "bg-white/20 text-white font-black" : "text-gray-400 hover:text-white"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Banknote, { className: "w-3.5 h-3.5 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "truncate",
								children: "Wallet"
							})]
						})
					]
				}),
				paymentMode === "payat" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-[#121212] border border-[#FACC15]/40 rounded-xl p-3 mb-3 space-y-1.5 text-xs",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between text-xs",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[#FACC15] font-black uppercase text-[10px]",
								children: "Pay@ Gateway Checkout"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-sm font-black text-white font-mono",
								children: ["R", totalCost.toFixed(2)]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-[11px] text-gray-300 leading-snug",
							children: [
								"Tapping ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
									className: "text-[#FACC15]",
									children: "Pay with Pay@ Gateway"
								}),
								" creates a secure checkout session and redirects you to Pay@ Gateway to pay ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
									className: "text-white",
									children: ["R", totalCost.toFixed(2)]
								}),
								" using ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
									className: "text-white",
									children: "Card, EFT, or QR"
								}),
								"."
							]
						}),
						totalCost < 5 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] text-amber-300 bg-amber-500/10 border border-amber-500/30 rounded-lg px-2.5 py-1.5 font-semibold",
							children: "Pay@ Gateway requires at least R5.00. Use Wallet for orders under R5.00."
						})
					]
				}),
				paymentMode === "capitec" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-[#18181B] border border-[#FACC15]/40 rounded-xl p-3.5 mb-3 space-y-2 text-xs",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-[11px] font-black text-[#FACC15] uppercase tracking-wider",
							children: "Capitec Direct Transfer"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-gray-200 leading-snug font-medium text-[11px]",
							children: [
								"We are still fixing our payment system. If you want to buy the ticket now, send money to this Capitec number:",
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
									className: "text-[#FACC15] font-mono text-sm block mt-1 tracking-wider",
									children: "0763046653"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "pt-1 flex items-center justify-between text-[11px] text-gray-300 border-t border-white/10",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Amount Due: ", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
								className: "text-white font-mono",
								children: ["R", totalCost.toFixed(2)]
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => {
									navigator.clipboard?.writeText("0763046653");
									setCopiedCapitec(true);
									setTimeout(() => setCopiedCapitec(false), 2e3);
								},
								className: "bg-white/10 hover:bg-white/20 text-[#FACC15] font-bold px-2.5 py-1 rounded-lg text-[10px] cursor-pointer",
								children: copiedCapitec ? "Copied ✓" : "Copy Number"
							})]
						})
					]
				}),
				paymentMode === "wallet" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-black/50 rounded-xl p-3 border border-white/5 mb-3 text-xs space-y-1.5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between text-gray-400",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Wristband Balance:" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "font-bold text-white",
								children: ["R", currentUser.walletBalance.toFixed(2)]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between text-gray-400",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								"Total (",
								quantity,
								"x Pass",
								quantity > 1 ? "es" : "",
								"):"
							] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "font-bold text-red-400",
								children: ["-R", totalCost.toFixed(2)]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between pt-1.5 border-t border-white/10 font-bold text-white",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Balance After:" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: balanceAfter >= 0 ? "text-emerald-400" : "text-red-400",
								children: ["R", balanceAfter.toFixed(2)]
							})]
						})
					]
				}),
				error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "p-3 mb-3 bg-red-950/80 border border-red-500/30 rounded-xl text-red-200 text-xs",
					children: error
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: handlePurchase,
					className: "space-y-3 text-xs",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block text-gray-300 font-semibold mb-1 flex items-center gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(User, { className: "w-3.5 h-3.5 text-[#FACC15]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Attendee Full Name" })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "text",
							required: true,
							disabled: purchaseBlocked,
							placeholder: "e.g. Sipho Nkosi",
							value: fullName,
							onChange: (e) => setFullName(e.target.value),
							className: "w-full bg-[#121212] text-white p-2.5 rounded-xl border border-white/10 focus:border-[#FACC15] focus:outline-none disabled:opacity-50"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block text-gray-300 font-semibold mb-1 flex items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "flex items-center gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Phone, { className: "w-3.5 h-3.5 text-[#FACC15]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Primary Mobile Phone" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								disabled: purchaseBlocked,
								onClick: handlePickFromContacts,
								className: "text-[10px] bg-white/10 hover:bg-white/20 text-[#FACC15] font-bold px-2 py-0.5 rounded-md transition inline-flex items-center gap-1 cursor-pointer disabled:opacity-50",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Contact, { className: "w-3 h-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Pick Contact" })]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "tel",
							required: true,
							disabled: purchaseBlocked,
							placeholder: "e.g. 082 123 4567",
							value: phone,
							onChange: (e) => setPhone(e.target.value),
							className: "w-full bg-[#121212] text-white p-2.5 rounded-xl border border-yellow-400/30 focus:border-[#FACC15] focus:outline-none font-mono disabled:opacity-50"
						})] }),
						paymentMode === "capitec" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block text-gray-300 font-semibold mb-1 flex items-center gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(User, { className: "w-3.5 h-3.5 text-[#FACC15]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Name of Who Is Paying (Payer Name)" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								required: true,
								placeholder: "e.g. Thabo Mokoena (Account Name)",
								value: payerName,
								onChange: (e) => setPayerName(e.target.value),
								className: "w-full bg-[#121212] text-white p-2.5 rounded-xl border border-white/10 focus:border-[#FACC15] focus:outline-none"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[10px] text-gray-400 mt-1",
								children: "So someone can know who is paying."
							})
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block text-gray-300 font-semibold mb-1 flex items-center gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, { className: "w-3.5 h-3.5 text-[#FACC15]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Upload Picture / Proof of Payment" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "w-full min-h-[48px] bg-[#121212] hover:bg-[#1c1c1c] border border-dashed border-white/20 rounded-xl px-3 flex items-center justify-center gap-2 text-xs font-bold text-gray-300 cursor-pointer transition",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, { className: "w-4 h-4 text-[#FACC15] shrink-0" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "truncate",
										children: proofImage ? "Picture uploaded ✓" : "Choose payment screenshot / receipt"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "file",
										accept: "image/*",
										className: "hidden",
										onChange: (e) => {
											const file = e.target.files?.[0];
											if (!file) return;
											const reader = new FileReader();
											reader.onload = () => {
												if (typeof reader.result === "string") setProofImage(reader.result);
											};
											reader.readAsDataURL(file);
										}
									})
								]
							}),
							proofImage && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-2 flex items-center gap-2 bg-black/40 p-2 rounded-xl border border-emerald-500/30",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: proofImage,
									alt: "Proof",
									className: "w-10 h-10 object-cover rounded-lg border border-emerald-500/40"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[10px] text-emerald-400 font-bold",
									children: "Picture uploaded to show you paid!"
								})]
							})
						] })] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "pt-2",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "submit",
								disabled: loading || paymentMode === "wallet" && balanceAfter < 0 || purchaseBlocked,
								className: `w-full font-extrabold py-3.5 rounded-xl transition flex items-center justify-center gap-2 text-xs ${purchaseBlocked ? "bg-zinc-800 text-gray-500 border border-zinc-700 cursor-not-allowed opacity-60" : "bg-[#FACC15] hover:bg-yellow-400 active:scale-95 text-black shadow-lg shadow-yellow-400/20 disabled:opacity-50 cursor-pointer"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CreditCard, { className: "w-4 h-4 stroke-[2.5]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: loading ? paymentMode === "payat" ? "Creating secure payment..." : "Processing..." : paymentMode === "payat" ? `Pay R${totalCost.toFixed(2)} with Pay@ Gateway` : paymentMode === "capitec" ? `Submit Capitec Proof & Get Ticket • R${totalCost.toFixed(2)}` : `Confirm & Pay R${totalCost.toFixed(2)} with Wallet` })]
							})
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-3 text-center flex items-center justify-center gap-1.5 text-[10px] text-gray-400",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-3.5 h-3.5 text-emerald-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Pay@ live gateway & Capitec transfers admin approved" })]
				})
			]
		})
	});
};
export { BuyTicketModal, BuyTicketModal as default };
