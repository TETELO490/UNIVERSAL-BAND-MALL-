import { r as __toESM } from "./rolldown-runtime-SbdDWaPq-v12.js";
import { A as Search, Bt as CircleCheck, Ft as Clock, Gt as ChevronLeft, I as Radio, Q as MapPin, T as ShieldCheck, Yt as Camera, c as Utensils, i as Wifi, m as TriangleAlert, nt as LogIn, qt as Check, rt as Lock, un as require_react, v as Ticket, y as Store } from "./vendor-icons-O6RP-fHD-v12.js";
import { D as isLegacyTestTicket, Dt as isTicketPaid, E as getUserOwnedStoreIds, Sn as onSnapshot, T as getUserOwnedEventIds, Tn as runTransaction, an as collection, cn as db, ht as getTicketQuantity, k as isUserVerifiedAdminSession, n as useApp, un as doc, wt as normalizePhone, yt as formatPhoneForViewer } from "./index-B7GAm4hK-v12.js";
import { TicketQrScannerModal } from "./TicketQrScannerModal-0rrb2L_T-v12.js";
import { t as require_jsx_runtime } from "./vendor-react-BIa8ob-y-v12.js";
// src/pages/CheckInPage.tsx
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var CheckInPage = () => {
	const { tickets, stores, events, checkInTicket, checkOutTicket, currentUser, navigateTo } = useApp();
	const [checkMode, setCheckMode] = (0, import_react.useState)("tickets");
	const [isQrScannerOpen, setIsQrScannerOpen] = (0, import_react.useState)(false);
	const [searchTerm, setSearchTerm] = (0, import_react.useState)("");
	const [statusFilter, setStatusFilter] = (0, import_react.useState)("all");
	const [adminStoreFilter, setAdminStoreFilter] = (0, import_react.useState)("ALL");
	const [feedback, setFeedback] = (0, import_react.useState)(null);
	const [firestoreReservations, setFirestoreReservations] = (0, import_react.useState)([]);
	(0, import_react.useEffect)(() => {
		const unsub = onSnapshot(collection(db, "reservations"), (snap) => {
			const list = [];
			snap.forEach((d) => list.push({
				id: d.id,
				...d.data()
			}));
			setFirestoreReservations(list);
		}, (err) => {
			console.warn("Notice: reservations listener fallback:", err);
		});
		return () => unsub();
	}, []);
	const handleCollectReservation = async (res) => {
		if (res.status === "refunded" || res.status === "cancelled") {
			setFeedback({
				message: `ORDER REFUNDED: This pre-order was cancelled and refunded. Cannot collect!`,
				type: "error"
			});
			return;
		}
		if (res.status === "collected" || res.status === "released" || res.collectedAt) {
			setFeedback({
				message: `ALREADY COLLECTED: Single-use reservation "${res.itemName}" was already handed over.`,
				type: "error"
			});
			return;
		}
		if (res.paymentStatus === "WAITING FOR PAYMENT" || res.paymentStatus === "PENDING_PAYMENT") {
			setFeedback({
				message: `UNPAID RESERVATION: Payment for "${res.itemName}" has not been approved yet.`,
				type: "error"
			});
			return;
		}
		if (isPromoter && res.storeId !== promoterStoreId) {
			setFeedback({
				message: `UNAUTHORIZED LOCATION: This reservation is for ${res.storeName}. It can ONLY be collected at ${res.storeName}!`,
				type: "error"
			});
			return;
		}
		try {
			await runTransaction(db, async (tx) => {
				const ref = doc(db, "reservations", res.id);
				const snap = await tx.get(ref);
				if (snap.exists()) {
					const data = snap.data();
					if (data.status === "collected" || data.status === "released" || data.collectedAt) throw new Error("ALREADY_COLLECTED");
					if (data.status === "refunded" || data.status === "cancelled") throw new Error("REFUNDED");
				}
				tx.update(ref, {
					status: "collected",
					collectedAt: /* @__PURE__ */ new Date(),
					collectedBy: currentUser.name
				});
			});
			setFeedback({
				message: `COLLECTED: Handed over ${res.itemName} at ${res.storeName || promoterStoreName}!`,
				type: "success"
			});
		} catch (e) {
			if (e?.message === "ALREADY_COLLECTED") setFeedback({
				message: `ALREADY COLLECTED: Single-use reservation "${res.itemName}" was already redeemed.`,
				type: "error"
			});
			else if (e?.message === "REFUNDED") setFeedback({
				message: `ORDER REFUNDED: Cannot collect a refunded reservation.`,
				type: "error"
			});
			else setFeedback({
				message: `Collection failed: ${e?.message || e}`,
				type: "error"
			});
		}
	};
	const isAdmin = isUserVerifiedAdminSession(currentUser);
	const roleLower = (currentUser?.role || "").toLowerCase();
	const isPromoter = !isAdmin && (roleLower === "promoter" || roleLower === "event organiser" || roleLower === "organizer" || roleLower === "seller" || roleLower === "store manager" || roleLower === "manager");
	const ownedStoreIds = (0, import_react.useMemo)(() => getUserOwnedStoreIds(currentUser, stores), [currentUser, stores]);
	const ownedEventIds = (0, import_react.useMemo)(() => getUserOwnedEventIds(currentUser, events, stores), [
		currentUser,
		events,
		stores
	]);
	const promoterStoreId = currentUser?.assignedStoreId || "";
	const promoterStoreName = currentUser?.assignedStoreName || stores.find((s) => s.id === promoterStoreId)?.name || "Your Event Venue";
	const matchedTickets = (0, import_react.useMemo)(() => {
		const term = searchTerm.trim().toLowerCase();
		const activeEventSet = new Set(events.map((e) => e.id));
		return tickets.filter((ticket) => {
			if (isLegacyTestTicket(ticket, activeEventSet)) return false;
			if (!isAdmin) {
				if (!(ticket.eventId && ownedEventIds.has(ticket.eventId) || ticket.storeId && ownedStoreIds.has(ticket.storeId))) return false;
			} else if (adminStoreFilter !== "ALL") {
				if (ticket.storeId !== adminStoreFilter) return false;
			}
			const cleanDigits = normalizePhone(term);
			const phoneDigits = normalizePhone(ticket.attendeePhone || ticket.customerPhone || "");
			const matchSearch = !term || cleanDigits && (phoneDigits.includes(cleanDigits) || phoneDigits.endsWith(cleanDigits)) || (ticket.attendeeName || ticket.customerName || "").toLowerCase().includes(term) || ticket.ticketId?.toLowerCase().includes(term) || ticket.bandCode?.toLowerCase().includes(term) || ticket.id?.toLowerCase().includes(term);
			const paid = isTicketPaid(ticket);
			const currentAttendance = ticket.attendanceStatus || (ticket.status === "used" || ticket.status === "inside" ? "INSIDE" : "OUTSIDE");
			const alreadyUsed = ticket.status === "used" || ticket.status === "inside" || currentAttendance === "INSIDE" || currentAttendance === "EXITED" || Boolean(ticket.checkedAt) || Boolean(ticket.checkedInAt) || Array.isArray(ticket.attendanceLogs) && ticket.attendanceLogs.length > 0;
			return matchSearch && (statusFilter === "all" || statusFilter === "valid" && paid && !alreadyUsed || statusFilter === "used" && paid && alreadyUsed);
		});
	}, [
		tickets,
		searchTerm,
		isPromoter,
		promoterStoreId,
		isAdmin,
		adminStoreFilter,
		statusFilter
	]);
	const matchedReservations = (0, import_react.useMemo)(() => {
		const term = searchTerm.trim().toLowerCase();
		return firestoreReservations.filter((res) => {
			if (!isAdmin && (!res.storeId || !ownedStoreIds.has(res.storeId))) return false;
			if (isAdmin && adminStoreFilter !== "ALL" && res.storeId !== adminStoreFilter) return false;
			const matchSearch = !term || res.walletId?.toLowerCase().includes(term) || res.itemName?.toLowerCase().includes(term) || res.id?.toLowerCase().includes(term) || res.storeName?.toLowerCase().includes(term);
			const isCollected = res.status === "collected";
			return matchSearch && (statusFilter === "all" || statusFilter === "valid" && !isCollected || statusFilter === "used" && isCollected);
		});
	}, [
		firestoreReservations,
		searchTerm,
		isAdmin,
		ownedStoreIds,
		adminStoreFilter,
		statusFilter
	]);
	const stats = (0, import_react.useMemo)(() => {
		const activeEventSet = new Set(events.map((e) => e.id));
		const scopedTickets = tickets.filter((t) => {
			if (isLegacyTestTicket(t, activeEventSet)) return false;
			if (!isTicketPaid(t)) return false;
			if (!isAdmin) return t.eventId && ownedEventIds.has(t.eventId) || t.storeId && ownedStoreIds.has(t.storeId);
			return adminStoreFilter === "ALL" || t.storeId === adminStoreFilter;
		});
		let total = 0;
		let used = 0;
		let valid = 0;
		scopedTickets.forEach((t) => {
			const qty = getTicketQuantity(t);
			total += qty;
			const st = t.attendanceStatus || (t.status === "used" || t.status === "inside" ? "INSIDE" : "OUTSIDE");
			if (t.status === "used" || t.status === "inside" || st === "INSIDE" || st === "EXITED" || Boolean(t.checkedAt) || Boolean(t.checkedInAt) || Array.isArray(t.attendanceLogs) && t.attendanceLogs.length > 0) used += qty;
			else valid += qty;
		});
		return {
			total,
			valid,
			used
		};
	}, [
		tickets,
		isPromoter,
		promoterStoreId,
		adminStoreFilter
	]);
	const handlePerformCheckIn = async (ticket) => {
		const res = await checkInTicket(ticket.ticketId || ticket.id);
		if (res.success) setFeedback({
			message: res.message,
			type: "success"
		});
		else setFeedback({
			message: res.message,
			type: "error"
		});
		setTimeout(() => {
			setFeedback(null);
		}, 4500);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "pb-24 pt-3 px-4 max-w-md mx-auto",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between mb-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					onClick: () => isPromoter ? navigateTo(`/store/${promoterStoreId}`) : navigateTo("/"),
					className: "inline-flex items-center gap-1 text-xs font-semibold text-gray-400 hover:text-white transition focus:outline-none",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: "w-4 h-4 text-[#FACC15]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isPromoter ? `Back to ${promoterStoreName}` : "Back to Discover" })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "inline-flex items-center gap-1 text-[11px] font-bold text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded-full border border-emerald-500/30",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wifi, { className: "w-3 h-3 text-emerald-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Offline Gate Cache Ready" })]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: () => navigateTo("/staff/check-in"),
				className: "w-full mb-4 p-3.5 rounded-2xl bg-gradient-to-r from-emerald-600/25 via-emerald-500/10 to-transparent border border-emerald-500/40 hover:border-emerald-400 flex items-center justify-between text-left transition shadow-lg cursor-pointer group",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "w-10 h-10 rounded-xl bg-emerald-500 text-black flex items-center justify-center font-black shrink-0 shadow-md",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Radio, { className: "w-5 h-5 stroke-[2.5] animate-pulse" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-xs font-black text-white group-hover:text-emerald-400 flex items-center gap-1.5 transition",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Event Check-In Door (Tap to Enter)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[9px] bg-emerald-500 text-black px-1.5 py-0.2 rounded font-extrabold",
							children: "NEW"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[10px] text-gray-400 mt-0.5",
						children: "Live NFC phone-to-phone & wristband gate verification"
					})] })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-emerald-400 text-xs font-black group-hover:translate-x-1 transition-transform",
					children: "➔"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-[#1A1A1A] rounded-2xl p-4 border border-white/5 shadow-xl mb-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "w-9 h-9 rounded-xl bg-[#FACC15] flex items-center justify-center text-black font-black text-sm",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-5 h-5 text-black" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "text-base font-extrabold text-white tracking-tight",
							children: isPromoter ? `${promoterStoreName} Check-In` : "Global ID Tracking"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] text-gray-400",
							children: isPromoter ? "Scoped strictly to your assigned venue" : "Admin multi-store entry clearance"
						})] })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: `text-[10px] font-bold uppercase px-2 py-0.5 rounded border ${isAdmin ? "bg-yellow-400/20 text-[#FACC15] border-yellow-400/40" : "bg-emerald-950/80 text-emerald-400 border-emerald-500/40"}`,
						children: isAdmin ? "ADMIN (GLOBAL)" : "PROMOTER"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-white/5 text-center",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-black/40 rounded-xl p-2 border border-white/5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[10px] text-gray-400 block uppercase font-bold",
								children: isPromoter ? "Venue Total" : "All Passes"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-sm font-black text-white",
								children: stats.total
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-black/40 rounded-xl p-2 border border-white/5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[10px] text-emerald-400 block uppercase font-bold",
								children: "Valid"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-sm font-black text-emerald-400",
								children: stats.valid
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-black/40 rounded-xl p-2 border border-white/5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[10px] text-gray-400 block uppercase font-bold",
								children: "Checked-In"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-sm font-black text-yellow-400",
								children: stats.used
							})]
						})
					]
				})]
			}),
			isAdmin && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-4 bg-[#141414] p-2.5 rounded-xl border border-white/5 flex items-center justify-between text-xs",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "text-gray-400 font-semibold flex items-center gap-1.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Store, { className: "w-3.5 h-3.5 text-[#FACC15]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Filter Store:" })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					value: adminStoreFilter,
					onChange: (e) => setAdminStoreFilter(e.target.value),
					className: "bg-[#1A1A1A] text-white px-3 py-1.5 rounded-lg border border-white/10 font-bold focus:outline-none focus:border-[#FACC15]",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "ALL",
						children: "All Stores (Global View)"
					}), stores.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
						value: s.id,
						children: [
							s.name,
							" (",
							s.location,
							")"
						]
					}, s.id))]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2 p-1 bg-[#141414] rounded-2xl border border-white/5 mb-4 shadow-inner",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					onClick: () => setCheckMode("tickets"),
					className: `flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-extrabold uppercase transition cursor-pointer ${checkMode === "tickets" ? "bg-[#FACC15] text-black shadow" : "text-gray-400 hover:text-white"}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ticket, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
						"Tickets / Passes (",
						matchedTickets.length,
						")"
					] })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					onClick: () => setCheckMode("reservations"),
					className: `flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-extrabold uppercase transition cursor-pointer ${checkMode === "reservations" ? "bg-[#FACC15] text-black shadow" : "text-gray-400 hover:text-white"}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Utensils, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
						"Food Collections (",
						matchedReservations.length,
						")"
					] })]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: () => setIsQrScannerOpen(true),
				className: "w-full mb-3 p-3.5 rounded-2xl bg-gradient-to-r from-[#FACC15] via-yellow-400 to-amber-500 hover:brightness-105 active:scale-[0.98] text-black font-black text-xs transition flex items-center justify-between shadow-xl shadow-yellow-400/20 cursor-pointer group",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "w-10 h-10 rounded-xl bg-black text-[#FACC15] flex items-center justify-center font-black shadow-md shrink-0",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, { className: "w-5 h-5 stroke-[2.5]" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-left",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-black text-sm tracking-tight",
								children: "Scan Ticket QR Code"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[9px] bg-black text-[#FACC15] px-1.5 py-0.2 rounded font-extrabold uppercase",
								children: "Camera Live"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] text-black/80 font-semibold mt-0.5",
							children: isAdmin ? "Camera QR validation across all partner venues" : `Camera QR validation strictly for ${promoterStoreName}`
						})]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-black/15 group-hover:bg-black/25 px-2.5 py-1.5 rounded-xl font-extrabold text-[11px] flex items-center gap-1 transition",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Open" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-xs",
						children: "➔"
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mb-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-4 h-4 text-[#FACC15] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "text",
							value: searchTerm,
							onChange: (e) => setSearchTerm(e.target.value),
							placeholder: checkMode === "tickets" ? isPromoter ? `Search phone (e.g. 0821234567 or 4567) or ticket for ${promoterStoreName}...` : "Search attendee phone (full or last 4 digits) or ticket code..." : `Search reservations for ${isPromoter ? promoterStoreName : "all stores"}...`,
							className: "w-full bg-[#1A1A1A] text-white pl-10 pr-20 py-3 rounded-2xl border border-yellow-400/30 focus:border-[#FACC15] focus:outline-none text-xs placeholder:text-gray-500 shadow-md font-mono",
							autoFocus: true
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1.5",
							children: [searchTerm && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => setSearchTerm(""),
								className: "text-gray-400 hover:text-white text-xs font-bold px-1.5 py-1",
								children: "Clear"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setIsQrScannerOpen(true),
								title: "Open Camera QR Scanner",
								className: "p-1.5 rounded-lg bg-[#FACC15]/20 text-[#FACC15] hover:bg-[#FACC15] hover:text-black transition cursor-pointer",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, { className: "w-4 h-4 stroke-[2.5]" })
							})]
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-4 p-2.5 rounded-xl bg-black/40 border border-white/5 text-[11px] text-gray-400 flex items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "w-3.5 h-3.5 text-[#FACC15] shrink-0" }), isPromoter ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Store Scope Active:" }),
					" Query is strictly filtered by",
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("code", {
						className: "text-[#FACC15]",
						children: [
							"storeId == \"",
							promoterStoreId,
							"\""
						]
					}),
					". You cannot see or admit passes for other stores."
				] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Admin Global Scope:" }), " Full view across all partner venues. Shows store badge on each ticket."] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2 mb-4 text-xs font-bold",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: () => setStatusFilter("all"),
						className: `flex-1 py-1.5 rounded-xl transition ${statusFilter === "all" ? "bg-[#FACC15] text-black shadow-sm" : "bg-[#141414] text-gray-400 hover:text-white border border-white/5"}`,
						children: [
							"All (",
							stats.total,
							")"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: () => setStatusFilter("valid"),
						className: `flex-1 py-1.5 rounded-xl transition ${statusFilter === "valid" ? "bg-emerald-500 text-black shadow-sm" : "bg-[#141414] text-gray-400 hover:text-white border border-white/5"}`,
						children: [
							"Valid (",
							stats.valid,
							")"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: () => setStatusFilter("used"),
						className: `flex-1 py-1.5 rounded-xl transition ${statusFilter === "used" ? "bg-zinc-700 text-white shadow-sm" : "bg-[#141414] text-gray-400 hover:text-white border border-white/5"}`,
						children: [
							"Used (",
							stats.used,
							")"
						]
					})
				]
			}),
			feedback && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: `p-3 rounded-2xl mb-4 text-xs font-bold flex items-center gap-2 shadow-lg animate-in fade-in duration-150 ${feedback.type === "success" ? "bg-emerald-950/90 text-emerald-200 border border-emerald-500/50" : "bg-red-950/90 text-red-200 border border-red-500/50"}`,
				children: [feedback.type === "success" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 text-emerald-400 shrink-0" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "w-4 h-4 text-red-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: feedback.message })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between mb-3 text-xs text-gray-400 font-semibold",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
					"Found ",
					matchedTickets.length,
					" ticket(s)"
				] }), searchTerm && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
					"Search: \"",
					searchTerm,
					"\""
				] })]
			}),
			checkMode === "tickets" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: matchedTickets.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-[#1A1A1A] rounded-2xl p-8 border border-white/5 text-center shadow-lg",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ticket, { className: "w-10 h-10 text-gray-500 mx-auto mb-2" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "text-white font-bold text-sm mb-1",
						children: isPromoter ? `No Tickets for ${promoterStoreName}` : "No Tickets Found"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-gray-400 max-w-xs mx-auto",
						children: isPromoter ? `If the customer bought a pass for a different venue or event, it is strictly hidden from your gate scanner.` : `No pass matches query "${searchTerm}". Verify the ticket ID or phone number.`
					})
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-3.5",
				children: matchedTickets.map((ticket) => {
					const paid = isTicketPaid(ticket);
					const currentAttendance = ticket.attendanceStatus || (ticket.status === "used" || ticket.status === "inside" ? "INSIDE" : "OUTSIDE");
					const isInside = currentAttendance === "INSIDE";
					const isExited = currentAttendance === "EXITED";
					const alreadyUsed = ticket.status === "used" || ticket.status === "inside" || isInside || isExited || Boolean(ticket.checkedAt) || Boolean(ticket.checkedInAt) || Array.isArray(ticket.attendanceLogs) && ticket.attendanceLogs.length > 0;
					const displayName = ticket.attendeeName || ticket.customerName || "Attendee";
					const phoneDisplay = formatPhoneForViewer(ticket.attendeePhone || ticket.customerPhone, currentUser, isAdmin);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-[#1A1A1A] rounded-2xl p-4 border border-white/5 shadow-xl transition-all relative overflow-hidden",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: `absolute top-0 left-0 right-0 h-1 ${!paid ? "bg-amber-400" : alreadyUsed ? "bg-rose-500" : "bg-emerald-400"}` }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-start gap-3.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "w-12 h-12 rounded-xl bg-zinc-800 border border-white/10 shrink-0 overflow-hidden relative flex items-center justify-center",
									children: ticket.customerPhoto ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
										src: ticket.customerPhoto,
										alt: displayName,
										className: "w-full h-full object-cover"
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-extrabold text-[#FACC15] text-lg",
										children: displayName.charAt(0)
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0 flex-1",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between gap-1 mb-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
												className: "text-sm font-bold text-white tracking-tight truncate",
												children: displayName
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: `text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full border ${!paid ? "bg-amber-950/80 text-amber-300 border-amber-500/40" : alreadyUsed ? "bg-rose-950/80 text-rose-300 border-rose-500/40" : "bg-emerald-950/80 text-emerald-400 border-emerald-500/40"}`,
												children: !paid ? "UNPAID" : alreadyUsed ? "USED" : "VALID"
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mb-1.5 flex items-center gap-1.5 flex-wrap",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "inline-flex items-center gap-1 bg-[#FACC15]/10 text-[#FACC15] border border-[#FACC15]/30 text-[10px] font-extrabold px-2 py-0.5 rounded-md",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Store, { className: "w-3 h-3 text-[#FACC15]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Venue: ", ticket.storeName || ticket.storeId] })]
											}), (ticket.eventLocation || ticket.location) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "inline-flex items-center gap-1 bg-white/5 text-gray-200 border border-white/10 text-[10px] font-bold px-2 py-0.5 rounded-md",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "w-3 h-3 text-[#FACC15]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: ticket.eventLocation || ticket.location })]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-1.5 text-xs text-gray-300 font-mono mb-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-gray-400 font-sans text-[11px]",
												children: "Phone:"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-bold text-[#FACC15] bg-black/40 px-1.5 py-0.5 rounded border border-white/5",
												children: phoneDisplay
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-xs text-gray-400 space-y-0.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-gray-200 font-medium truncate",
												children: ticket.eventTitle || ticket.eventName
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-2 text-[11px] text-gray-400",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Code: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
														className: "text-white font-mono",
														children: ticket.ticketId || ticket.bandCode
													})] }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "•" }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: ticket.eventDate })
												]
											})]
										}),
										ticket.lastMovementAt && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-2.5 pt-2 border-t border-white/5 flex items-center gap-1.5 text-[10px] text-gray-400",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "w-3 h-3 text-yellow-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: alreadyUsed ? `Scanned at ${ticket.insideSince || ticket.lastMovementAt}` : `Created at ${ticket.createdAt?.slice(11, 16) || "earlier"}` })]
										})
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-3.5 pt-3 border-t border-white/5 flex items-center justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-[11px] text-gray-400",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Gate State: " }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
										className: "text-white",
										children: !paid ? "Waiting for Payment Approval" : alreadyUsed ? "Already Scanned (Invalid)" : "Valid for Entry"
									})]
								}), !paid ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[10px] font-black uppercase px-3 py-1.5 rounded-xl bg-amber-500/15 text-amber-300 border border-amber-500/40",
									children: "UNPAID"
								}) : alreadyUsed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[10px] font-black uppercase px-3 py-1.5 rounded-xl bg-rose-500/15 text-rose-300 border border-rose-500/40",
									children: "ALREADY USED"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => handlePerformCheckIn(ticket),
									className: "bg-[#FACC15] hover:bg-yellow-400 active:scale-95 text-black font-extrabold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-md shadow-yellow-400/10 cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogIn, { className: "w-4 h-4 stroke-[2.5]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "CHECK IN" })]
								})]
							})
						]
					}, ticket.id);
				})
			}) }),
			checkMode === "reservations" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: matchedReservations.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-[#1A1A1A] rounded-2xl p-8 border border-white/5 text-center shadow-lg",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Utensils, { className: "w-10 h-10 text-gray-500 mx-auto mb-2" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "text-white font-bold text-sm mb-1",
						children: isPromoter ? `No Reservations for ${promoterStoreName}` : "No Reservations Found"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-gray-400 max-w-xs mx-auto",
						children: isPromoter ? `Orders made for other venues can ONLY be collected at their respective counters.` : "No reservations match your search."
					})
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-3.5",
				children: matchedReservations.map((res) => {
					const isCollected = res.status === "collected";
					const isThisStore = !isPromoter || res.storeId === promoterStoreId;
					const cost = Number(res.price ?? res.total ?? 0);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-[#1A1A1A] rounded-2xl p-4 border border-white/5 shadow-xl relative overflow-hidden",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: `absolute top-0 left-0 right-0 h-1 ${isCollected ? "bg-zinc-600" : "bg-[#FACC15]"}` }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-start justify-between gap-2 mb-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "inline-flex items-center gap-1 bg-[#FACC15]/10 text-[#FACC15] border border-[#FACC15]/30 text-[10px] font-extrabold px-2 py-0.5 rounded-md mb-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Store, { className: "w-3 h-3 text-[#FACC15]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Venue: ", res.storeName || res.storeId] })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
										className: "text-sm font-extrabold text-white",
										children: res.itemName
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-[11px] text-gray-400 mt-0.5",
										children: ["Wallet: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
											className: "text-[#FACC15] font-mono",
											children: res.walletId
										})]
									})
								] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-right",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-base font-black text-[#FACC15]",
										children: ["R", cost.toFixed(0)]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: `inline-block text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full border ${isCollected ? "bg-zinc-800 text-gray-400 border-white/10" : "bg-emerald-950/80 text-emerald-400 border-emerald-500/40"}`,
										children: isCollected ? "COLLECTED" : "PAID • READY"
									})]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-3 pt-2.5 border-t border-white/5 flex items-center justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[11px] text-gray-400",
									children: isThisStore ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-emerald-400 font-bold",
										children: "Authorized for this counter"
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-rose-400 font-bold",
										children: ["Must collect at ", res.storeName]
									})
								}), isCollected ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "inline-flex items-center gap-1 text-xs font-bold text-gray-400 bg-white/5 px-3 py-1.5 rounded-xl border border-white/5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-3.5 h-3.5 text-gray-500" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "HANDED OVER" })]
								}) : res.status === "refunded" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "inline-flex items-center gap-1 text-xs font-bold text-rose-400 bg-rose-950/40 px-3 py-1.5 rounded-xl border border-rose-500/30",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "REFUNDED" })
								}) : isThisStore ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => handleCollectReservation(res),
									className: "bg-[#FACC15] hover:bg-yellow-400 active:scale-95 text-black font-extrabold px-3.5 py-1.5 rounded-xl text-xs flex items-center gap-1 shadow cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-3.5 h-3.5 stroke-[3]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "CONFIRM COLLECTION" })]
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[10px] text-rose-400 bg-rose-950/40 border border-rose-500/30 px-2 py-1 rounded-lg",
									children: "Wrong Venue Counter"
								})]
							})
						]
					}, res.id);
				})
			}) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TicketQrScannerModal, {
				isOpen: isQrScannerOpen,
				onClose: () => setIsQrScannerOpen(false),
				onTicketScanned: (ticket) => {
					setSearchTerm(ticket.bandCode || ticket.ticketId || ticket.id);
				}
			})
		]
	});
};
export { CheckInPage };
