import { r as __toESM } from "./rolldown-runtime-SbdDWaPq-v12.js";
import { un as require_react } from "./vendor-icons-O6RP-fHD-v12.js";
import { t as Html5Qrcode } from "./vendor-scanner-BesCU-sJ-v12.js";
import { $ as ensureCameraPermission, Cn as query, Dt as isTicketPaid, H as parseCustomerQrScan, L as doesTicketMatchCustomerQr, Ln as where, Pn as updateDoc, an as collection, cn as db, hn as getDocs, mn as getDoc, un as doc } from "./index-B7GAm4hK-v12.js";
import { t as require_jsx_runtime } from "./vendor-react-BIa8ob-y-v12.js";
// src/components/Scanner.jsx
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Universal Band - Fixed QR Ticket Scanner Component
* 
* Theme: Limpopo Red (#D32F2F) and Blue (#0D47A1)
* Background: White (#FFFFFF), Text: Black (#1A1A1A)
* Library: html5-qrcode
*/
function Scanner({ onTicketVerified, onClose, mode = "ticket" }) {
	const [isScanning, setIsScanning] = (0, import_react.useState)(false);
	const [isPaused, setIsPaused] = (0, import_react.useState)(false);
	const [scannerError, setScannerError] = (0, import_react.useState)(null);
	const [scannedResult, setScannedResult] = (0, import_react.useState)(null);
	const [lastScannedCode, setLastScannedCode] = (0, import_react.useState)("");
	const [isTorchOn, setIsTorchOn] = (0, import_react.useState)(false);
	const scannerContainerId = "ub-html5-qr-reader";
	const html5QrCodeRef = (0, import_react.useRef)(null);
	const resumeTimeoutRef = (0, import_react.useRef)(null);
	const lastScannedRef = (0, import_react.useRef)({
		code: "",
		time: 0
	});
	const playValidBeep = () => {
		try {
			const AudioContext = window.AudioContext || window.webkitAudioContext;
			if (!AudioContext) return;
			const ctx = new AudioContext();
			const osc = ctx.createOscillator();
			const gain = ctx.createGain();
			osc.type = "sine";
			osc.frequency.setValueAtTime(880, ctx.currentTime);
			osc.frequency.exponentialRampToValueAtTime(1320, ctx.currentTime + .12);
			gain.gain.setValueAtTime(.3, ctx.currentTime);
			gain.gain.exponentialRampToValueAtTime(.01, ctx.currentTime + .18);
			osc.connect(gain);
			gain.connect(ctx.destination);
			osc.start();
			osc.stop(ctx.currentTime + .18);
		} catch (err) {
			console.warn("Audio playback not supported:", err);
		}
	};
	const playInvalidBeep = () => {
		try {
			const AudioContext = window.AudioContext || window.webkitAudioContext;
			if (!AudioContext) return;
			const ctx = new AudioContext();
			const osc = ctx.createOscillator();
			const gain = ctx.createGain();
			osc.type = "sawtooth";
			osc.frequency.setValueAtTime(240, ctx.currentTime);
			osc.frequency.setValueAtTime(160, ctx.currentTime + .16);
			gain.gain.setValueAtTime(.35, ctx.currentTime);
			gain.gain.exponentialRampToValueAtTime(.01, ctx.currentTime + .25);
			osc.connect(gain);
			gain.connect(ctx.destination);
			osc.start();
			osc.stop(ctx.currentTime + .25);
		} catch (err) {
			console.warn("Audio playback not supported:", err);
		}
	};
	const verifyTicket = async (decodedText) => {
		const raw = (decodedText || "").trim();
		const scan = parseCustomerQrScan(raw);
		if (scan.dynamicError) return {
			isValid: false,
			reason: scan.dynamicError,
			message: scan.dynamicError === "EXPIRED_SCREENSHOT" ? "EXPIRED QR / SCREENSHOT BLOCKED" : scan.dynamicError === "INVALID_SIGNATURE" ? "TAMPERED / INVALID QR" : "STATIC QR BLOCKED — USE LIVE PROFILE QR",
			ticketId: raw,
			name: scan.name || "Attendee",
			rawText: raw
		};
		let ticketId = scan.ticketId || scan.bandCode || scan.customerQrId || scan.userId || raw;
		let attendeeName = scan.name || "Attendee";
		if (!(ticketId || "").trim().toLowerCase() && !scan.customerQrId && !scan.userId && !scan.phone) return {
			isValid: false,
			reason: "INVALID",
			message: "EMPTY QR CODE",
			ticketId: raw,
			name: attendeeName,
			rawText: raw
		};
		const isTicketAlreadyUsed = (t) => {
			if (!t) return false;
			const cs = (t.status || "").toLowerCase();
			const ca = (t.attendanceStatus || "").toUpperCase();
			return cs === "used" || cs === "inside" || ca === "INSIDE" || ca === "EXITED" || Boolean(t.checkedAt) || Boolean(t.checkedInAt) || Array.isArray(t.attendanceLogs) && t.attendanceLogs.length > 0;
		};
		const pickBestTicket = (list) => {
			if (!Array.isArray(list) || list.length === 0) return null;
			return list.find((t) => isTicketPaid(t) && !isTicketAlreadyUsed(t)) || list.find((t) => isTicketPaid(t)) || list[0];
		};
		let matchedDocId = null;
		let matchedData = null;
		try {
			if (scan.ticketId && !scan.ticketId.includes("/")) {
				const directSnap = await getDoc(doc(db, "tickets", scan.ticketId.trim()));
				if (directSnap.exists()) {
					matchedDocId = directSnap.id;
					matchedData = {
						id: directSnap.id,
						...directSnap.data()
					};
				}
			}
			if (!matchedData && ticketId && !ticketId.includes("/")) {
				const directSnap = await getDoc(doc(db, "tickets", ticketId.trim()));
				if (directSnap.exists()) {
					matchedDocId = directSnap.id;
					matchedData = {
						id: directSnap.id,
						...directSnap.data()
					};
				}
			}
			if (!matchedData && scan.customerQrId) {
				const snapQr = await getDocs(query(collection(db, "tickets"), where("customerQrId", "==", scan.customerQrId)));
				if (!snapQr.empty) {
					const chosen = pickBestTicket(snapQr.docs.map((d) => ({
						id: d.id,
						...d.data()
					})));
					if (chosen) {
						matchedDocId = chosen.id;
						matchedData = chosen;
					}
				}
			}
			if (!matchedData && (scan.userId || scan.customerId)) {
				const uidVal = scan.userId || scan.customerId;
				const snapUid = await getDocs(query(collection(db, "tickets"), where("userId", "==", uidVal)));
				if (!snapUid.empty) {
					const chosen = pickBestTicket(snapUid.docs.map((d) => ({
						id: d.id,
						...d.data()
					})));
					if (chosen) {
						matchedDocId = chosen.id;
						matchedData = chosen;
					}
				}
			}
			if (!matchedData && ticketId) {
				const snapTicket = await getDocs(query(collection(db, "tickets"), where("ticketId", "==", ticketId.trim())));
				if (!snapTicket.empty) {
					matchedDocId = snapTicket.docs[0].id;
					matchedData = {
						id: snapTicket.docs[0].id,
						...snapTicket.docs[0].data()
					};
				} else {
					const snapBand = await getDocs(query(collection(db, "tickets"), where("bandCode", "==", ticketId.trim())));
					if (!snapBand.empty) {
						matchedDocId = snapBand.docs[0].id;
						matchedData = {
							id: snapBand.docs[0].id,
							...snapBand.docs[0].data()
						};
					}
				}
			}
		} catch (e) {
			console.warn("Error verifying with Firestore tickets:", e);
		}
		let savedList = null;
		try {
			const savedTicketsRaw = localStorage.getItem("ub_user_tickets");
			if (savedTicketsRaw) {
				const parsed = JSON.parse(savedTicketsRaw);
				if (Array.isArray(parsed)) {
					savedList = parsed;
					if (!matchedData) {
						const localMatch = pickBestTicket(parsed.filter((t) => doesTicketMatchCustomerQr(t, scan)));
						if (localMatch) {
							matchedDocId = localMatch.id || localMatch.ticketId;
							matchedData = localMatch;
						}
					}
				}
			}
		} catch (e) {
			console.warn("Error verifying with localStorage:", e);
		}
		if (matchedData) {
			attendeeName = matchedData.attendeeName || matchedData.customerName || attendeeName;
			const resolvedId = matchedData.ticketId || matchedDocId || ticketId;
			if (!isTicketPaid(matchedData)) return {
				isValid: false,
				reason: "PAYMENT PENDING",
				message: "INVALID — PAYMENT NOT APPROVED",
				ticketId: resolvedId,
				name: attendeeName,
				rawText: raw
			};
			if (isTicketAlreadyUsed(matchedData)) return {
				isValid: false,
				reason: "ALREADY USED",
				message: "INVALID / ALREADY USED",
				ticketId: resolvedId,
				name: attendeeName,
				rawText: raw
			};
			const nowIso = (/* @__PURE__ */ new Date()).toISOString();
			const timeFormatted = (/* @__PURE__ */ new Date()).toLocaleTimeString([], {
				hour: "2-digit",
				minute: "2-digit",
				hour12: false
			});
			const newLogs = [...Array.isArray(matchedData.attendanceLogs) ? matchedData.attendanceLogs : [], {
				action: "CHECK_IN",
				timestamp: nowIso,
				timeFormatted,
				bouncerName: "Gate Scanner",
				bouncerRole: "Scanner",
				notes: "Single-use QR scan"
			}];
			if (matchedDocId) await updateDoc(doc(db, "tickets", matchedDocId), {
				status: "inside",
				attendanceStatus: "INSIDE",
				insideSince: timeFormatted,
				lastMovementAt: timeFormatted,
				checkedAt: nowIso,
				checkedInAt: nowIso,
				attendanceLogs: newLogs
			}).catch(() => {});
			if (savedList) try {
				const updatedLocal = savedList.map((t) => t.id === matchedDocId || t.ticketId === resolvedId ? {
					...t,
					status: "inside",
					attendanceStatus: "INSIDE",
					insideSince: timeFormatted,
					lastMovementAt: timeFormatted,
					checkedAt: nowIso,
					checkedInAt: nowIso,
					attendanceLogs: newLogs
				} : t);
				localStorage.setItem("ub_user_tickets", JSON.stringify(updatedLocal));
			} catch {}
			return {
				isValid: true,
				message: `VALID - ${attendeeName}`,
				ticketId: resolvedId,
				name: attendeeName,
				rawText: raw
			};
		}
		return {
			isValid: false,
			reason: "INVALID",
			message: "TICKET NOT FOUND / INVALID",
			ticketId,
			name: attendeeName,
			rawText: raw
		};
	};
	const onScanSuccess = async (decodedText) => {
		const now = Date.now();
		if (lastScannedRef.current.code === decodedText && now - lastScannedRef.current.time < 3e3) return;
		lastScannedRef.current = {
			code: decodedText,
			time: now
		};
		setLastScannedCode(decodedText);
		if (html5QrCodeRef.current) try {
			if (html5QrCodeRef.current.getState() === 2) html5QrCodeRef.current.pause();
		} catch (err) {
			console.warn("Could not pause scanner:", err);
		}
		if (resumeTimeoutRef.current) {
			clearTimeout(resumeTimeoutRef.current);
			resumeTimeoutRef.current = null;
		}
		if (mode === "raw") {
			setScannedResult({
				isValid: true,
				message: "QR CODE SCANNED",
				ticketId: decodedText,
				rawText: decodedText
			});
			playValidBeep();
			if (onTicketVerified) onTicketVerified(decodedText);
		} else {
			const result = await verifyTicket(decodedText);
			setScannedResult(result);
			if (result.isValid) playValidBeep();
			else playInvalidBeep();
			if (onTicketVerified) onTicketVerified(result);
		}
		resumeTimeoutRef.current = setTimeout(() => {
			resumeScanner();
		}, 2e3);
	};
	const resumeScanner = () => {
		if (resumeTimeoutRef.current) {
			clearTimeout(resumeTimeoutRef.current);
			resumeTimeoutRef.current = null;
		}
		setScannedResult(null);
		setIsPaused(false);
		const scanner = html5QrCodeRef.current;
		if (scanner) try {
			if (scanner.getState() === 3) scanner.resume();
			else if (scanner.getState() === 1) startScanner();
		} catch (err) {
			console.warn("Error calling scanner.resume(), restarting camera:", err);
			startScanner();
		}
		else startScanner();
	};
	const pauseScanner = () => {
		setIsPaused(true);
		if (html5QrCodeRef.current && html5QrCodeRef.current.getState() === 2) html5QrCodeRef.current.pause();
	};
	const toggleTorch = async () => {
		if (!html5QrCodeRef.current) return;
		try {
			const nextTorchState = !isTorchOn;
			await html5QrCodeRef.current.applyVideoConstraints({ advanced: [{ torch: nextTorchState }] });
			setIsTorchOn(nextTorchState);
		} catch (err) {
			console.warn("Torch not supported on this device:", err);
		}
	};
	const startScanner = async () => {
		setScannerError(null);
		setIsPaused(false);
		const perm = await ensureCameraPermission();
		if (!perm.granted) {
			setIsScanning(false);
			setScannerError(perm.message || "Could not access camera. Please allow camera permissions.");
			return;
		}
		if (html5QrCodeRef.current) try {
			if (html5QrCodeRef.current.isScanning) await html5QrCodeRef.current.stop();
			await html5QrCodeRef.current.clear();
		} catch (_) {}
		try {
			const html5QrCode = new Html5Qrcode(scannerContainerId);
			html5QrCodeRef.current = html5QrCode;
			await html5QrCode.start({ facingMode: "environment" }, {
				fps: 10,
				qrbox: {
					width: 220,
					height: 220
				},
				aspectRatio: 1
			}, onScanSuccess, () => {});
			setIsScanning(true);
		} catch (err) {
			console.error("Failed to start camera:", err);
			setIsScanning(false);
			setScannerError("Could not access camera. Please allow camera permissions.");
		}
	};
	const stopScanner = async () => {
		if (resumeTimeoutRef.current) {
			clearTimeout(resumeTimeoutRef.current);
			resumeTimeoutRef.current = null;
		}
		if (html5QrCodeRef.current) try {
			if (html5QrCodeRef.current.isScanning) await html5QrCodeRef.current.stop();
			await html5QrCodeRef.current.clear();
		} catch (err) {
			console.warn("Error stopping scanner:", err);
		} finally {
			try {
				const video = document.querySelector(`#${scannerContainerId} video`);
				if (video && video.srcObject) video.srcObject.getTracks().forEach((track) => track.stop());
			} catch (_) {}
			html5QrCodeRef.current = null;
			setIsScanning(false);
		}
	};
	(0, import_react.useEffect)(() => {
		const timer = setTimeout(() => {
			startScanner();
		}, 150);
		return () => {
			clearTimeout(timer);
			stopScanner();
		};
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		style: {
			backgroundColor: "#FFFFFF",
			color: "#1A1A1A",
			fontFamily: "system-ui, -apple-system, sans-serif"
		},
		className: "w-full max-w-md mx-auto p-5 rounded-3xl shadow-2xl border border-gray-200 flex flex-col items-center text-center relative",
		children: [
			onClose && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				onClick: () => {
					stopScanner();
					onClose();
				},
				style: { color: "#0D47A1" },
				className: "absolute top-4 right-4 p-1.5 rounded-full hover:bg-gray-100 transition cursor-pointer font-bold text-lg leading-none",
				children: "✕"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					style: { color: "#0D47A1" },
					className: "text-2xl font-black tracking-tight",
					children: "Universal Band - Scanner"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs font-semibold text-gray-500 mt-0.5",
					children: "Limpopo Gate Pass Verification"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				style: {
					width: "300px",
					height: "300px",
					borderRadius: "20px",
					overflow: "hidden",
					backgroundColor: "#000000",
					position: "relative"
				},
				className: "shadow-inner border-4 border-[#0D47A1]/20 flex items-center justify-center",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						id: scannerContainerId,
						style: {
							width: "100%",
							height: "100%"
						}
					}),
					isScanning && !scannedResult && !isPaused && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "absolute inset-0 pointer-events-none flex items-center justify-center",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							style: {
								width: "220px",
								height: "220px",
								border: "3px dashed #0D47A1",
								borderRadius: "16px"
							},
							className: "animate-pulse"
						})
					}),
					isPaused && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "absolute inset-0 bg-black/60 flex items-center justify-center text-white font-bold text-lg",
						children: "Scanner Paused"
					}),
					scannerError && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "absolute inset-0 bg-white/95 p-4 flex flex-col items-center justify-center text-center z-10",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-bold text-[#D32F2F] mb-3",
							children: scannerError
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: startScanner,
							style: {
								backgroundColor: "#0D47A1",
								color: "#FFFFFF"
							},
							className: "py-2 px-4 rounded-xl text-xs font-bold shadow cursor-pointer",
							children: "Retry Camera"
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "w-[300px] min-h-[72px] mt-4 flex items-center justify-center",
				children: scannedResult ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					style: {
						borderRadius: "16px",
						backgroundColor: scannedResult.isValid ? "#E8F5E9" : "#FFEBEE",
						borderColor: scannedResult.isValid ? "#2E7D32" : "#D32F2F"
					},
					className: "w-full p-3 border-2 shadow-sm text-center transition-all duration-200",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						style: { color: scannedResult.isValid ? "#2E7D32" : "#D32F2F" },
						className: "text-base font-black tracking-wide uppercase",
						children: scannedResult.message
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-[11px] font-mono text-gray-700 mt-1 truncate",
						children: ["Code: ", scannedResult.ticketId || lastScannedCode]
					})]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "w-full p-3 rounded-2xl bg-gray-50 border border-gray-200 text-center",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-bold text-gray-500",
						children: isScanning ? isPaused ? "Scanner Paused" : "Point camera at attendee QR ticket" : "Scanner stopped"
					})
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "w-full mt-4 space-y-2.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex gap-2",
					children: [isPaused ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: resumeScanner,
						style: {
							backgroundColor: "#2E7D32",
							color: "#FFFFFF",
							borderRadius: "16px"
						},
						className: "flex-1 py-3 text-xs font-black shadow-lg hover:opacity-95 active:scale-[0.98] transition cursor-pointer",
						children: "Resume Scan"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: pauseScanner,
						style: {
							backgroundColor: "#D32F2F",
							color: "#FFFFFF",
							borderRadius: "16px"
						},
						className: "flex-1 py-3 text-xs font-black shadow-lg hover:opacity-95 active:scale-[0.98] transition cursor-pointer",
						children: "Pause Scan"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: toggleTorch,
						style: {
							backgroundColor: isTorchOn ? "#F57C00" : "#455A64",
							color: "#FFFFFF",
							borderRadius: "16px"
						},
						className: "py-3 px-6 text-xs font-black shadow-lg hover:opacity-95 active:scale-[0.98] transition cursor-pointer",
						children: isTorchOn ? "Flash Off" : "Flash On"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: stopScanner,
					style: {
						borderColor: "#0D47A1",
						color: "#0D47A1",
						borderRadius: "16px",
						backgroundColor: "transparent"
					},
					className: "w-full py-2.5 text-xs font-black border-2 hover:bg-blue-50 active:scale-[0.98] transition cursor-pointer",
					children: "Stop Camera"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-[10px] text-gray-400 mt-3 font-medium",
				children: "Auto-resumes in 2s • Double-scan protection active (3s)"
			})
		]
	});
}
export { Scanner as t };
