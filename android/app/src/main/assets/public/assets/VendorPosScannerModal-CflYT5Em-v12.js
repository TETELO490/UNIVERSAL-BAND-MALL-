import { r as __toESM } from "./rolldown-runtime-SbdDWaPq-v12.js";
import { A as Search, Bt as CircleCheck, Ht as CircleAlert, Yt as Camera, h as TrendingUp, kt as CreditCard, n as X, rn as Beer, un as require_react } from "./vendor-icons-O6RP-fHD-v12.js";
import { t as Html5Qrcode } from "./vendor-scanner-BesCU-sJ-v12.js";
import { $ as ensureCameraPermission, Cn as query, E as getUserOwnedStoreIds, H as parseCustomerQrScan, Ln as where, an as collection, b as confetti_module_default, cn as db, hn as getDocs, k as isUserVerifiedAdminSession, mn as getDoc, n as useApp, un as doc } from "./index-B7GAm4hK-v12.js";
import { t as searchCustomerByIdOrPhone } from "./customerDirectory-C4LYbX0F-v12.js";
import { t as require_jsx_runtime } from "./vendor-react-BIa8ob-y-v12.js";
// src/components/modals/VendorPosScannerModal.tsx
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var VendorPosScannerModal = ({ isOpen, onClose }) => {
	const { currentUser, deductVendorSale, liveSales, stores } = useApp();
	const isVerifiedAdmin = isUserVerifiedAdminSession(currentUser);
	const ownedStoreIds = getUserOwnedStoreIds(currentUser, stores);
	const uid = currentUser?.id && currentUser.id !== "guest_user" ? currentUser.id : "";
	const primaryVendorStoreId = currentUser?.assignedStoreId || (uid ? Array.from(ownedStoreIds)[0] || "" : "");
	const scopedLiveSales = isVerifiedAdmin ? liveSales : !uid ? [] : liveSales.filter((sale) => sale.vendorId === uid || (sale.storeId ? ownedStoreIds.has(sale.storeId) : false));
	const [activeTab, setActiveTab] = (0, import_react.useState)("scan");
	const [scannerId] = (0, import_react.useState)(() => `vendor-qr-reader-${Math.random().toString(36).substring(2, 8)}`);
	const scannerRef = (0, import_react.useRef)(null);
	const [isCameraActive, setIsCameraActive] = (0, import_react.useState)(false);
	const [cameraError, setCameraError] = (0, import_react.useState)(null);
	const [lookupInput, setLookupInput] = (0, import_react.useState)("");
	const [isLookingUp, setIsLookingUp] = (0, import_react.useState)(false);
	const [scannedCustomer, setScannedCustomer] = (0, import_react.useState)(null);
	const [storeMenuItems, setStoreMenuItems] = (0, import_react.useState)([]);
	const [selectedItemName, setSelectedItemName] = (0, import_react.useState)("");
	const [customAmountInput, setCustomAmountInput] = (0, import_react.useState)("");
	const [isDeducting, setIsDeducting] = (0, import_react.useState)(false);
	const [feedbackMsg, setFeedbackMsg] = (0, import_react.useState)(null);
	const parsedDeduct = parseFloat(customAmountInput);
	const deductAmount = !isNaN(parsedDeduct) && parsedDeduct > 0 ? parsedDeduct : 0;
	(0, import_react.useEffect)(() => {
		if (!isOpen) return;
		let cancelled = false;
		const loadStoreMenu = async () => {
			try {
				const itemsCol = collection(db, "items");
				const q = primaryVendorStoreId ? query(itemsCol, where("storeId", "==", primaryVendorStoreId)) : itemsCol;
				const snap = await getDocs(q);
				if (cancelled) return;
				const loaded = [];
				snap.forEach((d) => {
					const data = d.data();
					const p = typeof data.price === "number" ? data.price : parseFloat(String(data.price || "0").replace(/[^0-9.]/g, "")) || 0;
					if (data.name && p > 0) loaded.push({
						id: d.id,
						name: String(data.name),
						price: p
					});
				});
				setStoreMenuItems(loaded);
				if (loaded.length > 0 && !selectedItemName) {
					setSelectedItemName(loaded[0].name);
					setCustomAmountInput(String(loaded[0].price));
				}
			} catch (err) {
				console.warn("Could not load store POS items:", err);
			}
		};
		loadStoreMenu();
		return () => {
			cancelled = true;
		};
	}, [isOpen, primaryVendorStoreId]);
	const resolveCustomerWalletFromFirestore = async (identifier, fallbackName, fallbackBand) => {
		const trimmed = identifier.trim();
		if (!trimmed) {
			setFeedbackMsg({
				type: "error",
				text: "Invalid customer identifier."
			});
			return;
		}
		let resolvedId = trimmed;
		let resolvedName = fallbackName || "Customer";
		let resolvedBalance = null;
		const [walletSnap, userSnap] = await Promise.all([getDoc(doc(db, "wallets", trimmed)), getDoc(doc(db, "users", trimmed))]);
		if (userSnap.exists()) {
			const u = userSnap.data();
			resolvedName = u.fullName || u.name || resolvedName;
			if (typeof u.walletBalance === "number") resolvedBalance = u.walletBalance;
		}
		if (walletSnap.exists()) {
			const w = walletSnap.data();
			if (typeof w.balance === "number") resolvedBalance = w.balance;
		}
		if (resolvedBalance === null && !userSnap.exists()) {
			const matched = await searchCustomerByIdOrPhone(trimmed);
			if (matched) {
				resolvedId = matched.id;
				resolvedName = matched.name || resolvedName;
				const [mWallet, mUser] = await Promise.all([getDoc(doc(db, "wallets", matched.id)), getDoc(doc(db, "users", matched.id))]);
				if (mUser.exists() && typeof mUser.data().walletBalance === "number") resolvedBalance = mUser.data().walletBalance;
				if (mWallet.exists() && typeof mWallet.data().balance === "number") resolvedBalance = mWallet.data().balance;
			}
		}
		if (resolvedBalance === null) {
			setFeedbackMsg({
				type: "error",
				text: `No registered customer wallet found for "${trimmed}".`
			});
			return;
		}
		const bandCode = fallbackBand || `UB-${resolvedId.slice(-6).toUpperCase()}`;
		setScannedCustomer({
			id: resolvedId,
			name: resolvedName,
			bandCode,
			balance: resolvedBalance
		});
		setFeedbackMsg({
			type: "success",
			text: `Loaded ${resolvedName}'s Universal Band! Balance: R${resolvedBalance.toFixed(2)}`
		});
		setTimeout(() => setFeedbackMsg(null), 3500);
	};
	const playBeepSound = () => {
		try {
			const AudioCtx = window.AudioContext || window.webkitAudioContext;
			if (!AudioCtx) return;
			const ctx = new AudioCtx();
			const osc = ctx.createOscillator();
			const gain = ctx.createGain();
			osc.type = "sine";
			osc.frequency.setValueAtTime(880, ctx.currentTime);
			osc.frequency.exponentialRampToValueAtTime(1760, ctx.currentTime + .1);
			gain.gain.setValueAtTime(.2, ctx.currentTime);
			gain.gain.exponentialRampToValueAtTime(.01, ctx.currentTime + .15);
			osc.connect(gain);
			gain.connect(ctx.destination);
			osc.start();
			osc.stop(ctx.currentTime + .15);
		} catch {}
	};
	const handleParseQrCode = async (text) => {
		try {
			playBeepSound();
			const scan = parseCustomerQrScan(text);
			if (scan.dynamicError) {
				stopCameraScanner();
				setFeedbackMsg({
					type: "error",
					text: scan.dynamicErrorMessage
				});
				return;
			}
			const custId = scan.userId || scan.customerId || scan.customerQrId || scan.phone || scan.raw;
			const custName = scan.name;
			const custBand = scan.customerQrId || scan.bandCode || scan.ticketId;
			stopCameraScanner();
			await resolveCustomerWalletFromFirestore(custId, custName, custBand);
		} catch (e) {
			console.warn("QR parse error:", e);
			setFeedbackMsg({
				type: "error",
				text: "Failed to verify scanned QR pass."
			});
		}
	};
	const handleManualCustomerLookup = async (e) => {
		e.preventDefault();
		if (!lookupInput.trim()) return;
		setIsLookingUp(true);
		setFeedbackMsg(null);
		try {
			await resolveCustomerWalletFromFirestore(lookupInput.trim());
		} finally {
			setIsLookingUp(false);
		}
	};
	const startCameraScanner = async () => {
		setCameraError(null);
		const perm = await ensureCameraPermission();
		if (!perm.granted) {
			setIsCameraActive(false);
			setCameraError(perm.message || "Camera access not granted or not available. Use phone/ID lookup below.");
			return;
		}
		try {
			const html5QrCode = new Html5Qrcode(scannerId);
			scannerRef.current = html5QrCode;
			setIsCameraActive(true);
			await html5QrCode.start({ facingMode: "environment" }, {
				fps: 10,
				qrbox: {
					width: 220,
					height: 220
				}
			}, (decodedText) => {
				handleParseQrCode(decodedText);
			}, () => {});
		} catch (err) {
			console.warn("Camera start error:", err);
			setIsCameraActive(false);
			setCameraError("Camera access not granted or not available. Use phone/ID lookup below.");
		}
	};
	const stopCameraScanner = () => {
		if (scannerRef.current && isCameraActive) scannerRef.current.stop().then(() => {
			scannerRef.current = null;
			setIsCameraActive(false);
		}).catch(() => {
			setIsCameraActive(false);
		});
		else setIsCameraActive(false);
	};
	const handleDeduct = async () => {
		if (!scannedCustomer) {
			setFeedbackMsg({
				type: "error",
				text: "Please scan or select a customer band first."
			});
			return;
		}
		const amt = deductAmount;
		if (isNaN(amt) || amt <= 0) {
			setFeedbackMsg({
				type: "error",
				text: "Enter a valid amount."
			});
			return;
		}
		const cleanItemName = selectedItemName.trim();
		if (!cleanItemName) {
			setFeedbackMsg({
				type: "error",
				text: "Enter or select an item description."
			});
			return;
		}
		setIsDeducting(true);
		setFeedbackMsg(null);
		const res = await deductVendorSale({
			customerId: scannedCustomer.id,
			amount: amt,
			itemName: cleanItemName,
			vendorName: currentUser.name || "Vendor Bar POS",
			storeId: primaryVendorStoreId,
			storeName: currentUser.assignedStoreName || stores.find((s) => s.id === primaryVendorStoreId)?.name || "Venue Bar POS"
		});
		setIsDeducting(false);
		if (res.success) {
			playBeepSound();
			setScannedCustomer((prev) => prev ? {
				...prev,
				balance: res.newBalance
			} : null);
			setFeedbackMsg({
				type: "success",
				text: `Deducted R${amt.toFixed(2)} for ${selectedItemName}! New balance: R${res.newBalance.toFixed(2)}`
			});
			try {
				confetti_module_default({
					particleCount: 50,
					spread: 60,
					origin: { y: .6 },
					colors: [
						"#FACC15",
						"#10B981",
						"#FFFFFF"
					]
				});
			} catch (e) {}
		} else setFeedbackMsg({
			type: "error",
			text: res.error || "Failed to deduct from band."
		});
	};
	const handleClose = () => {
		stopCameraScanner();
		onClose();
	};
	if (!isOpen) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-md bg-[#161616] rounded-3xl border border-[#FACC15]/30 p-5 shadow-2xl relative animate-in fade-in zoom-in-95 my-auto max-h-[92vh] flex flex-col text-white",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: handleClose,
					"aria-label": "Close Vendor Scanner",
					className: "absolute top-4 right-4 w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 active:scale-90 text-gray-300 hover:text-white flex items-center justify-center transition cursor-pointer z-10",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-5 h-5" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3 mb-4 shrink-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "w-10 h-10 rounded-2xl bg-[#FACC15] text-black flex items-center justify-center shadow-md font-black",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Beer, { className: "w-5 h-5 stroke-[2.5]" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-base font-black text-white tracking-tight",
							children: "Vendor POS Scanner"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30",
							children: "LIVE TERMINAL"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] text-gray-400",
						children: "Scan Customer Band QR • Instant Cashless POS • Live Sales Sync"
					})] })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-2 gap-1 p-1 bg-black/60 rounded-xl border border-white/10 mb-4 shrink-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setActiveTab("scan"),
						className: `py-2 text-xs font-black rounded-lg transition flex items-center justify-center gap-1.5 cursor-pointer ${activeTab === "scan" ? "bg-[#FACC15] text-black shadow" : "text-gray-400 hover:text-white"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CreditCard, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Scan & Deduct" })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setActiveTab("recent_sales"),
						className: `py-2 text-xs font-black rounded-lg transition flex items-center justify-center gap-1.5 cursor-pointer ${activeTab === "recent_sales" ? "bg-[#FACC15] text-black shadow" : "text-gray-400 hover:text-white"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrendingUp, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							"Live Sales Feed (",
							scopedLiveSales.length,
							")"
						] })]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "overflow-y-auto pr-1 flex-1 space-y-4",
					children: activeTab === "scan" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						feedbackMsg && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: `p-3 rounded-2xl text-xs font-bold flex items-center gap-2 animate-in fade-in ${feedbackMsg.type === "success" ? "bg-emerald-950/80 border border-emerald-500/50 text-emerald-300" : "bg-red-950/80 border border-red-500/50 text-red-300"}`,
							children: [feedbackMsg.type === "success" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 shrink-0 text-emerald-400" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "w-4 h-4 shrink-0 text-red-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: feedbackMsg.text })]
						}),
						scannedCustomer ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-[#121212] rounded-2xl p-4 border border-[#FACC15]/40 shadow-xl space-y-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[10px] font-bold text-gray-400 uppercase tracking-wider block",
										children: "Customer Universal Band"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "text-base font-black text-white",
										children: scannedCustomer.name
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[11px] font-mono text-[#FACC15] font-bold",
										children: scannedCustomer.bandCode
									})
								] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-right",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[10px] text-gray-400 font-bold block",
										children: "CURRENT BALANCE"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-2xl font-black text-emerald-400 tracking-tight",
										children: ["R", scannedCustomer.balance.toFixed(2)]
									})]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between pt-2 border-t border-white/5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-[11px] text-gray-400",
									children: [
										"Balance after R",
										deductAmount,
										" tap:"
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-sm font-black text-[#FACC15]",
									children: ["R", Math.max(0, scannedCustomer.balance - deductAmount).toFixed(2)]
								})]
							})]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "p-4 bg-black/40 rounded-2xl border border-white/10 text-center text-xs text-gray-400",
							children: "No customer band scanned yet. Scan their QR pass or look up customer phone/ID below."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-black/40 rounded-2xl p-3 border border-white/5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between mb-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-xs font-bold text-gray-300 flex items-center gap-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, { className: "w-4 h-4 text-[#FACC15]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Camera QR Scanner" })]
									}), !isCameraActive ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: startCameraScanner,
										className: "text-[11px] font-bold text-black bg-[#FACC15] hover:bg-yellow-400 px-3 py-1 rounded-lg transition cursor-pointer",
										children: "Turn On Camera"
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: stopCameraScanner,
										className: "text-[11px] font-bold text-white bg-red-600 hover:bg-red-500 px-3 py-1 rounded-lg transition cursor-pointer",
										children: "Turn Off Camera"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: `relative w-full aspect-square max-h-56 bg-black rounded-xl overflow-hidden border border-white/10 ${isCameraActive ? "block" : "hidden"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										id: scannerId,
										className: "w-full h-full"
									}), isCameraActive && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "absolute inset-0 pointer-events-none flex items-center justify-center p-4",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "relative w-40 h-40 sm:w-44 sm:h-44 rounded-xl animate-scan-reticle",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute top-0 left-0 w-6 h-6 border-t-3 border-l-3 border-[#FACC15] rounded-tl-lg drop-shadow-[0_0_8px_rgba(250,204,21,0.6)]" }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute top-0 right-0 w-6 h-6 border-t-3 border-r-3 border-[#FACC15] rounded-tr-lg drop-shadow-[0_0_8px_rgba(250,204,21,0.6)]" }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute bottom-0 left-0 w-6 h-6 border-b-3 border-l-3 border-[#FACC15] rounded-bl-lg drop-shadow-[0_0_8px_rgba(250,204,21,0.6)]" }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute bottom-0 right-0 w-6 h-6 border-b-3 border-r-3 border-[#FACC15] rounded-br-lg drop-shadow-[0_0_8px_rgba(250,204,21,0.6)]" }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "absolute inset-x-1 animate-scan-laser pointer-events-none z-10",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-10 w-full bg-gradient-to-t from-[#FACC15]/25 via-[#FACC15]/10 to-transparent -translate-y-full rounded-t" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-0.5 w-full bg-[#FACC15] rounded-full shadow-[0_0_10px_#FACC15]" })]
												})
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "absolute bottom-2 inset-x-0 text-center",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[9px] font-bold bg-black/80 text-gray-200 px-2.5 py-0.5 rounded-full border border-white/10 backdrop-blur-sm",
												children: "Scanning Band QR..."
											})
										})]
									})]
								}),
								cameraError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[11px] text-amber-400 mt-2 bg-amber-500/10 p-2 rounded-lg",
									children: cameraError
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
									onSubmit: handleManualCustomerLookup,
									className: "mt-2 flex gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										value: lookupInput,
										onChange: (e) => setLookupInput(e.target.value),
										placeholder: "Customer phone, email, or band ID...",
										className: "flex-1 bg-black/60 border border-white/15 focus:border-[#FACC15] rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "submit",
										disabled: isLookingUp || !lookupInput.trim(),
										className: "py-2 px-3 bg-white/10 hover:bg-white/20 border border-white/15 rounded-xl text-xs font-bold text-[#FACC15] flex items-center gap-1.5 transition cursor-pointer disabled:opacity-50",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isLookingUp ? "Finding..." : "Find" })]
									})]
								})
							]
						}),
						storeMenuItems.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "text-xs font-bold text-gray-400 uppercase tracking-wider block mb-2",
							children: "Store Menu Items"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-2 gap-2",
							children: storeMenuItems.map((item) => {
								const isSelected = selectedItemName === item.name && deductAmount === item.price;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										setSelectedItemName(item.name);
										setCustomAmountInput(String(item.price));
									},
									className: `p-3 rounded-2xl text-left border transition-all cursor-pointer flex items-center justify-between gap-2 ${isSelected ? "bg-[#FACC15]/20 border-[#FACC15] shadow-lg shadow-yellow-400/10 scale-[1.02]" : "bg-[#121212] border-white/10 hover:border-white/20"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs font-bold text-white truncate",
										children: item.name
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: `text-xs font-black px-2 py-0.5 rounded-lg shrink-0 ${isSelected ? "bg-[#FACC15] text-black" : "bg-white/10 text-white"}`,
										children: ["R", item.price.toFixed(2)]
									})]
								}, item.id);
							})
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-[#121212] rounded-2xl p-3 border border-white/10 space-y-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "text-[11px] font-bold text-gray-400 block mb-1",
								children: "Item / Sale Description"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								value: selectedItemName,
								onChange: (e) => setSelectedItemName(e.target.value),
								placeholder: "Enter item name (e.g. Beverage, Meal)",
								className: "w-full bg-black/60 border border-white/15 focus:border-[#FACC15] rounded-xl px-3 py-1.5 text-xs font-bold text-white focus:outline-none"
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs font-bold text-gray-400",
									children: "Amount (ZAR):"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "relative w-32",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "absolute left-3 top-2 text-xs font-bold text-gray-400",
										children: "R"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "number",
										min: "1",
										step: "0.01",
										value: customAmountInput,
										onChange: (e) => setCustomAmountInput(e.target.value),
										placeholder: "0.00",
										className: "w-full bg-black/60 border border-white/15 focus:border-[#FACC15] rounded-xl pl-7 pr-3 py-1.5 text-xs font-black text-white text-right focus:outline-none"
									})]
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: handleDeduct,
							disabled: isDeducting || !scannedCustomer || deductAmount <= 0 || !selectedItemName.trim(),
							className: "w-full py-4 rounded-2xl bg-gradient-to-r from-[#FACC15] via-amber-400 to-yellow-500 hover:brightness-105 active:scale-98 text-black font-black text-sm tracking-wide shadow-xl shadow-yellow-400/20 transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Beer, { className: "w-5 h-5 stroke-[2.5]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isDeducting ? "Processing Band Tap..." : deductAmount > 0 && selectedItemName.trim() ? `DEDUCT R${deductAmount.toFixed(2)} (${selectedItemName.trim()})` : "Enter Item & Amount to Deduct" })]
						})
					] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between text-xs text-gray-400 mb-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Real-Time Sales Activity" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-emerald-400 font-mono font-bold flex items-center gap-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-2 h-2 rounded-full bg-emerald-400 animate-pulse" }), "Live Sync"]
							})]
						}), scopedLiveSales.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "p-6 text-center bg-black/40 rounded-2xl border border-white/5 text-gray-500 text-xs",
							children: "No vendor sales recorded yet."
						}) : scopedLiveSales.map((sale) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-[#121212] p-3 rounded-2xl border border-white/5 flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-black",
									children: "🍺"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-black text-white",
									children: sale.itemName
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-[10px] text-gray-500",
									children: [
										sale.customerName,
										" • ",
										new Date(sale.timestamp).toLocaleTimeString([], {
											hour: "2-digit",
											minute: "2-digit"
										})
									]
								})] })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-right",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-xs font-black text-emerald-400 block",
									children: ["+R", Number(sale.amount).toFixed(2)]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[9px] text-emerald-400/90 font-bold",
									children: "VERIFIED"
								})]
							})]
						}, sale.id))]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "pt-3 mt-3 border-t border-white/10 flex items-center justify-between text-xs shrink-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-[10px] text-gray-500",
						children: "Universal Band Real-Time NFC/QR Clearance"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: handleClose,
						className: "px-3.5 py-1.5 bg-white/10 hover:bg-white/20 text-gray-300 hover:text-white rounded-xl text-xs font-bold transition cursor-pointer",
						children: "Close"
					})]
				})
			]
		})
	});
};
export { VendorPosScannerModal as t };
