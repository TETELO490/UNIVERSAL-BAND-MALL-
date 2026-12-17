import { r as __toESM } from "./rolldown-runtime-SbdDWaPq-v12.js";
import { At as Copy, Bt as CircleCheck, Et as Download, Ft as Clock, Ht as CircleAlert, Q as MapPin, S as Smartphone, T as ShieldCheck, Vt as CircleCheckBig, Xt as Calendar, _ as Trash2, c as Utensils, n as X, qt as Check, un as require_react } from "./vendor-icons-O6RP-fHD-v12.js";
import { C as doesUserPersonallyOwnTicket, Dt as isTicketPaid, E as getUserOwnedStoreIds, Et as getEventPayshapReference, Ot as isTicketWaitingPayment, T as getUserOwnedEventIds, V as normalizePhoneDigits, k as isUserVerifiedAdminSession, n as useApp, yt as formatPhoneForViewer } from "./index-B7GAm4hK-v12.js";
import { t as require_jsx_runtime } from "./vendor-react-BIa8ob-y-v12.js";
// src/components/modals/TicketDetailModal.tsx
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var TicketDetailModal = () => {
	const { selectedTicket: rawSelectedTicket, currentUser, setActiveModal, setSelectedTicket, stores, events, tickets, mallOrders, openEventFoodPreorder, tymebankPayshapNumber, supportedBanks, updateTicketSelectedBank, navigateTo, adminApproveTicketPayment, adminDeleteTicket } = useApp();
	const [copied, setCopied] = (0, import_react.useState)(false);
	const [copiedRef, setCopiedRef] = (0, import_react.useState)(false);
	const [copiedNumber, setCopiedNumber] = (0, import_react.useState)(false);
	const [phoneTapActive, setPhoneTapActive] = (0, import_react.useState)(false);
	const [nfcWriteStatus, setNfcWriteStatus] = (0, import_react.useState)("");
	const [offlineNotice, setOfflineNotice] = (0, import_react.useState)(null);
	const [approvingTicket, setApprovingTicket] = (0, import_react.useState)(false);
	const [confirmingDelete, setConfirmingDelete] = (0, import_react.useState)(false);
	const [deletingTicket, setDeletingTicket] = (0, import_react.useState)(false);
	if (!rawSelectedTicket) return null;
	const selectedTicket = tickets.find((t) => t.id === rawSelectedTicket.id || t.ticketId === rawSelectedTicket.id) || rawSelectedTicket;
	const isPersonalTicket = doesUserPersonallyOwnTicket(selectedTicket, currentUser);
	const isVerifiedAdmin = isUserVerifiedAdminSession(currentUser);
	const ownedEventIds = getUserOwnedEventIds(currentUser, events, stores);
	const ownedStoreIds = getUserOwnedStoreIds(currentUser, stores);
	const canOrganizerInspect = selectedTicket.eventId && ownedEventIds.has(selectedTicket.eventId) || selectedTicket.storeId && ownedStoreIds.has(selectedTicket.storeId);
	if (!isPersonalTicket && !isVerifiedAdmin && !canOrganizerInspect) return null;
	const tPhoneDigits = normalizePhoneDigits(selectedTicket.attendeePhone || selectedTicket.customerPhone || "");
	const linkedPreorderOrder = mallOrders.find((o) => o.status !== "cancelled" && (o.id === selectedTicket.preorderOrderId || selectedTicket.eventId && o.eventId === selectedTicket.eventId && (selectedTicket.userId && o.customerId === selectedTicket.userId || selectedTicket.customerQrId && o.customerQrId === selectedTicket.customerQrId || tPhoneDigits.length >= 7 && normalizePhoneDigits(o.customerPhone) === tPhoneDigits))) || null;
	const resolvedPreorderSummary = selectedTicket.preorderSummary || (linkedPreorderOrder ? linkedPreorderOrder.items.map((it) => `${it.quantity}× ${it.name}`).join(", ") : "");
	const hasResolvedPreorder = Boolean(selectedTicket.hasFoodPreorder || resolvedPreorderSummary);
	const isPaidPass = isTicketPaid(selectedTicket);
	const isAlreadyScanned = selectedTicket.status === "used" || selectedTicket.status === "inside" || selectedTicket.attendanceStatus === "INSIDE" || selectedTicket.attendanceStatus === "EXITED" || Boolean(selectedTicket.checkedAt) || Boolean(selectedTicket.checkedInAt) || Array.isArray(selectedTicket.attendanceLogs) && selectedTicket.attendanceLogs.length > 0;
	const resolvedLocation = selectedTicket.eventLocation?.trim() || stores.find((s) => s.id === selectedTicket.storeId)?.location || events.find((e) => e.id === selectedTicket.eventId)?.location || selectedTicket.storeName || "Venue Location";
	selectedTicket.payshapReference || getEventPayshapReference(selectedTicket.eventTitle || selectedTicket.eventName);
	const canAdminApprove = isVerifiedAdmin;
	const handleAdminBackupApprove = async () => {
		setApprovingTicket(true);
		try {
			await adminApproveTicketPayment(selectedTicket.id || selectedTicket.ticketId);
		} finally {
			setApprovingTicket(false);
		}
	};
	const handleStartPhoneToPhoneTap = async () => {
		setPhoneTapActive(true);
		setNfcWriteStatus("Transmitting gate pass...");
		const customerId = selectedTicket.attendeePhone || selectedTicket.ticketId || selectedTicket.userId || selectedTicket.id;
		if (typeof window !== "undefined" && "NDEFReader" in window) try {
			await new window.NDEFReader().write({ records: [{
				recordType: "text",
				data: customerId
			}] });
			setNfcWriteStatus("NFC pass active! Hold phones back-to-back.");
		} catch (err) {
			console.warn("NDEF write warning:", err);
			setNfcWriteStatus("Hold back-to-back with staff phone (Requires Android Chrome with NFC ON).");
		}
		else setNfcWriteStatus("Phone NFC ready. Hold back-to-back with staff phone or show your Profile ONE QR.");
	};
	const closeModal = () => {
		setActiveModal(null);
		setSelectedTicket(null);
	};
	const handleCopyCode = () => {
		navigator.clipboard?.writeText(selectedTicket.bandCode);
		setCopied(true);
		setTimeout(() => setCopied(false), 2500);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-sm bg-[#1A1A1A] rounded-2xl border border-white/10 p-5 shadow-2xl relative animate-in fade-in zoom-in-95 max-h-[92vh] overflow-y-auto",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: closeModal,
					className: "absolute top-4 right-4 text-gray-400 hover:text-white p-1 rounded-lg focus:outline-none",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-5 h-5" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "text-center mb-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "w-10 h-10 rounded-full bg-[#FACC15] flex items-center justify-center text-black font-black text-sm mx-auto mb-2 shadow-md",
							children: "UB"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-lg font-bold text-white tracking-tight",
							children: "Universal Band Entry Pass"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-gray-400",
							children: "Use your Profile ONE QR or tap your physical wristband at the gate"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-[#121212] rounded-2xl border border-white/10 p-4 relative overflow-hidden",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between pb-3 border-b border-white/5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[10px] font-bold text-[#FACC15] uppercase tracking-wider block",
									children: "Official Access Ticket"
								}), selectedTicket.ticketTier && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "bg-[#FACC15] text-black font-black text-[9px] px-2 py-0.5 rounded-md uppercase",
									children: selectedTicket.ticketTier
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-base font-bold text-white tracking-tight",
								children: selectedTicket.eventTitle
							})] }), isTicketWaitingPayment(selectedTicket) ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "bg-amber-500/20 text-amber-300 border border-amber-500/50 text-[10px] font-black px-2.5 py-0.5 rounded-full flex items-center gap-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "w-3 h-3" }), " WAITING FOR PAYMENT"]
							}) : isTicketPaid(selectedTicket) ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "bg-emerald-950/80 text-emerald-400 border border-emerald-500/40 text-[10px] font-black px-2.5 py-0.5 rounded-full flex items-center gap-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheckBig, { className: "w-3 h-3" }), " PAID ✅"]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "bg-emerald-950/80 text-emerald-400 border border-emerald-500/40 text-[10px] font-bold px-2 py-0.5 rounded-full",
								children: selectedTicket.status
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "py-3 space-y-2 text-xs",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-black/50 p-2.5 rounded-xl border border-white/5 space-y-1.5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-gray-400 text-[11px]",
												children: "Attendee Name:"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-bold text-white",
												children: selectedTicket.attendeeName || selectedTicket.customerName
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-gray-400 text-[11px]",
												children: "Primary Phone:"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-mono font-bold text-[#FACC15]",
												children: formatPhoneForViewer(selectedTicket.attendeePhone || selectedTicket.customerPhone, currentUser, isVerifiedAdmin)
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between pt-1 border-t border-white/5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-gray-400 text-[11px]",
												children: "Live Gate Status:"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: `font-black uppercase text-[10px] px-2 py-0.5 rounded-full ${(selectedTicket.attendanceStatus || (selectedTicket.status === "used" ? "INSIDE" : "OUTSIDE")) === "INSIDE" ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40" : selectedTicket.attendanceStatus === "EXITED" ? "bg-blue-500/20 text-blue-300 border border-blue-500/40" : "bg-zinc-800 text-gray-300"}`,
												children: [selectedTicket.attendanceStatus || (selectedTicket.status === "used" ? "INSIDE" : "OUTSIDE"), selectedTicket.insideSince ? ` (Since ${selectedTicket.insideSince})` : ""]
											})]
										})
									]
								}),
								isTicketWaitingPayment(selectedTicket) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-amber-950/60 border border-amber-500/40 rounded-xl p-3 space-y-2.5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-[10px] font-black uppercase text-amber-300 tracking-wider flex items-center gap-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "AWAITING FOR PAYMENT" })]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[10px] font-black text-amber-200 tabular-nums",
												children: selectedTicket.price
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-2.5",
											children: [selectedTicket.payshapRequestSent ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "bg-emerald-500/20 border border-emerald-400/50 rounded-lg px-2.5 py-2 text-[11px] font-bold text-emerald-200",
												children: [
													"Payment Request Sent — Open your ",
													selectedTicket.selectedBank || "banking",
													" app now and approve the payment request."
												]
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "bg-black/60 border border-amber-400/30 rounded-lg p-2.5 space-y-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-xs font-bold text-white leading-snug",
													children: "Wait for a payment request from us, then open your banking app and approve it."
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-[10px] text-amber-200/90 leading-snug",
													children: "You do not need to send money manually to any number. Once we send the request, simply approve it in your banking app and your ticket will be confirmed as PAID ✅."
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "bg-black/60 p-2.5 rounded-lg border border-[#FACC15]/40 space-y-1.5",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
														htmlFor: "ticket-detail-bank-select",
														className: "text-[10px] text-gray-300 font-bold block",
														children: "Your Bank / Account for Payment Approval"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
														id: "ticket-detail-bank-select",
														value: selectedTicket.selectedBank || "",
														onChange: (e) => {
															if (e.target.value) updateTicketSelectedBank(selectedTicket.id || selectedTicket.ticketId, e.target.value);
														},
														className: "w-full min-h-[40px] bg-[#121212] border border-white/15 focus:border-[#FACC15] rounded-lg px-2.5 py-2 text-xs font-bold text-[#FACC15] focus:outline-none cursor-pointer",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
															value: "",
															disabled: true,
															children: "-- Select your bank --"
														}), supportedBanks.map((bank) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
															value: bank,
															children: bank
														}, bank))]
													}),
													selectedTicket.selectedBank && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
														className: "text-[10px] text-emerald-300 font-semibold",
														children: [
															"Selected: ",
															selectedTicket.selectedBank,
															" — Watch your banking app for our payment request."
														]
													})
												]
											})]
										}),
										canAdminApprove && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "pt-2.5 border-t border-amber-500/30 space-y-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center justify-between text-[10px] font-black uppercase text-emerald-400",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "flex items-center gap-1",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-3.5 h-3.5" }), " Admin / Organiser Manual Backup"]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-gray-400 font-normal",
													children: "Direct Override"
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												disabled: approvingTicket,
												onClick: handleAdminBackupApprove,
												className: "w-full min-h-[44px] bg-emerald-500 hover:bg-emerald-400 active:scale-[0.98] text-black font-black text-xs rounded-xl flex items-center justify-center gap-1.5 shadow-md shadow-emerald-500/20 transition cursor-pointer disabled:opacity-50",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 stroke-[2.5]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: approvingTicket ? "Approving Payment..." : "Approve Payment (Admin Backup)" })]
											})]
										})
									]
								}),
								isTicketPaid(selectedTicket) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-emerald-950/60 border border-emerald-500/40 rounded-xl p-3 space-y-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2 text-xs font-black text-emerald-300",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheckBig, { className: "w-4 h-4 text-emerald-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Ticket Confirmed - PAID ✅" })]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-[11px] font-semibold text-emerald-200/90",
										children: [
											selectedTicket.customerName || selectedTicket.attendeeName,
											" · ",
											selectedTicket.ticketTier || "General",
											" · ",
											selectedTicket.price,
											" · ",
											selectedTicket.eventTitle,
											" ",
											selectedTicket.eventDate
										]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-[#FACC15]/10 border border-[#FACC15]/30 rounded-xl p-3 flex items-start gap-2.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "w-8 h-8 rounded-lg bg-[#FACC15] text-black flex items-center justify-center shrink-0 mt-0.5 shadow-md",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "w-4 h-4 text-black stroke-[2.5]" })
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0 flex-1",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[10px] uppercase font-black tracking-wider text-[#FACC15] block",
												children: "Event Location & Venue"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-xs font-black text-white block leading-snug break-words",
												children: resolvedLocation
											}),
											selectedTicket.storeName && selectedTicket.storeName !== resolvedLocation && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-[10px] text-gray-300 block mt-0.5 font-medium",
												children: ["Venue: ", selectedTicket.storeName]
											})
										]
									})]
								}),
								hasResolvedPreorder ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-gradient-to-r from-purple-950/80 via-indigo-950/80 to-purple-900/80 border border-purple-500/50 rounded-xl p-3 text-xs space-y-1",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-[10px] font-black uppercase text-purple-300 tracking-wider flex items-center gap-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Utensils, { className: "w-3.5 h-3.5 text-purple-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isPersonalTicket ? "Event Food Pre-Ordered 🍔🥤" : "Customer Pre-Ordered Food 🍔🥤" })]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "bg-emerald-500 text-black font-black text-[9px] px-1.5 py-0.2 rounded uppercase",
												children: "Paid"
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-white font-bold text-xs",
											children: resolvedPreorderSummary
										}),
										linkedPreorderOrder && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-[10px] text-purple-200 font-semibold",
											children: [
												"Order #",
												linkedPreorderOrder.orderNumber,
												" • Total R",
												Number(linkedPreorderOrder.total || 0).toFixed(2),
												" • Status: ",
												linkedPreorderOrder.status
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[10px] text-gray-300",
											children: isPersonalTicket ? "Vendor will verify your pre-ordered meals when scanning this pass." : "Scan Customer ONE QR on handover to release this food/drink pre-order."
										})
									]
								}) : !isPersonalTicket ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "w-full py-2.5 px-3.5 bg-zinc-800/80 text-gray-300 font-semibold text-xs rounded-xl border border-white/10 flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Utensils, { className: "w-4 h-4 shrink-0 text-gray-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Attendee has not placed an event food/drink pre-order yet." })]
								}) : !isPaidPass ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "w-full py-2.5 px-3.5 bg-zinc-800/80 text-amber-300 font-bold text-xs rounded-xl border border-amber-500/30 flex items-center justify-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "w-4 h-4 shrink-0 text-amber-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Food pre-order unlocks after ticket payment is approved" })]
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										const targetEv = events.find((e) => e.id === selectedTicket.eventId) || {
											id: selectedTicket.eventId || "evt_1",
											title: selectedTicket.eventTitle || "Event",
											date: selectedTicket.eventDate || "Event Day",
											location: resolvedLocation,
											price: selectedTicket.price || "R0",
											imageUrl: "",
											status: "Open",
											category: "Events",
											storeId: selectedTicket.storeId || ""
										};
										closeModal();
										openEventFoodPreorder(targetEv);
									},
									className: "w-full py-3 px-3.5 bg-gradient-to-r from-[#FACC15] via-amber-400 to-yellow-500 hover:brightness-110 active:scale-95 text-black font-black text-xs rounded-xl shadow-lg transition flex items-center justify-center gap-2 cursor-pointer border border-yellow-300",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Utensils, { className: "w-4 h-4 text-black stroke-[2.5]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Pre-Order Event Food & Menu 🍔🥤" })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between text-xs text-gray-300 pt-0.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, { className: "w-4 h-4 text-[#FACC15] shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-bold text-white",
											children: selectedTicket.eventDate
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-black text-xs text-[#FACC15] bg-black/60 px-2.5 py-1 rounded-md border border-white/10",
										children: selectedTicket.price
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between pt-1 border-t border-white/5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-gray-400 text-[11px]",
										children: "Ticket Code / NFC:"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										onClick: handleCopyCode,
										className: "flex items-center gap-1 font-mono font-bold text-[#FACC15] text-xs hover:underline focus:outline-none cursor-pointer",
										title: "Click to copy band code",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: selectedTicket.ticketId || selectedTicket.bandCode }), copied ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-3 h-3 text-emerald-400" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "w-3 h-3" })]
									})]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative my-3 flex items-center",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "w-3 h-5 bg-[#1A1A1A] rounded-r-full -ml-4" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "flex-1 border-t-2 border-dashed border-zinc-700 mx-2" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "w-3 h-5 bg-[#1A1A1A] rounded-l-full -mr-4" })
							]
						}),
						isPersonalTicket && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "bg-black/40 border border-[#FACC15]/30 rounded-2xl p-3.5 my-2 text-center space-y-2.5",
							children: isAlreadyScanned ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs font-black text-rose-400",
								children: [
									"Single-Use Ticket Already Scanned (",
									selectedTicket.attendanceStatus || "USED",
									"). No re-entry allowed."
								]
							}) : !isPaidPass ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-bold text-amber-300",
								children: "Gate pass locked — awaiting payment approval before ONE QR activation."
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-bold text-white",
									children: "This single-use ticket is linked to your permanent Profile ONE QR."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-[11px] text-gray-400",
									children: ["Show your ONE QR on the Profile tab at the gate — ID: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-mono text-[#FACC15]",
										children: selectedTicket.id
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => {
										closeModal();
										navigateTo("/profile");
									},
									className: "w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-[#FACC15] hover:bg-yellow-400 text-black font-black text-xs transition cursor-pointer",
									children: "Open My ONE QR on Profile"
								})
							] })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "h-7 w-full flex items-center justify-center gap-0.5 mt-2 bg-white/5 py-1 px-3 rounded",
							children: [
								3,
								1,
								2,
								4,
								1,
								3,
								2,
								1,
								4,
								2,
								3,
								1,
								2,
								4,
								2,
								1,
								3,
								2,
								4,
								1,
								3,
								2
							].map((h, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: `bg-gray-400 w-1 rounded-sm`,
								style: { height: `${h * 4 + 8}px` }
							}, i))
						})
					]
				}),
				isPersonalTicket && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-4 space-y-2",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						disabled: !isPaidPass || isAlreadyScanned,
						onClick: handleStartPhoneToPhoneTap,
						className: "w-full py-3.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:bg-zinc-800 disabled:text-gray-400 active:scale-95 text-black font-black text-xs transition flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 disabled:shadow-none cursor-pointer disabled:cursor-not-allowed",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Smartphone, { className: "w-4 h-4 stroke-[2.5]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isAlreadyScanned ? "Pass Already Used (Single-Use Scanned)" : !isPaidPass ? "Gate Pass Locked Until Payment Approved" : "Tap to Enter - Show My Pass" })]
					})
				}),
				phoneTapActive && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center animate-in fade-in zoom-in-95",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "w-full max-w-xs space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative w-28 h-28 mx-auto flex items-center justify-center",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 rounded-full bg-emerald-500/20 animate-ping opacity-75" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-2 rounded-full bg-emerald-500/30 animate-pulse" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "w-16 h-16 rounded-full bg-emerald-500 flex items-center justify-center text-black font-black shadow-lg shadow-emerald-500/40 relative z-10",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Smartphone, { className: "w-8 h-8 stroke-[2.5]" })
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[10px] font-black uppercase tracking-wider text-emerald-400 bg-emerald-950 px-2.5 py-0.5 rounded-full border border-emerald-500/40 inline-block mb-1.5",
									children: "PHONE-TO-PHONE TAP ACTIVE"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "text-xl font-black text-white",
									children: "Hold your phone back-to-back with staff phone"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-gray-300 mt-1",
									children: nfcWriteStatus
								})
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => {
									setPhoneTapActive(false);
									closeModal();
									navigateTo("/profile");
								},
								className: "w-full min-h-[44px] py-3 px-4 rounded-2xl bg-[#FACC15] text-black font-black text-xs transition cursor-pointer",
								children: "Show Profile ONE QR Instead"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-white/5 border border-white/10 rounded-2xl p-3 text-[11px] text-gray-300 text-left space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-start gap-1.5 text-gray-400 text-[10px]",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "w-3.5 h-3.5 text-[#FACC15] shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Web NFC write for phone-to-phone works when both phones are Android Chrome with NFC turned ON." })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-[10px] text-gray-400 font-mono pt-1 border-t border-white/5",
									children: ["Pass Serial: ", selectedTicket.ticketId || selectedTicket.bandCode || selectedTicket.id]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setPhoneTapActive(false),
								className: "w-full py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs transition cursor-pointer",
								children: "Done / Close"
							})
						]
					})
				}),
				offlineNotice && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-3 p-2.5 rounded-xl bg-emerald-950/70 border border-emerald-500/40 text-emerald-300 text-[11px] font-medium",
					children: offlineNotice
				}),
				isVerifiedAdmin && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-3",
					children: !confirmingDelete ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setConfirmingDelete(true),
						className: "w-full min-h-[42px] bg-red-500/15 hover:bg-red-500/25 border border-red-500/40 text-red-300 font-black text-xs rounded-xl flex items-center justify-center gap-2 transition cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Delete Ticket (Admin)" })]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-3 rounded-xl bg-red-950/60 border border-red-500/50 space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-[11px] font-bold text-red-200 text-center",
							children: [
								"Permanently delete this ticket",
								isPaidPass ? " (even though it is PAID)" : "",
								"?"
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								disabled: deletingTicket,
								onClick: () => setConfirmingDelete(false),
								className: "min-h-[38px] bg-white/10 hover:bg-white/15 text-white font-bold text-xs rounded-lg transition cursor-pointer",
								children: "Cancel"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								disabled: deletingTicket,
								onClick: async () => {
									setDeletingTicket(true);
									try {
										const res = await adminDeleteTicket(selectedTicket.id || selectedTicket.ticketId);
										if (res.success) {
											setSelectedTicket(null);
											setActiveModal(null);
										} else if (res.error) setOfflineNotice(res.error);
									} finally {
										setDeletingTicket(false);
										setConfirmingDelete(false);
									}
								},
								className: "min-h-[38px] bg-red-600 hover:bg-red-500 text-white font-black text-xs rounded-lg transition cursor-pointer disabled:opacity-50",
								children: deletingTicket ? "Deleting..." : "Confirm Delete"
							})]
						})]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4 pt-3 border-t border-white/5 flex items-center justify-between text-[11px] text-gray-400",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-3.5 h-3.5 text-emerald-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Anti-Counterfeit Verified" })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => {
							setOfflineNotice(`Wristband pass #${selectedTicket.bandCode} cached for offline venue access.`);
							setTimeout(() => setOfflineNotice(null), 4e3);
						},
						className: "hover:text-white flex items-center gap-1 font-medium focus:outline-none cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "w-3 h-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Offline" })]
					})]
				})
			]
		})
	});
};
export { TicketDetailModal };
