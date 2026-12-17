import { r as __toESM } from "./rolldown-runtime-SbdDWaPq-v12.js";
import { Bt as CircleCheck, F as Receipt, Ft as Clock, I as Radio, Jt as ChartPie, Q as MapPin, Wt as ChevronRight, Xt as Calendar, c as Utensils, on as ArrowRight, un as require_react, v as Ticket, x as Sparkles } from "./vendor-icons-O6RP-fHD-v12.js";
import { C as doesUserPersonallyOwnTicket, Dt as isTicketPaid, N as isEventExpired, Ot as isTicketWaitingPayment, V as normalizePhoneDigits, k as isUserVerifiedAdminSession, n as useApp, w as getRoleScopedTickets, yt as formatPhoneForViewer } from "./index-B7GAm4hK-v12.js";
import { t as require_jsx_runtime } from "./vendor-react-BIa8ob-y-v12.js";
// src/pages/TicketsPage.tsx
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var TicketsPage = () => {
	const { tickets, mallOrders, stores, events, currentUser, navigateTo, setSelectedTicket, setActiveModal, openEventFoodPreorder } = useApp();
	const [activeTab, setActiveTab] = (0, import_react.useState)("active");
	const roleLower = (currentUser?.role || "").toLowerCase();
	const isOrganizerRole = roleLower === "promoter" || roleLower === "event organiser" || roleLower === "organizer" || roleLower === "seller" || roleLower === "vendor" || roleLower === "store manager" || roleLower === "manager";
	const isVerifiedAdmin = isUserVerifiedAdminSession(currentUser);
	const scopedTickets = (0, import_react.useMemo)(() => {
		return getRoleScopedTickets({
			tickets,
			currentUser,
			events,
			stores
		});
	}, [
		tickets,
		currentUser,
		events,
		stores
	]);
	const { activeTickets, billedTickets } = (0, import_react.useMemo)(() => {
		const active = [];
		const billed = [];
		for (const t of scopedTickets) {
			const expired = isEventExpired(t) || t.status === "expired";
			if (t.status === "billed" || t.status === "Billed" || t.isBilled || expired) billed.push(t);
			else active.push(t);
		}
		return {
			activeTickets: active,
			billedTickets: billed
		};
	}, [scopedTickets]);
	const handleTicketClick = (ticket) => {
		setSelectedTicket(ticket);
		setActiveModal("ticket-detail");
	};
	const displayedTickets = activeTab === "active" ? activeTickets : billedTickets;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "pb-28 pt-4 px-4 max-w-md mx-auto",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between mb-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-3xl font-extrabold text-white tracking-tight",
					children: isVerifiedAdmin ? "All Event Tickets" : isOrganizerRole ? "My Event Tickets" : "My Tickets"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-gray-400 mt-0.5",
					children: isOrganizerRole ? "Tickets purchased for your events & your personal passes" : "Universal Band wristband passes & itemized event billing"
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "bg-[#FACC15] text-black font-extrabold text-xs px-2.5 py-1 rounded-full shadow-sm",
					children: [scopedTickets.length, " Total"]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex bg-[#141414] p-1 rounded-2xl border border-white/10 mb-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => setActiveTab("active"),
					className: `flex-1 py-2 px-3 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer ${activeTab === "active" ? "bg-[#FACC15] text-black shadow-md" : "text-gray-400 hover:text-white"}`,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ticket, { className: "w-3.5 h-3.5" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Active Passes" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: `text-[10px] px-1.5 py-0.2 rounded-full font-bold ml-1 ${activeTab === "active" ? "bg-black text-[#FACC15]" : "bg-white/10 text-gray-400"}`,
							children: activeTickets.length
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => setActiveTab("billed"),
					className: `flex-1 py-2 px-3 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer ${activeTab === "billed" ? "bg-[#FACC15] text-black shadow-md" : "text-gray-400 hover:text-white"}`,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Receipt, { className: "w-3.5 h-3.5" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Moved to Bill" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: `text-[10px] px-1.5 py-0.2 rounded-full font-bold ml-1 ${activeTab === "billed" ? "bg-black text-[#FACC15]" : "bg-white/10 text-gray-400"}`,
							children: billedTickets.length
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "bg-gradient-to-r from-amber-950/40 via-[#1A1A1A] to-amber-950/40 border border-yellow-500/20 rounded-2xl p-3 mb-4 space-y-2",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-start gap-2.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "w-6 h-6 rounded-lg bg-yellow-400/20 text-[#FACC15] flex items-center justify-center shrink-0 mt-0.5",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "w-3.5 h-3.5" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex-1 text-[11px] leading-snug",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-bold text-[#FACC15] block",
							children: "Automated 00:00 Midnight Rule"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-gray-300",
							children: "When an event finishes and midnight strikes, all used passes automatically leave active tickets and migrate to your EveryCent Bill."
						})]
					})]
				})
			}),
			displayedTickets.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-[#1A1A1A] rounded-2xl p-8 border border-white/5 text-center shadow-lg",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-gray-400 mx-auto mb-3",
						children: activeTab === "active" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ticket, { className: "w-7 h-7" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Receipt, { className: "w-7 h-7 text-[#FACC15]" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "text-white font-bold text-base mb-1",
						children: activeTab === "active" ? isOrganizerRole ? "No Ticket Sales Yet" : "No Active Tickets" : "No Settled Bills Yet"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-gray-400 text-xs mb-5",
						children: activeTab === "active" ? isOrganizerRole ? "When someone buys a ticket for your event, it will appear here automatically." : "You do not have any pending or upcoming event passes." : "Used tickets will move here automatically at 00:00 midnight once the event concludes."
					}),
					activeTab === "active" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: () => navigateTo("/"),
						className: "bg-[#FACC15] hover:bg-yellow-400 text-black font-extrabold px-5 py-2.5 rounded-xl text-xs transition inline-flex items-center gap-1.5 shadow-md shadow-yellow-400/20 cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Discover Events" })]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: () => navigateTo("/every-cent"),
						className: "bg-white/10 hover:bg-white/20 text-white font-bold px-4 py-2 rounded-xl text-xs transition inline-flex items-center gap-1.5 cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChartPie, { className: "w-3.5 h-3.5 text-[#FACC15]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Go to EveryCent Spending Statement" })]
					})
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-4",
				children: displayedTickets.map((ticket, index) => {
					const isBilled = ticket.status === "billed" || ticket.status === "Billed" || ticket.isBilled;
					const isUsed = ticket.status === "used" || ticket.status === "Used";
					const isPersonalTicket = doesUserPersonallyOwnTicket(ticket, currentUser);
					const tPhoneDigits = normalizePhoneDigits(ticket.attendeePhone || ticket.customerPhone || "");
					const linkedPreorderOrder = mallOrders.find((o) => o.status !== "cancelled" && (o.id === ticket.preorderOrderId || ticket.eventId && o.eventId === ticket.eventId && (ticket.userId && o.customerId === ticket.userId || ticket.customerQrId && o.customerQrId === ticket.customerQrId || tPhoneDigits.length >= 7 && normalizePhoneDigits(o.customerPhone) === tPhoneDigits))) || null;
					const resolvedPreorderSummary = ticket.preorderSummary || (linkedPreorderOrder ? linkedPreorderOrder.items.map((it) => `${it.quantity}× ${it.name}`).join(", ") : "");
					const hasResolvedPreorder = Boolean(ticket.hasFoodPreorder || resolvedPreorderSummary);
					const ticketLocation = ticket.eventLocation?.trim() || stores.find((s) => s.id === ticket.storeId)?.location || events.find((e) => e.id === ticket.eventId)?.location || ticket.storeName || "Venue Location";
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						onClick: () => handleTicketClick(ticket),
						className: `bg-[#161619] rounded-3xl border overflow-hidden shadow-2xl transition-all duration-200 cursor-pointer group ${isBilled ? "border-yellow-500/30 hover:border-yellow-400/60 bg-gradient-to-b from-[#1E1A10] to-[#161619]" : isUsed ? "border-blue-500/30 hover:border-blue-400/60" : "border-white/10 hover:border-[#FACC15]/50"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: `px-5 py-3.5 border-b border-white/5 flex items-center justify-between ${isBilled ? "bg-gradient-to-r from-yellow-950/60 via-zinc-900 to-[#161619]" : isUsed ? "bg-gradient-to-r from-blue-950/60 via-zinc-900 to-[#161619]" : "bg-gradient-to-r from-yellow-500/15 via-zinc-900 to-[#161619]"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "w-7 h-7 rounded-xl bg-[#FACC15] flex items-center justify-center text-black font-black text-xs shadow-md",
										children: "UB"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs font-mono tracking-wider text-gray-200 font-extrabold",
										children: ticket.bandCode || ticket.ticketId
									}),
									isOrganizerRole && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: `text-[9px] font-black uppercase px-2 py-0.5 rounded-full border ${doesUserPersonallyOwnTicket(ticket, currentUser) ? "bg-purple-500/20 text-purple-300 border-purple-500/40" : "bg-sky-500/20 text-sky-300 border-sky-500/40"}`,
										children: doesUserPersonallyOwnTicket(ticket, currentUser) ? "My Pass" : "Event Sale"
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex items-center gap-1.5",
								children: isTicketWaitingPayment(ticket) ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "inline-flex items-center gap-1 bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[10px] font-black px-3 py-1 rounded-full shadow-sm",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "w-3 h-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "WAITING FOR PAYMENT" })]
								}) : isTicketPaid(ticket) ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "inline-flex items-center gap-1 bg-emerald-950/80 text-emerald-400 border border-emerald-500/40 text-[10px] font-black px-3 py-1 rounded-full shadow-sm",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-3 h-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "PAID ✅" })]
								}) : isBilled ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "inline-flex items-center gap-1 bg-yellow-400/20 text-[#FACC15] border border-yellow-400/40 text-[10px] font-extrabold px-3 py-1 rounded-full shadow-sm",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Receipt, { className: "w-3 h-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "BILLED" })]
								}) : isUsed ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "inline-flex items-center gap-1 bg-blue-950/80 text-blue-400 border border-blue-500/40 text-[10px] font-bold px-3 py-1 rounded-full",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "USED" })]
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "inline-flex items-center gap-1 bg-emerald-950/80 text-emerald-400 border border-emerald-500/40 text-[10px] font-bold px-3 py-1 rounded-full",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: ticket.status })]
								})
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-5 space-y-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-start justify-between gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
											className: "text-lg sm:text-xl font-black text-white tracking-tight group-hover:text-yellow-300 transition-colors leading-snug",
											children: ticket.eventTitle || ticket.eventName
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-xs text-gray-300 font-semibold mt-1 flex items-center gap-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-white font-bold",
												children: ticket.attendeeName || ticket.customerName
											}), (ticket.attendeePhone || ticket.customerPhone) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-gray-500",
												children: "•"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-mono text-gray-300",
												children: formatPhoneForViewer(ticket.attendeePhone || ticket.customerPhone, currentUser, isVerifiedAdmin)
											})] })]
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-base sm:text-lg font-black text-[#FACC15] shrink-0 tabular-nums",
										children: ticket.price
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-2 pt-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2 text-xs text-gray-300",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "w-6 h-6 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center shrink-0 text-[#FACC15]",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, { className: "w-3.5 h-3.5" })
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-medium text-white",
											children: ticket.eventDate || "Event Day"
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2 text-xs text-gray-300 min-w-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "w-6 h-6 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center shrink-0 text-[#FACC15]",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "w-3.5 h-3.5" })
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-medium text-white truncate",
											children: ticketLocation
										})]
									})]
								}),
								isTicketWaitingPayment(ticket) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-amber-950/40 border border-amber-500/40 rounded-2xl px-3.5 py-2.5 text-xs font-semibold text-amber-300 flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "w-4 h-4 shrink-0 text-amber-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "leading-snug",
										children: ticket.payshapRequestSent ? "Request Sent - Waiting for customer approval in bank app" : "Waiting for Payment · Approve PayShap or transfer to confirm"
									})]
								}),
								!isBilled && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: hasResolvedPreorder ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-purple-950/60 border border-purple-500/40 rounded-2xl p-3 text-xs flex items-center justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2 min-w-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Utensils, { className: "w-4 h-4 text-purple-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-white font-bold truncate",
											children: [
												isPersonalTicket ? "Food Pre-Ordered:" : "Customer Food Pre-Ordered:",
												" ",
												resolvedPreorderSummary
											]
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[10px] font-black uppercase bg-emerald-500 text-black px-2 py-0.5 rounded-full shrink-0",
										children: "Paid"
									})]
								}) : !isPersonalTicket ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "w-full bg-zinc-900/80 border border-white/10 text-gray-300 font-semibold text-xs rounded-2xl py-2.5 px-3 flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Utensils, { className: "w-3.5 h-3.5 text-gray-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Customer has not placed a food pre-order yet" })]
								}) : isTicketWaitingPayment(ticket) ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "w-full bg-zinc-900/80 border border-white/10 text-amber-300 font-bold text-xs rounded-2xl py-2.5 px-3 flex items-center justify-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "w-3.5 h-3.5 text-amber-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Food pre-orders unlock after payment approval" })]
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: (e) => {
										e.stopPropagation();
										const ev = events.find((item) => item.id === ticket.eventId) || {
											id: ticket.eventId || "evt_1",
											title: ticket.eventTitle || "Event",
											date: ticket.eventDate || "Event Day",
											location: ticketLocation,
											price: ticket.price || "R0",
											imageUrl: "",
											status: "Open",
											category: "Events",
											storeId: ticket.storeId || ""
										};
										openEventFoodPreorder(ev);
									},
									className: "w-full min-h-[46px] bg-gradient-to-r from-[#FACC15] via-amber-400 to-yellow-500 hover:brightness-110 active:scale-[0.99] text-black font-black text-xs sm:text-sm rounded-2xl shadow-lg transition flex items-center justify-center gap-2 cursor-pointer border border-yellow-300 py-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Utensils, { className: "w-4 h-4 text-black stroke-[2.5]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Pre-Order Food & Menu 🍔🥤" })]
								}) }),
								isBilled && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-3 rounded-2xl bg-yellow-400/10 border border-yellow-400/20 flex items-center justify-between text-xs",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2 text-yellow-300",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Receipt, { className: "w-4 h-4 text-[#FACC15]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Moved to EveryCent Bill Ledger" })]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: (e) => {
											e.stopPropagation();
											navigateTo("/every-cent");
										},
										className: "text-xs font-black text-[#FACC15] hover:text-white flex items-center gap-1 underline cursor-pointer",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "View Statement" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "w-3.5 h-3.5" })]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "relative my-4 flex items-center",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "w-3.5 h-7 bg-[#0A0A0A] rounded-r-full -ml-5" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "flex-1 border-t-2 border-dashed border-zinc-700/80 mx-2" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "w-3.5 h-7 bg-[#0A0A0A] rounded-l-full -mr-5" })
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-3 pt-1 text-xs",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex items-center gap-2 text-gray-300 min-w-0",
										children: isBilled ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-medium text-yellow-500/90",
											children: "Settled Financial Receipt"
										}) : isTicketWaitingPayment(ticket) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-semibold text-amber-300 truncate",
											children: "Pass Locked • Awaiting Payment Approval"
										}) : isUsed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-semibold text-gray-400 truncate",
											children: "Single-Use Pass Redeemed"
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Radio, { className: "w-4 h-4 text-[#FACC15] animate-pulse shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-semibold text-gray-200 truncate",
											children: "NFC Band Linked • Tap at Gate"
										})] })
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-1.5 font-bold text-[#FACC15] group-hover:translate-x-0.5 transition-transform shrink-0",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ticket, { className: "w-4 h-4" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isBilled ? "View Receipt" : isTicketWaitingPayment(ticket) ? "View Payment Instructions" : "View Pass · Use Profile QR" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "w-3.5 h-3.5" })
										]
									})]
								})
							]
						})]
					}, ticket.id || index);
				})
			})
		]
	});
};
export { TicketsPage, TicketsPage as default };
