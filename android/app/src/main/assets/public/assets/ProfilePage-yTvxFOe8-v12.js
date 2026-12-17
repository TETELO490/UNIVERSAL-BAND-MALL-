import { r as __toESM } from "./rolldown-runtime-SbdDWaPq-v12.js";
import { Bt as CircleCheck, C as ShoppingBag, Ft as Clock, I as Radio, It as ClipboardList, Jt as ChartPie, P as RefreshCw, S as Smartphone, T as ShieldCheck, Wt as ChevronRight, Yt as Camera, _ as Trash2, bt as Fingerprint, c as Utensils, m as TriangleAlert, mt as History, st as LayoutGrid, tt as LogOut, u as User, un as require_react, ut as KeyRound, v as Ticket, w as Shield, x as Sparkles, xt as FileText, y as Store, zt as CirclePlus } from "./vendor-icons-O6RP-fHD-v12.js";
import { n as QRCodeSVG } from "./esm-B3fRZ6uJ-v12.js";
import { B as getDynamicQrWindowState, Lt as isAuthorizedAdminEmail, R as encodeCustomerOneQr, Sn as onSnapshot, U as resolveCustomerQrId, V as normalizePhoneDigits, an as collection, cn as db, n as useApp, z as generateDynamicQrNonce } from "./index-B7GAm4hK-v12.js";
import { t as MallOrderSuccessModal } from "./MallOrderSuccessModal-CpjdcfxL-v12.js";
import { t as require_jsx_runtime } from "./vendor-react-BIa8ob-y-v12.js";
// src/pages/ProfilePage.tsx
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var ProfilePage = () => {
	const { currentUser, userWalletDoc, firebaseUser, tickets, mallOrders, signInWithGoogle, signOutUser, deleteMyAccount, setActiveModal, setEditingEvent, navigateTo } = useApp();
	const [isDeletingAccount, setIsDeletingAccount] = (0, import_react.useState)(false);
	const [showDeleteConfirm, setShowDeleteConfirm] = (0, import_react.useState)(false);
	const [deleteAccountError, setDeleteAccountError] = (0, import_react.useState)(null);
	const [selectedProfileOrder, setSelectedProfileOrder] = (0, import_react.useState)(null);
	const [liveReservations, setLiveReservations] = (0, import_react.useState)([]);
	const isUserLoggedIn = Boolean(firebaseUser || currentUser?.isRegistered && currentUser?.id && currentUser?.id !== "guest_user");
	const roleLower = (currentUser?.role || "").toLowerCase();
	const isAdmin = Boolean(firebaseUser && isUserLoggedIn && isAuthorizedAdminEmail(firebaseUser.email || void 0) && isAuthorizedAdminEmail(currentUser?.email) && localStorage.getItem("ub_admin_session") === "true" && sessionStorage.getItem("ub_admin_5locks_passed") === "true");
	const isStaffOrAbove = isAdmin || isUserLoggedIn && (roleLower === "promoter" || roleLower === "event organiser" || roleLower === "organizer");
	const [googleError, setGoogleError] = (0, import_react.useState)(null);
	const customerQrId = (0, import_react.useMemo)(() => resolveCustomerQrId(currentUser?.id, currentUser?.customerQrId), [currentUser?.id, currentUser?.customerQrId]);
	const [nowMs, setNowMs] = (0, import_react.useState)(() => Date.now());
	const [activeTokenMeta, setActiveTokenMeta] = (0, import_react.useState)(() => {
		const initialNow = Date.now();
		return {
			slot: getDynamicQrWindowState(initialNow).slot,
			issuedAtMs: initialNow,
			nonce: generateDynamicQrNonce()
		};
	});
	const refreshDynamicQr = () => {
		const now = Date.now();
		setNowMs(now);
		setActiveTokenMeta({
			slot: getDynamicQrWindowState(now).slot,
			issuedAtMs: now,
			nonce: generateDynamicQrNonce()
		});
	};
	(0, import_react.useEffect)(() => {
		if (!isUserLoggedIn || !customerQrId) return;
		const tick = () => {
			const current = Date.now();
			setNowMs(current);
			setActiveTokenMeta((prev) => {
				if (!getDynamicQrWindowState(current, prev.issuedAtMs).isRotationDue) return prev;
				return {
					slot: getDynamicQrWindowState(current).slot,
					issuedAtMs: current,
					nonce: generateDynamicQrNonce()
				};
			});
		};
		const timer = setInterval(tick, 1e3);
		const handleVisibilityOrFocus = () => {
			if (document.visibilityState === "visible") tick();
		};
		document.addEventListener("visibilitychange", handleVisibilityOrFocus);
		window.addEventListener("focus", handleVisibilityOrFocus);
		return () => {
			clearInterval(timer);
			document.removeEventListener("visibilitychange", handleVisibilityOrFocus);
			window.removeEventListener("focus", handleVisibilityOrFocus);
		};
	}, [isUserLoggedIn, customerQrId]);
	const dynamicWindow = getDynamicQrWindowState(nowMs, activeTokenMeta.issuedAtMs);
	const customerQrPayload = (0, import_react.useMemo)(() => customerQrId ? encodeCustomerOneQr({
		id: currentUser?.id,
		customerQrId,
		fullName: currentUser?.fullName || currentUser?.name,
		name: currentUser?.name,
		phone: currentUser?.phone,
		email: currentUser?.email
	}, activeTokenMeta.issuedAtMs, activeTokenMeta.nonce) : "", [
		customerQrId,
		currentUser?.id,
		currentUser?.fullName,
		currentUser?.name,
		currentUser?.phone,
		currentUser?.email,
		activeTokenMeta.issuedAtMs,
		activeTokenMeta.nonce
	]);
	(0, import_react.useEffect)(() => {
		if (!isUserLoggedIn) {
			setLiveReservations([]);
			return;
		}
		const unsub = onSnapshot(collection(db, "reservations"), (snap) => {
			const list = snap.docs.map((d) => ({
				id: d.id,
				...d.data()
			}));
			setLiveReservations(list);
		}, (err) => {
			console.warn("Profile reservations snapshot notice:", err);
		});
		return () => unsub();
	}, [isUserLoggedIn]);
	const customerPhoneNorm = normalizePhoneDigits(currentUser?.phone || "");
	const uid = currentUser?.id && currentUser.id !== "guest_user" ? currentUser.id : "";
	const idNum = userWalletDoc?.idNumber || "";
	const myOneQrTickets = (0, import_react.useMemo)(() => {
		if (!isUserLoggedIn) return [];
		return tickets.filter((t) => {
			if (t.isBinned || t.status?.toLowerCase() === "binned") return false;
			const tPhone = normalizePhoneDigits(t.customerPhone || t.attendeePhone || "");
			return uid && (t.userId === uid || t.user_id === uid) || customerQrId && t.customerQrId === customerQrId || customerPhoneNorm && tPhone && tPhone === customerPhoneNorm;
		});
	}, [
		isUserLoggedIn,
		tickets,
		uid,
		customerQrId,
		customerPhoneNorm
	]);
	const myOneQrReservations = (0, import_react.useMemo)(() => {
		if (!isUserLoggedIn) return [];
		return liveReservations.filter((r) => {
			const rPhone = normalizePhoneDigits(r.customerPhone || "");
			return uid && (r.walletId === uid || r.customerId === uid || r.beneficiaryId === uid) || idNum && r.customerId === idNum || customerQrId && r.customerQrId === customerQrId || customerPhoneNorm && rPhone && rPhone === customerPhoneNorm;
		});
	}, [
		isUserLoggedIn,
		liveReservations,
		uid,
		idNum,
		customerQrId,
		customerPhoneNorm
	]);
	const myOneQrOrders = (0, import_react.useMemo)(() => {
		if (!isUserLoggedIn) return [];
		return mallOrders.filter((o) => {
			const oPhone = normalizePhoneDigits(o.customerPhone || "");
			return uid && o.customerId === uid || customerQrId && o.customerQrId === customerQrId || customerPhoneNorm && oPhone && oPhone === customerPhoneNorm;
		});
	}, [
		isUserLoggedIn,
		mallOrders,
		uid,
		customerQrId,
		customerPhoneNorm
	]);
	const totalOneQrItems = myOneQrTickets.length + myOneQrReservations.length + myOneQrOrders.length;
	const menuItems = [
		...isAdmin ? [
			{
				id: "admin-logo-settings",
				title: "Upload Brand Logo (Admin Logo Settings)",
				icon: Camera,
				iconColor: "text-[#C9A86A]",
				action: () => navigateTo("/admin/logo-settings")
			},
			{
				id: "admin-icon-settings",
				title: "Change App Icon (PWA & Favicon)",
				icon: Smartphone,
				iconColor: "text-[#C9A86A]",
				action: () => navigateTo("/admin/icon-settings")
			},
			{
				id: "admin-payshap-settings",
				title: "Admin Settings · Change PayShap ID",
				icon: Smartphone,
				iconColor: "text-[#FACC15]",
				action: () => navigateTo("/admin/payshap-settings")
			},
			{
				id: "admin-payat-settings",
				title: "Admin Settings · Pay@ Gateway Keys",
				icon: KeyRound,
				iconColor: "text-[#FACC15]",
				action: () => navigateTo("/admin/payat-settings")
			},
			{
				id: "admin-give-ticket",
				title: "Give Backup Ticket (Any Event / Tier)",
				icon: Shield,
				iconColor: "text-emerald-400",
				action: () => navigateTo("/admin/give-ticket")
			},
			{
				id: "admin-live-payments",
				title: "Pending Payment Approvals",
				icon: Radio,
				iconColor: "text-emerald-400",
				action: () => navigateTo("/admin/live-payments")
			},
			{
				id: "admin-console",
				title: "Admin Console & Reports",
				icon: Shield,
				iconColor: "text-[#FACC15]",
				action: () => setActiveModal("admin-console")
			},
			{
				id: "admin-verifications",
				title: "ID Approvals & Liquor Control (Admin)",
				icon: ShieldCheck,
				iconColor: "text-[#FACC15]",
				action: () => navigateTo("/admin/verifications")
			},
			{
				id: "store-requests",
				title: "Store Applications & Requests",
				icon: ClipboardList,
				iconColor: "text-[#FACC15]",
				action: () => setActiveModal("store-requests")
			},
			{
				id: "write-nfc",
				title: "Write NFC Tag (Secure Link)",
				icon: Radio,
				iconColor: "text-[#FACC15]",
				action: () => navigateTo("/admin/write-nfc")
			},
			{
				id: "admin-bin",
				title: "Event Day Bin (Recycle Bin)",
				icon: Trash2,
				iconColor: "text-rose-400",
				action: () => navigateTo("/admin/bin")
			}
		] : [],
		...isStaffOrAbove ? [
			{
				id: "promoter-dashboard",
				title: "Promoter Dashboard & Sales",
				icon: LayoutGrid,
				iconColor: "text-[#FACC15]",
				action: () => setActiveModal("promoter-dashboard")
			},
			{
				id: "my-stores",
				title: "My Managed Stores",
				icon: Store,
				iconColor: "text-[#FACC15]",
				action: () => setActiveModal("my-stores")
			},
			{
				id: "add-event",
				title: "Publish New Event",
				icon: CirclePlus,
				iconColor: "text-[#FACC15]",
				action: () => {
					setEditingEvent(null);
					setActiveModal("add-event");
				}
			},
			{
				id: "gate-checkin",
				title: "Gate Check-In (Scanner)",
				icon: ShieldCheck,
				iconColor: "text-[#FACC15]",
				action: () => navigateTo("/check-in")
			},
			{
				id: "event-checkin-door",
				title: "Event Check-In Door (NFC Tap)",
				icon: Radio,
				iconColor: "text-emerald-400",
				action: () => navigateTo("/staff/check-in")
			}
		] : [],
		{
			id: "verify-id",
			title: "SA ID Verification for Alcohol",
			icon: ShieldCheck,
			iconColor: userWalletDoc?.canBuyAlcohol ? "text-emerald-400" : "text-[#FACC15]",
			action: () => navigateTo("/verify-id")
		},
		{
			id: "reserved-items",
			title: "Reserved Food & Drinks (To Collect)",
			icon: Utensils,
			iconColor: "text-[#FACC15]",
			action: () => navigateTo("/reserved")
		},
		{
			id: "reservation-history",
			title: "Reservation History (All Records)",
			icon: ClipboardList,
			iconColor: "text-[#FACC15]",
			action: () => navigateTo("/history")
		},
		{
			id: "ticket-history",
			title: "Ticket History (Expired & Past Passes)",
			icon: History,
			iconColor: "text-[#C9A86A]",
			action: () => setActiveModal("ticket-history")
		},
		{
			id: "change-password-otp",
			title: "Change Password (Email OTP)",
			icon: KeyRound,
			iconColor: "text-[#FACC15]",
			action: () => setActiveModal("reset-password-otp")
		},
		{
			id: "terms-and-conditions",
			title: "Terms & Conditions & Privacy",
			icon: FileText,
			iconColor: "text-[#FACC15]",
			action: () => setActiveModal("terms")
		},
		{
			id: "app-lock-settings",
			title: "App Lock & Security (Add Fingerprint / Add PIN)",
			icon: Fingerprint,
			iconColor: "text-[#FACC15]",
			action: () => setActiveModal("app-lock-settings")
		},
		{
			id: "every-cent",
			title: "Every Cent Spent (Audit & Breakdown)",
			icon: ChartPie,
			iconColor: "text-[#FACC15]",
			action: () => navigateTo("/every-cent")
		}
	];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "pb-24 pt-4 px-4 max-w-md mx-auto",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-baseline justify-between mb-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-3xl font-extrabold text-white tracking-tight",
					children: "Profile"
				}), customerQrId && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-[11px] font-mono text-gray-400 tabular-nums",
					children: customerQrId
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-[#1A1A1A] rounded-2xl p-5 border border-white/10 shadow-xl mb-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-4 pb-4 border-b border-white/10",
						children: [currentUser.photo ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: currentUser.photo,
							alt: currentUser.fullName || currentUser.name,
							className: "w-16 h-16 rounded-full object-cover border-2 border-[#FACC15]/50 shrink-0"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "w-16 h-16 rounded-full bg-[#383E2A] text-[#FACC15] border border-yellow-400/30 flex items-center justify-center font-extrabold text-2xl shadow-inner shrink-0",
							children: (currentUser.fullName || currentUser.name || "U").charAt(0).toUpperCase()
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0 flex-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "text-lg font-extrabold text-white tracking-tight truncate",
									children: currentUser.fullName || currentUser.name
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-gray-300 font-semibold mt-0.5 tabular-nums",
									children: currentUser.phone || "No phone number added"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-[11px] text-gray-400 mt-0.5 truncate",
									children: [currentUser.role, currentUser.email ? ` · ${currentUser.email}` : ""]
								})
							]
						})]
					}),
					isUserLoggedIn && customerQrPayload ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "py-5 flex flex-col items-center text-center border-b border-white/10",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "bg-white p-4 rounded-2xl shadow-2xl border-4 border-[#FACC15]/80",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QRCodeSVG, {
									value: customerQrPayload,
									size: 232,
									level: "H",
									bgColor: "#FFFFFF",
									fgColor: "#000000"
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "w-full max-w-[264px] mt-3 space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "w-full h-1.5 bg-white/10 rounded-full overflow-hidden",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "h-full bg-[#FACC15] transition-transform duration-300 ease-linear",
										style: {
											transform: `scaleX(${dynamicWindow.progressPct / 100})`,
											transformOrigin: "left"
										}
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between text-xs text-gray-300 tabular-nums",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "font-semibold text-[#FACC15]",
										children: ["Dynamic QR · Refreshes in ", dynamicWindow.formattedRemaining]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-mono text-[11px] text-gray-400",
										children: activeTokenMeta.nonce.slice(0, 4)
									})]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2.5 text-xs font-mono font-bold text-gray-300 tracking-wider tabular-nums",
								children: customerQrId
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-sm font-semibold text-white max-w-xs leading-snug",
								children: "This is your ONE QR. Show this for tickets, food, merch."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-xs text-gray-400 max-w-xs leading-snug",
								children: "Each code stays valid for 5 minutes and refreshes automatically."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: refreshDynamicQr,
								className: "mt-3 min-h-[44px] px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 active:scale-[0.98] border border-white/10 text-xs font-bold text-white inline-flex items-center gap-2 transition cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "w-3.5 h-3.5 text-[#FACC15]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Refresh Dynamic QR" })]
							})
						]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "py-5 text-center border-b border-white/10 space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm font-bold text-white",
								children: "Sign in or register to unlock your permanent ONE QR"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-gray-400",
								children: "Your single permanent QR holds all tickets, food reservations, and merch orders."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex gap-2 justify-center",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => navigateTo("/register"),
									className: "min-h-[44px] px-5 bg-[#FACC15] text-black font-black text-xs rounded-xl cursor-pointer",
									children: "Register"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => navigateTo("/login"),
									className: "min-h-[44px] px-5 bg-white/10 text-white font-bold text-xs rounded-xl cursor-pointer",
									children: "Log In"
								})]
							})
						]
					}),
					isUserLoggedIn && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "pt-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-baseline justify-between mb-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-xs font-black uppercase tracking-wider text-white",
								children: "Everything Inside Your ONE QR"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-xs font-bold text-[#FACC15] tabular-nums",
								children: [
									totalOneQrItems,
									" ",
									totalOneQrItems === 1 ? "item" : "items"
								]
							})]
						}), totalOneQrItems === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "py-4 text-center bg-black/30 rounded-xl border border-white/5 px-3",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-gray-400",
								children: "No active tickets, food reservations, or merch orders linked yet. Purchases you make are added automatically to this ONE QR."
							})
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2 max-h-80 overflow-y-auto pr-0.5",
							children: [
								myOneQrTickets.map((tkt) => {
									const isWaiting = tkt.paymentStatus === "WAITING FOR PAYMENT" || tkt.paymentStatus === "PENDING_PAYMENT";
									const isPaid = tkt.paymentStatus === "PAID" || tkt.paymentStatus === "VERIFIED";
									const statusText = isWaiting ? tkt.payshapRequestSent ? "WAITING FOR PAYMENT · Request Sent" : "WAITING FOR PAYMENT" : isPaid ? tkt.attendanceStatus === "INSIDE" ? "Inside Event · PAID ✅" : "Ticket Confirmed - PAID ✅" : tkt.attendanceStatus === "INSIDE" ? "Inside Event" : tkt.attendanceStatus === "EXITED" ? "Exited" : "Ready for Entry";
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-h-[44px] bg-black/40 rounded-xl px-3 py-2.5 border border-white/5 flex items-center justify-between gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2.5 min-w-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ticket, { className: "w-4 h-4 text-[#FACC15] shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "min-w-0",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-xs font-bold text-white truncate",
													children: tkt.eventName || tkt.eventTitle
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-[11px] text-gray-400 truncate",
													children: [
														"Ticket · ",
														tkt.ticketTier || tkt.tierName || "General",
														" · ",
														tkt.eventDate || tkt.storeName
													]
												})]
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-right shrink-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs font-bold text-white tabular-nums",
												children: tkt.price
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: `text-[11px] font-semibold ${isWaiting ? "text-amber-300" : isPaid || tkt.attendanceStatus === "INSIDE" ? "text-emerald-400" : "text-gray-300"}`,
												children: statusText
											})]
										})]
									}, `tkt-${tkt.id}`);
								}),
								myOneQrReservations.map((res) => {
									const isCollected = res.status === "collected" || res.status === "delivered";
									const isRefunded = res.status === "refunded" || res.status === "cancelled";
									const qty = res.qty || res.quantity || 1;
									const totalAmt = Number(res.totalAmount || res.amount || res.total || 0);
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-h-[44px] bg-black/40 rounded-xl px-3 py-2.5 border border-white/5 flex items-center justify-between gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2.5 min-w-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Utensils, { className: "w-4 h-4 text-[#FACC15] shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "min-w-0",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-xs font-bold text-white truncate",
													children: [
														qty,
														"× ",
														res.itemName || res.name || "Food / Drink"
													]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-[11px] text-gray-400 truncate",
													children: ["Food & Drinks · ", res.storeName || res.venueName || "Venue Counter"]
												})]
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-right shrink-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text-xs font-bold text-white tabular-nums",
												children: ["R", totalAmt.toFixed(2)]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: `text-[11px] font-semibold ${isCollected ? "text-emerald-400" : isRefunded ? "text-gray-500" : "text-[#FACC15]"}`,
												children: isCollected ? "Collected" : isRefunded ? "Refunded" : "Ready to Collect"
											})]
										})]
									}, `res-${res.id}`);
								}),
								myOneQrOrders.map((ord) => {
									const isWaitingPay = ord.paymentStatus === "WAITING FOR PAYMENT" || ord.paymentStatus === "PENDING_PAYMENT";
									const isDone = ord.status === "collected" || ord.status === "delivered";
									const firstItem = ord.items?.[0]?.name || "Order";
									const summary = ord.items && ord.items.length > 1 ? `${firstItem} +${ord.items.length - 1} more` : firstItem;
									const isActiveDelivery = ord.collectionMethod === "DELIVERY" && !isDone && ord.status !== "cancelled";
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										onClick: () => setSelectedProfileOrder(ord),
										className: "min-h-[44px] bg-black/40 hover:bg-black/60 rounded-xl px-3 py-2.5 border border-white/5 hover:border-[#FACC15]/40 flex items-center justify-between gap-3 cursor-pointer transition",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2.5 min-w-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShoppingBag, { className: "w-4 h-4 text-[#FACC15] shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "min-w-0",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "text-xs font-bold text-white truncate",
														children: summary
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
														className: "text-[11px] text-gray-400 truncate",
														children: [
															ord.storeName,
															" · ",
															ord.orderNumber,
															" · ",
															ord.collectionMethod === "DELIVERY" ? "Delivery" : "Collection"
														]
													}),
													isActiveDelivery && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "inline-block mt-0.5 text-[10px] font-black text-emerald-400",
														children: "Tap for Live Driver Map & Chat / VNs"
													})
												]
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-right shrink-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text-xs font-bold text-white tabular-nums",
												children: ["R", Number(ord.total || 0).toFixed(2)]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: `text-[11px] font-semibold ${ord.status === "cancelled" ? "text-rose-400" : isWaitingPay ? "text-amber-300" : isDone ? "text-emerald-400" : "text-[#FACC15]"}`,
												children: ord.status === "cancelled" ? "Cancelled" : isWaitingPay ? "Waiting Payment" : ord.status === "delivered" ? "Delivered" : ord.status === "collected" ? "Collected" : ord.status === "out_for_delivery" || ord.status === "collected_by_driver" ? "On The Way" : ord.status === "driver_assigned" ? "Driver Assigned" : ord.status === "ready_for_pickup" ? "Ready" : "Preparing"
											})]
										})]
									}, `ord-${ord.id}`);
								})
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-4 pt-3.5 border-t border-white/10 flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-col",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[10px] uppercase font-bold text-gray-400 tracking-wider",
								children: "Universal Band Balance"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-[#FACC15] font-black text-lg tabular-nums",
								children: ["R", currentUser.walletBalance.toFixed(2)]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => setActiveModal("wallet"),
							className: "min-h-[44px] text-xs font-bold bg-[#FACC15]/10 hover:bg-[#FACC15]/20 text-[#FACC15] border border-[#FACC15]/30 px-4 py-2 rounded-xl transition cursor-pointer",
							children: "Manage Band"
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mb-6",
				children: userWalletDoc?.idVerified || userWalletDoc?.verificationStatus === "verified" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-emerald-500/10 border-2 border-emerald-500/40 rounded-2xl p-4 flex items-center justify-between shadow-lg",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-500/30",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-5 h-5 stroke-[2.5]" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs font-black text-emerald-400 block tracking-wide",
							children: "ID Verified - Can buy Alcohol"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-[11px] text-gray-300",
							children: [
								"Legal age verified (Age: ",
								userWalletDoc.age || 28,
								") • 18+ Unlocked"
							]
						})] })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => navigateTo("/verify-id"),
						className: "text-[11px] font-bold text-emerald-400 hover:text-white underline cursor-pointer",
						children: "Details"
					})]
				}) : userWalletDoc?.verificationStatus === "pending" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-amber-500/10 border-2 border-amber-500/40 rounded-2xl p-4 flex items-center justify-between shadow-lg",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "w-10 h-10 rounded-xl bg-amber-500/20 text-amber-300 flex items-center justify-center shrink-0 border border-amber-500/30",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "w-5 h-5 animate-spin" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs font-black text-amber-300 block tracking-wide uppercase",
							children: "Verification pending"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[11px] text-gray-300",
							children: "Under review by venue compliance team"
						})] })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => navigateTo("/verify-id"),
						className: "text-[11px] font-bold text-amber-300 hover:text-white underline cursor-pointer",
						children: "Status"
					})]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-[#161616] border-2 border-[#FACC15]/40 rounded-2xl p-4 shadow-xl",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between mb-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-base",
									children: "🔞"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "text-xs font-black text-white uppercase tracking-wider",
									children: "Alcohol Access Locked"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[10px] text-[#FACC15] font-bold",
								children: "18+ Only"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] text-gray-300 mb-3 leading-snug",
							children: "To buy or reserve alcohol at venue counters, South African regulations require ID verification. Food and soft drinks are always available."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => navigateTo("/verify-id"),
							className: "w-full bg-[#FACC15] hover:bg-yellow-400 active:scale-95 text-black font-black text-xs py-3.5 rounded-xl flex items-center justify-center gap-2 shadow-lg transition cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-4 h-4 stroke-[2.5]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Verify ID to unlock Alcohol" })]
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-3",
				children: [
					menuItems.map((item) => {
						const Icon = item.icon;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: item.action,
							className: "w-full bg-[#1A1A1A] hover:bg-[#222222] active:scale-[0.99] rounded-2xl p-4 border border-white/5 transition-all flex items-center justify-between text-left group shadow-sm focus:outline-none",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-3.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "w-9 h-9 rounded-xl bg-black/40 flex items-center justify-center shrink-0 border border-white/5 group-hover:border-[#FACC15]/30 transition-colors",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: `w-5 h-5 ${item.iconColor}` })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-sm font-semibold text-white tracking-tight group-hover:text-yellow-300 transition-colors",
									children: item.title
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "w-4 h-4 text-gray-500 group-hover:text-gray-300 transition-colors" })]
						}, item.id);
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-2 gap-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => navigateTo("/login"),
							className: "bg-[#1A1A1A] hover:bg-[#222222] active:scale-[0.98] rounded-2xl p-3 border border-white/5 transition flex items-center gap-2.5 text-left",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "w-8 h-8 rounded-xl bg-white/5 flex items-center justify-center text-[#FACC15]",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(User, { className: "w-4 h-4" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs font-bold text-white block",
								children: "Log In"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[10px] text-gray-400 block",
								children: "Switch user"
							})] })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => navigateTo("/register"),
							className: "bg-[#1A1A1A] hover:bg-[#222222] active:scale-[0.98] rounded-2xl p-3 border border-[#FACC15]/20 transition flex items-center gap-2.5 text-left",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "w-8 h-8 rounded-xl bg-[#FACC15]/10 flex items-center justify-center text-[#FACC15]",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-4 h-4" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs font-bold text-yellow-400 block",
								children: "Register"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[10px] text-gray-400 block",
								children: "New account"
							})] })]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: async () => {
							setGoogleError(null);
							if (firebaseUser) signOutUser();
							else {
								const res = await signInWithGoogle();
								if (!res.success && res.error) setGoogleError(res.error);
							}
						},
						className: "w-full bg-[#1A1A1A] hover:bg-[#222222] active:scale-[0.99] rounded-2xl p-4 border border-white/5 transition-all flex items-center justify-between text-left group shadow-sm focus:outline-none",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-3.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "w-9 h-9 rounded-xl bg-yellow-400/10 flex items-center justify-center shrink-0 border border-yellow-400/20",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-black text-[#FACC15] text-xs",
									children: "G"
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-sm font-semibold text-white tracking-tight group-hover:text-yellow-300 transition-colors block",
								children: firebaseUser ? "Google Account Connected" : "Connect Google Account"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[11px] text-gray-400 block",
								children: firebaseUser ? firebaseUser.email : "Sync across devices & live cloud"
							})] })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs font-bold text-[#FACC15]",
							children: firebaseUser ? "Disconnect" : "Connect"
						})]
					}), googleError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-2.5 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-start gap-2 animate-in fade-in",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "flex-1 leading-relaxed",
							children: googleError
						})
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => {
								setDeleteAccountError(null);
								setShowDeleteConfirm((prev) => !prev);
							},
							disabled: isDeletingAccount,
							className: "w-full bg-rose-950/40 hover:bg-rose-900/60 active:scale-[0.99] rounded-2xl p-4 border border-rose-500/40 transition-all flex items-center justify-between text-left group shadow-sm focus:outline-none cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-3.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "w-9 h-9 rounded-xl bg-rose-600 text-white flex items-center justify-center shrink-0 shadow-md",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-5 h-5" })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-sm font-extrabold text-rose-300 tracking-tight block",
									children: isDeletingAccount ? "Deleting Account..." : "Delete My Account"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[10px] text-rose-200/70 block",
									children: "Permanently delete from Firestore users & Firebase Auth"
								})] })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "w-4 h-4 text-rose-400/50" })]
						}), showDeleteConfirm && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-rose-950/70 border border-rose-500/50 rounded-2xl p-4 space-y-3 animate-in fade-in",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-start gap-2.5 text-xs text-rose-100",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "w-4 h-4 text-rose-400 shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "font-black text-rose-200",
											children: "PERMANENTLY DELETE YOUR ACCOUNT?"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[11px] text-rose-200/80 leading-relaxed",
											children: "This will permanently remove your Firestore user profile, delete your Firebase Auth account, and clear cached login on this device. You will have to register again as a new user."
										})]
									})]
								}),
								deleteAccountError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "p-2.5 rounded-xl bg-black/50 border border-rose-400/40 text-rose-200 text-xs",
									children: deleteAccountError
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										disabled: isDeletingAccount,
										onClick: async () => {
											setDeleteAccountError(null);
											setIsDeletingAccount(true);
											const res = await deleteMyAccount();
											setIsDeletingAccount(false);
											if (!res.success && res.error) setDeleteAccountError(`Error deleting account: ${res.error}`);
										},
										className: "flex-1 py-2.5 px-3 bg-rose-600 hover:bg-rose-500 text-white font-black text-xs rounded-xl cursor-pointer transition disabled:opacity-50",
										children: isDeletingAccount ? "Deleting..." : "Yes, Delete Permanently"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										disabled: isDeletingAccount,
										onClick: () => setShowDeleteConfirm(false),
										className: "py-2.5 px-4 bg-white/10 hover:bg-white/20 text-gray-200 font-bold text-xs rounded-xl cursor-pointer transition",
										children: "Cancel"
									})]
								})
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: async () => {
							await signOutUser();
						},
						className: "w-full bg-[#1A1A1A] hover:bg-red-950/20 active:scale-[0.99] rounded-2xl p-4 border border-red-500/20 transition-all flex items-center justify-between text-left group shadow-sm focus:outline-none cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-3.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "w-9 h-9 rounded-xl bg-red-950/40 flex items-center justify-center shrink-0 border border-red-500/30",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogOut, { className: "w-5 h-5 text-red-500" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-sm font-bold text-red-500 tracking-tight block",
								children: "Log Out"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[10px] text-gray-500 block",
								children: "Sign out properly, clear token & return to First Screen"
							})] })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "w-4 h-4 text-red-500/50" })]
					})
				]
			}),
			selectedProfileOrder && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MallOrderSuccessModal, {
				order: selectedProfileOrder,
				isOpen: Boolean(selectedProfileOrder),
				onClose: () => setSelectedProfileOrder(null)
			})
		]
	});
};
export { ProfilePage };
