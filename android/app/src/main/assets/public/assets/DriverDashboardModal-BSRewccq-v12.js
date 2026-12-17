import { r as __toESM } from "./rolldown-runtime-SbdDWaPq-v12.js";
import { B as Phone, Bt as CircleCheck, C as ShoppingBag, Ht as CircleAlert, K as Navigation, L as QrCode, Q as MapPin, T as ShieldCheck, X as MessageSquare, en as Bike, n as X, on as ArrowRight, un as require_react } from "./vendor-icons-O6RP-fHD-v12.js";
import { $t as resolveDeliveryFee, Ht as isBannedLocation, Qt as getDeliveryOptionLabel, Ut as isValidCoordinatePair, V as normalizePhoneDigits, Wt as parseCoordsFromAddress, n as useApp, tt as ensureLocationPermission } from "./index-B7GAm4hK-v12.js";
import { t as Scanner } from "./Scanner-C21YsYMM-v12.js";
import { n as DriverMapModal, t as DeliveryLiveChatModal } from "./DeliveryLiveChatModal-CrdBackk-v12.js";
import { n as QRCodeSVG } from "./esm-B3fRZ6uJ-v12.js";
import { t as require_jsx_runtime } from "./vendor-react-BIa8ob-y-v12.js";
// src/components/modals/DriverDashboardModal.tsx
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var DriverDashboardModal = ({ isOpen, onClose, embedded = false, onShopMall }) => {
	const { currentUser, currentWalletBalance, stores, mallOrders, acceptOrder, updateDriverOrderLocation, verifyCustomerDelivery, confirmCustomerDeliveryComplete } = useApp();
	const [activeTab, setActiveTab] = (0, import_react.useState)("available");
	const [isOnline, setIsOnline] = (0, import_react.useState)(true);
	const [driverName, setDriverName] = (0, import_react.useState)(currentUser?.name || currentUser?.fullName || "");
	const [driverPhone, setDriverPhone] = (0, import_react.useState)(currentUser?.phone || "");
	const [driverPlate, setDriverPlate] = (0, import_react.useState)(currentUser?.licensePlate || "");
	const [isEditingProfile, setIsEditingProfile] = (0, import_react.useState)(false);
	const [showScanner, setShowScanner] = (0, import_react.useState)(false);
	const [manualPinInput, setManualPinInput] = (0, import_react.useState)("");
	const [pendingCustomerConfirm, setPendingCustomerConfirm] = (0, import_react.useState)(null);
	const [isCompletingDelivery, setIsCompletingDelivery] = (0, import_react.useState)(false);
	const [actionNotice, setActionNotice] = (0, import_react.useState)(null);
	const [showMapModal, setShowMapModal] = (0, import_react.useState)(false);
	const [showChatModal, setShowChatModal] = (0, import_react.useState)(false);
	const [mapTargetOrderId, setMapTargetOrderId] = (0, import_react.useState)(null);
	const [liveDriverGps, setLiveDriverGps] = (0, import_react.useState)(null);
	const resolveOrderEndpoints = (ord) => {
		const hostStore = stores.find((s) => s.id === ord.storeId);
		const storeLatCandidate = ord.storeLat ?? ord.vendorLat ?? hostStore?.lat;
		const storeLngCandidate = ord.storeLng ?? ord.vendorLng ?? hostStore?.lng;
		const hasStore = isValidCoordinatePair(storeLatCandidate, storeLngCandidate);
		const parsedAddr = parseCoordsFromAddress(ord.deliveryAddress || ord.customerAddress);
		const customerLatCandidate = ord.deliveryLat ?? ord.customerLat ?? parsedAddr?.lat;
		const customerLngCandidate = ord.deliveryLng ?? ord.customerLng ?? parsedAddr?.lng;
		const hasCustomer = isValidCoordinatePair(customerLatCandidate, customerLngCandidate);
		return {
			storeLat: hasStore ? storeLatCandidate : void 0,
			storeLng: hasStore ? storeLngCandidate : void 0,
			customerLat: hasCustomer ? customerLatCandidate : void 0,
			customerLng: hasCustomer ? customerLngCandidate : void 0
		};
	};
	const currentDriverId = currentUser?.id && currentUser.id !== "guest_user" ? currentUser.id : "";
	const normalizedDriverPhone = normalizePhoneDigits(driverPhone || currentUser?.phone || "");
	const doesOrderBelongToDriver = (o) => {
		if (!currentDriverId) return false;
		if (o.deliveryDriverId === currentDriverId) return true;
		const oPhone = normalizePhoneDigits(o.deliveryDriverPhone || "");
		return normalizedDriverPhone.length >= 7 && oPhone.length >= 7 && oPhone === normalizedDriverPhone;
	};
	const availableOrders = currentDriverId ? mallOrders.filter((o) => o.collectionMethod === "DELIVERY" && o.paymentStatus !== "WAITING FOR PAYMENT" && o.paymentStatus !== "PENDING_PAYMENT" && (o.status === "ready_for_pickup" || o.status === "paid") && (!o.deliveryDriverId || o.deliveryDriverId === "")) : [];
	const activeDelivery = currentDriverId ? mallOrders.find((o) => o.collectionMethod === "DELIVERY" && doesOrderBelongToDriver(o) && o.status !== "delivered" && o.status !== "collected" && o.status !== "cancelled") : void 0;
	const unreadCustomerChatCount = activeDelivery ? (activeDelivery.deliveryMessages || []).filter((m) => {
		if (m.senderRole !== "customer") return false;
		if (!activeDelivery.lastDeliveryDriverReadAt) return true;
		return m.timestamp > activeDelivery.lastDeliveryDriverReadAt;
	}).length : 0;
	(0, import_react.useEffect)(() => {
		if (!isOpen || !activeDelivery?.id) return;
		let cancelled = false;
		let intervalId = null;
		const pushGpsUpdate = () => {
			if (cancelled || typeof navigator === "undefined" || !navigator.geolocation) return;
			navigator.geolocation.getCurrentPosition((pos) => {
				const lat = pos.coords.latitude;
				const lng = pos.coords.longitude;
				if (cancelled || isBannedLocation(lat, lng) || !isValidCoordinatePair(lat, lng)) return;
				setLiveDriverGps({
					lat,
					lng
				});
				updateDriverOrderLocation(activeDelivery.id, {
					lat,
					lng
				});
			}, () => {}, {
				enableHighAccuracy: true,
				timeout: 4500,
				maximumAge: 0
			});
		};
		(async () => {
			if (!(await ensureLocationPermission()).granted || cancelled) return;
			pushGpsUpdate();
			intervalId = setInterval(pushGpsUpdate, 5e3);
		})();
		return () => {
			cancelled = true;
			if (intervalId) clearInterval(intervalId);
		};
	}, [isOpen, activeDelivery?.id]);
	const completedDeliveries = currentDriverId ? mallOrders.filter((o) => o.collectionMethod === "DELIVERY" && o.status === "delivered" && doesOrderBelongToDriver(o)) : [];
	const totalEarnings = completedDeliveries.reduce((sum, o) => sum + resolveDeliveryFee(o.deliveryFee), 0);
	const handleAcceptOrder = async (order) => {
		setActionNotice(null);
		if (!currentDriverId) {
			setActionNotice({
				success: false,
				message: "Please log in with your registered Driver account before accepting deliveries."
			});
			return;
		}
		if (!driverName.trim() || !driverPhone.trim()) {
			setIsEditingProfile(true);
			setActionNotice({
				success: false,
				message: "Please enter your driver name and phone number in Vehicle profile before accepting."
			});
			return;
		}
		let initialCoords = liveDriverGps;
		if (!initialCoords && typeof navigator !== "undefined" && navigator.geolocation) initialCoords = await new Promise((resolve) => {
			navigator.geolocation.getCurrentPosition((pos) => {
				const { latitude: lat, longitude: lng } = pos.coords;
				if (!isBannedLocation(lat, lng) && isValidCoordinatePair(lat, lng)) {
					setLiveDriverGps({
						lat,
						lng
					});
					resolve({
						lat,
						lng
					});
				} else resolve(null);
			}, () => resolve(null), {
				enableHighAccuracy: true,
				timeout: 2500,
				maximumAge: 0
			});
		});
		const res = await acceptOrder(order.id, {
			id: currentDriverId,
			name: driverName.trim(),
			phone: driverPhone.trim(),
			plate: driverPlate.trim(),
			lat: initialCoords?.lat,
			lng: initialCoords?.lng
		});
		if (res.success) {
			setActionNotice({
				success: true,
				message: res.message
			});
			setActiveTab("active");
			setMapTargetOrderId((res.order || order).id);
			setShowMapModal(true);
		} else setActionNotice({
			success: false,
			message: res.message
		});
	};
	const handleCustomerScanVerified = async (scannedText) => {
		setShowScanner(false);
		setActionNotice(null);
		setPendingCustomerConfirm(null);
		const res = await verifyCustomerDelivery(scannedText, currentDriverId);
		if (res.success && res.customerVerified && res.order) {
			setPendingCustomerConfirm(res.order);
			setActionNotice({
				success: true,
				message: res.message
			});
			setManualPinInput("");
		} else setActionNotice({
			success: false,
			message: res.message
		});
	};
	const handleConfirmDeliveryCompletion = async () => {
		if (!pendingCustomerConfirm || isCompletingDelivery) return;
		setIsCompletingDelivery(true);
		try {
			const res = await confirmCustomerDeliveryComplete(pendingCustomerConfirm.id);
			if (res.success) {
				setActionNotice({
					success: true,
					message: res.message
				});
				setPendingCustomerConfirm(null);
				setActiveTab("earnings");
			} else setActionNotice({
				success: false,
				message: res.message
			});
		} finally {
			setIsCompletingDelivery(false);
		}
	};
	const handleManualCustomerVerify = async () => {
		if (!manualPinInput.trim()) return;
		await handleCustomerScanVerified(manualPinInput.trim());
	};
	if (!isOpen) return null;
	const liveMapOrder = mapTargetOrderId ? mallOrders.find((o) => o.id === mapTargetOrderId) || activeDelivery : activeDelivery;
	const liveMapEndpoints = liveMapOrder ? resolveOrderEndpoints(liveMapOrder) : null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		onClick: embedded ? void 0 : (e) => {
			if (e.target === e.currentTarget) onClose();
		},
		className: embedded ? "pt-2 pb-4 w-full" : "fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4 animate-in fade-in duration-200",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: embedded ? "w-full bg-white text-black rounded-3xl overflow-hidden shadow-2xl border border-white/10 flex flex-col" : "w-full max-w-md bg-white text-black rounded-3xl overflow-hidden shadow-2xl border border-gray-100 flex flex-col max-h-[92vh]",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-[#0D47A1] text-white p-4 flex items-center justify-between shrink-0 shadow-md",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "w-10 h-10 rounded-2xl bg-white/10 flex items-center justify-center border border-white/20",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bike, { className: "w-5 h-5 text-[#FACC15]" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "text-sm font-black tracking-tight leading-tight",
									children: "Order Delivery Driver Hub"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "bg-[#FACC15] text-black text-[9px] font-black px-1.5 py-0.5 rounded uppercase",
									children: "Active"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-[10px] text-blue-200",
								children: [driverName || "Set Driver Name", driverPlate ? ` • ${driverPlate}` : ""]
							})] })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setIsEditingProfile((prev) => !prev),
								className: "text-[10px] bg-white/10 hover:bg-white/20 text-blue-100 font-bold px-2 py-1 rounded-lg transition cursor-pointer",
								children: isEditingProfile ? "Done" : "Vehicle"
							}), embedded ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: onShopMall || onClose,
								className: "text-[10px] bg-[#FACC15] hover:bg-yellow-400 text-black font-black px-2.5 py-1 rounded-lg transition cursor-pointer flex items-center gap-1 shadow-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShoppingBag, { className: "w-3 h-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Shop" })]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: onClose,
								className: "w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition cursor-pointer",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
							})]
						})]
					}),
					isEditingProfile && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-3 bg-blue-50/80 border-b border-blue-200 space-y-2 text-xs",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between font-black text-blue-950 text-[11px]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Driver & Vehicle Profile (Seen by Vendors & Customers)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setIsEditingProfile(false),
								className: "text-[#0D47A1] font-bold underline",
								children: "Save"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-3 gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-[9px] font-bold text-gray-500 block",
									children: "Name"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: driverName,
									onChange: (e) => setDriverName(e.target.value),
									className: "w-full bg-white border border-gray-300 rounded-lg px-2 py-1 text-xs font-bold"
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-[9px] font-bold text-gray-500 block",
									children: "Phone"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: driverPhone,
									onChange: (e) => setDriverPhone(e.target.value),
									className: "w-full bg-white border border-gray-300 rounded-lg px-2 py-1 text-xs font-bold"
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-[9px] font-bold text-gray-500 block",
									children: "Number Plate"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: driverPlate,
									onChange: (e) => setDriverPlate(e.target.value),
									className: "w-full bg-white border border-gray-300 rounded-lg px-2 py-1 text-xs font-bold"
								})] })
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "px-4 py-2.5 bg-gray-900 text-white flex items-center justify-between text-xs shrink-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: `w-2.5 h-2.5 rounded-full ${isOnline ? "bg-emerald-400 animate-pulse" : "bg-gray-500"}` }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-bold text-[11px]",
									children: isOnline ? "Online for Deliveries" : "Offline"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setIsOnline(!isOnline),
									className: "text-[9px] text-gray-400 hover:text-white underline ml-1 font-mono",
									children: "Toggle"
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex items-center gap-3",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-right",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[9px] text-gray-400 block font-medium",
									children: "Fee Balance"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-xs font-black text-[#FACC15]",
									children: ["R", (currentWalletBalance ?? currentUser?.walletBalance ?? 0).toFixed(2)]
								})]
							})
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-3 p-1.5 bg-gray-100 border-b border-gray-200 gap-1 shrink-0 text-xs font-black",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setActiveTab("available"),
								className: `py-2 px-1 rounded-xl transition flex items-center justify-center gap-1 cursor-pointer ${activeTab === "available" ? "bg-white text-[#0D47A1] shadow-sm" : "text-gray-500 hover:text-black"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Available" }), availableOrders.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "bg-[#D32F2F] text-white text-[9px] font-extrabold w-4 h-4 rounded-full flex items-center justify-center",
									children: availableOrders.length
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setActiveTab("active"),
								className: `py-2 px-1 rounded-xl transition flex items-center justify-center gap-1 cursor-pointer ${activeTab === "active" ? "bg-white text-[#0D47A1] shadow-sm" : "text-gray-500 hover:text-black"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Active Run" }), activeDelivery && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-2 h-2 rounded-full bg-emerald-500 animate-pulse" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setActiveTab("earnings"),
								className: `py-2 px-1 rounded-xl transition flex items-center justify-center gap-1 cursor-pointer ${activeTab === "earnings" ? "bg-white text-[#0D47A1] shadow-sm" : "text-gray-500 hover:text-black"}`,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
									"Earnings (",
									completedDeliveries.length,
									")"
								] })
							})
						]
					}),
					actionNotice && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `mx-4 mt-3 p-3 rounded-2xl border text-xs flex items-start gap-2.5 animate-in fade-in shrink-0 ${actionNotice.success ? "bg-emerald-50 border-emerald-300 text-emerald-900" : "bg-red-50 border-red-300 text-red-900"}`,
						children: [
							actionNotice.success ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 text-emerald-600 shrink-0 mt-0.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "w-4 h-4 text-red-600 shrink-0 mt-0.5" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex-1",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-bold",
									children: actionNotice.message
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setActionNotice(null),
								className: "text-gray-400 hover:text-gray-700",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-3.5 h-3.5" })
							})
						]
					}),
					activeTab === "available" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-4 overflow-y-auto space-y-3.5 flex-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between text-xs text-gray-500",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-black uppercase tracking-wider text-gray-700",
								children: "Live Orders Waiting for Drivers"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "font-mono font-bold",
								children: [availableOrders.length, " ready"]
							})]
						}), availableOrders.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-8 text-center text-gray-400 bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200 space-y-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bike, { className: "w-10 h-10 text-gray-300 mx-auto" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "font-black text-gray-700 text-sm",
									children: "No Pending Deliveries"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs max-w-xs mx-auto text-gray-500 leading-relaxed",
									children: "When a customer orders delivery and the store finishes cooking, orders will pop up right here with full fee details!"
								})
							]
						}) : availableOrders.map((ord) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-white rounded-2xl p-4 border-2 border-gray-200 hover:border-[#0D47A1] shadow-sm space-y-3 transition",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-start justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs font-black text-[#0D47A1] block",
										children: ord.storeName
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-[11px] text-gray-500 flex items-center gap-1 mt-0.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "w-3 h-3 text-red-500" }), ord.storeLocation || "Universal Band Mall"]
									})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-right",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-xs font-black text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200 inline-block",
												children: [
													"+R",
													resolveDeliveryFee(ord.deliveryFee).toFixed(2),
													" Fee"
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[9px] font-black text-[#0D47A1] bg-blue-50 px-2 py-0.5 rounded-full border border-blue-200 block mt-1",
												children: getDeliveryOptionLabel(ord.deliveryType, ord.deliveryTypeLabel)
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[10px] text-gray-500 font-mono block mt-0.5",
												children: ord.orderNumber
											})
										]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-2.5 bg-gray-50 rounded-xl border border-gray-100 text-xs space-y-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-1.5 font-bold text-gray-800",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "📍 Drop-off:" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-gray-900",
											children: ord.deliveryAddress || "Customer Address"
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-[11px] text-gray-500",
										children: [
											"Customer: ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: ord.customerName }),
											" (",
											ord.customerPhone,
											")"
										]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-[11px] text-gray-600 bg-blue-50/50 p-2 rounded-xl",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Items to deliver:" }),
										" ",
										ord.items.map((i) => `${i.quantity}x ${i.name}`).join(", "),
										" (R",
										ord.total.toFixed(2),
										")"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => handleAcceptOrder(ord),
									className: "w-full py-3 bg-[#0D47A1] hover:bg-blue-900 active:scale-95 text-white font-black text-xs rounded-xl shadow-md transition flex items-center justify-center gap-2 cursor-pointer",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bike, { className: "w-4 h-4 text-[#FACC15]" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Accept Delivery & Lock Order" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "w-3.5 h-3.5" })
									]
								})
							]
						}, ord.id))]
					}),
					activeTab === "active" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "p-4 overflow-y-auto space-y-4 flex-1",
						children: !activeDelivery ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-8 text-center text-gray-400 bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200 space-y-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShoppingBag, { className: "w-10 h-10 text-gray-300 mx-auto" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "font-black text-gray-700 text-sm",
									children: "No Active Delivery Right Now"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs max-w-xs mx-auto text-gray-500",
									children: [
										"Select an order from the ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Available" }),
										" tab to accept it and start your run."
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setActiveTab("available"),
									className: "mt-2 py-2 px-4 bg-[#0D47A1] text-white font-bold text-xs rounded-xl inline-block cursor-pointer",
									children: "View Available Orders"
								})
							]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-4",
							children: (() => {
								const isOutForDelivery = activeDelivery.status === "out_for_delivery" || activeDelivery.status === "collected_by_driver";
								const driverPickupQrPayload = JSON.stringify({
									type: "DRIVER_STORE_PICKUP",
									orderId: activeDelivery.id,
									pin: activeDelivery.pickupPin || "",
									driverId: currentDriverId,
									driverName: activeDelivery.deliveryDriverName || driverName,
									driverPlate: activeDelivery.deliveryDriverPlate || driverPlate
								});
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "bg-gray-50 rounded-2xl p-3 border border-gray-200",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between text-xs font-black",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[#0D47A1]",
												children: isOutForDelivery ? "STEP 2: DELIVERING TO CUSTOMER" : "STEP 1: COLLECTING FROM VENDOR"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "bg-yellow-400 text-black text-[9px] px-2 py-0.5 rounded-full font-bold",
												children: activeDelivery.orderNumber
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2 mt-2",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "flex-1 h-2 rounded-full bg-emerald-500" }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: `flex-1 h-2 rounded-full ${isOutForDelivery ? "bg-emerald-500" : "bg-gray-300"}` }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "flex-1 h-2 rounded-full bg-gray-300" })
											]
										})]
									}),
									!isOutForDelivery && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "bg-white rounded-2xl p-4 border-2 border-[#0D47A1] shadow-sm space-y-3.5",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-start justify-between",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-[10px] uppercase font-black tracking-wider text-gray-400 block",
														children: "Pickup Location"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
														className: "font-black text-sm text-[#0D47A1]",
														children: activeDelivery.storeName
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "text-[11px] text-gray-600 mt-0.5",
														children: activeDelivery.storeLocation || "Universal Band Mall Food Court"
													})
												] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "text-right",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "bg-blue-50 text-[#0D47A1] text-xs font-black px-2.5 py-1 rounded-xl border border-blue-200 inline-block",
														children: ["+R", resolveDeliveryFee(activeDelivery.deliveryFee).toFixed(2)]
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-[9px] font-black text-[#0D47A1] block mt-1",
														children: getDeliveryOptionLabel(activeDelivery.deliveryType, activeDelivery.deliveryTypeLabel)
													})]
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "grid grid-cols-2 gap-2",
												children: [(() => {
													const ep = resolveOrderEndpoints(activeDelivery);
													const shopDirUrl = ep.storeLat != null && ep.storeLng != null ? `https://www.google.com/maps/dir/?api=1&destination=${ep.storeLat},${ep.storeLng}` : `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(activeDelivery.storeLocation || activeDelivery.storeName || "Universal Band Mall")}`;
													return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
														href: shopDirUrl,
														target: "_blank",
														rel: "noopener noreferrer",
														className: "py-2.5 px-3 bg-[#D32F2F] text-white font-black text-xs rounded-xl flex items-center justify-center gap-1.5 cursor-pointer shadow-sm",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Navigation, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Navigate (Maps)" })]
													});
												})(), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													onClick: () => {
														setMapTargetOrderId(activeDelivery.id);
														setShowMapModal(true);
													},
													className: "py-2.5 px-3 bg-gray-900 text-white font-black text-xs rounded-xl flex items-center justify-center gap-1.5 cursor-pointer",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "w-3.5 h-3.5 text-[#FACC15]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "View Leaflet Route" })]
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												onClick: () => setShowChatModal(true),
												className: "w-full py-2.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs rounded-xl flex items-center justify-center gap-2 cursor-pointer shadow-sm",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquare, { className: "w-4 h-4 text-[#FACC15]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
													"Chat & Voice Notes with ",
													activeDelivery.customerName,
													unreadCustomerChatCount > 0 ? ` (${unreadCustomerChatCount} new)` : ""
												] })]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "bg-blue-50/70 border-2 border-[#0D47A1]/30 rounded-2xl p-4 flex flex-col items-center justify-center text-center space-y-2.5",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-xs font-black text-[#0D47A1] uppercase tracking-wider",
														children: "Store Pickup Ticket (QR & PIN)"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "text-[11px] text-gray-600 max-w-xs",
														children: "Let the store staff scan this single-use Pickup QR ticket (or enter PIN) to confirm handover."
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "bg-white p-3 rounded-2xl border border-blue-200 shadow-sm",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QRCodeSVG, {
															value: driverPickupQrPayload,
															size: 140,
															level: "M",
															bgColor: "#FFFFFF",
															fgColor: "#0D47A1"
														})
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "bg-white px-5 py-2 rounded-xl border border-blue-200 text-center shadow-sm",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-[9px] text-gray-500 uppercase font-bold block",
															children: "Backup Pickup PIN"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "font-mono font-black text-xl text-[#0D47A1] tracking-widest tabular-nums",
															children: activeDelivery.pickupPin || "—"
														})]
													})
												]
											})
										]
									}),
									isOutForDelivery && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "bg-white rounded-2xl p-4 border-2 border-emerald-500 shadow-md space-y-4",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center justify-between",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "bg-emerald-100 text-emerald-900 text-xs font-black px-2.5 py-1 rounded-full flex items-center gap-1",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bike, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Food in Hand • On The Way" })]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "text-xs font-black text-emerald-700 text-right",
													children: [
														"+R",
														resolveDeliveryFee(activeDelivery.deliveryFee).toFixed(2),
														" Fee • ",
														getDeliveryOptionLabel(activeDelivery.deliveryType, activeDelivery.deliveryTypeLabel)
													]
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "bg-gray-50 p-3 rounded-2xl border border-gray-200 space-y-2",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex items-start justify-between",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																className: "text-[9px] uppercase font-bold text-gray-500 block",
																children: "Customer Drop-Off Address"
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
																className: "font-black text-sm text-gray-900",
																children: activeDelivery.deliveryAddress || "Customer Address"
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
																className: "text-xs text-gray-600 mt-0.5",
																children: ["Customer: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: activeDelivery.customerName })]
															})
														] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
															href: `tel:${activeDelivery.customerPhone}`,
															className: "p-2.5 bg-[#0D47A1] hover:bg-blue-900 text-white rounded-xl shadow transition flex items-center justify-center",
															title: "Call Customer",
															children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Phone, { className: "w-4 h-4" })
														})]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "grid grid-cols-2 gap-2 pt-1",
														children: [(() => {
															const ep = resolveOrderEndpoints(activeDelivery);
															const custDirUrl = ep.customerLat != null && ep.customerLng != null ? `https://www.google.com/maps/dir/?api=1&destination=${ep.customerLat},${ep.customerLng}` : `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(activeDelivery.deliveryAddress || activeDelivery.storeLocation || "")}`;
															return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
																href: custDirUrl,
																target: "_blank",
																rel: "noopener noreferrer",
																className: "py-2.5 px-3 bg-[#10B981] hover:bg-emerald-600 text-white font-black text-xs rounded-xl flex items-center justify-center gap-1.5 cursor-pointer shadow-sm",
																children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Navigation, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Navigate to Customer" })]
															});
														})(), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
															type: "button",
															onClick: () => {
																setMapTargetOrderId(activeDelivery.id);
																setShowMapModal(true);
															},
															className: "py-2.5 px-3 bg-gray-900 text-white font-black text-xs rounded-xl flex items-center justify-center gap-1.5 cursor-pointer",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "w-3.5 h-3.5 text-[#FACC15]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Leaflet Route Map" })]
														})]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
														type: "button",
														onClick: () => setShowChatModal(true),
														className: "w-full py-2.5 px-3 bg-[#0D47A1] hover:bg-blue-900 text-white font-black text-xs rounded-xl flex items-center justify-center gap-2 cursor-pointer shadow-sm",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquare, { className: "w-4 h-4 text-[#FACC15]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Chat & Voice Notes with Customer", unreadCustomerChatCount > 0 ? ` (${unreadCustomerChatCount} new)` : ""] })]
													})
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "p-2.5 bg-gray-50 rounded-xl border border-gray-100 text-xs text-gray-700",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Items to Hand Over:" }),
													" ",
													activeDelivery.items.map((i) => `${i.quantity}x ${i.name}`).join(", ")
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "bg-amber-50/70 border-2 border-amber-300 rounded-2xl p-4 space-y-3",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex items-center gap-2",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-5 h-5 text-amber-700 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
															className: "font-black text-xs text-amber-950",
															children: "STEP 5: VERIFY CUSTOMER & COMPLETE"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
															className: "text-[11px] text-amber-800 leading-snug",
															children: "Scan customer QR code or enter their 6-digit Delivery PIN / last 4 phone digits before handing over food."
														})] })]
													}),
													!showScanner ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
														type: "button",
														onClick: () => setShowScanner(true),
														className: "w-full py-3 bg-[#0D47A1] hover:bg-blue-900 active:scale-95 text-white font-black text-xs rounded-xl shadow-md transition flex items-center justify-center gap-2 cursor-pointer",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(QrCode, { className: "w-4 h-4 text-[#FACC15]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Scan Customer QR with Camera" })]
													}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "rounded-2xl overflow-hidden border-2 border-blue-600 bg-black space-y-2 p-2",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "flex items-center justify-between text-white text-xs px-2 py-1",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																className: "font-bold",
																children: "Point Camera at Customer QR"
															}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
																type: "button",
																onClick: () => setShowScanner(false),
																className: "text-gray-300 hover:text-white",
																children: "Close"
															})]
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scanner, {
															mode: "raw",
															onTicketVerified: handleCustomerScanVerified,
															onClose: () => setShowScanner(false)
														})]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "pt-2 border-t border-amber-200 space-y-2",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
															className: "text-[11px] font-bold text-amber-900 block",
															children: "OR Enter Customer Delivery PIN / Last 4 Phone Digits:"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "flex gap-2",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
																type: "text",
																value: manualPinInput,
																onChange: (e) => setManualPinInput(e.target.value),
																placeholder: "e.g. 6-digit PIN from customer...",
																className: "flex-1 bg-white border-2 border-amber-300 rounded-xl px-3 py-2 text-xs font-mono font-bold focus:outline-none focus:border-amber-600"
															}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
																type: "button",
																onClick: handleManualCustomerVerify,
																className: "py-2 px-4 bg-amber-600 hover:bg-amber-700 text-white font-black text-xs rounded-xl shadow active:scale-95 transition cursor-pointer",
																children: "Verify"
															})]
														})]
													}),
													pendingCustomerConfirm && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "p-3 bg-emerald-100 border-2 border-emerald-500 rounded-2xl space-y-2.5",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "flex items-center gap-2 text-xs font-black text-emerald-950",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 text-emerald-700 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
																"Customer Verified: ",
																pendingCustomerConfirm.customerName,
																" (",
																pendingCustomerConfirm.orderNumber,
																")"
															] })]
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
															type: "button",
															disabled: isCompletingDelivery,
															onClick: handleConfirmDeliveryCompletion,
															className: "w-full py-3 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-black text-xs rounded-xl shadow-md transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isCompletingDelivery ? "Completing..." : `Confirm Drop-Off & Credit +R${resolveDeliveryFee(pendingCustomerConfirm.deliveryFee).toFixed(2)}` })]
														})]
													})
												]
											})
										]
									})
								] });
							})()
						})
					}),
					activeTab === "earnings" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-4 overflow-y-auto space-y-3.5 flex-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-gradient-to-br from-blue-900 to-indigo-950 text-white p-4 rounded-2xl border border-blue-500/30 shadow-lg space-y-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[10px] font-black uppercase tracking-wider text-blue-200",
									children: "Driver Payout Summary"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-2xl font-black text-[#FACC15]",
										children: ["R", totalEarnings.toFixed(2)]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "bg-white/10 text-white text-xs font-bold px-2.5 py-1 rounded-full",
										children: [completedDeliveries.length, " Completed"]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[11px] text-blue-200 pt-1 border-t border-white/10",
									children: "Earnings are credited immediately into your Universal Band Cashless Wallet per completed drop-off."
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs font-black text-gray-700 uppercase tracking-wider block",
								children: "Proof of Delivery History"
							}), completedDeliveries.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "p-6 text-center text-gray-400 bg-gray-50 rounded-2xl border border-dashed border-gray-200 text-xs",
								children: "No completed deliveries yet. Accept an order to start earning!"
							}) : completedDeliveries.map((ord) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-3 bg-gray-50 rounded-2xl border border-gray-200 text-xs space-y-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between font-bold",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-gray-900",
											children: [
												ord.orderNumber,
												" • ",
												ord.storeName
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-emerald-700 font-black",
											children: ["+R", resolveDeliveryFee(ord.deliveryFee).toFixed(2)]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-[11px] text-gray-600",
										children: [
											"Delivered to: ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: ord.customerName }),
											" (",
											ord.deliveryAddress || "Address",
											")"
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between text-[10px] text-gray-400 pt-1 border-t border-gray-100",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: ord.deliveredAt ? new Date(ord.deliveredAt).toLocaleTimeString([], {
											hour: "2-digit",
											minute: "2-digit"
										}) : "Completed" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-emerald-600 font-bold flex items-center gap-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-3 h-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "QR Verified Proof Saved" })]
										})]
									})
								]
							}, ord.id))]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-3 bg-gray-50 border-t border-gray-200 shrink-0 flex items-center justify-between text-xs text-gray-500",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Universal Band Delivery Fleet" }), embedded ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: onShopMall || onClose,
							className: "text-[#0D47A1] hover:text-blue-900 font-black cursor-pointer flex items-center gap-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Browse Mall & Buy" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "w-3.5 h-3.5" })]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: onClose,
							className: "text-gray-700 hover:text-black font-bold cursor-pointer",
							children: "Close"
						})]
					})
				]
			}),
			showMapModal && liveMapOrder && liveMapEndpoints && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DriverMapModal, {
				isOpen: showMapModal,
				onClose: () => setShowMapModal(false),
				viewerRole: "driver",
				orderId: liveMapOrder.id,
				orderNumber: liveMapOrder.orderNumber,
				orderStatus: liveMapOrder.status,
				storeLat: liveMapEndpoints.storeLat,
				storeLng: liveMapEndpoints.storeLng,
				customerLat: liveMapEndpoints.customerLat,
				customerLng: liveMapEndpoints.customerLng,
				driverLat: liveDriverGps?.lat ?? liveMapOrder.driverLat,
				driverLng: liveDriverGps?.lng ?? liveMapOrder.driverLng,
				driverName: liveMapOrder.deliveryDriverName || driverName,
				storeLabel: liveMapOrder.storeName || liveMapOrder.storeLocation,
				customerLabel: liveMapOrder.deliveryAddress || liveMapOrder.customerName,
				unreadChatCount: unreadCustomerChatCount,
				onOpenChat: () => {
					setShowMapModal(false);
					setShowChatModal(true);
				},
				onDriverLocationUpdate: (coords) => {
					setLiveDriverGps({
						lat: coords.lat,
						lng: coords.lng
					});
					updateDriverOrderLocation(liveMapOrder.id, {
						lat: coords.lat,
						lng: coords.lng
					});
				}
			}),
			showChatModal && activeDelivery && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DeliveryLiveChatModal, {
				order: activeDelivery,
				isOpen: showChatModal,
				onClose: () => setShowChatModal(false),
				viewerRole: "driver",
				onOpenLiveMap: () => {
					setShowChatModal(false);
					setMapTargetOrderId(activeDelivery.id);
					setShowMapModal(true);
				}
			})
		]
	});
};
export { DriverDashboardModal, DriverDashboardModal as default };
