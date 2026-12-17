import { r as __toESM } from "./rolldown-runtime-SbdDWaPq-v12.js";
import { A as Search, Bt as CircleCheck, Ft as Clock, H as PenLine, Ht as CircleAlert, R as Plus, T as ShieldCheck, Xt as Calendar, _ as Trash2, k as Send, n as X, sn as ArrowLeft, un as require_react } from "./vendor-icons-O6RP-fHD-v12.js";
import { Dt as isTicketPaid, Lt as isAuthorizedAdminEmail, Ot as isTicketWaitingPayment, n as useApp } from "./index-B7GAm4hK-v12.js";
import { t as SendPayshapRequestModal } from "./SendPayshapRequestModal-DY4VWHwh-v12.js";
import { t as EventQrShareCard } from "./EventQrShareCard-Ckiasd8N-v12.js";
import { t as require_jsx_runtime } from "./vendor-react-BIa8ob-y-v12.js";
// src/pages/AdminEventsPage.tsx
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var AdminEventsPage = () => {
	const { currentUser, events, tickets, addNewEvent, updateEvent, deleteEvent, markPayshapRequestSent, navigateTo, tymebankPayshapNumber, setActiveModal } = useApp();
	(currentUser?.role || "").toLowerCase();
	const isRegisteredAdminUser = Boolean(currentUser?.isRegistered && currentUser?.id && currentUser.id !== "guest_user");
	const has5LocksPassed = typeof window !== "undefined" && sessionStorage.getItem("ub_admin_5locks_passed") === "true" && localStorage.getItem("ub_admin_session") === "true";
	const isAdmin = Boolean(isRegisteredAdminUser && has5LocksPassed && isAuthorizedAdminEmail(currentUser?.email));
	const [selectedPayshapTicket, setSelectedPayshapTicket] = (0, import_react.useState)(null);
	const [showEventModal, setShowEventModal] = (0, import_react.useState)(false);
	const [editingTargetEvent, setEditingTargetEvent] = (0, import_react.useState)(null);
	const [eventName, setEventName] = (0, import_react.useState)("");
	const [eventDate, setEventDate] = (0, import_react.useState)("");
	const [eventCode, setEventCode] = (0, import_react.useState)("");
	const [generalPrice, setGeneralPrice] = (0, import_react.useState)("");
	const [vipPrice, setVipPrice] = (0, import_react.useState)("");
	const [kidsPrice, setKidsPrice] = (0, import_react.useState)("");
	const [ticketsAvailable, setTicketsAvailable] = (0, import_react.useState)("200");
	const [eventLocation, setEventLocation] = (0, import_react.useState)("Pretoria Venue");
	const [formError, setFormError] = (0, import_react.useState)(null);
	const [successMsg, setSuccessMsg] = (0, import_react.useState)(null);
	const [isSubmitting, setIsSubmitting] = (0, import_react.useState)(false);
	const [confirmDeleteId, setConfirmDeleteId] = (0, import_react.useState)(null);
	const [searchFilter, setSearchFilter] = (0, import_react.useState)("");
	const openCreateModal = () => {
		setEditingTargetEvent(null);
		setEventName("");
		setEventDate("");
		setEventCode("");
		setGeneralPrice("");
		setVipPrice("");
		setKidsPrice("");
		setTicketsAvailable("200");
		setEventLocation("Pretoria Venue");
		setFormError(null);
		setShowEventModal(true);
	};
	const openEditModal = (ev) => {
		setEditingTargetEvent(ev);
		setEventName(ev.title || "");
		setEventDate(ev.date || "");
		setEventCode(ev.eventCode || "");
		const cleanNum = (v) => {
			const n = parseFloat(String(v ?? "").replace(/[^0-9.]/g, ""));
			return !isNaN(n) && n > 0 ? String(n) : "";
		};
		setGeneralPrice(cleanNum(ev.generalPrice) || cleanNum(ev.price) || "");
		setVipPrice(cleanNum(ev.vipPrice));
		setKidsPrice(cleanNum(ev.kidsPrice));
		setTicketsAvailable(ev.ticketsAvailable !== void 0 && ev.ticketsAvailable !== null ? String(ev.ticketsAvailable) : "200");
		setEventLocation(ev.location || "Pretoria Venue");
		setFormError(null);
		setShowEventModal(true);
	};
	const handleSaveEvent = async (e) => {
		e.preventDefault();
		setFormError(null);
		if (!eventName.trim()) {
			setFormError("Please enter the event name.");
			return;
		}
		if (!eventDate.trim()) {
			setFormError("Please enter the event date (e.g. 20 Nov 2026).");
			return;
		}
		const cleanCode = eventCode.trim().replace(/\s+/g, "").toUpperCase();
		if (!cleanCode) {
			setFormError("Please enter an event code with no spaces (e.g. JAZZ20).");
			return;
		}
		const genNum = parseFloat(generalPrice.replace(/[^0-9.]/g, ""));
		if (isNaN(genNum) || genNum <= 0) {
			setFormError("Please enter a valid general ticket price for this event.");
			return;
		}
		const parsedLimit = Math.floor(Number(ticketsAvailable));
		if (!Number.isFinite(parsedLimit) || parsedLimit < 1) {
			setFormError("Please enter a valid ticket sales limit (minimum 1).");
			return;
		}
		const vipNum = parseFloat(vipPrice.replace(/[^0-9.]/g, ""));
		const kidsNum = parseFloat(kidsPrice.replace(/[^0-9.]/g, ""));
		setIsSubmitting(true);
		if (editingTargetEvent) {
			const ok = await updateEvent(editingTargetEvent.id, {
				title: eventName.trim(),
				date: eventDate.trim(),
				eventCode: cleanCode,
				generalPrice: genNum,
				price: `R${genNum}`,
				vipPrice: !isNaN(vipNum) && vipNum > 0 ? vipNum : 0,
				kidsPrice: !isNaN(kidsNum) && kidsNum > 0 ? kidsNum : 0,
				ticketsAvailable: parsedLimit,
				location: eventLocation.trim() || "Pretoria Venue"
			});
			setIsSubmitting(false);
			if (ok) {
				setSuccessMsg(`Event "${eventName}" updated successfully!`);
				setShowEventModal(false);
				setTimeout(() => setSuccessMsg(null), 3e3);
			} else setFormError("Failed to update event. Please try again.");
		} else {
			const ok = await addNewEvent({
				title: eventName.trim(),
				date: eventDate.trim(),
				eventCode: cleanCode,
				generalPrice: genNum,
				price: `R${genNum}`,
				vipPrice: !isNaN(vipNum) && vipNum > 0 ? vipNum : 0,
				kidsPrice: !isNaN(kidsNum) && kidsNum > 0 ? kidsNum : 0,
				ticketsAvailable: parsedLimit,
				ticketsSold: 0,
				location: eventLocation.trim() || "Pretoria Venue",
				storeId: "",
				category: "Events",
				status: "Open",
				imageUrl: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=800&q=80"
			});
			setIsSubmitting(false);
			if (ok) {
				setSuccessMsg(`Event "${eventName}" created successfully!`);
				setShowEventModal(false);
				setTimeout(() => setSuccessMsg(null), 3e3);
			} else setFormError("Failed to save event. Please check inputs.");
		}
	};
	const filteredEvents = (0, import_react.useMemo)(() => {
		if (!searchFilter.trim()) return events;
		const q = searchFilter.toLowerCase().trim();
		return events.filter((ev) => ev.title.toLowerCase().includes(q) || ev.eventCode && ev.eventCode.toLowerCase().includes(q) || ev.date.toLowerCase().includes(q));
	}, [events, searchFilter]);
	if (!isAdmin) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-[#0A0A0A] text-white p-6 flex flex-col items-center justify-center text-center",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-16 h-16 text-rose-500 mb-3" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-xl font-bold",
				children: "Admin Access Required"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-gray-400 text-sm mt-1 max-w-sm mb-4",
				children: "This events and PayShap payment confirmation dashboard is restricted to administrator accounts."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: () => navigateTo("/"),
				className: "bg-[#FACC15] text-black font-black px-5 py-2.5 rounded-xl text-xs",
				children: "Return to Home"
			})
		]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-[#0A0A0A] text-white pb-32 pt-4 px-4 max-w-md mx-auto",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex items-center justify-between mb-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => navigateTo("/"),
						className: "p-2 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 transition cursor-pointer",
						title: "Back",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-4 h-4" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "text-xl font-black text-white tracking-tight flex items-center gap-2",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Events Dashboard" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-gray-400",
						children: "Events, ticket prices & PayShap payments"
					})] })]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-[#141414] border border-white/10 rounded-2xl p-3 mb-4 flex items-center justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-[10px] text-gray-400 font-bold uppercase block",
						children: "Your TymeBank PayShap ID"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-sm font-black font-mono text-[#FACC15]",
						children: tymebankPayshapNumber
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-[10px] text-gray-400 block mt-0.5",
						children: "Customers pay here via PayShap from ANY bank."
					})
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => navigateTo("/admin/payshap-settings"),
					className: "text-xs text-[#FACC15] hover:underline font-bold px-2 py-1 cursor-pointer",
					children: "Configure"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex items-center gap-2 mb-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: openCreateModal,
					className: "flex-1 bg-[#FACC15] hover:bg-yellow-400 active:scale-95 text-black font-black py-2.5 px-4 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-lg shadow-yellow-400/20 transition cursor-pointer",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-4 h-4 stroke-[3]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "CREATE NEW EVENT" })]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative mb-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "text",
						value: searchFilter,
						onChange: (e) => setSearchFilter(e.target.value),
						placeholder: "Search events by name or code (e.g. JAZZ20)...",
						className: "w-full bg-[#141414] text-white text-xs pl-9 pr-3 py-2.5 rounded-xl border border-white/10 focus:border-[#FACC15] focus:outline-none"
					}),
					searchFilter && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setSearchFilter(""),
						className: "absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-3.5 h-3.5" })
					})
				]
			}),
			successMsg && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-4 p-3 bg-emerald-950/80 border border-emerald-500/40 rounded-xl text-emerald-300 text-xs flex items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: successMsg })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-4",
				children: filteredEvents.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-[#141414] border border-white/10 rounded-2xl p-8 text-center text-gray-400 text-xs",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, { className: "w-8 h-8 text-gray-600 mx-auto mb-2" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-bold text-white mb-1",
							children: "No events found"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] text-gray-500 mb-3",
							children: "Press \"CREATE NEW EVENT\" to add your first event."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: openCreateModal,
							className: "bg-[#FACC15] text-black font-black px-4 py-2 rounded-xl text-xs",
							children: "+ Create Event"
						})
					]
				}) : filteredEvents.map((ev) => {
					const genPriceVal = parseFloat(String(ev.generalPrice || ev.price || "0").replace(/[^0-9.]/g, "")) || 0;
					const vipPriceVal = parseFloat(String(ev.vipPrice || "0").replace(/[^0-9.]/g, "")) || 0;
					const kidsPriceVal = parseFloat(String(ev.kidsPrice || "0").replace(/[^0-9.]/g, "")) || 0;
					const evCode = ev.eventCode || ev.title.replace(/\s+/g, "").slice(0, 6).toUpperCase();
					const eventTickets = tickets.filter((t) => t.eventId === ev.id);
					const paidTickets = eventTickets.filter(isTicketPaid);
					const pendingTickets = eventTickets.filter(isTicketWaitingPayment);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-[#141414] border border-white/10 rounded-2xl p-4 shadow-xl space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-start justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "text-base font-black text-white",
									children: ev.title
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2 text-xs text-gray-400 mt-0.5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "flex items-center gap-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, { className: "w-3 h-3 text-[#FACC15]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: ev.date })]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "•" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "font-mono font-bold text-[#FACC15] bg-[#FACC15]/10 px-1.5 py-0.5 rounded border border-[#FACC15]/30",
											children: ["Code: ", evCode]
										})
									]
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => openEditModal(ev),
										className: "p-2 rounded-xl bg-white/5 hover:bg-white/15 text-gray-300 hover:text-white transition cursor-pointer",
										title: "Edit Event & Prices",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PenLine, { className: "w-3.5 h-3.5" })
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setConfirmDeleteId(ev.id),
										className: "p-2 rounded-xl bg-rose-950/40 hover:bg-rose-900 border border-rose-500/30 text-rose-400 hover:text-rose-200 transition cursor-pointer",
										title: "Delete Event",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-3.5 h-3.5" })
									})]
								})]
							}),
							confirmDeleteId === ev.id && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-3 bg-rose-950/80 border border-rose-500/50 rounded-xl space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-rose-200 font-bold",
									children: [
										"Delete event \"",
										ev.title,
										"\" permanently?"
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: async () => {
											await deleteEvent(ev.id);
											setConfirmDeleteId(null);
										},
										className: "flex-1 bg-rose-600 hover:bg-rose-500 text-white font-black py-1.5 rounded-lg text-xs cursor-pointer",
										children: "Yes, Delete"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setConfirmDeleteId(null),
										className: "flex-1 bg-white/10 hover:bg-white/20 text-gray-300 font-bold py-1.5 rounded-lg text-xs cursor-pointer",
										children: "Cancel"
									})]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-3 gap-2 bg-black/40 p-2.5 rounded-xl border border-white/5 text-center",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[9px] text-gray-400 font-bold block uppercase",
										children: "General"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs font-black text-white font-mono",
										children: genPriceVal > 0 ? `R${genPriceVal}` : "Not set"
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[9px] text-gray-400 font-bold block uppercase",
										children: "VIP"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs font-black text-[#FACC15] font-mono",
										children: vipPriceVal > 0 ? `R${vipPriceVal}` : "Not set"
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[9px] text-gray-400 font-bold block uppercase",
										children: "Kids"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs font-black text-emerald-400 font-mono",
										children: kidsPriceVal > 0 ? `R${kidsPriceVal}` : "Not set"
									})] })
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(EventQrShareCard, {
								event: ev,
								compact: true
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "pt-2 border-t border-white/10 space-y-1.5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-[10px] font-black uppercase text-gray-400 tracking-wider flex items-center gap-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-3 h-3 text-emerald-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
												"Confirmed Payments (",
												paidTickets.length,
												")"
											] })]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[10px] text-emerald-400 font-bold",
											children: "Paid & Verified"
										})]
									}),
									paidTickets.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "bg-black/30 p-2 rounded-xl text-center text-gray-500 text-[11px]",
										children: "No confirmed PayShap payments yet for this event."
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "space-y-1 max-h-40 overflow-y-auto",
										children: paidTickets.map((t) => {
											const priceClean = t.price.replace(/[^0-9.]/g, "") || String(genPriceVal);
											return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "bg-emerald-950/40 border border-emerald-500/30 rounded-xl p-2 text-xs flex items-center justify-between",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "font-bold text-emerald-300",
													children: [
														"✅ ",
														t.customerName || t.attendeeName,
														" - ",
														t.ticketTier || "General",
														" - PAID - R",
														priceClean,
														" - ",
														ev.title,
														" ",
														ev.date
													]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[9px] font-mono text-gray-400 shrink-0 ml-1",
													children: t.ticketId || t.id
												})]
											}, t.id);
										})
									}),
									pendingTickets.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "pt-1.5 space-y-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-[10px] font-black text-amber-300 uppercase tracking-wider flex items-center gap-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "w-3 h-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
												"WAITING FOR PAYMENT (",
												pendingTickets.length,
												"):"
											] })]
										}), pendingTickets.map((pt) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "bg-amber-950/35 border border-amber-500/40 rounded-xl p-2.5 text-xs space-y-2",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-start justify-between gap-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "min-w-0",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "font-bold text-white block truncate",
															children: [
																pt.attendeeName || pt.customerName,
																" · ",
																pt.ticketTier || "General"
															]
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "text-[11px] font-mono text-gray-300 block",
															children: [
																pt.attendeePhone || pt.customerPhone || "No phone",
																" · Ref: ",
																pt.payshapReference
															]
														})]
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-xs font-black text-[#FACC15] font-mono shrink-0 tabular-nums",
														children: pt.price
													})]
												}),
												pt.selectedBank && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "bg-black/50 border border-[#FACC15]/30 rounded-lg px-2.5 py-1.5 text-[10px] font-bold text-[#FACC15] flex items-center justify-between",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Customer Bank:" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-white",
														children: pt.selectedBank
													})]
												}),
												pt.payshapRequestSent && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "bg-amber-500/15 border border-amber-400/40 rounded-lg px-2 py-1 text-[10px] font-bold text-amber-200",
													children: "Request Sent - Waiting for customer to approve in their bank app"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													onClick: () => setSelectedPayshapTicket(pt),
													className: "w-full min-h-[44px] bg-[#FACC15] hover:bg-yellow-400 text-black font-black text-xs rounded-xl flex items-center justify-center gap-1.5 cursor-pointer transition",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "w-3.5 h-3.5 stroke-[2.5]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Send PayShap Request to Customer" })]
												})
											]
										}, pt.id))]
									})
								]
							})
						]
					}, ev.id);
				})
			}),
			showEventModal && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-[#141414] border border-white/15 rounded-3xl max-w-sm w-full p-5 text-white shadow-2xl relative max-h-[92vh] overflow-y-auto",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setShowEventModal(false),
							className: "absolute top-4 right-4 text-gray-400 hover:text-white p-1 rounded-xl bg-white/5",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-5 h-5" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-lg font-black text-white mb-0.5",
							children: editingTargetEvent ? "Edit Event & Ticket Prices" : "Create New Event"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-gray-400 mb-4",
							children: "Set event code and individual ticket prices"
						}),
						formError && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mb-3 p-2.5 bg-rose-950/80 border border-rose-500/40 rounded-xl text-rose-300 text-xs flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "w-4 h-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: formError })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							onSubmit: handleSaveEvent,
							className: "space-y-3 text-xs",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "block text-gray-300 font-bold mb-1",
									children: ["Event Name ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[#FACC15]",
										children: "*"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									required: true,
									placeholder: "e.g. Jazz Night",
									value: eventName,
									onChange: (e) => setEventName(e.target.value),
									className: "w-full bg-[#1C1C1C] text-white p-2.5 rounded-xl border border-white/15 focus:border-[#FACC15] focus:outline-none"
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "block text-gray-300 font-bold mb-1",
									children: ["Event Date ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[#FACC15]",
										children: "*"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									required: true,
									placeholder: "e.g. 20 Nov 2026",
									value: eventDate,
									onChange: (e) => setEventDate(e.target.value),
									className: "w-full bg-[#1C1C1C] text-white p-2.5 rounded-xl border border-white/15 focus:border-[#FACC15] focus:outline-none"
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "block text-gray-300 font-bold mb-1",
										children: ["Event Code (Short code, no spaces) ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[#FACC15]",
											children: "*"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										required: true,
										placeholder: "e.g. JAZZ20",
										value: eventCode,
										onChange: (e) => setEventCode(e.target.value.replace(/\s+/g, "").toUpperCase()),
										className: "w-full bg-[#1C1C1C] text-white p-2.5 rounded-xl border border-white/15 focus:border-[#FACC15] focus:outline-none font-mono font-bold uppercase"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-[10px] text-gray-400 mt-0.5 block",
										children: ["PayShap Reference auto-fills as: Universal Band - ", eventName.trim() || "Mamelodi Music Fest"]
									})
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "pt-2 border-t border-white/10 space-y-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[11px] font-black uppercase text-[#FACC15] tracking-wider block",
											children: "Ticket Prices for THIS Event"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
											className: "block text-gray-300 font-semibold mb-1",
											children: ["🎟️ General Ticket Price (ZAR) ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[#FACC15]",
												children: "*"
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "text",
											required: true,
											placeholder: "e.g. 60",
											value: generalPrice,
											onChange: (e) => setGeneralPrice(e.target.value),
											className: "w-full bg-[#1C1C1C] text-white p-2 rounded-xl border border-white/15 focus:border-[#FACC15] focus:outline-none font-mono"
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "grid grid-cols-2 gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
												className: "block text-gray-300 font-semibold mb-1",
												children: "⭐ VIP Price (ZAR)"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "text",
												placeholder: "e.g. 150 (Optional)",
												value: vipPrice,
												onChange: (e) => setVipPrice(e.target.value),
												className: "w-full bg-[#1C1C1C] text-white p-2 rounded-xl border border-white/15 focus:border-[#FACC15] focus:outline-none font-mono"
											})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
												className: "block text-gray-300 font-semibold mb-1",
												children: "👶 Kids Price (ZAR)"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "text",
												placeholder: "e.g. 30 (Optional)",
												value: kidsPrice,
												onChange: (e) => setKidsPrice(e.target.value),
												className: "w-full bg-[#1C1C1C] text-white p-2 rounded-xl border border-white/15 focus:border-[#FACC15] focus:outline-none font-mono"
											})] })]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
											className: "block text-gray-300 font-semibold mb-1",
											children: ["🎟️ Ticket Sales Limit (Max Capacity) ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[#FACC15]",
												children: "*"
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "number",
											required: true,
											min: 1,
											step: "1",
											placeholder: "e.g. 200",
											value: ticketsAvailable,
											onChange: (e) => setTicketsAvailable(e.target.value),
											className: "w-full bg-[#1C1C1C] text-white p-2 rounded-xl border border-white/15 focus:border-[#FACC15] focus:outline-none font-mono"
										})] })
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "pt-2",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "submit",
										disabled: isSubmitting,
										className: "w-full bg-[#FACC15] hover:bg-yellow-400 text-black font-black py-3 rounded-xl transition shadow-lg shadow-yellow-400/20 cursor-pointer disabled:opacity-50 text-xs",
										children: isSubmitting ? "Saving Event..." : "SAVE EVENT"
									})
								})
							]
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SendPayshapRequestModal, {
				ticket: selectedPayshapTicket ? tickets.find((t) => t.id === selectedPayshapTicket.id) || selectedPayshapTicket : null,
				onClose: () => setSelectedPayshapTicket(null),
				onMarkRequestSent: markPayshapRequestSent
			})
		]
	});
};
export { AdminEventsPage, AdminEventsPage as default };
