import { r as __toESM } from "./rolldown-runtime-SbdDWaPq-v12.js";
import { A as Search, B as Phone, Bt as CircleCheck, Ft as Clock, H as PenLine, Ht as CircleAlert, I as Radio, T as ShieldCheck, Tt as ExternalLink, X as MessageSquare, Xt as Calendar, Yt as Camera, Zt as Building, _ as Trash2, h as TrendingUp, ht as Headphones, k as Send, l as Users, ln as Activity, m as TriangleAlert, n as X, nt as LogIn, p as Truck, rn as Beer, rt as Lock, sn as ArrowLeft, un as require_react, v as Ticket, y as Store } from "./vendor-icons-O6RP-fHD-v12.js";
import { Dt as isTicketPaid, Jt as DEFAULT_DELIVERY_PRICING, Ot as isTicketWaitingPayment, en as resolveStoreDeliveryPricing, ht as getTicketQuantity, n as useApp, pt as getEventTicketStats, wt as normalizePhone } from "./index-B7GAm4hK-v12.js";
import { TicketQrScannerModal } from "./TicketQrScannerModal-0rrb2L_T-v12.js";
import { t as VendorPosScannerModal } from "./VendorPosScannerModal-CflYT5Em-v12.js";
import { t as SendPayshapRequestModal } from "./SendPayshapRequestModal-DY4VWHwh-v12.js";
import { t as EventQrShareCard } from "./EventQrShareCard-Ckiasd8N-v12.js";
import { t as require_jsx_runtime } from "./vendor-react-BIa8ob-y-v12.js";
// src/components/modals/AdminConsoleModal.tsx
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var AdminConsoleModal = () => {
	const { currentUser, stores, events, tickets, promoters, currentRoute, setActiveModal, navigateTo, checkInTicket, checkOutTicket, liveSales, totalLiveSalesAmount, storeWorkers, createStoreWorker, deleteStoreWorker, allRegisteredUsers, adminDeleteUser, approveUser, rejectUser, pendingApprovals, setIsAdminSecurityModalOpen, setEditingEvent, deleteEvent, markPayshapRequestSent, supportChats, unreadAdminSupportCount, activeAdminSupportChatId, setActiveAdminSupportChatId, sendAdminSupportReply, markChatAsReadByAdmin, approveTicketManuallyFromChat, adminApproveTicketPayment, adminDeleteTicket, rejectTicketFromChat, purgeTestDataForGoLive, deliveryPricing, updateDeliveryPricing, updateStore } = useApp();
	const [activeTab, setActiveTab] = (0, import_react.useState)("LIVE_EVENTS");
	const [globalOnRoadPrice, setGlobalOnRoadPrice] = (0, import_react.useState)(String(deliveryPricing?.onRoad ?? DEFAULT_DELIVERY_PRICING.onRoad));
	const [globalHousePrice, setGlobalHousePrice] = (0, import_react.useState)(String(deliveryPricing?.house ?? DEFAULT_DELIVERY_PRICING.house));
	const [globalCallOutPrice, setGlobalCallOutPrice] = (0, import_react.useState)(String(deliveryPricing?.callOut ?? DEFAULT_DELIVERY_PRICING.callOut));
	const [isSavingGlobalDelivery, setIsSavingGlobalDelivery] = (0, import_react.useState)(false);
	const [storePriceDrafts, setStorePriceDrafts] = (0, import_react.useState)({});
	const [savingStoreDeliveryId, setSavingStoreDeliveryId] = (0, import_react.useState)(null);
	const [adminReplyInput, setAdminReplyInput] = (0, import_react.useState)("");
	const [isSendingReply, setIsSendingReply] = (0, import_react.useState)(false);
	const [rejectTicketPrompt, setRejectTicketPrompt] = (0, import_react.useState)(null);
	const [rejectTicketReason, setRejectTicketReason] = (0, import_react.useState)("");
	const [processingSupportTicketId, setProcessingSupportTicketId] = (0, import_react.useState)(null);
	const [supportFullscreenImg, setSupportFullscreenImg] = (0, import_react.useState)(null);
	const [ticketPaymentFilter, setTicketPaymentFilter] = (0, import_react.useState)("ALL");
	const [selectedPayshapTicket, setSelectedPayshapTicket] = (0, import_react.useState)(null);
	const [approvalFilter, setApprovalFilter] = (0, import_react.useState)("PENDING");
	const [lastApprovedUser, setLastApprovedUser] = (0, import_react.useState)(null);
	const [rejectModalUser, setRejectModalUser] = (0, import_react.useState)(null);
	const [rejectReasonInput, setRejectReasonInput] = (0, import_react.useState)("");
	const [processingApprovalId, setProcessingApprovalId] = (0, import_react.useState)(null);
	const [selectedStoreFilter, setSelectedStoreFilter] = (0, import_react.useState)("ALL");
	const [globalSearchQuery, setGlobalSearchQuery] = (0, import_react.useState)("");
	const [userSearchQuery, setUserSearchQuery] = (0, import_react.useState)("");
	const [userRoleFilter, setUserRoleFilter] = (0, import_react.useState)("ALL");
	const [deletingUserId, setDeletingUserId] = (0, import_react.useState)(null);
	const [confirmDeleteUser, setConfirmDeleteUser] = (0, import_react.useState)(null);
	const [confirmDeleteWorkerId, setConfirmDeleteWorkerId] = (0, import_react.useState)(null);
	const [confirmDeleteEventId, setConfirmDeleteEventId] = (0, import_react.useState)(null);
	const [deletingEventId, setDeletingEventId] = (0, import_react.useState)(null);
	const [isQrScannerOpen, setIsQrScannerOpen] = (0, import_react.useState)(false);
	const [isVendorPosOpen, setIsVendorPosOpen] = (0, import_react.useState)(false);
	const [actionMsg, setActionMsg] = (0, import_react.useState)(null);
	const [confirmGoLivePurge, setConfirmGoLivePurge] = (0, import_react.useState)(false);
	const [isPurgingGoLive, setIsPurgingGoLive] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		setGlobalOnRoadPrice(String(deliveryPricing?.onRoad ?? DEFAULT_DELIVERY_PRICING.onRoad));
		setGlobalHousePrice(String(deliveryPricing?.house ?? DEFAULT_DELIVERY_PRICING.house));
		setGlobalCallOutPrice(String(deliveryPricing?.callOut ?? DEFAULT_DELIVERY_PRICING.callOut));
	}, [deliveryPricing]);
	const handleClose = () => {
		setActiveModal(null);
		if (currentRoute === "/admin" || currentRoute === "/admin/console" || currentRoute === "/dashboard" || currentRoute.startsWith("/admin") || currentRoute.startsWith("/dashboard")) navigateTo("/");
	};
	(0, import_react.useEffect)(() => {
		if (activeAdminSupportChatId === "__INBOX__") {
			setActiveTab("SUPPORT_INBOX");
			setActiveAdminSupportChatId(null);
		} else if (activeAdminSupportChatId) setActiveTab("SUPPORT_INBOX");
	}, [activeAdminSupportChatId]);
	(0, import_react.useEffect)(() => {
		const handleKeyDown = (e) => {
			if (e.key === "Escape") handleClose();
		};
		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, [currentRoute]);
	const eventAttendanceStats = (0, import_react.useMemo)(() => {
		return events.map((ev) => {
			const evTickets = tickets.filter((t) => t.eventId === ev.id && isTicketPaid(t));
			let inside = 0;
			let outside = 0;
			let exited = 0;
			evTickets.forEach((t) => {
				const qty = getTicketQuantity(t);
				const status = t.attendanceStatus || (t.status === "used" || t.status === "inside" ? "INSIDE" : "OUTSIDE");
				if (status === "INSIDE") inside += qty;
				else if (status === "EXITED") exited += qty;
				else outside += qty;
			});
			const hostStore = stores.find((s) => s.id === ev.storeId);
			const promoter = promoters.find((p) => p.storeId === ev.storeId);
			const limitStats = getEventTicketStats(ev, tickets);
			return {
				event: ev,
				storeName: hostStore?.name || (ev.storeId ? ev.storeId : "Standalone Event"),
				promoterName: promoter?.name || "Assigned Promoter",
				totalTickets: limitStats.soldCount,
				limitStats,
				inside,
				outside,
				exited
			};
		});
	}, [
		events,
		tickets,
		stores,
		promoters
	]);
	const waitingTicketsCount = (0, import_react.useMemo)(() => {
		return tickets.filter(isTicketWaitingPayment).length;
	}, [tickets]);
	const filteredTickets = (0, import_react.useMemo)(() => {
		return tickets.filter((t) => selectedStoreFilter === "ALL" || t.storeId === selectedStoreFilter).filter((t) => ticketPaymentFilter === "WAITING" ? isTicketWaitingPayment(t) : true).sort((a, b) => {
			const aWait = isTicketWaitingPayment(a) ? 0 : 1;
			const bWait = isTicketWaitingPayment(b) ? 0 : 1;
			if (aWait !== bWait) return aWait - bWait;
			return String(b.createdAt || "").localeCompare(String(a.createdAt || ""));
		});
	}, [
		tickets,
		selectedStoreFilter,
		ticketPaymentFilter
	]);
	const matchedPhoneTickets = (0, import_react.useMemo)(() => {
		if (!globalSearchQuery.trim()) return tickets;
		const term = globalSearchQuery.trim().toLowerCase();
		const cleanDigits = normalizePhone(globalSearchQuery.trim());
		return tickets.filter((t) => {
			const phone = normalizePhone(t.attendeePhone || t.customerPhone || "");
			const name = (t.attendeeName || t.customerName || "").toLowerCase();
			const code = (t.ticketId || t.bandCode || t.id).toLowerCase();
			return cleanDigits && (phone.includes(cleanDigits) || phone.endsWith(cleanDigits)) || name.includes(term) || code.includes(term);
		});
	}, [tickets, globalSearchQuery]);
	const handleAdminCheckIn = async (ticketId) => {
		const res = await checkInTicket(ticketId);
		setActionMsg(res.message);
		setTimeout(() => setActionMsg(null), 3500);
	};
	const approvedStaffUsers = (0, import_react.useMemo)(() => {
		return (allRegisteredUsers || []).filter((u) => {
			if (u.role === "Admin" || u.role === "Customer") return false;
			return u.status === "approved" || u.isApproved === true || u.status === "active";
		}).sort((a, b) => (b.approvedAt || b.createdAt || "").localeCompare(a.approvedAt || a.createdAt || ""));
	}, [allRegisteredUsers]);
	const rejectedStaffUsers = (0, import_react.useMemo)(() => {
		return (allRegisteredUsers || []).filter((u) => {
			if (u.role === "Admin" || u.role === "Customer") return false;
			return u.status === "rejected";
		}).sort((a, b) => (b.rejectedAt || b.createdAt || "").localeCompare(a.rejectedAt || a.createdAt || ""));
	}, [allRegisteredUsers]);
	const filteredUsers = (0, import_react.useMemo)(() => {
		return (allRegisteredUsers || []).filter((u) => {
			if (userRoleFilter !== "ALL") {
				const r = (u.role || "").toLowerCase();
				if (userRoleFilter === "CUSTOMER" && r !== "customer" && r !== "user") return false;
				if (userRoleFilter === "SELLER" && r !== "seller" && r !== "vendor") return false;
				if (userRoleFilter === "ORGANISER" && r !== "event organiser" && r !== "promoter") return false;
				if (userRoleFilter === "DRIVER" && r !== "driver") return false;
				if (userRoleFilter === "WORKER" && r !== "shop worker" && r !== "worker") return false;
				if (userRoleFilter === "ADMIN" && r !== "admin") return false;
			}
			if (userSearchQuery.trim()) {
				const q = userSearchQuery.toLowerCase().trim();
				const matchesName = (u.name || "").toLowerCase().includes(q) || (u.fullName || "").toLowerCase().includes(q);
				const matchesEmail = (u.email || "").toLowerCase().includes(q);
				const matchesPhone = (u.phone || "").toLowerCase().includes(q);
				const matchesRole = (u.role || "").toLowerCase().includes(q);
				const matchesMeta = (u.shopName || "").toLowerCase().includes(q) || (u.organisationName || "").toLowerCase().includes(q) || (u.assignedStoreName || "").toLowerCase().includes(q) || (u.licensePlate || "").toLowerCase().includes(q);
				return matchesName || matchesEmail || matchesPhone || matchesRole || matchesMeta;
			}
			return true;
		});
	}, [
		allRegisteredUsers,
		userSearchQuery,
		userRoleFilter
	]);
	const executeAdminDeleteUser = async (userToDelete) => {
		setDeletingUserId(userToDelete.id);
		const res = await adminDeleteUser(userToDelete.id, userToDelete.email);
		setDeletingUserId(null);
		setConfirmDeleteUser(null);
		if (res.success) {
			setActionMsg(`Account for ${userToDelete.email || userToDelete.name} deleted from Firestore & Firebase Auth.`);
			setTimeout(() => setActionMsg(null), 4e3);
		} else {
			setActionMsg(`Error deleting user: ${res.error || "Failed"}`);
			setTimeout(() => setActionMsg(null), 4e3);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		onClick: (e) => {
			if (e.target === e.currentTarget) handleClose();
		},
		className: "fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "w-full max-w-xl bg-[#1A1A1A] rounded-3xl border border-white/10 p-4 sm:p-5 shadow-2xl relative animate-in fade-in zoom-in-95 max-h-[92vh] flex flex-col my-auto overflow-hidden",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: handleClose,
						"aria-label": "Close Admin Console",
						title: "Close Admin Console",
						className: "absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 active:scale-90 text-gray-300 hover:text-white flex items-center justify-center transition-all cursor-pointer z-20 shadow-md border border-white/10",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-5 h-5 stroke-[2.5]" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2.5 mb-2.5 shrink-0 pr-10",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "w-8 h-8 rounded-xl bg-[#FACC15] flex items-center justify-center text-black font-black text-sm shrink-0",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-4 h-4" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-sm sm:text-base font-bold text-white tracking-tight flex items-center gap-2",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Admin Console" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[10px] text-gray-400",
							children: "Real-Time Event Attendance & Global Oversight"
						})] })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-4 sm:grid-cols-7 gap-1.5 mb-2 shrink-0",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setIsQrScannerOpen(true),
								className: "p-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 hover:border-emerald-400 text-center transition cursor-pointer flex flex-col items-center justify-center gap-0.5 group",
								title: "Scan QR Ticket - Live camera check",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "w-6 h-6 rounded-lg bg-emerald-500 text-black flex items-center justify-center shrink-0",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, { className: "w-3.5 h-3.5 stroke-[2.5]" })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[9px] font-black text-white group-hover:text-emerald-400 block truncate w-full",
									children: "Scan QR"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setIsVendorPosOpen(true),
								className: "p-1.5 rounded-xl bg-amber-500/15 border border-[#FACC15]/40 hover:border-[#FACC15] text-center transition cursor-pointer flex flex-col items-center justify-center gap-0.5 group",
								title: "Vendor POS - Scan customer pass",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "w-6 h-6 rounded-lg bg-[#FACC15] text-black flex items-center justify-center shrink-0",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Beer, { className: "w-3.5 h-3.5 stroke-[2.5]" })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[9px] font-black text-white group-hover:text-[#FACC15] block truncate w-full",
									children: "Vendor POS"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setIsAdminSecurityModalOpen(true),
								className: "p-1.5 rounded-xl bg-yellow-500/15 border border-white/10 hover:border-[#FACC15] text-center transition cursor-pointer flex flex-col items-center justify-center gap-0.5 group",
								title: "Admin Locks - PIN, Pass & Pattern",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "w-6 h-6 rounded-lg bg-zinc-800 text-[#FACC15] flex items-center justify-center shrink-0",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "w-3.5 h-3.5 stroke-[2.5]" })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[9px] font-black text-white group-hover:text-[#FACC15] block truncate w-full",
									children: "Locks"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									setActiveModal(null);
									navigateTo("/admin/write-nfc");
								},
								className: "p-1.5 rounded-xl bg-blue-500/15 border border-blue-400/40 hover:border-blue-400 text-center transition cursor-pointer flex flex-col items-center justify-center gap-0.5 group",
								title: "Write NFC Tag - Phone & wristband",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "w-6 h-6 rounded-lg bg-blue-500 text-black flex items-center justify-center shrink-0",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Radio, { className: "w-3.5 h-3.5 stroke-[2.5]" })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[9px] font-black text-white group-hover:text-blue-400 block truncate w-full",
									children: "NFC Tag"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									setActiveModal(null);
									navigateTo("/admin/payshap-settings");
								},
								className: "p-1.5 rounded-xl bg-[#FACC15]/15 border border-[#FACC15]/40 hover:border-[#FACC15] text-center transition cursor-pointer flex flex-col items-center justify-center gap-0.5 group",
								title: "Admin Settings - Change TymeBank PayShap ID",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "w-6 h-6 rounded-lg bg-[#FACC15] text-black flex items-center justify-center shrink-0",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PenLine, { className: "w-3.5 h-3.5 stroke-[2.5]" })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[9px] font-black text-white group-hover:text-[#FACC15] block truncate w-full",
									children: "PayShap ID"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									setActiveModal(null);
									navigateTo("/admin/give-ticket");
								},
								className: "p-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 hover:border-emerald-400 text-center transition cursor-pointer flex flex-col items-center justify-center gap-0.5 group",
								title: "Give Backup Ticket (Any Event / Tier)",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "w-6 h-6 rounded-lg bg-emerald-500 text-black flex items-center justify-center shrink-0",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "w-3.5 h-3.5 stroke-[2.5]" })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[9px] font-black text-white group-hover:text-emerald-400 block truncate w-full",
									children: "Give Ticket"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									setActiveModal(null);
									navigateTo("/admin/payat-settings");
								},
								className: "p-1.5 rounded-xl bg-sky-500/15 border border-sky-500/40 hover:border-sky-400 text-center transition cursor-pointer flex flex-col items-center justify-center gap-0.5 group",
								title: "Admin Settings - Pay@ E-Pay Gateway",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "w-6 h-6 rounded-lg bg-sky-400 text-black flex items-center justify-center shrink-0",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PenLine, { className: "w-3.5 h-3.5 stroke-[2.5]" })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[9px] font-black text-white group-hover:text-sky-300 block truncate w-full",
									children: "Pay@ Gateway"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									setActiveModal(null);
									navigateTo("/admin/logo-settings");
								},
								className: "p-1.5 rounded-xl bg-[#C9A86A]/15 border border-[#C9A86A]/40 hover:border-[#C9A86A] text-center transition cursor-pointer flex flex-col items-center justify-center gap-0.5 group",
								title: "Brand Logo - Upload & sync",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "w-6 h-6 rounded-lg bg-[#C9A86A] text-black flex items-center justify-center shrink-0",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, { className: "w-3.5 h-3.5 stroke-[2.5]" })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[9px] font-black text-white group-hover:text-[#C9A86A] block truncate w-full",
									children: "Brand Logo"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setActiveTab("DELIVERY_PRICING"),
								className: "p-1.5 rounded-xl bg-amber-500/15 border border-amber-400/40 hover:border-amber-400 text-center transition cursor-pointer flex flex-col items-center justify-center gap-0.5 group",
								title: "Set 3 Delivery Prices (On-Road, House, Call Out)",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "w-6 h-6 rounded-lg bg-amber-400 text-black flex items-center justify-center shrink-0",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Truck, { className: "w-3.5 h-3.5 stroke-[2.5]" })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[9px] font-black text-white group-hover:text-amber-300 block truncate w-full",
									children: "Delivery Prices"
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-2.5 p-2 rounded-xl bg-rose-950/30 border border-rose-500/30 flex items-center justify-between gap-2 shrink-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[10px] font-black text-rose-300 block truncate",
								children: "Go-Live Hygiene: Purge Legacy & Expired Test Data"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[9px] text-gray-400 block truncate",
								children: "Deletes old test tickets, expired test events & seed venues from Firestore"
							})]
						}), !confirmGoLivePurge ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setConfirmGoLivePurge(true),
							className: "px-2.5 py-1.5 rounded-lg bg-rose-600/20 hover:bg-rose-600 text-rose-200 hover:text-white border border-rose-500/40 font-black text-[10px] transition shrink-0 cursor-pointer",
							children: "Clean Test Data"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-1.5 shrink-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								disabled: isPurgingGoLive,
								onClick: async () => {
									setIsPurgingGoLive(true);
									const res = await purgeTestDataForGoLive();
									setIsPurgingGoLive(false);
									setConfirmGoLivePurge(false);
									setActionMsg(res.deletedCount > 0 ? `Go-Live Clean complete: removed ${res.deletedCount} legacy/expired test records from Firestore.` : "Database is already clean — 0 legacy test records found.");
									setTimeout(() => setActionMsg(null), 5e3);
								},
								className: "px-2.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-black text-[10px] transition cursor-pointer disabled:opacity-50",
								children: isPurgingGoLive ? "Cleaning..." : "Confirm Purge"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setConfirmGoLivePurge(false),
								className: "px-2 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-gray-300 font-bold text-[10px] transition cursor-pointer",
								children: "Cancel"
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-1 p-1 bg-black/60 rounded-xl border border-white/10 mb-2.5 shrink-0 overflow-x-auto no-scrollbar",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setActiveTab("LIVE_EVENTS"),
								className: `py-1.5 px-2.5 rounded-lg text-[10px] font-black transition flex items-center justify-center gap-1 shrink-0 cursor-pointer ${activeTab === "LIVE_EVENTS" ? "bg-[#FACC15] text-black shadow-sm font-black" : "text-gray-400 hover:text-white"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Activity, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Events" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setActiveTab("USERS_LIST"),
								className: `py-1.5 px-2.5 rounded-lg text-[10px] font-black transition flex items-center justify-center gap-1 shrink-0 cursor-pointer ${activeTab === "USERS_LIST" ? "bg-rose-600 text-white shadow-sm font-extrabold" : "text-rose-300 hover:text-rose-200"}`,
								title: "Manage and Delete Registered Accounts from Firestore & Auth",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
									"Users (",
									allRegisteredUsers.length,
									")"
								] })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setActiveTab("LIVE_SALES"),
								className: `py-1.5 px-2.5 rounded-lg text-[10px] font-black transition flex items-center justify-center gap-1 shrink-0 cursor-pointer ${activeTab === "LIVE_SALES" ? "bg-[#FACC15] text-black shadow-sm font-black" : "text-gray-400 hover:text-white"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrendingUp, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Sales" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setActiveTab("PENDING_APPROVALS"),
								className: `py-1.5 px-2.5 rounded-lg text-[10px] font-black transition flex items-center justify-center gap-1 shrink-0 cursor-pointer ${activeTab === "PENDING_APPROVALS" ? "bg-[#FACC15] text-black shadow-sm font-black" : pendingApprovals.length > 0 ? "bg-yellow-400/20 text-[#FACC15] border border-yellow-400/40 animate-pulse" : "text-gray-400 hover:text-white"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
									"Approvals (",
									pendingApprovals.length,
									")"
								] })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setActiveTab("STORES"),
								className: `py-1.5 px-2.5 rounded-lg text-[10px] font-bold transition flex items-center justify-center gap-1 shrink-0 cursor-pointer ${activeTab === "STORES" ? "bg-[#FACC15] text-black shadow-sm font-extrabold" : "text-gray-400 hover:text-white"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Store, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Stores" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setActiveTab("DELIVERY_PRICING"),
								className: `py-1.5 px-2.5 rounded-lg text-[10px] font-black transition flex items-center justify-center gap-1 shrink-0 cursor-pointer ${activeTab === "DELIVERY_PRICING" ? "bg-[#FACC15] text-black shadow-sm font-extrabold" : "text-amber-300 hover:text-amber-200"}`,
								title: "Configure On-Road, House & Call Out delivery prices",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Truck, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Delivery Prices" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setActiveTab("STAFF_WORKERS"),
								className: `py-1.5 px-2.5 rounded-lg text-[10px] font-bold transition flex items-center justify-center gap-1 shrink-0 cursor-pointer ${activeTab === "STAFF_WORKERS" ? "bg-[#FACC15] text-black shadow-sm font-extrabold" : "text-gray-400 hover:text-white"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Staff" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setActiveTab("TICKETS"),
								className: `py-1.5 px-2.5 rounded-lg text-[10px] font-bold transition flex items-center justify-center gap-1 shrink-0 cursor-pointer ${activeTab === "TICKETS" ? "bg-[#FACC15] text-black shadow-sm font-extrabold" : waitingTicketsCount > 0 ? "bg-amber-500/20 text-amber-300 border border-amber-500/40" : "text-gray-400 hover:text-white"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ticket, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Tickets", waitingTicketsCount > 0 ? ` (${waitingTicketsCount})` : ""] })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setActiveTab("PHONE_TRACKER"),
								className: `py-1.5 px-2.5 rounded-lg text-[10px] font-bold transition flex items-center justify-center gap-1 shrink-0 cursor-pointer ${activeTab === "PHONE_TRACKER" ? "bg-[#FACC15] text-black shadow-sm font-extrabold" : "text-gray-400 hover:text-white"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Phone, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Phones" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setActiveTab("SUPPORT_INBOX"),
								className: `py-1.5 px-2.5 rounded-lg text-[10px] font-black transition flex items-center justify-center gap-1 shrink-0 cursor-pointer ${activeTab === "SUPPORT_INBOX" ? "bg-emerald-500 text-black shadow-sm font-black" : unreadAdminSupportCount > 0 ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 animate-pulse" : "text-gray-400 hover:text-white"}`,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Headphones, { className: "w-3.5 h-3.5" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Support Inbox" }),
									unreadAdminSupportCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "ml-0.5 px-1.5 py-0.2 rounded-full bg-red-600 text-white text-[9px] font-black",
										children: unreadAdminSupportCount
									})
								]
							})
						]
					}),
					unreadAdminSupportCount > 0 && activeTab !== "SUPPORT_INBOX" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-2.5 p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-between gap-2 shrink-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Headphones, { className: "w-4 h-4 text-emerald-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-[11px] font-bold text-emerald-200 truncate",
								children: [
									unreadAdminSupportCount,
									" unread customer support ",
									unreadAdminSupportCount === 1 ? "message" : "messages"
								]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setActiveTab("SUPPORT_INBOX"),
							className: "min-h-[36px] px-2.5 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black font-black text-[10px] shrink-0 cursor-pointer",
							children: "Open Inbox"
						})]
					}),
					actionMsg && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "p-2.5 mb-3 rounded-xl bg-emerald-950/80 border border-emerald-500/40 text-emerald-200 text-xs font-bold shrink-0",
						children: actionMsg
					}),
					waitingTicketsCount > 0 && activeTab !== "TICKETS" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-2.5 p-2.5 rounded-xl bg-amber-500/15 border border-amber-500/40 flex items-center justify-between gap-2 shrink-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "w-4 h-4 text-amber-300 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-[11px] font-bold text-amber-200 truncate",
								children: [
									waitingTicketsCount,
									" ",
									waitingTicketsCount === 1 ? "ticket" : "tickets",
									" WAITING FOR PAYMENT"
								]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => {
								setTicketPaymentFilter("WAITING");
								setActiveTab("TICKETS");
							},
							className: "min-h-[36px] px-2.5 py-1 rounded-lg bg-amber-400 hover:bg-amber-300 text-black font-black text-[10px] shrink-0 cursor-pointer",
							children: "Send PayShap Request"
						})]
					}),
					pendingApprovals.length > 0 && activeTab !== "PENDING_APPROVALS" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-2.5 p-2.5 rounded-xl bg-yellow-400/15 border border-[#FACC15]/40 flex items-center justify-between gap-2 shrink-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-4 h-4 text-[#FACC15] shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-[11px] font-bold text-yellow-200 truncate",
								children: [
									pendingApprovals.length,
									" registration ",
									pendingApprovals.length === 1 ? "application" : "applications",
									" waiting for approval"
								]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => {
								setApprovalFilter("PENDING");
								setActiveTab("PENDING_APPROVALS");
							},
							className: "px-2.5 py-1 rounded-lg bg-[#FACC15] hover:bg-yellow-400 text-black font-black text-[10px] shrink-0 cursor-pointer",
							children: "Review Now"
						})]
					}),
					activeTab === "PENDING_APPROVALS" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3 overflow-y-auto pr-1 flex-1 min-h-0",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between text-xs text-gray-400 font-semibold mb-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-4 h-4 text-[#FACC15]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-black text-white uppercase",
										children: "Applications & Approvals"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-[10px] text-[#FACC15] font-mono bg-[#FACC15]/10 px-2 py-0.5 rounded-full border border-[#FACC15]/20 font-bold",
									children: [pendingApprovals.length, " Pending Review"]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-3 gap-1.5 bg-black/50 p-1 rounded-xl border border-white/10",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => setApprovalFilter("PENDING"),
										className: `py-1.5 px-2 rounded-lg text-[10px] font-black transition cursor-pointer ${approvalFilter === "PENDING" ? "bg-[#FACC15] text-black" : "text-gray-400 hover:text-white"}`,
										children: [
											"Pending (",
											pendingApprovals.length,
											")"
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => setApprovalFilter("APPROVED"),
										className: `py-1.5 px-2 rounded-lg text-[10px] font-black transition cursor-pointer ${approvalFilter === "APPROVED" ? "bg-emerald-500 text-black" : "text-gray-400 hover:text-white"}`,
										children: [
											"Approved (",
											approvedStaffUsers.length,
											")"
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => setApprovalFilter("REJECTED"),
										className: `py-1.5 px-2 rounded-lg text-[10px] font-black transition cursor-pointer ${approvalFilter === "REJECTED" ? "bg-rose-500 text-white" : "text-gray-400 hover:text-white"}`,
										children: [
											"Rejected (",
											rejectedStaffUsers.length,
											")"
										]
									})
								]
							}),
							lastApprovedUser && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-emerald-950/60 border border-emerald-400/50 rounded-2xl p-4 space-y-2.5 shadow-lg",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-start justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-5 h-5 text-emerald-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xs font-black text-emerald-300 uppercase block",
											children: "Approved Account Details"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-[11px] text-white font-bold",
											children: [
												lastApprovedUser.fullName || lastApprovedUser.name,
												" (",
												lastApprovedUser.role,
												")"
											]
										})] })]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setLastApprovedUser(null),
										className: "text-gray-400 hover:text-white p-1 cursor-pointer",
										"aria-label": "Dismiss approved details",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-2 gap-2 bg-black/50 p-3 rounded-xl border border-white/10 text-[11px]",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[9px] text-gray-400 uppercase block font-bold",
											children: "Full Name"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-white font-bold",
											children: lastApprovedUser.fullName || lastApprovedUser.name || "—"
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[9px] text-gray-400 uppercase block font-bold",
											children: "Role"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[#FACC15] font-black",
											children: lastApprovedUser.role
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[9px] text-gray-400 uppercase block font-bold",
											children: "Email Address"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-gray-200 font-mono break-all",
											children: lastApprovedUser.email || "—"
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[9px] text-gray-400 uppercase block font-bold",
											children: "Phone Number"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-white font-mono font-bold",
											children: lastApprovedUser.phone || "—"
										})] }),
										lastApprovedUser.role === "Shop Worker" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "col-span-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[9px] text-gray-400 uppercase block font-bold",
												children: "Assigned Shop"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-emerald-300 font-bold",
												children: lastApprovedUser.assignedStoreName || lastApprovedUser.assignedStoreId || "—"
											})]
										}),
										lastApprovedUser.role === "Seller" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[9px] text-gray-400 uppercase block font-bold",
											children: "Shop Name"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[#FACC15] font-bold",
											children: lastApprovedUser.shopName || "—"
										})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[9px] text-gray-400 uppercase block font-bold",
											children: "What They Sell"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-white font-bold",
											children: lastApprovedUser.whatToSell || "—"
										})] })] }),
										lastApprovedUser.role === "Event Organiser" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "col-span-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[9px] text-gray-400 uppercase block font-bold",
												children: "Organisation Name"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[#FACC15] font-bold",
												children: lastApprovedUser.organisationName || "—"
											})]
										}),
										lastApprovedUser.role === "Driver" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "col-span-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[9px] text-gray-400 uppercase block font-bold",
													children: "Delivery Vehicle"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[#FACC15] font-bold",
													children: lastApprovedUser.vehicleType || "—"
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[9px] text-gray-400 uppercase block font-bold",
												children: "License Plate"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-white font-mono font-bold",
												children: lastApprovedUser.licensePlate || "—"
											})] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[9px] text-gray-400 uppercase block font-bold",
												children: "Driver's License"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-white font-mono font-bold",
												children: lastApprovedUser.driverLicenseNumber || "—"
											})] })
										] })
									]
								})]
							}),
							(() => {
								const displayedList = approvalFilter === "PENDING" ? pendingApprovals : approvalFilter === "APPROVED" ? approvedStaffUsers : rejectedStaffUsers;
								if (displayedList.length === 0) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-[#121212] p-8 rounded-2xl border border-white/5 text-center space-y-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-10 h-10 text-emerald-400 mx-auto" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
											className: "text-sm font-bold text-white",
											children: approvalFilter === "PENDING" ? "All Applications Reviewed" : approvalFilter === "APPROVED" ? "No Approved Staff Yet" : "No Rejected Applications"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-gray-400 max-w-xs mx-auto leading-relaxed",
											children: approvalFilter === "PENDING" ? "There are no pending registrations waiting for review. New Event Organisers, Sellers, Drivers, and Shop Workers will appear here automatically." : approvalFilter === "APPROVED" ? "Approved Event Organisers, Sellers, Drivers, and Shop Workers will stay listed here with all their captured details." : "Rejected applications will appear here."
										})
									]
								});
								return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "space-y-3",
									children: displayedList.map((user) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "bg-[#141414] border border-white/10 hover:border-[#FACC15]/40 p-4 rounded-2xl space-y-3 shadow-lg transition",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-start justify-between gap-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "min-w-0",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex items-center gap-2 flex-wrap",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
															className: "text-sm font-black text-white",
															children: user.fullName || user.name || "Unnamed Applicant"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "bg-[#FACC15] text-black text-[10px] font-black px-2 py-0.5 rounded-full uppercase",
															children: user.role
														})]
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
														className: "text-[10px] text-gray-500 mt-0.5",
														children: ["Applied: ", user.createdAt ? new Date(user.createdAt).toLocaleString() : "Recent"]
													})]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: `text-[10px] font-black px-2.5 py-1 rounded-full border shrink-0 uppercase ${user.status === "approved" || user.isApproved ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/40" : user.status === "rejected" ? "bg-rose-500/15 text-rose-300 border-rose-500/40" : "bg-yellow-400/10 text-yellow-300 border-yellow-400/30"}`,
													children: user.status === "approved" || user.isApproved ? "Approved" : user.status === "rejected" ? "Rejected" : "Pending"
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "bg-black/60 p-3 rounded-xl border border-white/10 grid grid-cols-2 gap-2.5 text-[11px]",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-[9px] text-gray-500 uppercase block font-bold",
														children: "Full Name"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-white font-bold",
														children: user.fullName || user.name || "—"
													})] }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-[9px] text-gray-500 uppercase block font-bold",
														children: "Phone Number"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-[#FACC15] font-mono font-bold",
														children: user.phone || "Not provided"
													})] }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "col-span-2",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-[9px] text-gray-500 uppercase block font-bold",
															children: "Email Address"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-gray-200 font-mono break-all",
															children: user.email || "—"
														})]
													}),
													user.role === "Shop Worker" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "col-span-2 pt-1 border-t border-white/5",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-[9px] text-gray-500 uppercase block font-bold",
															children: "Assigned Shop"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "text-emerald-300 font-bold",
															children: ["🏪 ", user.assignedStoreName || user.assignedStoreId || "Unassigned"]
														})]
													}),
													user.role === "Seller" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "pt-1 border-t border-white/5",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-[9px] text-gray-500 uppercase block font-bold",
															children: "Shop Name"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "text-[#FACC15] font-bold",
															children: ["🏬 ", user.shopName || "Not provided"]
														})]
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "pt-1 border-t border-white/5",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-[9px] text-gray-500 uppercase block font-bold",
															children: "What They Sell"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-white font-bold",
															children: user.whatToSell || "Not provided"
														})]
													})] }),
													(user.role === "Event Organiser" || user.role === "Promoter") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "col-span-2 pt-1 border-t border-white/5",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-[9px] text-gray-500 uppercase block font-bold",
															children: "Organisation Name"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "text-[#FACC15] font-bold",
															children: ["🎪 ", user.organisationName || "Not provided"]
														})]
													}),
													user.role === "Driver" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "col-span-2 pt-1 border-t border-white/5",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																className: "text-[9px] text-gray-500 uppercase block font-bold",
																children: "Delivery Vehicle"
															}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
																className: "text-[#FACC15] font-bold",
																children: ["🚗 ", user.vehicleType || "Not provided"]
															})]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-[9px] text-gray-500 uppercase block font-bold",
															children: "License Plate"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-white font-mono font-bold",
															children: user.licensePlate || "N/A"
														})] }),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-[9px] text-gray-500 uppercase block font-bold",
															children: "Driver's License No."
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-white font-mono font-bold",
															children: user.driverLicenseNumber || "N/A"
														})] })
													] }),
													user.approvedAt && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "col-span-2 pt-1 border-t border-white/5",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-[9px] text-emerald-400 uppercase block font-bold",
															children: "Approved At"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-emerald-200 text-[10px]",
															children: new Date(user.approvedAt).toLocaleString()
														})]
													}),
													user.rejectionReason && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "col-span-2 pt-1 border-t border-white/5",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-[9px] text-rose-400 uppercase block font-bold",
															children: "Rejection Reason"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-rose-200 text-[10px]",
															children: user.rejectionReason
														})]
													})
												]
											}),
											!user.isApproved && user.status !== "approved" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-2 pt-1 border-t border-white/5",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													disabled: processingApprovalId === user.id,
													onClick: async () => {
														setProcessingApprovalId(user.id);
														const res = await approveUser(user.id);
														setProcessingApprovalId(null);
														if (res.success) {
															setLastApprovedUser({
																...user,
																status: "approved",
																isApproved: true,
																approvedAt: (/* @__PURE__ */ new Date()).toISOString()
															});
															setActionMsg(`Account for ${user.fullName || user.name} (${user.role}) approved!`);
															setTimeout(() => setActionMsg(null), 5e3);
														} else {
															setActionMsg(`Error approving user: ${res.error || "Failed"}`);
															setTimeout(() => setActionMsg(null), 4e3);
														}
													},
													className: "flex-1 py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-extrabold text-xs shadow-md transition flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: processingApprovalId === user.id ? "Approving..." : "Approve" })]
												}), user.status !== "rejected" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													disabled: processingApprovalId === user.id,
													onClick: () => {
														setRejectModalUser(user);
														setRejectReasonInput("");
													},
													className: "py-2 px-3 rounded-xl bg-rose-950/70 hover:bg-rose-900 border border-rose-500/40 text-rose-200 font-bold text-xs transition cursor-pointer",
													children: "Reject"
												})]
											})
										]
									}, user.id))
								});
							})()
						]
					}),
					activeTab === "LIVE_EVENTS" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3 overflow-y-auto pr-1 flex-1 min-h-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between text-xs text-gray-400 font-semibold mb-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								"All Events Real-Time Counts (",
								eventAttendanceStats.length,
								")"
							] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-1.5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => {
											setActiveModal(null);
											navigateTo("/admin/events");
										},
										className: "bg-white/10 hover:bg-white/20 text-white font-bold text-[10px] px-2.5 py-1 rounded-lg border border-white/15 transition cursor-pointer",
										children: "Events Page"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => {
											setEditingEvent(null);
											setActiveModal("add-event");
										},
										className: "bg-[#FACC15] hover:bg-yellow-400 text-black font-black text-[10px] px-2.5 py-1 rounded-lg flex items-center gap-1 shadow transition cursor-pointer",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, { className: "w-3 h-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "+ Create Event" })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-[10px] text-emerald-400 font-mono flex items-center gap-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-2 h-2 rounded-full bg-emerald-400 animate-pulse" }), "Live Sync"]
									})
								]
							})]
						}), eventAttendanceStats.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "bg-[#121212] p-6 rounded-2xl border border-white/5 text-center text-xs text-gray-400",
							children: "No active events yet. Tap \"+ Create Event\" to publish one."
						}) : eventAttendanceStats.map((item) => {
							const { limitStats } = item;
							const isConfirmingDelete = confirmDeleteEventId === item.event.id;
							const isDeletingThis = deletingEventId === item.event.id;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-[#121212] p-3.5 rounded-2xl border border-white/5 space-y-2.5 shadow-md",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-start justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "min-w-0",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center gap-1.5 flex-wrap",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
															className: "font-black text-white text-sm truncate",
															children: item.event.title
														}),
														item.event.status === "Closed" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[9px] font-black uppercase px-1.5 py-0.5 rounded-md",
															children: "Closed"
														}),
														limitStats.isSoldOut && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "bg-rose-500/20 text-rose-300 border border-rose-500/40 text-[9px] font-black uppercase px-1.5 py-0.5 rounded-md",
															children: "SOLD OUT"
														})
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "text-[11px] text-gray-400 block mt-0.5",
													children: [
														"📍 ",
														item.storeName,
														" • Promoter: ",
														item.promoterName
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "text-[10px] text-gray-400 block mt-0.5",
													children: [
														"🗓️ ",
														item.event.date,
														" • 🎟️ ",
														item.event.price,
														" •",
														" ",
														limitStats.hasLimit ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: limitStats.isSoldOut ? "text-rose-400 font-bold" : "text-[#FACC15] font-bold",
															children: [
																"Limit: ",
																limitStats.soldCount,
																"/",
																limitStats.maxLimit,
																" (",
																limitStats.remaining,
																" left)"
															]
														}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-amber-400 font-semibold",
															children: "No ticket limit set (tap Edit)"
														})
													]
												})
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "bg-emerald-500/20 text-emerald-300 font-black text-xs px-2.5 py-1 rounded-xl border border-emerald-500/40 shrink-0",
											children: [item.inside, " INSIDE"]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "grid grid-cols-3 gap-2 text-center pt-1 border-t border-white/5",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "bg-black/50 p-2 rounded-xl",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[9px] text-gray-400 block font-bold",
													children: "TOTAL SOLD"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-sm font-black text-white",
													children: limitStats.hasLimit ? `${item.totalTickets} / ${limitStats.maxLimit}` : item.totalTickets
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "bg-emerald-950/40 p-2 rounded-xl border border-emerald-500/30",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[9px] text-emerald-400 block font-bold",
													children: "INSIDE NOW"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-sm font-black text-emerald-400",
													children: item.inside
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "bg-zinc-900/60 p-2 rounded-xl",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[9px] text-gray-400 block font-bold",
													children: "OUTSIDE / LEFT"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-sm font-black text-gray-300",
													children: item.outside
												})]
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "grid grid-cols-4 gap-1.5 bg-black/40 p-2 rounded-xl border border-white/5 text-center text-[10px]",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-gray-400 block font-bold",
												children: "CODE"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[#FACC15] font-black font-mono",
												children: item.event.eventCode || item.event.title.replace(/\s+/g, "").slice(0, 6).toUpperCase()
											})] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-gray-400 block font-bold",
												children: "GENERAL"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-white font-mono font-bold",
												children: ["R", parseFloat(String(item.event.generalPrice || item.event.price || "0").replace(/[^0-9.]/g, "")) || 0]
											})] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-gray-400 block font-bold",
												children: "VIP"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[#FACC15] font-mono font-bold",
												children: item.event.vipPrice ? `R${item.event.vipPrice}` : "—"
											})] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-gray-400 block font-bold",
												children: "KIDS"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-emerald-400 font-mono font-bold",
												children: item.event.kidsPrice ? `R${item.event.kidsPrice}` : "—"
											})] })
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(EventQrShareCard, {
										event: item.event,
										compact: true
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "pt-1.5 border-t border-white/5 space-y-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between text-[10px]",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "font-bold text-gray-400 uppercase flex items-center gap-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-3 h-3 text-emerald-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Confirmed Payments" })]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-emerald-400 font-bold text-[9px]",
												children: "Paid & Verified"
											})]
										}), (() => {
											const paidList = tickets.filter((t) => t.eventId === item.event.id && t.paymentStatus === "PAID");
											if (paidList.length === 0) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-[10px] text-gray-500 italic bg-black/30 p-1.5 rounded-lg text-center",
												children: "No confirmed PayShap payments yet for this event."
											});
											return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "space-y-1 max-h-28 overflow-y-auto",
												children: paidList.map((pt) => {
													const amountClean = pt.price.replace(/[^0-9.]/g, "") || String(item.event.generalPrice || item.event.price || 0);
													return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "text-[11px] font-bold text-emerald-300 bg-emerald-950/50 border border-emerald-500/30 p-1.5 rounded-lg flex items-center justify-between",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
															"✅ ",
															pt.customerName || pt.attendeeName,
															" - ",
															pt.ticketTier || "General",
															" - PAID - R",
															amountClean,
															" - ",
															item.event.title,
															" ",
															item.event.date
														] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-[9px] font-mono text-gray-400 shrink-0 ml-1",
															children: pt.ticketId || pt.id
														})]
													}, pt.id);
												})
											});
										})()]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-end gap-2 pt-1.5 border-t border-white/5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => {
												setEditingEvent(item.event);
												setActiveModal("add-event");
											},
											className: "px-3 py-1.5 rounded-xl bg-white/10 hover:bg-[#FACC15] hover:text-black text-gray-200 font-bold text-[11px] flex items-center gap-1.5 transition cursor-pointer border border-white/10",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PenLine, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Edit Event & Limit" })]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => setConfirmDeleteEventId(item.event.id),
											className: "px-3 py-1.5 rounded-xl bg-rose-500/15 hover:bg-rose-600 text-rose-300 hover:text-white font-bold text-[11px] flex items-center gap-1.5 transition cursor-pointer border border-rose-500/30",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Delete" })]
										})]
									}),
									isConfirmingDelete && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "p-2.5 bg-rose-950/70 border border-rose-500/50 rounded-xl space-y-2 animate-in fade-in",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-1.5 text-[11px] text-rose-200 font-bold",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "w-3.5 h-3.5 text-rose-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
												"Delete event \"",
												item.event.title,
												"\" permanently?"
											] })]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												disabled: isDeletingThis,
												onClick: async () => {
													setDeletingEventId(item.event.id);
													await deleteEvent(item.event.id);
													setDeletingEventId(null);
													setConfirmDeleteEventId(null);
													setActionMsg(`Event "${item.event.title}" deleted.`);
													setTimeout(() => setActionMsg(null), 3500);
												},
												className: "flex-1 py-1.5 px-3 bg-rose-600 hover:bg-rose-500 text-white font-black text-[11px] rounded-lg cursor-pointer transition disabled:opacity-50",
												children: isDeletingThis ? "Deleting..." : "Yes, Delete Event"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => setConfirmDeleteEventId(null),
												className: "py-1.5 px-3 bg-white/10 hover:bg-white/20 text-gray-300 font-bold text-[11px] rounded-lg cursor-pointer transition",
												children: "Cancel"
											})]
										})]
									})
								]
							}, item.event.id);
						})]
					}),
					activeTab === "LIVE_SALES" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3 overflow-y-auto pr-1 flex-1 min-h-0",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between text-xs text-gray-400 font-semibold mb-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Live POS Cashless Terminal Sales" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-[10px] text-emerald-400 font-mono flex items-center gap-1 font-bold",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-2 h-2 rounded-full bg-emerald-400 animate-pulse" }), "Live Feed"]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-2 gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-[#121212] p-3 rounded-2xl border border-emerald-500/30",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[10px] font-bold text-gray-400 uppercase block",
										children: "TOTAL LIVE REVENUE"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-xl font-black text-emerald-400 tracking-tight",
										children: ["R", totalLiveSalesAmount.toFixed(2)]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-[#121212] p-3 rounded-2xl border border-[#FACC15]/30",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[10px] font-bold text-gray-400 uppercase block",
										children: "TOTAL ITEMS SOLD"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-xl font-black text-[#FACC15] tracking-tight",
										children: [liveSales.length, " items"]
									})]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setIsVendorPosOpen(true),
								className: "w-full py-2.5 px-3 bg-gradient-to-r from-[#FACC15] via-amber-400 to-yellow-500 hover:brightness-105 active:scale-98 text-black font-black text-xs rounded-xl flex items-center justify-center gap-1.5 shadow-md transition cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Beer, { className: "w-4 h-4 stroke-[2.5]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Deduct R30 Beer from Band (Vendor POS Terminal)" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-[10px] font-bold text-gray-400 uppercase tracking-wider block",
									children: [
										"Itemized Sales Feed (",
										liveSales.length,
										")"
									]
								}), liveSales.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "p-6 text-center bg-black/40 rounded-2xl border border-white/5 text-gray-500 text-xs",
									children: "No sales recorded yet. Click \"Deduct R30 Beer\" or scan a customer band to see live sales update!"
								}) : liveSales.map((sale) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-[#121212] p-3 rounded-xl border border-white/5 flex items-center justify-between text-xs",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-black",
											children: "🍺"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-black text-white block",
											children: sale.itemName
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-[10px] text-gray-400 block",
											children: [
												"Customer: ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
													className: "text-gray-200",
													children: sale.customerName
												}),
												" •",
												" ",
												new Date(sale.timestamp).toLocaleTimeString([], {
													hour: "2-digit",
													minute: "2-digit"
												})
											]
										})] })]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-right",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-sm font-black text-emerald-400 block",
											children: ["+R", Number(sale.amount).toFixed(2)]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[9px] font-bold px-1.5 py-0.2 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20",
											children: "VERIFIED"
										})]
									})]
								}, sale.id))]
							})
						]
					}),
					activeTab === "USERS_LIST" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex-1 overflow-y-auto space-y-3 pr-1 min-h-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-gradient-to-r from-rose-950/40 via-red-950/30 to-black p-3.5 rounded-2xl border border-rose-500/30 space-y-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex items-center justify-between",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
									className: "text-xs font-black text-white uppercase tracking-wider flex items-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "w-4 h-4 text-rose-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
										"Registered Accounts (",
										allRegisteredUsers.length,
										")"
									] })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[10px] text-gray-400",
									children: "Manage and delete registered accounts from Firestore & Firebase Auth"
								})] })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 pt-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "relative flex-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-1/2 -translate-y-1/2" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										value: userSearchQuery,
										onChange: (e) => setUserSearchQuery(e.target.value),
										placeholder: "Search name, email, phone, role...",
										className: "w-full pl-8 pr-3 py-1.5 bg-black/60 border border-white/10 rounded-xl text-xs text-white placeholder-gray-500 focus:outline-none focus:border-rose-400"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									value: userRoleFilter,
									onChange: (e) => setUserRoleFilter(e.target.value),
									className: "bg-black/60 border border-white/10 text-xs text-gray-300 rounded-xl px-2.5 py-1.5 focus:outline-none focus:border-rose-400",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "ALL",
											children: "All Roles"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "CUSTOMER",
											children: "Customers"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "ORGANISER",
											children: "Event Organisers"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "SELLER",
											children: "Sellers / Vendors"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "DRIVER",
											children: "Drivers"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "WORKER",
											children: "Shop Workers"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "ADMIN",
											children: "Admins"
										})
									]
								})]
							})]
						}), filteredUsers.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-8 text-center text-gray-400 bg-white/5 rounded-2xl border border-white/5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "w-8 h-8 text-gray-600 mx-auto mb-2" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-bold text-gray-300",
									children: "No registered users found"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[10px] text-gray-500 mt-1",
									children: "Users will appear here as soon as they register."
								})
							]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-2",
							children: filteredUsers.map((u) => {
								const roleBadgeColor = u.role === "Admin" ? "bg-amber-500/20 text-amber-300 border-amber-500/40" : u.role === "Seller" || u.role === "vendor" || u.role === "Vendor" ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40" : u.role === "driver" || u.role === "Driver" ? "bg-purple-500/20 text-purple-300 border-purple-500/40" : u.role === "Event Organiser" || u.role === "Promoter" ? "bg-blue-500/20 text-blue-300 border-blue-500/40" : u.role === "Shop Worker" ? "bg-teal-500/20 text-teal-300 border-teal-500/40" : "bg-zinc-800 text-gray-300 border-zinc-700";
								const isPendingUser = u.role !== "Admin" && u.role !== "Customer" && (u.status === "pending" || !u.isApproved && u.status !== "rejected" && u.status !== "active");
								const isBeingDeleted = deletingUserId === u.id;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-3 bg-[#131313] hover:bg-[#181818] border border-white/5 rounded-2xl transition space-y-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-start justify-between gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-2.5 min-w-0",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "w-8 h-8 rounded-full bg-gradient-to-tr from-yellow-500 to-amber-600 text-black font-black flex items-center justify-center text-xs shrink-0",
													children: (u.fullName || u.name || u.email || "U").charAt(0).toUpperCase()
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "min-w-0",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-xs font-black text-white block truncate",
														children: u.fullName || u.name || "Unnamed User"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-[10px] text-gray-400 block truncate font-mono",
														children: u.email || "No email registered"
													})]
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-1.5 shrink-0 flex-wrap justify-end",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: `text-[9px] font-black uppercase px-2 py-0.5 rounded-full border ${roleBadgeColor}`,
													children: u.role || "Customer"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: `text-[9px] font-black uppercase px-2 py-0.5 rounded-full border ${isPendingUser ? "bg-yellow-400/15 text-yellow-300 border-yellow-400/40" : u.status === "rejected" ? "bg-rose-500/15 text-rose-300 border-rose-500/40" : "bg-emerald-500/15 text-emerald-300 border-emerald-500/40"}`,
													children: isPendingUser ? "Pending" : u.status === "rejected" ? "Rejected" : u.isApproved || u.status === "approved" ? "Approved" : "Active"
												})]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "grid grid-cols-2 gap-2 pt-2 border-t border-white/5 text-[11px] text-gray-300",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[9px] text-gray-500 block",
													children: "Phone"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-mono text-gray-200 text-xs font-bold",
													children: u.phone || "—"
												})] }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[9px] text-gray-500 block",
													children: "Wallet Balance"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "text-[#FACC15] font-extrabold text-xs",
													children: ["R", (u.walletBalance || 0).toFixed(2)]
												})] }),
												u.createdAt && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "col-span-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-[9px] text-gray-500 block",
														children: "Registered"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-gray-300 text-[10px]",
														children: new Date(u.createdAt).toLocaleString()
													})]
												})
											]
										}),
										(u.shopName || u.organisationName || u.assignedStoreName || u.vehicleType || u.licensePlate || u.driverLicenseNumber) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "bg-black/50 p-2.5 rounded-xl border border-white/5 text-[11px] space-y-1",
											children: [
												u.assignedStoreName && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-gray-300",
													children: ["Assigned Shop: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
														className: "text-[#FACC15]",
														children: u.assignedStoreName
													})]
												}),
												u.shopName && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-gray-300",
													children: [
														"Shop: ",
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
															className: "text-[#FACC15]",
															children: u.shopName
														}),
														u.whatToSell ? ` • Selling: ${u.whatToSell}` : ""
													]
												}),
												u.organisationName && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-gray-300",
													children: ["Organisation: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
														className: "text-[#FACC15]",
														children: u.organisationName
													})]
												}),
												(u.vehicleType || u.licensePlate || u.driverLicenseNumber) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-gray-300",
													children: [
														"Vehicle: ",
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
															className: "text-[#FACC15]",
															children: u.vehicleType || "—"
														}),
														u.licensePlate ? ` • Plate: ${u.licensePlate}` : "",
														u.driverLicenseNumber ? ` • License: ${u.driverLicenseNumber}` : ""
													]
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between gap-2 pt-1 border-t border-white/5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-[9px] text-gray-500 truncate max-w-[140px]",
												children: ["UID: ", u.id]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-1.5",
												children: [isPendingUser && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													disabled: processingApprovalId === u.id,
													onClick: async () => {
														setProcessingApprovalId(u.id);
														const res = await approveUser(u.id);
														setProcessingApprovalId(null);
														if (res.success) {
															setLastApprovedUser({
																...u,
																status: "approved",
																isApproved: true,
																approvedAt: (/* @__PURE__ */ new Date()).toISOString()
															});
															setActionMsg(`Approved ${u.fullName || u.name} (${u.role})!`);
															setTimeout(() => setActionMsg(null), 4e3);
														} else {
															setActionMsg(`Error approving user: ${res.error || "Failed"}`);
															setTimeout(() => setActionMsg(null), 4e3);
														}
													},
													className: "py-1 px-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-bold flex items-center gap-1 transition cursor-pointer disabled:opacity-50",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-3 h-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: processingApprovalId === u.id ? "..." : "Approve" })]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													onClick: () => setConfirmDeleteUser({
														id: u.id,
														name: u.fullName || u.name,
														email: u.email
													}),
													disabled: isBeingDeleted,
													className: "py-1 px-3 rounded-lg bg-rose-600/25 hover:bg-rose-600 text-rose-300 hover:text-white border border-rose-500/40 text-[10px] font-bold flex items-center gap-1 transition cursor-pointer disabled:opacity-50 shadow-sm",
													title: "Delete user from Firestore & Firebase Auth",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-3 h-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isBeingDeleted ? "Deleting..." : "Delete Account" })]
												})]
											})]
										}),
										confirmDeleteUser?.id === u.id && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "p-2.5 bg-rose-950/70 border border-rose-500/50 rounded-xl space-y-2 animate-in fade-in",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text-[11px] text-rose-200 font-bold",
												children: [
													"Permanently delete ",
													u.fullName || u.name || u.email,
													" from Firestore, Wallets & Firebase Auth?"
												]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													disabled: isBeingDeleted,
													onClick: () => executeAdminDeleteUser({
														id: u.id,
														name: u.fullName || u.name,
														email: u.email
													}),
													className: "flex-1 py-1.5 px-3 bg-rose-600 hover:bg-rose-500 text-white font-black text-[10px] rounded-lg cursor-pointer transition",
													children: isBeingDeleted ? "Deleting..." : "Confirm Permanent Delete"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => setConfirmDeleteUser(null),
													className: "py-1.5 px-3 bg-white/10 hover:bg-white/20 text-gray-300 font-bold text-[10px] rounded-lg cursor-pointer transition",
													children: "Cancel"
												})]
											})]
										})
									]
								}, u.id);
							})
						})]
					}),
					activeTab === "STORES" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3 overflow-y-auto pr-1 flex-1 min-h-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between text-xs text-gray-400 font-semibold mb-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								"Registered Venues (",
								stores.length,
								")"
							] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[10px] text-[#FACC15]",
								children: "Admin Oversight"
							})]
						}), stores.map((s) => {
							const storeTickets = tickets.filter((t) => t.storeId === s.id && isTicketPaid(t));
							const assignedPromoter = promoters.find((p) => p.storeId === s.id);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-[#121212] p-3.5 rounded-2xl border border-white/5 space-y-2 hover:border-white/10 transition",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
											src: s.imageUrl,
											alt: s.name,
											className: "w-10 h-10 rounded-xl object-cover border border-white/10 shrink-0"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
											className: "font-bold text-white text-sm",
											children: s.name
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xs text-gray-400",
											children: s.location
										})] })]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: () => {
											setActiveModal(null);
											navigateTo(`/store/${s.id}`);
										},
										className: "p-1.5 rounded-lg bg-white/5 hover:bg-[#FACC15] hover:text-black text-gray-300 transition",
										title: "Inspect Store",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "w-4 h-4" })
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "pt-2 border-t border-white/5 flex items-center justify-between text-[11px] text-gray-400",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
										"Promoter:",
										" ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
											className: "text-gray-200",
											children: assignedPromoter ? assignedPromoter.name : "Unassigned"
										})
									] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "bg-[#FACC15]/10 text-[#FACC15] px-2 py-0.5 rounded font-mono font-bold",
										children: [storeTickets.length, " Passes Active"]
									})]
								})]
							}, s.id);
						})]
					}),
					activeTab === "STAFF_WORKERS" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex-1 overflow-y-auto space-y-3 pr-1 min-h-0",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex items-center justify-between",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
									className: "text-xs font-black text-white uppercase tracking-wider",
									children: [
										"Global Staff & Worker Oversight (",
										storeWorkers.length,
										")"
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[10px] text-gray-400",
									children: "Register workers or managers under any shop as Admin"
								})] })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-[#141414] rounded-2xl p-3.5 border border-[#FACC15]/30 space-y-3 shadow-md",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs font-black text-[#FACC15] block",
									children: "+ Register Worker or Manager Under Any Shop"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
									onSubmit: async (e) => {
										e.preventDefault();
										const targetStoreId = e.currentTarget.elements.namedItem("adminShopSelect")?.value || stores[0]?.id;
										const targetStore = stores.find((s) => s.id === targetStoreId) || stores[0];
										const roleSelect = e.currentTarget.elements.namedItem("adminRoleSelect")?.value || "Worker";
										const nameInput = e.currentTarget.elements.namedItem("adminStaffName")?.value;
										const emailInput = e.currentTarget.elements.namedItem("adminStaffEmail")?.value;
										const phoneInput = e.currentTarget.elements.namedItem("adminStaffPhone")?.value;
										const passInput = e.currentTarget.elements.namedItem("adminStaffPass")?.value || "";
										if (!nameInput || !emailInput || !targetStore || passInput.trim().length < 6) {
											setActionMsg("Please fill in staff name, email, select a shop, and enter a password (min 6 characters).");
											setTimeout(() => setActionMsg(null), 4e3);
											return;
										}
										const res = await createStoreWorker({
											storeId: targetStore.id,
											storeName: targetStore.name,
											name: nameInput.trim(),
											email: emailInput.trim(),
											phone: phoneInput?.trim() || "",
											password: passInput.trim(),
											role: roleSelect
										});
										if (res.success) {
											setActionMsg(`Successfully registered ${roleSelect} "${nameInput}" under "${targetStore.name}"!`);
											e.currentTarget.reset();
										} else setActionMsg(`Error registering staff: ${res.error}`);
										setTimeout(() => setActionMsg(null), 4e3);
									},
									className: "space-y-2.5 text-xs",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "grid grid-cols-2 gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
												className: "text-[10px] text-gray-400 font-bold block mb-1",
												children: "Select Shop *"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
												name: "adminShopSelect",
												className: "w-full bg-[#1C1C1C] border border-white/20 rounded-xl px-2.5 py-2 text-white text-xs font-bold focus:outline-none focus:border-[#FACC15]",
												children: stores.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
													value: s.id,
													className: "bg-[#1C1C1C] text-white",
													children: [
														s.name,
														" (",
														s.location,
														")"
													]
												}, s.id))
											})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
												className: "text-[10px] text-gray-400 font-bold block mb-1",
												children: "Role Type *"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
												name: "adminRoleSelect",
												className: "w-full bg-[#1C1C1C] border border-white/20 rounded-xl px-2.5 py-2 text-white text-xs font-bold focus:outline-none focus:border-[#FACC15]",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "Worker",
													children: "Worker (Orders & Scans)"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "Manager",
													children: "Manager (Daily Sales + Orders)"
												})]
											})] })]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "grid grid-cols-2 gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
												className: "text-[10px] text-gray-400 font-bold block mb-1",
												children: "Full Name *"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "text",
												name: "adminStaffName",
												required: true,
												placeholder: "e.g. Staff Member Name",
												className: "w-full bg-[#1C1C1C] border border-white/20 rounded-xl px-2.5 py-2 text-white text-xs font-bold focus:outline-none focus:border-[#FACC15]"
											})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
												className: "text-[10px] text-gray-400 font-bold block mb-1",
												children: "Email Address *"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "email",
												name: "adminStaffEmail",
												required: true,
												placeholder: "staff@ubmall.co.za",
												className: "w-full bg-[#1C1C1C] border border-white/20 rounded-xl px-2.5 py-2 text-white text-xs font-bold focus:outline-none focus:border-[#FACC15]"
											})] })]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "grid grid-cols-2 gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
												className: "text-[10px] text-gray-400 font-bold block mb-1",
												children: "Phone Number"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "tel",
												name: "adminStaffPhone",
												placeholder: "072 345 6789",
												className: "w-full bg-[#1C1C1C] border border-white/20 rounded-xl px-2.5 py-2 text-white text-xs font-bold focus:outline-none focus:border-[#FACC15]"
											})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
												className: "text-[10px] text-gray-400 font-bold block mb-1",
												children: "Password *"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "password",
												name: "adminStaffPass",
												required: true,
												minLength: 6,
												placeholder: "Min 6 characters",
												className: "w-full bg-[#1C1C1C] border border-white/20 rounded-xl px-2.5 py-2 text-white text-xs font-mono font-bold focus:outline-none focus:border-[#FACC15]"
											})] })]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "submit",
											className: "w-full py-2.5 bg-[#FACC15] hover:bg-yellow-400 active:scale-95 text-black font-black text-xs rounded-xl transition cursor-pointer shadow-md",
											children: "Register Staff Under Selected Shop"
										})
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2 pt-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-[10px] font-black uppercase text-gray-400 tracking-wider block",
									children: [
										"Registered Staff & Their Shops (",
										storeWorkers.length,
										")"
									]
								}), storeWorkers.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "p-6 text-center text-gray-500 bg-[#121212] rounded-2xl border border-white/5 text-xs",
									children: "No staff accounts registered yet. Use the form above to register workers or managers under any shop."
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "space-y-2",
									children: storeWorkers.map((w) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "bg-[#121212] rounded-2xl p-3 border border-white/10 flex items-center justify-between gap-3 shadow-sm",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "min-w-0 flex-1",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center gap-1.5 flex-wrap",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-xs font-black text-white truncate",
														children: w.name
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: `text-[9px] font-black px-1.5 py-0.2 rounded ${w.role === "Manager" ? "bg-blue-500/20 text-blue-300" : "bg-emerald-500/20 text-emerald-300"}`,
														children: w.role || "Worker"
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "text-[11px] text-[#FACC15] font-bold mt-0.5 truncate",
													children: ["Shop: ", w.storeName]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "text-[10px] text-gray-400 truncate",
													children: [
														w.email,
														" ",
														w.phone ? `• ${w.phone}` : ""
													]
												})
											]
										}), confirmDeleteWorkerId === w.id ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: async () => {
													await deleteStoreWorker(w.id);
													setConfirmDeleteWorkerId(null);
													setActionMsg(`Deleted staff "${w.name}".`);
													setTimeout(() => setActionMsg(null), 3e3);
												},
												className: "px-2.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-black text-[10px] transition cursor-pointer",
												children: "Confirm"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => setConfirmDeleteWorkerId(null),
												className: "px-2 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-gray-300 font-bold text-[10px] transition cursor-pointer",
												children: "Cancel"
											})]
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => setConfirmDeleteWorkerId(w.id),
											className: "p-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400 transition cursor-pointer",
											title: "Delete staff account",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-4 h-4" })
										})]
									}, w.id))
								})]
							})
						]
					}),
					activeTab === "TICKETS" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col flex-1 min-h-0",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mb-2 bg-black/40 p-2 rounded-xl border border-white/5 flex items-center justify-between text-xs shrink-0 gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-1.5 min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Building, { className: "w-3.5 h-3.5 text-[#FACC15] shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										value: selectedStoreFilter,
										onChange: (e) => setSelectedStoreFilter(e.target.value),
										className: "bg-[#1A1A1A] text-white px-2 py-1.5 rounded-lg border border-white/10 font-bold focus:outline-none focus:border-[#FACC15] text-xs max-w-[160px] truncate",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
											value: "ALL",
											children: [
												"All Stores (",
												tickets.length,
												")"
											]
										}), stores.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: s.id,
											children: s.name
										}, s.id))]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setIsQrScannerOpen(true),
									className: "bg-[#FACC15] hover:bg-yellow-400 active:scale-95 text-black font-black px-2.5 py-1.5 rounded-lg text-xs flex items-center gap-1.5 transition shrink-0 cursor-pointer shadow-sm",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, { className: "w-3.5 h-3.5 stroke-[2.5]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Scan QR" })]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-2 gap-1.5 p-1 bg-black/60 rounded-xl border border-white/10 mb-3 shrink-0 text-[11px]",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setTicketPaymentFilter("ALL"),
									className: `min-h-[38px] rounded-lg font-bold transition cursor-pointer ${ticketPaymentFilter === "ALL" ? "bg-white/15 text-white" : "text-gray-400 hover:text-white"}`,
									children: [
										"All Tickets (",
										tickets.length,
										")"
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setTicketPaymentFilter("WAITING"),
									className: `min-h-[38px] rounded-lg font-black transition cursor-pointer ${ticketPaymentFilter === "WAITING" ? "bg-amber-400 text-black" : waitingTicketsCount > 0 ? "text-amber-300" : "text-gray-400 hover:text-white"}`,
									children: [
										"WAITING FOR PAYMENT (",
										waitingTicketsCount,
										")"
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "space-y-2.5 overflow-y-auto pr-1 flex-1",
								children: filteredTickets.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "bg-[#121212] p-6 rounded-xl border border-white/5 text-center text-xs text-gray-400",
									children: "No tickets match this filter."
								}) : filteredTickets.map((t) => {
									const status = t.attendanceStatus || (t.status === "used" ? "INSIDE" : "OUTSIDE");
									const isInside = status === "INSIDE";
									const waiting = isTicketWaitingPayment(t);
									const paid = isTicketPaid(t);
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: `bg-[#121212] p-3 rounded-xl border text-xs space-y-2 ${waiting ? "border-amber-500/40" : paid ? "border-emerald-500/30" : "border-white/5"}`,
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center justify-between gap-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-bold text-white text-xs truncate max-w-[180px]",
													children: t.attendeeName || t.customerName
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center gap-1.5 shrink-0",
													children: [waiting ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/50",
														children: "WAITING FOR PAYMENT"
													}) : paid ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-emerald-950/80 text-emerald-400 border border-emerald-500/40",
														children: "PAID ✅"
													}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: `text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full ${isInside ? "bg-emerald-950/80 text-emerald-400 border border-emerald-500/40" : "bg-zinc-800 text-gray-400"}`,
														children: status
													})]
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center justify-between text-[11px] text-gray-400",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "text-[#FACC15] font-bold",
													children: [
														t.ticketTier || "Ticket",
														" · ",
														t.price
													]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-mono text-gray-300",
													children: t.ticketId || t.bandCode
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center justify-between text-[10px] text-gray-400 pt-1 border-t border-white/5",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
													"Phone:",
													" ",
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-white font-mono font-bold",
														children: t.attendeePhone || t.customerPhone || "Not provided"
													})
												] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "truncate max-w-[150px]",
													children: t.eventTitle
												})]
											}),
											t.selectedBank && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "bg-white/5 border border-[#FACC15]/30 rounded-lg px-2.5 py-1.5 text-[10px] font-bold text-[#FACC15] flex items-center justify-between",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Customer Bank:" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-white",
													children: t.selectedBank
												})]
											}),
											waiting && t.payshapRequestSent && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "bg-amber-500/15 border border-amber-400/40 rounded-lg px-2.5 py-1.5 text-[10px] font-bold text-amber-200",
												children: "Request Sent - Waiting for customer to approve in their bank app"
											}),
											waiting && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "space-y-1.5",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													onClick: async () => {
														if ((await adminApproveTicketPayment(t.id || t.ticketId)).success) {
															setActionMsg(`Approved ticket #${t.bandCode || t.id} as PAID ✅`);
															setTimeout(() => setActionMsg(null), 4e3);
														}
													},
													className: "w-full min-h-[44px] bg-emerald-500 hover:bg-emerald-400 active:scale-[0.98] text-black font-black text-xs rounded-xl flex items-center justify-center gap-1.5 cursor-pointer transition shadow-sm",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 stroke-[2.5]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Approve Payment (Admin Backup)" })]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													onClick: () => setSelectedPayshapTicket(t),
													className: "w-full min-h-[40px] bg-[#FACC15] hover:bg-yellow-400 text-black font-black text-xs rounded-xl flex items-center justify-center gap-1.5 cursor-pointer transition",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "w-3.5 h-3.5 stroke-[2.5]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Send PayShap Request to Customer" })]
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												onClick: async () => {
													const targetId = t.id || t.ticketId;
													const res = await adminDeleteTicket(targetId);
													if (res.success) {
														setActionMsg(`Deleted ticket #${t.bandCode || targetId}`);
														setTimeout(() => setActionMsg(null), 4e3);
													} else if (res.error) {
														setActionMsg(res.error);
														setTimeout(() => setActionMsg(null), 4e3);
													}
												},
												className: "w-full min-h-[38px] bg-red-500/15 hover:bg-red-500/25 border border-red-500/40 text-red-300 font-black text-xs rounded-xl flex items-center justify-center gap-1.5 cursor-pointer transition",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Delete Ticket ", waiting ? "" : "(Paid)"] })]
											})
										]
									}, t.id);
								})
							})
						]
					}),
					activeTab === "PHONE_TRACKER" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col flex-1 min-h-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex gap-2 mb-3 shrink-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative flex-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-4 h-4 text-[#FACC15] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									placeholder: "Enter phone or last 4 digits...",
									value: globalSearchQuery,
									onChange: (e) => setGlobalSearchQuery(e.target.value),
									className: "w-full bg-[#121212] text-white pl-9 pr-3 py-2.5 rounded-xl border border-yellow-400/30 text-xs focus:border-[#FACC15] focus:outline-none font-mono"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setIsQrScannerOpen(true),
								className: "px-3 py-2.5 bg-[#FACC15] hover:bg-yellow-400 active:scale-95 text-black font-black text-xs rounded-xl flex items-center gap-1.5 transition cursor-pointer shrink-0 shadow-md",
								title: "Scan QR Ticket with Camera",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, { className: "w-4 h-4 stroke-[2.5]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Scan" })]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2.5 overflow-y-auto pr-1 flex-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-[10px] font-bold text-gray-400 uppercase tracking-wider block",
								children: [
									"Found Attendees (",
									matchedPhoneTickets.length,
									")"
								]
							}), matchedPhoneTickets.map((t) => {
								const status = t.attendanceStatus || (t.status === "used" || t.status === "inside" ? "INSIDE" : "OUTSIDE");
								const paid = isTicketPaid(t);
								const alreadyUsed = t.status === "used" || t.status === "inside" || status === "INSIDE" || status === "EXITED" || Boolean(t.checkedAt) || Boolean(t.checkedInAt) || Array.isArray(t.attendanceLogs) && t.attendanceLogs.length > 0;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-[#121212] p-3 rounded-xl border border-white/5 text-xs space-y-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-bold text-white text-xs block",
												children: t.attendeeName || t.customerName
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[10px] text-yellow-400 font-mono font-bold",
												children: t.attendeePhone || t.customerPhone || "Not provided"
											})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "bg-[#FACC15] text-black font-extrabold text-[10px] px-2 py-0.5 rounded-md",
												children: t.storeName
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between text-[11px] text-gray-300 pt-1 border-t border-white/5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Pass: ", t.ticketId || t.bandCode] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: `text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full ${!paid ? "bg-amber-500/20 text-amber-300 border border-amber-500/40" : alreadyUsed ? "bg-rose-950/80 text-rose-300 border border-rose-500/40" : "bg-emerald-950/80 text-emerald-400 border border-emerald-500/40"}`,
												children: !paid ? "WAITING PAYMENT" : alreadyUsed ? `USED (${t.insideSince || status})` : "VALID / OUTSIDE"
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "flex items-center justify-end gap-2 pt-1",
											children: !paid ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[10px] font-bold text-amber-300 bg-amber-500/10 border border-amber-500/30 px-2.5 py-1 rounded-lg",
												children: "Approve payment first"
											}) : alreadyUsed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[10px] font-bold text-rose-300 bg-rose-500/10 border border-rose-500/30 px-2.5 py-1 rounded-lg",
												children: "Already Scanned (Single-Use Invalid)"
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												onClick: () => handleAdminCheckIn(t.ticketId || t.id),
												className: "bg-[#FACC15] hover:bg-yellow-400 text-black font-extrabold px-3 py-1 rounded-lg text-[10px] flex items-center gap-1 transition shadow-sm cursor-pointer",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogIn, { className: "w-3 h-3 stroke-[2.5]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Check In" })]
											})
										})
									]
								}, t.id);
							})]
						})]
					}),
					activeTab === "SUPPORT_INBOX" && (() => {
						const selectedChat = supportChats.find((c) => c.id === activeAdminSupportChatId) || null;
						const chatAttachedTicketIds = /* @__PURE__ */ new Set();
						if (selectedChat?.pendingTicketId) chatAttachedTicketIds.add(selectedChat.pendingTicketId);
						selectedChat?.messages.forEach((m) => {
							if (m.ticketAttachment?.ticketId) chatAttachedTicketIds.add(m.ticketAttachment.ticketId);
						});
						const customerTickets = selectedChat ? tickets.filter((t) => {
							if (chatAttachedTicketIds.has(t.id) || t.ticketId && chatAttachedTicketIds.has(t.ticketId)) return true;
							const matchesId = selectedChat.customerId && selectedChat.customerId !== "guest_user" && (t.userId === selectedChat.customerId || t.user_id === selectedChat.customerId);
							const cPhone = normalizePhone(selectedChat.customerPhone || "");
							const tPhone = normalizePhone(t.attendeePhone || t.customerPhone || "");
							return matchesId || Boolean(cPhone && tPhone && cPhone === tPhone);
						}) : [];
						const pendingTicketsForChat = customerTickets.filter(isTicketWaitingPayment);
						const approvedTicketsForChat = customerTickets.filter((t) => !isTicketWaitingPayment(t) && chatAttachedTicketIds.has(t.id));
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex-1 min-h-0 flex flex-col overflow-hidden",
							children: !selectedChat ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2.5 overflow-y-auto pr-1 flex-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between text-xs text-gray-400 font-semibold",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Headphones, { className: "w-4 h-4 text-emerald-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-black text-white uppercase",
											children: "Customer Support Inbox"
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-[10px] text-emerald-300 font-mono bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/30 font-bold",
										children: [supportChats.length, " Conversations"]
									})]
								}), supportChats.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-black/40 border border-white/10 rounded-2xl p-8 text-center space-y-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquare, { className: "w-8 h-8 text-gray-500 mx-auto" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm font-bold text-white",
											children: "No Customer Support Messages Yet"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-gray-400",
											children: "When customers send a message or payment screenshot from the green Support button, it appears here with a loud ringtone alert."
										})
									]
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "space-y-2",
									children: supportChats.map((chat) => {
										const hasUnread = (chat.unreadAdminCount || 0) > 0;
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => {
												setActiveAdminSupportChatId(chat.id);
												markChatAsReadByAdmin(chat.id);
											},
											className: `w-full text-left p-3 rounded-2xl border transition flex items-center justify-between gap-3 cursor-pointer ${hasUnread ? "bg-emerald-950/35 border-emerald-500/50 hover:border-emerald-400" : "bg-black/40 border-white/10 hover:border-white/25"}`,
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-3 min-w-0 flex-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "relative shrink-0",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "w-10 h-10 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-black text-sm flex items-center justify-center",
														children: (chat.customerName || "C").slice(0, 1).toUpperCase()
													}), hasUnread && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-red-600 border-2 border-[#121214]" })]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "min-w-0 flex-1",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "flex items-center gap-2",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																className: "text-xs font-black text-white truncate",
																children: chat.customerName || "Customer"
															}), chat.pendingTicketId && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																className: "text-[9px] font-black uppercase px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40 shrink-0",
																children: "Pending Ticket"
															})]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
															className: "text-[11px] text-gray-300 truncate mt-0.5",
															children: chat.lastMessage || "New support inquiry"
														}),
														chat.customerPhone && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
															className: "text-[10px] text-gray-500 font-mono mt-0.5",
															children: chat.customerPhone
														})
													]
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "shrink-0 text-right space-y-1",
												children: [hasUnread && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "inline-flex items-center justify-center min-w-[20px] h-[20px] px-1.5 rounded-full bg-red-600 text-white text-[10px] font-black",
													children: chat.unreadAdminCount
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-[10px] text-gray-500",
													children: chat.lastMessageAt ? new Date(chat.lastMessageAt).toLocaleTimeString([], {
														hour: "2-digit",
														minute: "2-digit"
													}) : ""
												})]
											})]
										}, chat.id);
									})
								})]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex-1 min-h-0 flex flex-col",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between pb-2.5 mb-2 border-b border-white/10 shrink-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2 min-w-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => setActiveAdminSupportChatId(null),
												className: "w-8 h-8 rounded-full bg-white/5 hover:bg-white/15 text-white flex items-center justify-center shrink-0 cursor-pointer",
												"aria-label": "Back to Support Inbox list",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-4 h-4" })
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "min-w-0",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
													className: "text-xs font-black text-white truncate",
													children: selectedChat.customerName
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-[10px] text-gray-400 font-mono truncate",
													children: selectedChat.customerPhone || selectedChat.customerEmail || selectedChat.customerId
												})]
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[10px] bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded-full font-bold shrink-0",
											children: "Manual Backup Ready"
										})]
									}),
									pendingTicketsForChat.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "mb-2 space-y-2 max-h-48 overflow-y-auto shrink-0 pr-1",
										children: pendingTicketsForChat.map((ticket) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "bg-amber-950/40 border border-amber-500/50 rounded-2xl p-3 space-y-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "flex items-start justify-between gap-2",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "min-w-0 space-y-0.5",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "flex items-center gap-1.5 flex-wrap",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																className: "text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40",
																children: "WAITING FOR PAYMENT"
															}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																className: "text-[10px] font-mono text-[#FACC15]",
																children: ticket.bandCode || ticket.ticketId
															})]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "text-xs font-black text-white",
															children: [
																ticket.customerName || ticket.attendeeName,
																" · ",
																ticket.eventTitle || ticket.eventName
															]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "text-[11px] text-gray-300",
															children: [
																"Tier: ",
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
																	className: "text-white",
																	children: ticket.ticketTier || ticket.tierName || "General"
																}),
																" · Amount:",
																" ",
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
																	className: "text-[#FACC15]",
																	children: ticket.price
																})
															]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "text-[10px] text-gray-400 flex flex-wrap gap-x-3 gap-y-0.5",
															children: [ticket.payshapReference && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["PayShap Ref: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
																className: "font-mono text-white",
																children: ticket.payshapReference
															})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
																"Date:",
																" ",
																ticket.purchaseDate || ticket.createdAt ? new Date(ticket.purchaseDate || ticket.createdAt).toLocaleString([], {
																	month: "short",
																	day: "numeric",
																	hour: "2-digit",
																	minute: "2-digit"
																}) : ticket.eventDate
															] })]
														})
													]
												})
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "grid grid-cols-2 gap-2 pt-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													disabled: processingSupportTicketId === ticket.id,
													onClick: async () => {
														setProcessingSupportTicketId(ticket.id);
														const res = await approveTicketManuallyFromChat(ticket.id, selectedChat.id);
														setProcessingSupportTicketId(null);
														if (res.message) {
															setActionMsg(res.message);
															setTimeout(() => setActionMsg(null), 4e3);
														}
													},
													className: "py-2 px-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-black text-[11px] flex items-center justify-center gap-1 transition cursor-pointer disabled:opacity-50 shadow",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-3.5 h-3.5 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Approve Manually" })]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													disabled: processingSupportTicketId === ticket.id,
													onClick: () => {
														setRejectTicketPrompt({
															ticketId: ticket.id,
															chatId: selectedChat.id
														});
														setRejectTicketReason("Payment not reflecting in TymeBank yet");
													},
													className: "py-2 px-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 active:scale-95 text-white font-black text-[11px] flex items-center justify-center gap-1 transition cursor-pointer disabled:opacity-50 shadow",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "w-3.5 h-3.5 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Reject - Not Found" })]
												})]
											})]
										}, ticket.id))
									}),
									pendingTicketsForChat.length === 0 && approvedTicketsForChat.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mb-2 p-2.5 rounded-xl bg-emerald-950/50 border border-emerald-500/40 flex items-center justify-between text-[11px] shrink-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "font-bold text-emerald-300 flex items-center gap-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 text-emerald-400" }), "Ticket Already Approved & Paid (QR Active)"]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-mono text-[10px] text-emerald-200",
											children: approvedTicketsForChat[0].bandCode
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex-1 overflow-y-auto p-3 space-y-2.5 bg-black/50 rounded-2xl border border-white/10",
										children: selectedChat.messages.map((msg) => {
											const isAdminMsg = msg.senderRole === "admin";
											return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: `flex flex-col ${isAdminMsg ? "items-end" : "items-start"}`,
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: `max-w-[85%] p-2.5 rounded-2xl space-y-1.5 text-xs ${isAdminMsg ? "bg-emerald-700 text-white rounded-tr-xs" : "bg-[#1E1E24] border border-white/10 text-white rounded-tl-xs"}`,
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "flex items-center justify-between gap-3 text-[10px] opacity-80 font-bold",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isAdminMsg ? "You (Admin)" : selectedChat.customerName }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: msg.timestamp ? new Date(msg.timestamp).toLocaleTimeString([], {
																hour: "2-digit",
																minute: "2-digit"
															}) : "" })]
														}),
														msg.ticketAttachment && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "bg-black/50 border border-white/15 rounded-xl p-2 text-[11px] space-y-0.5",
															children: [
																/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																	className: "flex items-center justify-between font-mono text-[10px] text-[#FACC15]",
																	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: msg.ticketAttachment.ticketBandCode || msg.ticketAttachment.ticketId }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																		className: "uppercase font-black",
																		children: tickets.find((t) => t.id === msg.ticketAttachment?.ticketId)?.paymentStatus || msg.ticketAttachment.status
																	})]
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																	className: "font-bold text-white",
																	children: [
																		msg.ticketAttachment.eventName,
																		" · ",
																		msg.ticketAttachment.ticketTier,
																		" (",
																		msg.ticketAttachment.price,
																		")"
																	]
																}),
																msg.ticketAttachment.payshapReference && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																	className: "text-[10px] text-gray-400 font-mono",
																	children: ["Ref: ", msg.ticketAttachment.payshapReference]
																})
															]
														}),
														msg.imageUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "rounded-xl overflow-hidden border border-white/20 bg-black/40",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
																src: msg.imageUrl,
																alt: "Customer Payment Proof",
																onClick: () => setSupportFullscreenImg(msg.imageUrl || null),
																className: "max-h-48 w-full object-cover cursor-pointer hover:opacity-90 transition"
															}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																className: "px-2 py-1 text-[10px] text-emerald-300 bg-black/60 font-bold",
																children: "Tap picture to inspect full proof"
															})]
														}),
														msg.audioUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
															className: "rounded-xl overflow-hidden border border-white/20 bg-black/40 p-2",
															children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("audio", {
																controls: true,
																src: msg.audioUrl,
																className: "w-full h-8"
															})
														}),
														msg.text && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
															className: "text-xs leading-relaxed whitespace-pre-wrap break-words",
															children: msg.text
														})
													]
												})
											}, msg.id);
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
										onSubmit: async (e) => {
											e.preventDefault();
											const text = adminReplyInput.trim();
											if (!text || isSendingReply) return;
											setIsSendingReply(true);
											await sendAdminSupportReply({
												chatId: selectedChat.id,
												text
											});
											setAdminReplyInput("");
											setIsSendingReply(false);
										},
										className: "pt-2 flex items-center gap-2 shrink-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "text",
											value: adminReplyInput,
											onChange: (e) => setAdminReplyInput(e.target.value),
											placeholder: `Reply to ${selectedChat.customerName}...`,
											className: "flex-1 bg-black/60 border border-white/15 rounded-full px-3.5 py-2 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "submit",
											disabled: isSendingReply || !adminReplyInput.trim(),
											className: "w-9 h-9 rounded-full bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white flex items-center justify-center shrink-0 cursor-pointer transition",
											"aria-label": "Send Reply",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "w-4 h-4" })
										})]
									})
								]
							})
						});
					})(),
					activeTab === "DELIVERY_PRICING" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex-1 overflow-y-auto space-y-3.5 pr-1 min-h-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-[#141414] rounded-2xl p-4 border border-[#FACC15]/30 space-y-3 shadow-md",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex items-center justify-between gap-2",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
										className: "text-xs font-black text-[#FACC15] uppercase tracking-wider flex items-center gap-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Truck, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Default 3 Delivery Prices (All Stores)" })]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[10px] text-gray-400 mt-0.5",
										children: "Customers choose between On-Road Delivery, Delivery to Your House, or Call Out during checkout."
									})] })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-1 sm:grid-cols-3 gap-2.5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "bg-black/50 p-3 rounded-xl border border-white/10 space-y-1",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
													className: "text-[10px] font-black text-gray-300 uppercase block",
													children: "1. On-Road Delivery (R)"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													type: "number",
													min: "0",
													step: "0.01",
													value: globalOnRoadPrice,
													onChange: (e) => setGlobalOnRoadPrice(e.target.value),
													placeholder: String(DEFAULT_DELIVERY_PRICING.onRoad),
													className: "w-full bg-[#1C1C1C] border border-white/15 rounded-lg px-3 py-2 text-sm font-black text-white focus:outline-none focus:border-[#FACC15]"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[9px] text-gray-500 block",
													children: "Meet courier on main road"
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "bg-black/50 p-3 rounded-xl border border-white/10 space-y-1",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
													className: "text-[10px] font-black text-gray-300 uppercase block",
													children: "2. Delivery to Your House (R)"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													type: "number",
													min: "0",
													step: "0.01",
													value: globalHousePrice,
													onChange: (e) => setGlobalHousePrice(e.target.value),
													placeholder: String(DEFAULT_DELIVERY_PRICING.house),
													className: "w-full bg-[#1C1C1C] border border-white/15 rounded-lg px-3 py-2 text-sm font-black text-white focus:outline-none focus:border-[#FACC15]"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[9px] text-gray-500 block",
													children: "Drop-off at customer home gate"
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "bg-black/50 p-3 rounded-xl border border-white/10 space-y-1",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
													className: "text-[10px] font-black text-gray-300 uppercase block",
													children: "3. Call Out (R)"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													type: "number",
													min: "0",
													step: "0.01",
													value: globalCallOutPrice,
													onChange: (e) => setGlobalCallOutPrice(e.target.value),
													placeholder: String(DEFAULT_DELIVERY_PRICING.callOut),
													className: "w-full bg-[#1C1C1C] border border-white/15 rounded-lg px-3 py-2 text-sm font-black text-white focus:outline-none focus:border-[#FACC15]"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[9px] text-gray-500 block",
													children: "Special call-out delivery"
												})
											]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									disabled: isSavingGlobalDelivery,
									onClick: async () => {
										const nextConfig = {
											onRoad: Math.max(0, Number(globalOnRoadPrice) || 0),
											house: Math.max(0, Number(globalHousePrice) || 0),
											callOut: Math.max(0, Number(globalCallOutPrice) || 0)
										};
										setIsSavingGlobalDelivery(true);
										const ok = await updateDeliveryPricing(nextConfig);
										setIsSavingGlobalDelivery(false);
										if (ok) setActionMsg(`Saved global delivery prices: On-Road R${nextConfig.onRoad.toFixed(2)} • House R${nextConfig.house.toFixed(2)} • Call Out R${nextConfig.callOut.toFixed(2)}`);
										else setActionMsg("Saved locally, but failed to sync global delivery prices to server.");
										setTimeout(() => setActionMsg(null), 4e3);
									},
									className: "w-full py-2.5 px-4 rounded-xl bg-[#FACC15] hover:bg-yellow-400 text-black font-black text-xs transition cursor-pointer disabled:opacity-50",
									children: isSavingGlobalDelivery ? "Saving Default Delivery Prices..." : "Save Default 3 Delivery Prices"
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between px-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", {
									className: "text-[11px] font-black text-white uppercase tracking-wider",
									children: [
										"Per-Store Delivery Prices (",
										stores.length,
										")"
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[10px] text-gray-400",
									children: "Override any store's 3 prices"
								})]
							}), stores.map((s) => {
								const resolved = resolveStoreDeliveryPricing(s, deliveryPricing);
								const draft = storePriceDrafts[s.id] || {
									onRoad: String(s.deliveryPrices?.onRoad ?? resolved.onRoad),
									house: String(s.deliveryPrices?.house ?? resolved.house),
									callOut: String(s.deliveryPrices?.callOut ?? resolved.callOut)
								};
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-[#141414] rounded-2xl p-3 border border-white/10 space-y-2.5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "min-w-0",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h5", {
													className: "text-xs font-extrabold text-white truncate",
													children: s.name
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[10px] text-gray-400 truncate block",
													children: s.location
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[9px] font-bold px-2 py-0.5 rounded-full bg-white/5 text-gray-300 border border-white/10 shrink-0",
												children: s.deliveryPrices ? "Custom Prices" : "Using Global Default"
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "grid grid-cols-3 gap-2",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
													className: "text-[9px] text-gray-400 font-bold block mb-0.5",
													children: "On-Road (R)"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													type: "number",
													min: "0",
													step: "0.01",
													value: draft.onRoad,
													onChange: (e) => setStorePriceDrafts((prev) => ({
														...prev,
														[s.id]: {
															...draft,
															onRoad: e.target.value
														}
													})),
													className: "w-full bg-black/60 border border-white/15 rounded-lg px-2 py-1.5 text-xs font-bold text-white focus:outline-none focus:border-[#FACC15]"
												})] }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
													className: "text-[9px] text-gray-400 font-bold block mb-0.5",
													children: "House (R)"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													type: "number",
													min: "0",
													step: "0.01",
													value: draft.house,
													onChange: (e) => setStorePriceDrafts((prev) => ({
														...prev,
														[s.id]: {
															...draft,
															house: e.target.value
														}
													})),
													className: "w-full bg-black/60 border border-white/15 rounded-lg px-2 py-1.5 text-xs font-bold text-white focus:outline-none focus:border-[#FACC15]"
												})] }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
													className: "text-[9px] text-gray-400 font-bold block mb-0.5",
													children: "Call Out (R)"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													type: "number",
													min: "0",
													step: "0.01",
													value: draft.callOut,
													onChange: (e) => setStorePriceDrafts((prev) => ({
														...prev,
														[s.id]: {
															...draft,
															callOut: e.target.value
														}
													})),
													className: "w-full bg-black/60 border border-white/15 rounded-lg px-2 py-1.5 text-xs font-bold text-white focus:outline-none focus:border-[#FACC15]"
												})] })
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "flex items-center justify-end gap-2",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												disabled: savingStoreDeliveryId === s.id,
												onClick: async () => {
													const nextPrices = {
														onRoad: Math.max(0, Number(draft.onRoad) || 0),
														house: Math.max(0, Number(draft.house) || 0),
														callOut: Math.max(0, Number(draft.callOut) || 0)
													};
													setSavingStoreDeliveryId(s.id);
													await updateStore(s.id, { deliveryPrices: nextPrices });
													setSavingStoreDeliveryId(null);
													setActionMsg(`Updated 3 delivery prices for ${s.name}.`);
													setTimeout(() => setActionMsg(null), 4e3);
												},
												className: "px-3 py-1.5 rounded-lg bg-[#0D47A1] hover:bg-blue-800 text-white font-black text-[10px] transition cursor-pointer disabled:opacity-50",
												children: savingStoreDeliveryId === s.id ? "Saving..." : "Save Store Prices"
											})
										})
									]
								}, s.id);
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "pt-3 mt-3 border-t border-white/10 flex items-center justify-between text-xs shrink-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[11px] text-gray-400",
							children: "Realtime Firestore & Websocket Sync"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: handleClose,
							className: "px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 active:scale-95 text-white font-bold text-xs transition cursor-pointer flex items-center gap-1.5 border border-white/10",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Close & Exit" })]
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TicketQrScannerModal, {
				isOpen: isQrScannerOpen,
				onClose: () => setIsQrScannerOpen(false),
				onTicketScanned: (scannedTicket) => {
					setGlobalSearchQuery(scannedTicket.attendeePhone || scannedTicket.ticketId || scannedTicket.id);
				}
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(VendorPosScannerModal, {
				isOpen: isVendorPosOpen,
				onClose: () => setIsVendorPosOpen(false)
			}),
			rejectModalUser && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-[#181818] border border-white/10 rounded-3xl p-5 max-w-sm w-full space-y-3 shadow-2xl",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", {
							className: "text-sm font-black text-white",
							children: ["Reject Application: ", rejectModalUser.fullName || rejectModalUser.name]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-gray-400 leading-relaxed",
							children: [
								"Provide a reason for declining this ",
								rejectModalUser.role,
								" application. The user will be notified with this message."
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							value: rejectReasonInput,
							onChange: (e) => setRejectReasonInput(e.target.value),
							placeholder: "e.g. Incomplete verification documents or vehicle license expired.",
							rows: 3,
							className: "w-full bg-black/60 border border-white/20 rounded-xl p-2.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-rose-500"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 pt-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setRejectModalUser(null),
								className: "flex-1 py-2.5 bg-white/10 hover:bg-white/15 text-gray-300 font-bold text-xs rounded-xl transition cursor-pointer",
								children: "Cancel"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								disabled: processingApprovalId === rejectModalUser.id,
								onClick: async () => {
									setProcessingApprovalId(rejectModalUser.id);
									const res = await rejectUser(rejectModalUser.id, rejectReasonInput.trim() || "Application declined by administrator.");
									setProcessingApprovalId(null);
									setRejectModalUser(null);
									if (res.success) {
										setActionMsg(`Application for ${rejectModalUser.fullName || rejectModalUser.name} rejected.`);
										setTimeout(() => setActionMsg(null), 4e3);
									} else {
										setActionMsg(`Error rejecting user: ${res.error || "Failed"}`);
										setTimeout(() => setActionMsg(null), 4e3);
									}
								},
								className: "flex-1 py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-extrabold text-xs rounded-xl transition cursor-pointer",
								children: "Confirm Rejection"
							})]
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SendPayshapRequestModal, {
				ticket: selectedPayshapTicket ? tickets.find((t) => t.id === selectedPayshapTicket.id) || selectedPayshapTicket : null,
				onClose: () => setSelectedPayshapTicket(null),
				onMarkRequestSent: markPayshapRequestSent
			}),
			rejectTicketPrompt && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-[#181818] border border-rose-500/40 rounded-3xl p-5 max-w-sm w-full space-y-3 shadow-2xl",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", {
							className: "text-sm font-black text-white flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "w-4 h-4 text-rose-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Reject - Payment Not Found" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-gray-400 leading-relaxed",
							children: "Enter the reason why payment could not be verified. The customer will receive this message and their ticket stays unapproved."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							value: rejectTicketReason,
							onChange: (e) => setRejectTicketReason(e.target.value),
							placeholder: "e.g. No deposit of R80 found on TymeBank statement yet",
							rows: 3,
							className: "w-full bg-black/60 border border-white/20 rounded-xl p-2.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-rose-500"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 pt-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setRejectTicketPrompt(null),
								className: "flex-1 py-2.5 bg-white/10 hover:bg-white/15 text-gray-300 font-bold text-xs rounded-xl transition cursor-pointer",
								children: "Cancel"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: async () => {
									const target = rejectTicketPrompt;
									setRejectTicketPrompt(null);
									setProcessingSupportTicketId(target.ticketId);
									await rejectTicketFromChat(target.ticketId, target.chatId, rejectTicketReason);
									setProcessingSupportTicketId(null);
									setActionMsg("Customer notified: Payment not found.");
									setTimeout(() => setActionMsg(null), 4e3);
								},
								className: "flex-1 py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-extrabold text-xs rounded-xl transition cursor-pointer",
								children: "Send Rejection"
							})]
						})
					]
				})
			}),
			supportFullscreenImg && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "fixed inset-0 z-60 bg-black/95 flex flex-col items-center justify-center p-4",
				onClick: () => setSupportFullscreenImg(null),
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setSupportFullscreenImg(null),
						className: "absolute top-4 right-4 w-10 h-10 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white/20 cursor-pointer",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-6 h-6" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: supportFullscreenImg,
						alt: "Customer Proof",
						className: "max-h-[85vh] max-w-[95vw] object-contain rounded-xl shadow-2xl",
						onClick: (e) => e.stopPropagation()
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-xs text-gray-400 mt-3",
						children: "Customer Proof of Payment"
					})
				]
			})
		]
	});
};
export { AdminConsoleModal };
