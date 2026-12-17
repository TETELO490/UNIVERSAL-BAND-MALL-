import { r as __toESM } from "./rolldown-runtime-SbdDWaPq-v12.js";
import { A as Search, Bt as CircleCheck, E as ShieldAlert, Ft as Clock, Ht as CircleAlert, I as Radio, Kt as ChevronDown, Lt as CircleX, S as Smartphone, Yt as Camera, c as Utensils, m as TriangleAlert, nt as LogIn, on as ArrowRight, qt as Check, rn as Beer, s as Volume2, sn as ArrowLeft, tt as LogOut, un as require_react, v as Ticket } from "./vendor-icons-O6RP-fHD-v12.js";
import { Cn as query, Dt as isTicketPaid, G as playErrorBuzzer, H as parseCustomerQrScan, I as doesReservationMatchCustomerQr, J as playTapBeep, L as doesTicketMatchCustomerQr, Ln as where, M as hasEventDateArrived, On as serverTimestamp, Pn as updateDoc, Sn as onSnapshot, T as getUserOwnedEventIds, an as collection, cn as db, hn as getDocs, ht as getTicketQuantity, k as isUserVerifiedAdminSession, mn as getDoc, n as useApp, q as playSuccessChime, rn as addDoc, un as doc } from "./index-B7GAm4hK-v12.js";
import { TicketQrScannerModal } from "./TicketQrScannerModal-0rrb2L_T-v12.js";
import { t as VendorPosScannerModal } from "./VendorPosScannerModal-CflYT5Em-v12.js";
import { t as require_jsx_runtime } from "./vendor-react-BIa8ob-y-v12.js";
// src/components/TicketScanResultView.tsx
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var TicketScanResultView = ({ status, title, subtitle, attendeeName, ticketCode, eventTitle, reason, timestamp, details, onScanNext, onCheckOut, onCheckIn, autoCloseSeconds = 5, isFullScreen = false, children }) => {
	const isApproved = status === "approved";
	const isDeclined = status === "declined";
	const isAlreadyInside = status === "already-inside";
	const isExited = status === "exited";
	const [secondsLeft, setSecondsLeft] = (0, import_react.useState)(autoCloseSeconds);
	const onScanNextRef = (0, import_react.useRef)(onScanNext);
	(0, import_react.useEffect)(() => {
		onScanNextRef.current = onScanNext;
	}, [onScanNext]);
	(0, import_react.useEffect)(() => {
		setSecondsLeft(autoCloseSeconds);
		const startTime = Date.now();
		const totalMs = autoCloseSeconds * 1e3;
		const interval = setInterval(() => {
			const elapsed = Date.now() - startTime;
			const remainingSec = Math.max(0, Math.ceil((totalMs - elapsed) / 1e3));
			setSecondsLeft(remainingSec);
			if (remainingSec <= 0) {
				clearInterval(interval);
				onScanNextRef.current();
			}
		}, 250);
		const safetyTimeout = setTimeout(() => {
			clearInterval(interval);
			onScanNextRef.current();
		}, totalMs + 100);
		return () => {
			clearInterval(interval);
			clearTimeout(safetyTimeout);
		};
	}, [autoCloseSeconds]);
	const handleSkip = () => {
		onScanNextRef.current();
	};
	const displayTime = timestamp || (/* @__PURE__ */ new Date()).toLocaleTimeString([], {
		hour: "2-digit",
		minute: "2-digit",
		second: "2-digit"
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "w-full max-w-sm mx-auto flex flex-col items-center text-center p-4 sm:p-5 bg-[#141414] rounded-3xl border border-white/10 shadow-2xl text-white animate-in zoom-in-95 duration-200",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "w-full bg-white/10 h-1.5 rounded-full overflow-hidden mb-5",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: `h-full ${isApproved ? "bg-emerald-500 shadow-[0_0_8px_#10B981]" : isAlreadyInside ? "bg-amber-500 shadow-[0_0_8px_#F59E0B]" : isExited ? "bg-blue-500 shadow-[0_0_8px_#3B82F6]" : "bg-rose-500 shadow-[0_0_8px_#EF4444]"} animate-progress-5s`,
					style: { animationDuration: `${autoCloseSeconds}s` }
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative mb-4 flex items-center justify-center",
				children: [
					isApproved && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative w-28 h-28 flex items-center justify-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 rounded-full bg-emerald-500/20 animate-ripple-pulse" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
							className: "w-28 h-28 relative z-10 drop-shadow-[0_0_18px_rgba(16,185,129,0.5)]",
							viewBox: "0 0 100 100",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
								cx: "50",
								cy: "50",
								r: "44",
								fill: "none",
								stroke: "#10B981",
								strokeWidth: "5.5",
								strokeLinecap: "round",
								className: "animate-draw-circle animate-circle-fill-green"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
								d: "M30 52 L43 65 L70 36",
								fill: "none",
								stroke: "#FFFFFF",
								strokeWidth: "6",
								strokeLinecap: "round",
								strokeLinejoin: "round",
								className: "animate-draw-check"
							})]
						})]
					}),
					isDeclined && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative w-28 h-28 flex items-center justify-center animate-shake",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 rounded-full bg-rose-500/20 animate-ripple-pulse" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
							className: "w-28 h-28 relative z-10 drop-shadow-[0_0_18px_rgba(239,68,68,0.5)]",
							viewBox: "0 0 100 100",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
									cx: "50",
									cy: "50",
									r: "44",
									fill: "none",
									stroke: "#EF4444",
									strokeWidth: "5.5",
									strokeLinecap: "round",
									className: "animate-draw-circle animate-circle-fill-red"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
									x1: "34",
									y1: "34",
									x2: "66",
									y2: "66",
									stroke: "#FFFFFF",
									strokeWidth: "6",
									strokeLinecap: "round",
									className: "animate-draw-cross-1"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
									x1: "66",
									y1: "34",
									x2: "34",
									y2: "66",
									stroke: "#FFFFFF",
									strokeWidth: "6",
									strokeLinecap: "round",
									className: "animate-draw-cross-2"
								})
							]
						})]
					}),
					isAlreadyInside && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative w-28 h-28 flex items-center justify-center",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 rounded-full bg-amber-500/20 animate-ripple-pulse" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
								className: "w-28 h-28 relative z-10 drop-shadow-[0_0_18px_rgba(245,158,11,0.5)]",
								viewBox: "0 0 100 100",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
									cx: "50",
									cy: "50",
									r: "44",
									fill: "none",
									stroke: "#F59E0B",
									strokeWidth: "5.5",
									strokeLinecap: "round",
									className: "animate-draw-circle animate-circle-fill-amber"
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "absolute inset-0 flex items-center justify-center z-20",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldAlert, { className: "w-12 h-12 text-black animate-scale-in-success stroke-[2.5]" })
							})
						]
					}),
					isExited && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative w-28 h-28 flex items-center justify-center",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 rounded-full bg-blue-500/20 animate-ripple-pulse" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
								className: "w-28 h-28 relative z-10 drop-shadow-[0_0_18px_rgba(59,130,246,0.5)]",
								viewBox: "0 0 100 100",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
									cx: "50",
									cy: "50",
									r: "44",
									fill: "none",
									stroke: "#3B82F6",
									strokeWidth: "5.5",
									strokeLinecap: "round",
									className: "animate-draw-circle animate-circle-fill-blue"
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "absolute inset-0 flex items-center justify-center z-20",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogIn, { className: "w-12 h-12 text-white animate-scale-in-success stroke-[2.5]" })
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-xl sm:text-2xl font-black tracking-tight mb-1 text-white",
				children: title || (isApproved ? "TICKET VERIFIED" : isAlreadyInside ? "ALREADY INSIDE" : isExited ? "PASS EXITED" : "TICKET NOT VALID")
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mb-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: `inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider ${isApproved ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30" : isAlreadyInside ? "bg-amber-500/15 text-amber-400 border border-amber-500/30" : isExited ? "bg-blue-500/15 text-blue-400 border border-blue-500/30" : "bg-rose-500/15 text-rose-400 border border-rose-500/30"}`,
					children: isApproved ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-3.5 h-3.5 stroke-[3]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Access Granted • Admitted Inside" })] }) : isAlreadyInside ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldAlert, { className: "w-3.5 h-3.5 stroke-[2.5]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Person Already Inside Venue" })] }) : isExited ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogIn, { className: "w-3.5 h-3.5 stroke-[2.5]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Person Exited • Re-Entry Allowed" })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "w-3.5 h-3.5 stroke-[2.5]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Access Denied • Invalid Pass" })] })
				})
			}),
			reason && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: `w-full text-xs font-bold p-3 rounded-xl mb-3 text-left border ${isAlreadyInside ? "border-amber-500/40 text-amber-200 bg-amber-500/10" : "border-rose-500/40 text-rose-200 bg-rose-500/10"}`,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-start gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "w-4 h-4 shrink-0 mt-0.5 text-rose-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex-1 leading-snug",
						children: reason
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "w-full bg-[#1A1A1A] rounded-2xl border border-white/10 p-3.5 space-y-2 text-left mb-4 shadow-inner text-xs",
				children: [
					attendeeName && attendeeName !== "Attendee" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-gray-400 font-medium",
							children: "Attendee"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-white font-bold",
							children: attendeeName
						})]
					}),
					eventTitle && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-gray-400 font-medium",
							children: "Event / Venue"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-white font-bold truncate max-w-[200px]",
							children: eventTitle
						})]
					}),
					ticketCode && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-gray-400 font-medium",
							children: "Scanned Code"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-mono text-[#FACC15] font-bold tracking-wider",
							children: ticketCode
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between pt-1 border-t border-white/5 text-[11px]",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-gray-400 font-medium",
							children: "Scan Time"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-gray-300 font-semibold",
							children: displayTime
						})]
					})
				]
			}),
			isAlreadyInside && onCheckOut && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: onCheckOut,
				className: "w-full mb-2.5 bg-amber-500 hover:bg-amber-400 text-black font-extrabold text-xs py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition active:scale-95 shadow cursor-pointer",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogOut, { className: "w-4 h-4 stroke-[2.5]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Check Out Attendee (Send Outside)" })]
			}),
			isExited && onCheckIn && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: onCheckIn,
				className: "w-full mb-2.5 bg-blue-500 hover:bg-blue-400 text-white font-extrabold text-xs py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition active:scale-95 shadow cursor-pointer",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogIn, { className: "w-4 h-4 stroke-[2.5]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Allow Re-Entry (Check In)" })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: handleSkip,
				className: `w-full font-black text-xs sm:text-sm py-3.5 px-4 rounded-xl flex items-center justify-center gap-2 transition active:scale-95 shadow-lg cursor-pointer ${isApproved ? "bg-emerald-500 hover:bg-emerald-400 text-black shadow-emerald-500/20" : isDeclined ? "bg-rose-500 hover:bg-rose-400 text-white shadow-rose-500/20" : isAlreadyInside ? "bg-[#FACC15] hover:bg-yellow-400 text-black shadow-yellow-500/20" : "bg-blue-500 hover:bg-blue-400 text-white shadow-blue-500/20"}`,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Scan Next Person" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "w-4 h-4 stroke-[3]" })]
			}),
			children,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-[11px] text-gray-400 mt-3 font-medium",
				children: ["Auto-advancing in ", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "text-white font-bold",
					children: [secondsLeft, "s"]
				})]
			})
		]
	});
};
// src/pages/StaffCheckInPage.tsx
var StaffCheckInPage = () => {
	const { events, stores, currentUser, firebaseUser, navigateTo } = useApp();
	const [operatingMode, setOperatingMode] = (0, import_react.useState)("bar_food");
	const [selectedEventId, setSelectedEventId] = (0, import_react.useState)("");
	const [isScanning, setIsScanning] = (0, import_react.useState)(false);
	const [nfcSupported, setNfcSupported] = (0, import_react.useState)(true);
	const [nfcError, setNfcError] = (0, import_react.useState)(null);
	const [manualIdInput, setManualIdInput] = (0, import_react.useState)("");
	const [isQrScannerOpen, setIsQrScannerOpen] = (0, import_react.useState)(false);
	const [isVendorPosOpen, setIsVendorPosOpen] = (0, import_react.useState)(false);
	const [isProcessing, setIsProcessing] = (0, import_react.useState)(false);
	const [overlay, setOverlay] = (0, import_react.useState)(null);
	const [liveTickets, setLiveTickets] = (0, import_react.useState)([]);
	const [liveReservations, setLiveReservations] = (0, import_react.useState)([]);
	const [recentLogs, setRecentLogs] = (0, import_react.useState)([]);
	const ndefControllerRef = (0, import_react.useRef)(null);
	const wakeLockRef = (0, import_react.useRef)(null);
	const overlayTimerRef = (0, import_react.useRef)(null);
	const isStaffOrAdmin = Boolean(firebaseUser && isUserVerifiedAdminSession(currentUser, firebaseUser.email) || currentUser.role === "Promoter" || currentUser.role === "Staff" || currentUser.isStaff === true);
	(0, import_react.useEffect)(() => {
		if (typeof window !== "undefined") {
			const hasNdef = "NDEFReader" in window;
			setNfcSupported(hasNdef);
			if (!hasNdef) setNfcError("Use Android Chrome with NFC ON");
		}
	}, []);
	const todayStr = (0, import_react.useMemo)(() => {
		return (/* @__PURE__ */ new Date()).toDateString();
	}, []);
	const isVerifiedAdmin = isUserVerifiedAdminSession(currentUser);
	const ownedEventIds = (0, import_react.useMemo)(() => getUserOwnedEventIds(currentUser, events, stores), [
		currentUser,
		events,
		stores
	]);
	const sortedEvents = (0, import_react.useMemo)(() => {
		if (!events || events.length === 0) return [];
		return [...isVerifiedAdmin ? events : events.filter((ev) => ownedEventIds.has(ev.id))].sort((a, b) => {
			const aIsToday = a.date?.toLowerCase().includes("today") || a.date?.includes(todayStr);
			const bIsToday = b.date?.toLowerCase().includes("today") || b.date?.includes(todayStr);
			if (aIsToday && !bIsToday) return -1;
			if (!aIsToday && bIsToday) return 1;
			return 0;
		});
	}, [
		events,
		todayStr,
		isVerifiedAdmin,
		ownedEventIds
	]);
	(0, import_react.useEffect)(() => {
		if (sortedEvents.length > 0 && !selectedEventId) setSelectedEventId(sortedEvents[0].id);
	}, [sortedEvents, selectedEventId]);
	const selectedEvent = (0, import_react.useMemo)(() => {
		return events.find((e) => e.id === selectedEventId) || sortedEvents[0];
	}, [
		events,
		selectedEventId,
		sortedEvents
	]);
	(0, import_react.useEffect)(() => {
		if (!selectedEventId) return;
		const q = query(collection(db, "tickets"), where("eventId", "==", selectedEventId));
		const unsubscribe = onSnapshot(q, (snapshot) => {
			const list = [];
			snapshot.forEach((d) => list.push({
				id: d.id,
				...d.data()
			}));
			setLiveTickets(list);
		}, (err) => {
			console.warn("Error fetching event tickets:", err);
		});
		const logQ = query(collection(db, "checkInLogs"), where("eventId", "==", selectedEventId));
		const unsubLogs = onSnapshot(logQ, (snapshot) => {
			const list = [];
			snapshot.forEach((d) => list.push({
				id: d.id,
				...d.data()
			}));
			list.sort((a, b) => (b.timestamp?.seconds || 0) - (a.timestamp?.seconds || 0));
			setRecentLogs(list.slice(0, 5));
		}, (err) => {
			console.warn("Error fetching logs:", err);
		});
		return () => {
			unsubscribe();
			unsubLogs();
		};
	}, [selectedEventId]);
	(0, import_react.useEffect)(() => {
		const unsubRes = onSnapshot(collection(db, "reservations"), (snap) => {
			const list = [];
			snap.forEach((d) => list.push({
				id: d.id,
				...d.data()
			}));
			setLiveReservations(list);
		}, (err) => {
			console.warn("Notice: Staff live reservations listener fallback:", err);
		});
		return () => unsubRes();
	}, []);
	const paidLiveTickets = (0, import_react.useMemo)(() => liveTickets.filter((t) => isTicketPaid(t)), [liveTickets]);
	const totalCapacity = selectedEvent?.ticketsAvailable || 200;
	const checkedInCount = (0, import_react.useMemo)(() => {
		return paidLiveTickets.filter((t) => t.status === "USED" || t.status === "used" || t.status === "inside" || t.attendanceStatus === "INSIDE" || t.attendanceStatus === "EXITED" || Boolean(t.checkedInAt) || Boolean(t.checkedAt)).reduce((sum, t) => sum + getTicketQuantity(t), 0);
	}, [paidLiveTickets]);
	const acquireWakeLock = async () => {
		try {
			if ("wakeLock" in navigator) wakeLockRef.current = await navigator.wakeLock.request("screen");
		} catch (err) {
			console.warn("Wake Lock request error:", err);
		}
	};
	const releaseWakeLock = async () => {
		try {
			if (wakeLockRef.current) {
				await wakeLockRef.current.release();
				wakeLockRef.current = null;
			}
		} catch (err) {
			console.warn("Wake Lock release error:", err);
		}
	};
	const validateAndCheckIn = async (rawCustomerId, method) => {
		if (!rawCustomerId || !selectedEventId || isProcessing) return;
		setIsProcessing(true);
		try {
			if (navigator.vibrate) navigator.vibrate(100);
		} catch (e) {}
		playTapBeep();
		const cleanCustomerId = rawCustomerId.trim();
		try {
			const scan = parseCustomerQrScan(cleanCustomerId);
			if (scan.dynamicError) {
				playErrorBuzzer();
				try {
					if (navigator.vibrate) navigator.vibrate([
						200,
						100,
						200
					]);
				} catch (e) {}
				triggerOverlay({
					type: "DYNAMIC_QR_INVALID",
					customerName: scan.name || "Blocked QR",
					customerId: cleanCustomerId.slice(0, 24),
					subtitle: scan.dynamicError === "EXPIRED_SCREENSHOT" ? "Screenshot / Expired QR" : scan.dynamicError === "INVALID_SIGNATURE" ? "Invalid QR Signature" : "Static QR Blocked",
					reason: scan.dynamicErrorMessage
				}, 5e3);
				setIsProcessing(false);
				return;
			}
			const isDirectFoodReleaseQr = scan.raw.startsWith("{") && scan.raw.includes("ub_food_release");
			const targetReservationId = scan.reservationId || "";
			const resolvedCustomerId = scan.userId || scan.customerId || scan.customerQrId || scan.phone || cleanCustomerId;
			let customerName = scan.name || "Customer " + resolvedCustomerId.slice(-4);
			let customerPhoto = "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80";
			try {
				const userDoc = await getDoc(doc(db, "users", resolvedCustomerId));
				if (userDoc.exists()) {
					const udata = userDoc.data();
					customerName = udata.fullName || udata.name || customerName;
					customerPhoto = udata.photo || customerPhoto;
				} else {
					const custDoc = await getDoc(doc(db, "customers", resolvedCustomerId));
					if (custDoc.exists()) {
						const cdata = custDoc.data();
						customerName = cdata.fullName || cdata.name || customerName;
						customerPhoto = cdata.photo || customerPhoto;
					}
				}
			} catch (err) {
				console.warn("Customer lookup warning:", err);
			}
			if (operatingMode === "bar_food" || isDirectFoodReleaseQr) {
				const cleanLower = cleanCustomerId.toLowerCase();
				const resolvedLower = resolvedCustomerId.toLowerCase();
				const knownIds = /* @__PURE__ */ new Set([cleanLower, resolvedLower]);
				if (scan.customerQrId) knownIds.add(scan.customerQrId.toLowerCase());
				if (scan.userId) knownIds.add(scan.userId.toLowerCase());
				if (scan.customerId) knownIds.add(scan.customerId.toLowerCase());
				liveTickets.forEach((t) => {
					if (doesTicketMatchCustomerQr(t, scan)) [
						t.customerIdNumber,
						t.userId,
						t.customerQrId,
						t.bandCode,
						t.id
					].filter(Boolean).forEach((id) => knownIds.add(id.toLowerCase()));
				});
				const matchingReservations = liveReservations.filter((r) => {
					if (targetReservationId && r.id === targetReservationId) return true;
					if (doesReservationMatchCustomerQr(r, scan)) return true;
					const rCust = (r.customerId || "").toLowerCase();
					const rWall = (r.walletId || "").toLowerCase();
					const rBen = (r.beneficiaryId || "").toLowerCase();
					const rId = (r.id || "").toLowerCase();
					const rNum = (r.customerIdNumber || "").toLowerCase();
					const rCode = (r.collectionCode || "").toLowerCase();
					const rQr = (r.customerQrId || "").toLowerCase();
					return knownIds.has(rCust) || knownIds.has(rWall) || knownIds.has(rBen) || knownIds.has(rId) || knownIds.has(rNum) || knownIds.has(rCode) || rQr && knownIds.has(rQr);
				});
				const pendingItems = matchingReservations.filter((r) => r.status === "paid" || r.status === "reserved" || r.status === "reserved_for_event");
				const collectedItems = matchingReservations.filter((r) => r.status === "collected" || r.status === "released");
				if (pendingItems.length > 0) {
					playSuccessChime();
					try {
						if (navigator.vibrate) navigator.vibrate([
							100,
							50,
							100
						]);
					} catch (e) {}
					const hasBurger = pendingItems.some((i) => (i.itemName || "").toLowerCase().includes("burger"));
					const hasDrink = pendingItems.some((i) => i.category === "drink" || i.isAlcohol || i.subCategory === "alcohol" || i.subCategory === "soft");
					triggerOverlay({
						type: "FOOD_RELEASE",
						customerId: resolvedCustomerId,
						customerName: pendingItems[0]?.customerName || customerName,
						customerPhoto: pendingItems[0]?.customerPhoto || customerPhoto,
						items: pendingItems,
						storeName: pendingItems[0]?.storeName || selectedEvent?.location || "Bar Counter",
						hasBurger,
						hasDrink
					}, 18e3);
				} else if (collectedItems.length > 0) {
					playErrorBuzzer();
					try {
						if (navigator.vibrate) navigator.vibrate([
							200,
							100,
							200
						]);
					} catch (e) {}
					triggerOverlay({
						type: "FOOD_ALREADY_COLLECTED",
						customerId: resolvedCustomerId,
						customerName,
						customerPhoto,
						items: collectedItems
					}, 4e3);
				} else {
					playErrorBuzzer();
					try {
						if (navigator.vibrate) navigator.vibrate([
							200,
							100,
							200
						]);
					} catch (e) {}
					triggerOverlay({
						type: "NO_FOOD_RESERVATION",
						customerId: resolvedCustomerId,
						customerName,
						customerPhoto
					}, 4e3);
				}
				setIsProcessing(false);
				return;
			}
			const pickUnusedFirst = (list) => {
				const matches = list.filter((t) => doesTicketMatchCustomerQr(t, scan));
				return matches.find((t) => {
					const att = t.attendanceStatus || (t.status === "used" || t.status === "inside" ? "INSIDE" : "OUTSIDE");
					const alreadyUsed = t.status === "USED" || t.status === "used" || t.status === "inside" || att === "INSIDE" || att === "EXITED" || Boolean(t.checkedInAt) || Boolean(t.checkedAt) || Array.isArray(t.attendanceLogs) && t.attendanceLogs.length > 0;
					return isTicketPaid(t) && !alreadyUsed && t.status?.toLowerCase() !== "expired";
				}) || matches.find((t) => isTicketPaid(t)) || matches[0];
			};
			let matchedTicket = pickUnusedFirst(liveTickets) || null;
			if (!matchedTicket) {
				const ticketsRef = collection(db, "tickets");
				const qTickets = query(ticketsRef, where("eventId", "==", selectedEventId));
				matchedTicket = pickUnusedFirst((await getDocs(qTickets)).docs.map((docSnap) => ({
					id: docSnap.id,
					...docSnap.data()
				}))) || null;
			}
			if (!matchedTicket) {
				const ticketsRef = collection(db, "tickets");
				matchedTicket = pickUnusedFirst((await getDocs(ticketsRef)).docs.map((docSnap) => ({
					id: docSnap.id,
					...docSnap.data()
				}))) || null;
				if (matchedTicket?.eventId && matchedTicket.eventId !== selectedEventId) setSelectedEventId(matchedTicket.eventId);
			}
			if (!matchedTicket) {
				playErrorBuzzer();
				try {
					if (navigator.vibrate) navigator.vibrate([
						200,
						100,
						200
					]);
				} catch (e) {}
				await addDoc(collection(db, "checkInLogs"), {
					customerId: cleanCustomerId,
					customerName,
					eventId: selectedEventId,
					eventTitle: selectedEvent?.title || "Unknown Event",
					status: "NO_TICKET",
					method,
					staffId: currentUser.id,
					staffName: currentUser.name,
					timestamp: serverTimestamp(),
					createdAt: (/* @__PURE__ */ new Date()).toISOString()
				});
				triggerOverlay({
					type: "NO_TICKET",
					customerId: cleanCustomerId,
					customerName,
					customerPhoto
				});
			} else if (!isTicketPaid(matchedTicket)) {
				playErrorBuzzer();
				try {
					if (navigator.vibrate) navigator.vibrate([
						200,
						100,
						200
					]);
				} catch (e) {}
				await addDoc(collection(db, "checkInLogs"), {
					customerId: cleanCustomerId,
					customerName: matchedTicket.customerName || customerName,
					eventId: selectedEventId,
					eventTitle: selectedEvent?.title || "Unknown Event",
					status: "PAYMENT_PENDING",
					method,
					staffId: currentUser.id,
					staffName: currentUser.name,
					timestamp: serverTimestamp(),
					createdAt: (/* @__PURE__ */ new Date()).toISOString()
				});
				triggerOverlay({
					type: "DYNAMIC_QR_INVALID",
					customerId: cleanCustomerId,
					customerName: matchedTicket.customerName || customerName,
					subtitle: "Payment Not Approved",
					reason: "Customer PayShap payment must be approved first before this ticket is valid."
				});
			} else if (!hasEventDateArrived(matchedTicket.eventDate || selectedEvent?.date).arrived) {
				playErrorBuzzer();
				try {
					if (navigator.vibrate) navigator.vibrate([
						200,
						100,
						200
					]);
				} catch (e) {}
				const arrivalInfo = hasEventDateArrived(matchedTicket.eventDate || selectedEvent?.date);
				await addDoc(collection(db, "checkInLogs"), {
					customerId: cleanCustomerId,
					customerName: matchedTicket.customerName || customerName,
					eventId: selectedEventId,
					eventTitle: selectedEvent?.title || "Unknown Event",
					status: "EVENT_NOT_ARRIVED",
					method,
					staffId: currentUser.id,
					staffName: currentUser.name,
					timestamp: serverTimestamp(),
					createdAt: (/* @__PURE__ */ new Date()).toISOString()
				});
				triggerOverlay({
					type: "EVENT_NOT_ARRIVED",
					customerId: cleanCustomerId,
					customerName: matchedTicket.customerName || customerName,
					customerPhoto: matchedTicket.customerPhoto || customerPhoto,
					eventDate: arrivalInfo.eventDateDisplay
				});
			} else if (matchedTicket.status === "USED" || matchedTicket.status === "used" || matchedTicket.status === "inside" || matchedTicket.attendanceStatus === "INSIDE" || matchedTicket.attendanceStatus === "EXITED" || Boolean(matchedTicket.checkedInAt) || Boolean(matchedTicket.checkedAt) || Array.isArray(matchedTicket.attendanceLogs) && matchedTicket.attendanceLogs.length > 0) {
				playErrorBuzzer();
				try {
					if (navigator.vibrate) navigator.vibrate([
						200,
						100,
						200
					]);
				} catch (e) {}
				const entryTime = matchedTicket.checkedInAt ? typeof matchedTicket.checkedInAt === "string" ? matchedTicket.checkedInAt : (/* @__PURE__ */ new Date(matchedTicket.checkedInAt.seconds * 1e3)).toLocaleTimeString([], {
					hour: "2-digit",
					minute: "2-digit"
				}) : "earlier today";
				await addDoc(collection(db, "checkInLogs"), {
					customerId: cleanCustomerId,
					customerName: matchedTicket.customerName || customerName,
					eventId: selectedEventId,
					eventTitle: selectedEvent?.title || "Unknown Event",
					status: "ALREADY_USED",
					method,
					staffId: currentUser.id,
					staffName: currentUser.name,
					timestamp: serverTimestamp(),
					createdAt: (/* @__PURE__ */ new Date()).toISOString()
				});
				triggerOverlay({
					type: "ALREADY_USED",
					customerId: cleanCustomerId,
					customerName: matchedTicket.customerName || customerName,
					customerPhoto: matchedTicket.customerPhoto || customerPhoto,
					enteredAt: entryTime
				});
			} else {
				playSuccessChime();
				try {
					if (navigator.vibrate) navigator.vibrate([
						100,
						50,
						100
					]);
				} catch (e) {}
				const nowIso = (/* @__PURE__ */ new Date()).toISOString();
				const timeFormatted = (/* @__PURE__ */ new Date()).toLocaleTimeString([], {
					hour: "2-digit",
					minute: "2-digit",
					hour12: false
				});
				const updatedLogs = [...Array.isArray(matchedTicket.attendanceLogs) ? matchedTicket.attendanceLogs : [], {
					action: "CHECK_IN",
					timestamp: nowIso,
					timeFormatted,
					bouncerName: currentUser.name || "Staff Gate",
					bouncerRole: currentUser.role || "Staff",
					notes: "Single-use QR entry"
				}];
				const ticketRef = doc(db, "tickets", matchedTicket.id);
				await updateDoc(ticketRef, {
					status: "inside",
					attendanceStatus: "INSIDE",
					insideSince: timeFormatted,
					lastMovementAt: timeFormatted,
					checkedAt: nowIso,
					checkedInAt: nowIso,
					checkedInBy: currentUser.id,
					checkedInStaffName: currentUser.name,
					attendanceLogs: updatedLogs
				});
				await addDoc(collection(db, "checkInLogs"), {
					customerId: cleanCustomerId,
					customerName: matchedTicket.customerName || customerName,
					eventId: selectedEventId,
					eventTitle: selectedEvent?.title || "Unknown Event",
					ticketId: matchedTicket.id,
					status: "VALID",
					method,
					staffId: currentUser.id,
					staffName: currentUser.name,
					timestamp: serverTimestamp(),
					createdAt: nowIso
				});
				const customerFoodItems = liveReservations.filter((r) => (r.customerId === cleanCustomerId || r.walletId === cleanCustomerId) && (r.status === "paid" || r.status === "reserved"));
				const foodNotice = customerFoodItems.length > 0 ? customerFoodItems.map((i) => `${i.itemName} (×${i.quantity || 1})`).join(", ") : void 0;
				triggerOverlay({
					type: "VALID",
					customerId: cleanCustomerId,
					customerName: matchedTicket.customerName || customerName,
					customerPhoto: matchedTicket.customerPhoto || customerPhoto,
					ticketCode: matchedTicket.bandCode || matchedTicket.qrCode || matchedTicket.id,
					foodReservedNotice: foodNotice
				});
			}
		} catch (err) {
			console.error("Validation error:", err);
			playErrorBuzzer();
			triggerOverlay({
				type: "NO_TICKET",
				customerId: cleanCustomerId,
				customerName: "Error validating tag"
			});
		} finally {
			setIsProcessing(false);
		}
	};
	const triggerOverlay = (state, durationMs = 3e3) => {
		if (overlayTimerRef.current) clearTimeout(overlayTimerRef.current);
		setOverlay(state);
		if (durationMs > 0) overlayTimerRef.current = setTimeout(() => {
			setOverlay(null);
		}, durationMs);
	};
	const handleConfirmFoodRelease = async (items) => {
		try {
			for (const item of items) await updateDoc(doc(db, "reservations", item.id), {
				status: "collected",
				collectedAt: (/* @__PURE__ */ new Date()).toISOString(),
				collectedBy: currentUser.name || "Bar Counter Staff"
			});
			playSuccessChime();
			try {
				if (navigator.vibrate) navigator.vibrate([
					100,
					50,
					100
				]);
			} catch (e) {}
			setOverlay(null);
		} catch (err) {
			console.warn("Food release update error:", err);
		}
	};
	const startScanning = async () => {
		if (!("NDEFReader" in window)) {
			setNfcError("Use Android Chrome with NFC ON");
			return;
		}
		try {
			setNfcError(null);
			const controller = new AbortController();
			ndefControllerRef.current = controller;
			const ndef = new window.NDEFReader();
			await ndef.scan({ signal: controller.signal });
			setIsScanning(true);
			await acquireWakeLock();
			ndef.onreading = async (event) => {
				let detectedId = "";
				if (event.message?.records && event.message.records.length > 0) for (const record of event.message.records) try {
					const text = new TextDecoder().decode(record.data);
					if (text.includes("/customer/")) {
						const parts = text.split("/customer/");
						detectedId = parts[parts.length - 1].replace(/[^a-zA-Z0-9_-]/g, "").trim();
					} else detectedId = text.trim();
					if (detectedId) break;
				} catch (e) {
					console.warn("Record decode error:", e);
				}
				if (!detectedId && event.serialNumber) detectedId = event.serialNumber;
				if (detectedId) await validateAndCheckIn(detectedId, "NFC");
			};
			ndef.onreadingerror = () => {
				playErrorBuzzer();
				console.warn("NFC read error on tag");
			};
		} catch (err) {
			console.error("NFC Scan Start Error:", err);
			setIsScanning(false);
			setNfcError(err.message || "Could not start NFC scan. Make sure NFC is enabled.");
			await releaseWakeLock();
		}
	};
	const stopScanning = async () => {
		if (ndefControllerRef.current) {
			ndefControllerRef.current.abort();
			ndefControllerRef.current = null;
		}
		setIsScanning(false);
		await releaseWakeLock();
	};
	(0, import_react.useEffect)(() => {
		return () => {
			if (ndefControllerRef.current) ndefControllerRef.current.abort();
			releaseWakeLock();
			if (overlayTimerRef.current) clearTimeout(overlayTimerRef.current);
		};
	}, []);
	const handleManualSubmit = (e) => {
		e.preventDefault();
		if (!manualIdInput.trim()) return;
		validateAndCheckIn(manualIdInput.trim(), "MANUAL");
		setManualIdInput("");
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-[#0A0A0A] text-white pb-28 pt-4 px-4 max-w-md mx-auto relative select-none",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between mb-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => navigateTo("/"),
					className: "flex items-center gap-1.5 text-xs text-gray-400 hover:text-white font-bold transition cursor-pointer",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Home" })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex items-center gap-1.5",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-[10px] font-black uppercase tracking-wider text-emerald-400 bg-emerald-950/60 border border-emerald-500/40 px-2.5 py-0.5 rounded-full flex items-center gap-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Radio, { className: "w-3 h-3 text-emerald-400 animate-pulse" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "DOOR GATEWAY" })]
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 gap-2 p-1.5 bg-[#151515] rounded-2xl border border-white/10 mb-4 shadow-inner",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => setOperatingMode("gate"),
					className: `py-3 px-3 rounded-xl font-black text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer ${operatingMode === "gate" ? "bg-[#FACC15] text-black shadow-md shadow-yellow-400/20" : "text-gray-400 hover:text-white"}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ticket, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Door Gate (Passes)" })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => setOperatingMode("bar_food"),
					className: `py-3 px-3 rounded-xl font-black text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer ${operatingMode === "bar_food" ? "bg-[#FACC15] text-black shadow-md shadow-yellow-400/20" : "text-gray-400 hover:text-white"}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Utensils, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Bar & Food Counter (NFC)" })]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-2xl font-black text-white tracking-tight flex items-center gap-2",
					children: operatingMode === "bar_food" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Utensils, { className: "w-6 h-6 text-[#FACC15]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Bar & Food Release Counter" })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Smartphone, { className: "w-6 h-6 text-[#FACC15]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Event Check-In Door" })] })
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-gray-400 mt-0.5",
					children: operatingMode === "bar_food" ? "TAP WRISTBAND TO RELEASE • System checks profile for burger & drink pre-orders" : "TAP TO ENTER • Ultra-fast NFC wristband & phone gate verification"
				})]
			}),
			!isStaffOrAdmin && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mb-4 p-3 bg-amber-500/10 border border-amber-500/40 rounded-2xl flex items-center justify-between gap-2",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "text-xs text-amber-300",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-bold block",
						children: "Staff / Admin Access Only"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-[10px] text-gray-400",
						children: "Sign in with an approved Staff or Admin account for door controls"
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-[#151515] border border-white/10 rounded-3xl p-4 shadow-xl mb-4 space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "block text-[11px] font-black uppercase tracking-wider text-gray-400 mb-1.5 flex items-center justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Select Today's Event" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-[10px] text-[#FACC15] font-bold",
						children: "Live Synced"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
						value: selectedEventId,
						onChange: (e) => setSelectedEventId(e.target.value),
						className: "w-full bg-[#1F1F1F] border border-white/15 rounded-2xl px-3.5 py-3 text-xs font-bold text-white focus:outline-none focus:border-[#FACC15] appearance-none pr-10 transition cursor-pointer",
						children: sortedEvents.map((ev) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
							value: ev.id,
							children: [
								ev.title,
								" @ ",
								ev.location || ev.storeName || "Event Venue",
								" (",
								ev.date,
								")"
							]
						}, ev.id))
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: "w-4 h-4 text-gray-400 absolute right-3.5 top-3.5 pointer-events-none" })]
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-black/50 border border-white/5 rounded-2xl p-3 flex items-center justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-[10px] font-black uppercase tracking-wider text-gray-400 block",
						children: "GATE ATTENDANCE"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-xl font-black text-white mt-0.5 tracking-tight flex items-baseline gap-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-emerald-400 font-mono",
								children: checkedInCount
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-gray-500 font-mono text-sm",
								children: ["/ ", totalCapacity]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[11px] font-semibold text-gray-400 ml-1",
								children: "Checked In"
							})
						]
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-right",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-[10px] font-black text-emerald-400 bg-emerald-950/70 border border-emerald-500/40 px-2 py-0.5 rounded-full inline-block",
							children: [totalCapacity > 0 ? Math.round(checkedInCount / totalCapacity * 100) : 0, "% Entered"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-[10px] text-gray-500 block mt-1",
							children: [Math.max(0, totalCapacity - checkedInCount), " remaining"]
						})]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setIsQrScannerOpen(true),
						className: "w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-[#FACC15] via-yellow-400 to-amber-500 hover:brightness-105 active:scale-98 text-black font-black text-sm tracking-wide shadow-xl shadow-yellow-400/20 transition-all flex items-center justify-center gap-2 cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, { className: "w-5 h-5 stroke-[2.5]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "SCAN TICKET QR CODE" })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setIsVendorPosOpen(true),
						className: "w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600 hover:brightness-105 active:scale-98 text-black font-black text-sm tracking-wide shadow-xl shadow-emerald-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Beer, { className: "w-5 h-5 stroke-[2.5]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "VENDOR POS TERMINAL" })]
					}),
					!isScanning ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: startScanning,
						disabled: !selectedEventId,
						className: "w-full py-3.5 px-4 rounded-2xl bg-zinc-800 hover:bg-zinc-700 text-white font-black text-sm tracking-wide border border-white/10 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 sm:col-span-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Radio, { className: "w-5 h-5 stroke-[2.5] text-[#FACC15]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "START NFC TAP CHECK-IN" })]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: stopScanning,
						className: "w-full py-3.5 px-4 rounded-2xl bg-rose-600 hover:bg-rose-500 active:scale-98 text-white font-black text-sm tracking-wide shadow-xl shadow-rose-600/30 transition-all flex items-center justify-center gap-2 cursor-pointer animate-pulse sm:col-span-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "w-6 h-6 stroke-[2.5]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "STOP NFC SCANNING" })]
					})
				]
			}),
			nfcError && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-4 p-3 bg-rose-500/10 border border-rose-500/30 rounded-2xl flex items-center gap-2.5 text-xs text-rose-300",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "w-4 h-4 text-rose-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-bold block",
						children: "NFC Hardware Note"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-[11px] text-gray-300",
						children: nfcError
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "bg-[#151515] border border-white/10 rounded-3xl p-6 shadow-xl mb-4 text-center",
				children: isScanning ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-4 py-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative w-28 h-28 mx-auto flex items-center justify-center",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 rounded-full bg-emerald-500/20 animate-ping opacity-75" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-2 rounded-full bg-emerald-500/30 animate-pulse" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "w-16 h-16 rounded-full bg-emerald-500 flex items-center justify-center text-black font-black shadow-lg shadow-emerald-500/50 relative z-10",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Radio, {
										className: "w-8 h-8 stroke-[2.5] animate-spin",
										style: { animationDuration: "6s" }
									})
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-base font-black text-emerald-400",
							children: "Ready to tap..."
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-gray-300 mt-1 max-w-xs mx-auto",
							children: "Hold customer's NFC tag, wristband, or phone back-to-back near this phone"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "inline-flex items-center gap-1.5 text-[10px] text-gray-400 bg-white/5 px-3 py-1 rounded-full border border-white/10",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, { className: "w-3.5 h-3.5 text-[#FACC15]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Sound & Vibrate Enabled • Screen Awake" })]
						})
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2 py-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "w-14 h-14 rounded-2xl bg-white/5 border border-white/10 mx-auto flex items-center justify-center text-gray-500",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Radio, { className: "w-7 h-7 stroke-[2]" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-sm font-bold text-gray-300",
							children: "Scanner is Inactive"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-gray-500 max-w-xs mx-auto",
							children: [
								"Tap ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
									className: "text-emerald-400",
									children: "START TAP CHECK-IN"
								}),
								" above to start validating gate passes instantly."
							]
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-[#151515] border border-white/10 rounded-3xl p-4 shadow-xl mb-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-[10px] font-black uppercase tracking-wider text-gray-400 block mb-2",
					children: "Manual Fallback Entry"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: handleManualSubmit,
					className: "flex gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative flex-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								placeholder: "Or enter Customer ID manually",
								value: manualIdInput,
								onChange: (e) => setManualIdInput(e.target.value),
								className: "w-full bg-[#1C1C1C] border border-white/10 rounded-xl pl-9 pr-3 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#FACC15] font-mono"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-4 h-4 text-gray-500 absolute left-3 top-3 pointer-events-none" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setIsQrScannerOpen(true),
							className: "px-3 py-2.5 bg-white/10 hover:bg-[#FACC15] hover:text-black text-[#FACC15] rounded-xl transition cursor-pointer flex items-center justify-center border border-white/10",
							title: "Scan Ticket QR with Camera",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, { className: "w-4 h-4 stroke-[2.5]" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "submit",
							disabled: !manualIdInput.trim() || isProcessing,
							className: "px-4 py-2.5 rounded-xl bg-[#FACC15] hover:bg-yellow-400 active:scale-95 text-black font-extrabold text-xs transition cursor-pointer disabled:opacity-50",
							children: "Check In"
						})
					]
				})]
			}),
			recentLogs.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-[10px] font-black uppercase tracking-wider text-gray-400 block px-1",
					children: "Recent Door Scans"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "space-y-1.5",
					children: recentLogs.map((log) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-[#141414] border border-white/5 rounded-xl p-2.5 flex items-center justify-between text-xs",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [log.status === "VALID" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 text-emerald-400 shrink-0" }) : log.status === "ALREADY_USED" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "w-4 h-4 text-amber-400 shrink-0" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "w-4 h-4 text-rose-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-bold text-white block",
								children: log.customerName
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-[10px] text-gray-500 font-mono",
								children: [
									"ID: ",
									log.customerId,
									" • ",
									log.method
								]
							})] })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: `text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${log.status === "VALID" ? "bg-emerald-950 text-emerald-400 border border-emerald-500/30" : log.status === "ALREADY_USED" ? "bg-amber-950 text-amber-400 border border-amber-500/30" : "bg-rose-950 text-rose-400 border border-rose-500/30"}`,
							children: log.status.replace("_", " ")
						})]
					}, log.id))
				})]
			}),
			overlay && overlay.type === "VALID" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TicketScanResultView, {
				isFullScreen: true,
				status: "approved",
				title: "ENTERED ✓",
				subtitle: "inside",
				attendeeName: overlay.customerName,
				ticketCode: overlay.ticketCode || overlay.customerId,
				eventTitle: selectedEvent?.title,
				onScanNext: () => setOverlay(null),
				autoCloseSeconds: 5,
				children: overlay.foodReservedNotice && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-black/60 border border-white/10 rounded-2xl p-3 text-xs text-yellow-300 font-bold text-left flex items-start gap-2 shadow-lg",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Utensils, { className: "w-4 h-4 shrink-0 mt-0.5 text-yellow-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "block text-white font-extrabold text-[11px] uppercase tracking-wider",
						children: "Food / Drink Reserved:"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-gray-300 text-xs",
						children: [overlay.foodReservedNotice, " ready for collection at the bar counter!"]
					})] })]
				})
			}),
			overlay && (overlay.type === "EVENT_NOT_ARRIVED" || overlay.type === "ALREADY_USED" || overlay.type === "NO_TICKET" || overlay.type === "NO_FOOD_RESERVATION" || overlay.type === "FOOD_ALREADY_COLLECTED" || overlay.type === "DYNAMIC_QR_INVALID") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TicketScanResultView, {
				isFullScreen: true,
				status: "declined",
				title: "DECLINED ✕",
				subtitle: overlay.type === "EVENT_NOT_ARRIVED" ? "Event Date Not Arrived" : overlay.type === "ALREADY_USED" ? "Already Entered" : overlay.type === "NO_TICKET" ? "No Valid Pass Found" : overlay.type === "FOOD_ALREADY_COLLECTED" ? "Already Collected" : overlay.type === "DYNAMIC_QR_INVALID" ? overlay.subtitle : "No Reservation",
				reason: overlay.type === "EVENT_NOT_ARRIVED" ? `The date for this event has not yet arrived (${overlay.eventDate || "Scheduled in future"}). Scanning is disabled until the event date.` : overlay.type === "ALREADY_USED" ? `Checked in at ${overlay.enteredAt || "earlier"}. Pass cannot be reused.` : overlay.type === "NO_TICKET" ? "No active ticket or pass found for this event in Universal Band system." : overlay.type === "FOOD_ALREADY_COLLECTED" ? `Reserved items for ${overlay.customerName} were already released earlier.` : overlay.type === "DYNAMIC_QR_INVALID" ? overlay.reason : `No burger or drink reservations found on this profile.`,
				attendeeName: overlay.customerName,
				ticketCode: overlay.customerId,
				eventTitle: selectedEvent?.title,
				onScanNext: () => setOverlay(null),
				autoCloseSeconds: 5
			}),
			overlay && overlay.type === "FOOD_RELEASE" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 flex flex-col items-center justify-center p-6 text-center bg-[#0A0B0E]/95 backdrop-blur-xl animate-in fade-in duration-200",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-sm mx-auto space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-emerald-950/80 border border-emerald-500/30 px-6 py-4 rounded-2xl",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
								className: "text-xl font-black uppercase tracking-wider text-emerald-400 flex items-center justify-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-6 h-6 text-emerald-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "FOOD & DRINKS VERIFIED" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs font-semibold text-emerald-200/80 mt-1",
								children: [
									overlay.customerName,
									" • ID: ",
									overlay.customerId
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-[#111216] rounded-2xl p-4 border border-white/10 text-left space-y-2.5 max-h-56 overflow-y-auto shadow-inner",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-[10px] font-black uppercase tracking-wider text-[#FACC15] block",
								children: [
									"RESERVED ON ",
									overlay.customerName.toUpperCase(),
									"'S PROFILE:"
								]
							}), overlay.items.map((it) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between bg-white/5 p-2.5 rounded-xl border border-white/10",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-2xl",
										children: it.category === "drink" || it.isAlcohol ? "🍹" : "🍔"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs font-black text-white block leading-tight",
										children: it.itemName
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-[10px] text-gray-400",
										children: [
											"Qty: ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
												className: "text-white font-mono",
												children: it.quantity || 1
											}),
											" • Paid: R",
											Number(it.total || it.price || 0).toFixed(0)
										]
									})] })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[9px] font-black uppercase text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded-full border border-emerald-500/40",
									children: "PAID ✓"
								})]
							}, it.id))]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => handleConfirmFoodRelease(overlay.items),
							className: "w-full py-4 bg-[#FACC15] hover:bg-yellow-400 active:scale-95 text-black font-black text-xs sm:text-sm rounded-2xl shadow-2xl transition cursor-pointer flex items-center justify-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-5 h-5 stroke-[2.5]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: overlay.hasBurger ? "THE BAR RELEASES THE BURGER (CONFIRM)" : overlay.hasDrink ? "THE BAR RELEASES THE DRINKS (CONFIRM)" : "THE BAR RELEASES ITEMS (CONFIRM)" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setOverlay(null),
							className: "w-full py-3 bg-white/10 hover:bg-white/15 text-gray-300 font-bold text-xs rounded-xl transition cursor-pointer",
							children: "Dismiss"
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TicketQrScannerModal, {
				isOpen: isQrScannerOpen,
				onClose: () => setIsQrScannerOpen(false),
				onTicketScanned: (t) => {
					setRecentLogs((prev) => [{
						id: `log-${Date.now()}`,
						customerName: t.customerName,
						customerId: t.customerIdNumber || t.ticketId || t.id,
						status: "VALID",
						method: "QR CAMERA",
						timestamp: (/* @__PURE__ */ new Date()).toLocaleTimeString([], {
							hour: "2-digit",
							minute: "2-digit"
						})
					}, ...prev.slice(0, 9)]);
				}
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(VendorPosScannerModal, {
				isOpen: isVendorPosOpen,
				onClose: () => setIsVendorPosOpen(false)
			})
		]
	});
};
export { StaffCheckInPage };
