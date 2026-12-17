import { r as __toESM } from "./rolldown-runtime-SbdDWaPq-v12.js";
import { un as require_react } from "./vendor-icons-O6RP-fHD-v12.js";
import { t as Html5Qrcode } from "./vendor-scanner-BesCU-sJ-v12.js";
import { $ as ensureCameraPermission, Cn as query, Dt as isTicketPaid, E as getUserOwnedStoreIds, H as parseCustomerQrScan, L as doesTicketMatchCustomerQr, Ln as where, M as hasEventDateArrived, St as groupTicketsByPhone, T as getUserOwnedEventIds, _t as filterTicketsByPhone, an as collection, bt as getLocalCachedEventTickets, cn as db, hn as getDocs, k as isUserVerifiedAdminSession, mn as getDoc, n as useApp, un as doc, vt as formatMovementTime, w as getRoleScopedTickets, wt as normalizePhone, xt as getPendingSyncCount } from "./index-B7GAm4hK-v12.js";
import { t as Scanner } from "./Scanner-C21YsYMM-v12.js";
import { t as require_jsx_runtime } from "./vendor-react-BIa8ob-y-v12.js";
// src/components/modals/TicketQrScannerModal.tsx
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var TicketQrScannerModal = ({ isOpen = true, onClose, onTicketScanned, defaultEventId }) => {
	const { tickets, checkInTicket, checkOutTicket, currentUser, setActiveModal, stores, events } = useApp();
	const [activeMode, setActiveMode] = (0, import_react.useState)("camera");
	const [scannerId, setScannerId] = (0, import_react.useState)(() => `qr-reader-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 7)}`);
	const scannerRef = (0, import_react.useRef)(null);
	const isPausedRef = (0, import_react.useRef)(false);
	const ticketsRef = (0, import_react.useRef)(tickets);
	(0, import_react.useEffect)(() => {
		ticketsRef.current = tickets;
	}, [tickets]);
	const [isCameraActive, setIsCameraActive] = (0, import_react.useState)(false);
	const [cameraError, setCameraError] = (0, import_react.useState)(null);
	const [facingMode, setFacingMode] = (0, import_react.useState)("environment");
	const [autoCheckIn, setAutoCheckIn] = (0, import_react.useState)(true);
	const [manualCodeInput, setManualCodeInput] = (0, import_react.useState)("");
	const [phoneSearchQuery, setPhoneSearchQuery] = (0, import_react.useState)("");
	const [isProcessing, setIsProcessing] = (0, import_react.useState)(false);
	const [scannedPayload, setScannedPayload] = (0, import_react.useState)(null);
	const [validationResult, setValidationResult] = (0, import_react.useState)(null);
	const [pendingSyncCount, setPendingSyncCount] = (0, import_react.useState)(() => getPendingSyncCount());
	const [offlineNotice, setOfflineNotice] = (0, import_react.useState)(null);
	const [isSyncingOffline, setIsSyncingOffline] = (0, import_react.useState)(false);
	const isAdmin = isUserVerifiedAdminSession(currentUser);
	(currentUser?.role || "").toLowerCase();
	const ownedStoreIds = (0, import_react.useMemo)(() => getUserOwnedStoreIds(currentUser, stores), [currentUser, stores]);
	const ownedEventIds = (0, import_react.useMemo)(() => getUserOwnedEventIds(currentUser, events, stores), [
		currentUser,
		events,
		stores
	]);
	const promoterStoreId = currentUser?.assignedStoreId || "";
	const promoterStoreName = currentUser?.assignedStoreName || stores.find((s) => s.id === promoterStoreId)?.name || "Your Event / Venue";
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
	const matchedPhoneTickets = (0, import_react.useMemo)(() => {
		if (!phoneSearchQuery.trim()) return [];
		return filterTicketsByPhone(scopedTickets, phoneSearchQuery.trim());
	}, [scopedTickets, phoneSearchQuery]);
	(0, import_react.useMemo)(() => {
		return groupTicketsByPhone(matchedPhoneTickets);
	}, [matchedPhoneTickets]);
	const playFeedbackSound = (type) => {
		try {
			const AudioCtx = window.AudioContext || window.webkitAudioContext;
			if (!AudioCtx) return;
			const ctx = new AudioCtx();
			if (type === "valid") {
				const osc = ctx.createOscillator();
				const gain = ctx.createGain();
				osc.type = "sine";
				osc.frequency.setValueAtTime(784, ctx.currentTime);
				osc.frequency.exponentialRampToValueAtTime(1174, ctx.currentTime + .12);
				gain.gain.setValueAtTime(.25, ctx.currentTime);
				gain.gain.exponentialRampToValueAtTime(.01, ctx.currentTime + .22);
				osc.connect(gain);
				gain.connect(ctx.destination);
				osc.start();
				osc.stop(ctx.currentTime + .22);
			} else if (type === "already-inside") {
				const osc = ctx.createOscillator();
				const gain = ctx.createGain();
				osc.type = "triangle";
				osc.frequency.setValueAtTime(440, ctx.currentTime);
				osc.frequency.exponentialRampToValueAtTime(554, ctx.currentTime + .15);
				gain.gain.setValueAtTime(.25, ctx.currentTime);
				gain.gain.exponentialRampToValueAtTime(.01, ctx.currentTime + .25);
				osc.connect(gain);
				gain.connect(ctx.destination);
				osc.start();
				osc.stop(ctx.currentTime + .25);
			} else {
				const osc = ctx.createOscillator();
				const gain = ctx.createGain();
				osc.type = "sawtooth";
				osc.frequency.setValueAtTime(280, ctx.currentTime);
				osc.frequency.setValueAtTime(180, ctx.currentTime + .12);
				gain.gain.setValueAtTime(.3, ctx.currentTime);
				gain.gain.exponentialRampToValueAtTime(.01, ctx.currentTime + .3);
				osc.connect(gain);
				gain.connect(ctx.destination);
				osc.start();
				osc.stop(ctx.currentTime + .3);
			}
		} catch {}
		if (typeof navigator !== "undefined" && navigator.vibrate) {
			if (type === "valid") navigator.vibrate([100]);
			else if (type === "already-inside") navigator.vibrate([
				80,
				50,
				80
			]);
			else navigator.vibrate([
				150,
				80,
				150
			]);
		}
	};
	const extractTicketId = (rawText) => {
		const trimmed = rawText.trim();
		try {
			const parsed = JSON.parse(trimmed);
			if (typeof parsed === "object" && parsed !== null) return parsed.ticketId || parsed.id || parsed.bandCode || parsed.code || trimmed;
		} catch {}
		try {
			if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
				const url = new URL(trimmed);
				const qTicket = url.searchParams.get("ticket") || url.searchParams.get("ticketId");
				if (qTicket) return qTicket;
				const segments = url.pathname.split("/").filter(Boolean);
				if (segments.length > 0) return segments[segments.length - 1];
			}
		} catch {}
		return trimmed;
	};
	const processTicketCode = async (rawCode) => {
		isPausedRef.current = true;
		setIsProcessing(true);
		setScannedPayload(rawCode);
		const scan = parseCustomerQrScan(rawCode);
		if (scan.dynamicError) {
			playFeedbackSound("error");
			setValidationResult({
				status: scan.dynamicError === "EXPIRED_SCREENSHOT" ? "expired" : "invalid",
				message: scan.dynamicErrorMessage
			});
			setIsProcessing(false);
			return;
		}
		const ticketKey = scan.ticketId || scan.bandCode || scan.customerQrId || scan.userId || extractTicketId(rawCode);
		const cleanKey = ticketKey.trim().toLowerCase();
		const pickBestTicket = (list) => {
			const matches = list.filter((t) => doesTicketMatchCustomerQr(t, scan) || t.ticketId?.toLowerCase() === cleanKey || t.id?.toLowerCase() === cleanKey || t.bandCode?.toLowerCase() === cleanKey || t.attendeePhone && normalizePhone(t.attendeePhone) === cleanKey);
			return matches.find((t) => {
				const att = t.attendanceStatus || (t.status === "used" || t.status === "inside" ? "INSIDE" : "OUTSIDE");
				const exp = t.status?.toLowerCase() === "expired" || t.status?.toLowerCase() === "binned" || t.isBinned;
				const used = t.status === "used" || t.status === "inside" || att === "INSIDE" || att === "EXITED" || Boolean(t.checkedAt) || Boolean(t.checkedInAt) || Array.isArray(t.attendanceLogs) && t.attendanceLogs.length > 0;
				return isTicketPaid(t) && !used && !exp;
			}) || matches.find((t) => isTicketPaid(t)) || matches[0];
		};
		const currentList = ticketsRef.current;
		let matched = pickBestTicket(currentList);
		if (!matched) try {
			const offlineTickets = [];
			if (defaultEventId) {
				const cached = getLocalCachedEventTickets(defaultEventId);
				if (cached) offlineTickets.push(...cached);
			} else for (let i = 0; i < localStorage.length; i++) {
				const key = localStorage.key(i);
				if (key && key.startsWith("ub_offline_event_")) {
					const raw = localStorage.getItem(key);
					if (raw) {
						const parsed = JSON.parse(raw);
						if (Array.isArray(parsed.tickets)) offlineTickets.push(...parsed.tickets);
					}
				}
			}
			matched = pickBestTicket(offlineTickets);
		} catch (err) {
			console.warn("Offline lookup error:", err);
		}
		if (!matched && navigator.onLine) try {
			const firestoreLookupPromise = (async () => {
				if (ticketKey && !ticketKey.includes("/")) {
					const docRef = doc(db, "tickets", ticketKey);
					const docSnap = await getDoc(docRef);
					if (docSnap.exists()) return {
						id: docSnap.id,
						...docSnap.data()
					};
				}
				if (scan.customerQrId) {
					const qCustQr = query(collection(db, "tickets"), where("customerQrId", "==", scan.customerQrId));
					const snapQr = await getDocs(qCustQr);
					if (!snapQr.empty) {
						const docs = snapQr.docs.map((d) => ({
							id: d.id,
							...d.data()
						}));
						return pickBestTicket(docs) || docs[0];
					}
				}
				if (scan.userId || scan.customerId) {
					const uidVal = scan.userId || scan.customerId || "";
					const qUid = query(collection(db, "tickets"), where("userId", "==", uidVal));
					const snapUid = await getDocs(qUid);
					if (!snapUid.empty) {
						const docs = snapUid.docs.map((d) => ({
							id: d.id,
							...d.data()
						}));
						return pickBestTicket(docs) || docs[0];
					}
				}
				const qTicket = query(collection(db, "tickets"), where("ticketId", "==", ticketKey));
				const snapT = await getDocs(qTicket);
				if (!snapT.empty) return {
					id: snapT.docs[0].id,
					...snapT.docs[0].data()
				};
				const qBand = query(collection(db, "tickets"), where("bandCode", "==", ticketKey));
				const snapB = await getDocs(qBand);
				if (!snapB.empty) return {
					id: snapB.docs[0].id,
					...snapB.docs[0].data()
				};
			})();
			const timeoutPromise = new Promise((resolve) => setTimeout(() => resolve(void 0), 1200));
			matched = await Promise.race([firestoreLookupPromise, timeoutPromise]);
		} catch (err) {
			console.warn("Firestore ticket lookup error:", err);
		}
		if (!matched) {
			playFeedbackSound("error");
			setValidationResult({
				status: "invalid",
				message: `TICKET NOT VALID: Code "${ticketKey || rawCode}" was not found in the Universal Band system.`
			});
			setIsProcessing(false);
			return;
		}
		if (!isAdmin) {
			const ownsMatchedEvent = Boolean(matched.eventId && ownedEventIds.has(matched.eventId));
			const ownsMatchedStore = Boolean(matched.storeId && ownedStoreIds.has(matched.storeId));
			if (!ownsMatchedEvent && !ownsMatchedStore) {
				playFeedbackSound("error");
				setValidationResult({
					status: "unauthorized-venue",
					message: `UNAUTHORIZED VENUE: This ticket is for "${matched.storeName || matched.eventTitle}". You can only validate passes for ${promoterStoreName}.`,
					ticket: matched
				});
				setIsProcessing(false);
				return;
			}
		}
		if (matched.status?.toLowerCase() === "expired" || matched.status?.toLowerCase() === "binned" || matched.isBinned) {
			playFeedbackSound("error");
			setValidationResult({
				status: "expired",
				message: `EXPIRED PASS: Ticket ${matched.ticketId || matched.id} has expired or was moved to the recycle bin.`,
				ticket: matched
			});
			setIsProcessing(false);
			return;
		}
		if (!isTicketPaid(matched)) {
			playFeedbackSound("error");
			setValidationResult({
				status: "invalid",
				message: `PAYMENT NOT APPROVED: Ticket ${matched.ticketId || matched.id} is waiting for payment approval and is not valid yet.`,
				ticket: matched
			});
			setIsProcessing(false);
			return;
		}
		const targetEv = events.find((e) => e.id === matched?.eventId);
		const dateToCheck = matched.eventDate || targetEv?.date;
		const arrivalCheck = hasEventDateArrived(dateToCheck);
		if (!arrivalCheck.arrived) {
			playFeedbackSound("error");
			setValidationResult({
				status: "event-not-arrived",
				message: `EVENT DATE NOT ARRIVED: Scanning is disabled until the scheduled event date (${arrivalCheck.eventDateDisplay}).`,
				ticket: matched
			});
			setIsProcessing(false);
			return;
		}
		const currentAttendance = matched.attendanceStatus || (matched.status === "used" || matched.status === "inside" ? "INSIDE" : "OUTSIDE");
		const attendeeDisplayName = matched.attendeeName || matched.customerName || "Attendee";
		const movementTime = formatMovementTime(/* @__PURE__ */ new Date());
		if (matched.status === "used" || matched.status === "inside" || currentAttendance === "INSIDE" || currentAttendance === "EXITED" || Boolean(matched.checkedAt) || Boolean(matched.checkedInAt) || Array.isArray(matched.attendanceLogs) && matched.attendanceLogs.length > 0) {
			playFeedbackSound("error");
			setValidationResult({
				status: "invalid",
				message: `INVALID / ALREADY USED: This QR code was already scanned once and is no longer valid.`,
				ticket: matched,
				movementTime: matched.insideSince || matched.lastMovementAt || movementTime
			});
			setIsProcessing(false);
			return;
		}
		playFeedbackSound("valid");
		const checkedTicket = (await checkInTicket(matched.ticketId || matched.id)).ticket || {
			...matched,
			status: "inside",
			attendanceStatus: "INSIDE",
			insideSince: movementTime,
			lastMovementAt: movementTime
		};
		setValidationResult({
			status: "valid",
			message: `${attendeeDisplayName} - INSIDE THE EVENT - ${movementTime}`,
			ticket: checkedTicket,
			movementTime
		});
		if (onTicketScanned) onTicketScanned(checkedTicket);
		setIsProcessing(false);
	};
	const stopAndCleanupCamera = async () => {
		try {
			if (scannerRef.current) {
				if (scannerRef.current.isScanning) await scannerRef.current.stop();
				await scannerRef.current.clear();
			}
		} catch (e) {} finally {
			try {
				const videoElem = document.querySelector(`#${scannerId} video`);
				if (videoElem && videoElem.srcObject) videoElem.srcObject.getTracks().forEach((track) => track.stop());
			} catch {}
			scannerRef.current = null;
			setIsCameraActive(false);
		}
	};
	const startCamera = async (mode) => {
		setCameraError(null);
		const perm = await ensureCameraPermission();
		if (!perm.granted) {
			setIsCameraActive(false);
			setCameraError(perm.message || "Camera access was denied. Please allow camera permissions or search attendee by phone number.");
			return;
		}
		await stopAndCleanupCamera();
		let elem = document.getElementById(scannerId);
		if (!elem) {
			await new Promise((resolve) => setTimeout(resolve, 80));
			elem = document.getElementById(scannerId);
		}
		if (!elem) {
			console.warn(`Scanner element with id ${scannerId} not found in DOM.`);
			return;
		}
		try {
			const html5QrCode = new Html5Qrcode(scannerId);
			scannerRef.current = html5QrCode;
			await html5QrCode.start({ facingMode: mode }, {
				fps: 10,
				qrbox: (viewfinderWidth, viewfinderHeight) => {
					const edge = Math.min(viewfinderWidth, viewfinderHeight) * .75;
					return {
						width: Math.floor(edge),
						height: Math.floor(edge)
					};
				},
				aspectRatio: 1
			}, (decodedText) => {
				if (isPausedRef.current) return;
				processTicketCode(decodedText);
			}, () => {});
			setIsCameraActive(true);
			isPausedRef.current = false;
		} catch (err) {
			console.warn("Camera start error:", err);
			setIsCameraActive(false);
			const errMsg = err?.message || String(err);
			if (errMsg.includes("NotAllowedError") || errMsg.includes("Permission")) setCameraError("Camera access was denied. Please allow camera permissions or search attendee by phone number.");
			else if (errMsg.includes("NotFoundError") || errMsg.includes("DevicesNotFoundError")) setCameraError("No camera found on this device. You can search by phone number or upload a QR image.");
			else setCameraError(`Camera notice: ${errMsg}. Use phone search fallback below.`);
		}
	};
	(0, import_react.useCallback)(() => {
		setValidationResult(null);
		setScannedPayload(null);
		setIsProcessing(false);
		setActiveMode("camera");
		isPausedRef.current = false;
		if (!scannerRef.current || !isCameraActive) startCamera(facingMode).catch(() => {});
	}, [facingMode, isCameraActive]);
	const handleClose = async () => {
		isPausedRef.current = true;
		await stopAndCleanupCamera();
		setValidationResult(null);
		if (onClose) onClose();
		else setActiveModal(null);
	};
	(0, import_react.useEffect)(() => {
		if (isOpen) {
			const newScannerId = `qr-reader-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 7)}`;
			setScannerId(newScannerId);
			setValidationResult(null);
			setCameraError(null);
			isPausedRef.current = false;
			const timer = setTimeout(() => {
				if (activeMode === "camera") startCamera(facingMode);
			}, 150);
			return () => {
				clearTimeout(timer);
				stopAndCleanupCamera();
			};
		} else stopAndCleanupCamera();
	}, [isOpen, activeMode]);
	if (!isOpen) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "relative w-full max-w-md flex flex-col items-center",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scanner, {
				onClose: handleClose,
				onTicketVerified: (res) => {
					if (onTicketScanned && res?.isValid) {
						const match = tickets.find((t) => (t.ticketId || t.id || t.bandCode || "").toLowerCase() === (res.ticketId || "").toLowerCase());
						if (match) onTicketScanned(match);
					}
				}
			})
		})
	});
};
export { TicketQrScannerModal };
