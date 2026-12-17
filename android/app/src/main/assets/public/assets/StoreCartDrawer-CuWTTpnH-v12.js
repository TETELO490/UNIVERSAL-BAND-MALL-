import { r as __toESM } from "./rolldown-runtime-SbdDWaPq-v12.js";
import { B as Phone, C as ShoppingBag, Ht as CircleAlert, J as Minus, K as Navigation, Mt as Compass, Q as MapPin, R as Plus, V as PhoneCall, Xt as Calendar, _ as Trash2, at as LoaderCircle, c as Utensils, kt as CreditCard, n as X, p as Truck, pt as House, qt as Check, t as Zap, un as require_react, x as Sparkles } from "./vendor-icons-O6RP-fHD-v12.js";
import { Bt as formatGeolocationError, Ft as safeApiFetch, Ht as isBannedLocation, Nt as isSafeHttpsPaymentUrl, U as resolveCustomerQrId, Ut as isValidCoordinatePair, Wt as parseCoordsFromAddress, Xt as MALL_FEES, Yt as DELIVERY_OPTION_META, cn as db, en as resolveStoreDeliveryPricing, kn as setDoc, n as useApp, tt as ensureLocationPermission, un as doc } from "./index-B7GAm4hK-v12.js";
import { t as require_leaflet_src } from "./vendor-leaflet-DqYIF0fl-v12.js";
import { t as require_jsx_runtime } from "./vendor-react-BIa8ob-y-v12.js";
import { t as PayAtWebViewModal } from "./PayAtWebViewModal-Bzk1onSU-v12.js";
// src/components/modals/LocationPickerModal.tsx
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_leaflet_src = /* @__PURE__ */ __toESM(require_leaflet_src());
var import_jsx_runtime = require_jsx_runtime();
var FALLBACK_VIEW = [-25.5, 28.5];
var LocationPickerModal = ({ isOpen, onClose, onSelectLocation, initialAddress, initialCoords }) => {
	const mapRef = (0, import_react.useRef)(null);
	const markerRef = (0, import_react.useRef)(null);
	const mapContainerRef = (0, import_react.useRef)(null);
	const hasInitial = isValidCoordinatePair(initialCoords?.lat, initialCoords?.lng);
	const [selectedCoords, setSelectedCoords] = (0, import_react.useState)(hasInitial ? {
		lat: initialCoords.lat,
		lng: initialCoords.lng
	} : null);
	const [addressPreview, setAddressPreview] = (0, import_react.useState)(hasInitial && initialAddress ? initialAddress : "Detecting your real GPS location...");
	const [isResolving, setIsResolving] = (0, import_react.useState)(false);
	const [searchInput, setSearchInput] = (0, import_react.useState)("");
	const [isSearching, setIsSearching] = (0, import_react.useState)(false);
	const [isMapReady, setIsMapReady] = (0, import_react.useState)(false);
	const handleSearchAddress = async (queryStr) => {
		if (!queryStr || queryStr.trim().length < 2) return;
		setIsSearching(true);
		try {
			const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(queryStr + ", South Africa")}&limit=1`, { headers: { Accept: "application/json" } });
			if (res.ok) {
				const list = await res.json();
				if (list && list[0]) {
					const lat = parseFloat(list[0].lat);
					const lon = parseFloat(list[0].lon);
					setSelectedCoords({
						lat,
						lng: lon
					});
					if (mapRef.current) mapRef.current.setView([lat, lon], 16);
					const cleanName = list[0].display_name.split(",").slice(0, 3).join(",").trim();
					setAddressPreview(`${cleanName} (${lat.toFixed(4)}, ${lon.toFixed(4)})`);
				}
			}
		} catch (_) {}
		setIsSearching(false);
	};
	const resolveAddressFromCoords = async (lat, lng) => {
		setIsResolving(true);
		try {
			const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`, { headers: { Accept: "application/json" } });
			if (res.ok) {
				const data = await res.json();
				if (data && data.display_name) {
					const parts = data.display_name.split(",").slice(0, 3).join(",").trim();
					setAddressPreview(`${parts} (${lat.toFixed(4)}, ${lng.toFixed(4)})`);
					setIsResolving(false);
					return;
				}
			}
		} catch (_) {}
		setAddressPreview(`GPS Location (${lat.toFixed(5)}, ${lng.toFixed(5)})`);
		setIsResolving(false);
	};
	(0, import_react.useEffect)(() => {
		if (!isOpen) {
			setIsMapReady(false);
			return;
		}
		const timer = setTimeout(() => {
			if (mapContainerRef.current && !mapRef.current) {
				const validInit = isValidCoordinatePair(initialCoords?.lat, initialCoords?.lng);
				const startCenter = validInit ? [initialCoords.lat, initialCoords.lng] : FALLBACK_VIEW;
				if (validInit) {
					setSelectedCoords({
						lat: initialCoords.lat,
						lng: initialCoords.lng
					});
					if (initialAddress) setAddressPreview(initialAddress);
					else resolveAddressFromCoords(initialCoords.lat, initialCoords.lng);
				} else {
					setSelectedCoords(null);
					setAddressPreview("Detecting your real GPS location...");
				}
				const map = import_leaflet_src.default.map(mapContainerRef.current, {
					center: startCenter,
					zoom: validInit ? 17 : 5,
					zoomControl: true
				});
				import_leaflet_src.default.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
					maxZoom: 19,
					attribution: "© OpenStreetMap"
				}).addTo(map);
				mapRef.current = map;
				setIsMapReady(true);
				map.on("click", (e) => {
					setSelectedCoords({
						lat: e.latlng.lat,
						lng: e.latlng.lng
					});
					resolveAddressFromCoords(e.latlng.lat, e.latlng.lng);
				});
				if (!validInit) handleLocateMe();
			}
		}, 100);
		return () => {
			clearTimeout(timer);
			stopPickerWatch();
			if (mapRef.current) {
				mapRef.current.remove();
				mapRef.current = null;
				markerRef.current = null;
			}
			setIsMapReady(false);
		};
	}, [isOpen]);
	(0, import_react.useEffect)(() => {
		const map = mapRef.current;
		if (!isOpen || !isMapReady || !map) return;
		if (!selectedCoords || !isValidCoordinatePair(selectedCoords.lat, selectedCoords.lng)) {
			if (markerRef.current) {
				markerRef.current.remove();
				markerRef.current = null;
			}
			return;
		}
		if (!markerRef.current) {
			const pinIcon = import_leaflet_src.default.divIcon({
				className: "ub-map-pin",
				html: `<div style="background-color: #D32F2F; color: white; width: 38px; height: 38px; border-radius: 50%; display: flex; align-items: center; justify-content: center; box-shadow: 0 6px 14px rgba(211,47,47,0.45); border: 3px solid white; font-size: 18px; transform: translate(-50%, -50%); cursor: grab;">📍</div>`,
				iconSize: [38, 38],
				iconAnchor: [19, 19]
			});
			const marker = import_leaflet_src.default.marker([selectedCoords.lat, selectedCoords.lng], {
				draggable: true,
				icon: pinIcon
			}).addTo(map);
			marker.on("dragend", (e) => {
				const latlng = e.target.getLatLng();
				setSelectedCoords({
					lat: latlng.lat,
					lng: latlng.lng
				});
				resolveAddressFromCoords(latlng.lat, latlng.lng);
			});
			markerRef.current = marker;
			map.setView([selectedCoords.lat, selectedCoords.lng], 17);
		} else markerRef.current.setLatLng([selectedCoords.lat, selectedCoords.lng]);
	}, [
		isOpen,
		isMapReady,
		selectedCoords
	]);
	const watchIdRef = (0, import_react.useRef)(null);
	const locateTimerRef = (0, import_react.useRef)(null);
	const stopPickerWatch = () => {
		if (watchIdRef.current !== null && typeof navigator !== "undefined" && navigator.geolocation) {
			navigator.geolocation.clearWatch(watchIdRef.current);
			watchIdRef.current = null;
		}
		if (locateTimerRef.current) {
			clearTimeout(locateTimerRef.current);
			locateTimerRef.current = null;
		}
	};
	const handleLocateMe = async () => {
		stopPickerWatch();
		setIsResolving(true);
		const perm = await ensureLocationPermission();
		if (!perm.granted) {
			setAddressPreview(perm.message || "📍 Allow PRECISE location + Turn on Location");
			setIsResolving(false);
			return;
		}
		if (typeof navigator === "undefined" || !navigator.geolocation) {
			setAddressPreview("GPS is not supported on this device/browser");
			setIsResolving(false);
			return;
		}
		setAddressPreview("Locking exact GPS coordinates...");
		let bestFix = null;
		const commitFix = (lat, lng, acc) => {
			stopPickerWatch();
			setSelectedCoords({
				lat,
				lng
			});
			if (mapRef.current && markerRef.current) {
				mapRef.current.setView([lat, lng], 18);
				markerRef.current.setLatLng([lat, lng]);
			}
			window.currentDeliveryLat = lat;
			window.currentDeliveryLng = lng;
			setAddressPreview(`✅ GPS Locked (±${Math.round(acc)}m)`);
			resolveAddressFromCoords(lat, lng);
			try {
				setDoc(doc(db, "customer_locations", "latest"), {
					lat,
					lng,
					accuracy: acc,
					source: "exact_free_gps",
					updatedAt: Date.now()
				}, { merge: true });
			} catch (_) {}
		};
		locateTimerRef.current = setTimeout(() => {
			if (bestFix) commitFix(bestFix.lat, bestFix.lng, bestFix.acc);
			else {
				stopPickerWatch();
				setIsResolving(false);
				setAddressPreview("Tap map to drop pin or step outside for GPS");
			}
		}, 1e4);
		watchIdRef.current = navigator.geolocation.watchPosition((position) => {
			const lat = position.coords.latitude;
			const lng = position.coords.longitude;
			const acc = position.coords.accuracy;
			if (isBannedLocation(lat, lng)) {
				stopPickerWatch();
				setAddressPreview("❌ Fake location blocked - Go OUTSIDE for real GPS");
				setIsResolving(false);
				return;
			}
			if (!bestFix || acc < bestFix.acc) {
				bestFix = {
					lat,
					lng,
					acc
				};
				setSelectedCoords({
					lat,
					lng
				});
				if (mapRef.current && markerRef.current) {
					mapRef.current.setView([lat, lng], 17);
					markerRef.current.setLatLng([lat, lng]);
				}
			}
			if (acc <= 25) commitFix(lat, lng, acc);
		}, (error) => {
			stopPickerWatch();
			const friendlyMsg = formatGeolocationError(error);
			console.warn("Geolocation notice:", friendlyMsg);
			setAddressPreview("📍 Allow PRECISE location + Turn on Location + Go outside");
			setIsResolving(false);
		}, {
			enableHighAccuracy: true,
			maximumAge: 0,
			timeout: 25e3
		});
	};
	const handleConfirm = () => {
		if (!selectedCoords) return;
		onSelectLocation(addressPreview, selectedCoords);
		onClose();
	};
	if (!isOpen) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-60 flex items-center justify-center bg-black/80 backdrop-blur-sm p-3 animate-in fade-in duration-200",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-md bg-white text-gray-900 rounded-3xl overflow-hidden shadow-2xl flex flex-col h-[85vh] border border-gray-200 relative",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-[#0D47A1] text-white p-3.5 flex items-center justify-between shrink-0 shadow-md",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Compass, { className: "w-4 h-4 text-white" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-sm font-black tracking-tight leading-tight",
							children: "Pick Delivery Location"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[10px] text-blue-100",
							children: "Tap anywhere on map or drag pin"
						})] })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onClose,
						className: "w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer transition",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-2.5 bg-gray-100 border-b border-gray-200 space-y-2 shrink-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							id: "addressInput",
							type: "text",
							value: searchInput,
							onChange: (e) => setSearchInput(e.target.value),
							onKeyDown: (e) => {
								if (e.key === "Enter") {
									e.preventDefault();
									handleSearchAddress(searchInput);
								}
							},
							placeholder: "Enter or search street address...",
							className: "w-full bg-white border-2 border-gray-300 focus:border-[#0D47A1] rounded-xl px-3.5 py-2 text-xs font-bold text-gray-900 focus:outline-none shadow-xs"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => handleSearchAddress(searchInput),
							disabled: isSearching,
							className: "absolute right-1.5 top-1.5 bottom-1.5 px-3 bg-[#0D47A1] hover:bg-blue-900 text-white rounded-lg text-[10px] font-black cursor-pointer transition disabled:opacity-50",
							children: isSearching ? "Searching..." : "Search"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: handleLocateMe,
						className: "w-full py-2.5 px-3 bg-black hover:bg-gray-900 active:scale-98 text-white font-black text-xs rounded-xl shadow-md transition flex items-center justify-center gap-2 cursor-pointer border border-gray-800",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Navigation, { className: "w-4 h-4 text-emerald-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "📍 Use My Current Location (REAL GPS)" })]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					ref: mapContainerRef,
					className: "flex-1 w-full bg-gray-100 relative"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-3.5 bg-white border-t border-gray-200 shrink-0 space-y-2.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-gray-50 border border-gray-200 rounded-xl p-2.5 flex items-start gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "w-4 h-4 text-[#D32F2F] shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex-1 min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[10px] font-bold uppercase text-gray-500 tracking-wider block",
								children: "Selected Drop-off Location"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-black text-gray-900 truncate",
								children: isResolving ? "Resolving street name..." : addressPreview
							})]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						disabled: !selectedCoords,
						onClick: handleConfirm,
						className: "w-full py-3 bg-[#D32F2F] hover:bg-red-700 active:scale-98 disabled:opacity-50 text-white font-black text-xs rounded-xl shadow-md transition flex items-center justify-center gap-1.5 cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: selectedCoords ? "Confirm Delivery Location" : "Waiting for GPS / Tap Map..." })]
					})]
				})
			]
		})
	});
};
// src/components/mall/StoreCartDrawer.tsx
var StoreCartDrawer = ({ storeId, storeName, storeLocation, storeOwnerId, isOpen, onClose, onOrderCreated }) => {
	const { stores, carts, removeFromCart, updateCartQuantity, updateCartItemRemovedIngredients, clearCart, getCartSummary, createMallOrder, currentUser, currentWalletBalance, setActiveModal, checkIsStoreOnline, deliveryPricing } = useApp();
	const isStoreOnline = checkIsStoreOnline(storeId);
	const cartSummary = getCartSummary(storeId);
	const items = cartSummary.items;
	const [expandedCustomizerId, setExpandedCustomizerId] = (0, import_react.useState)(null);
	const customizableItems = items.filter((item) => item.ingredients && item.ingredients.length > 0 || item.allowIngredientRemoval);
	const [customerPhone, setCustomerPhone] = (0, import_react.useState)(() => {
		return currentUser?.phone || localStorage.getItem("ub_checkout_phone") || "";
	});
	const [customerName, setCustomerName] = (0, import_react.useState)(() => {
		return currentUser?.name || currentUser?.fullName || "";
	});
	const [collectionDateType, setCollectionDateType] = (0, import_react.useState)("Today");
	const [scheduledDate, setScheduledDate] = (0, import_react.useState)(() => {
		const tomorrow = /* @__PURE__ */ new Date();
		tomorrow.setDate(tomorrow.getDate() + 1);
		return tomorrow.toISOString().split("T")[0];
	});
	const [checkoutType, setCheckoutType] = (0, import_react.useState)("COLLECTION");
	const [deliveryType, setDeliveryType] = (0, import_react.useState)("on_road");
	const [deliveryAddress, setDeliveryAddress] = (0, import_react.useState)(() => {
		try {
			return localStorage.getItem("ub_customer_delivery_address") || "";
		} catch {
			return "";
		}
	});
	const [deliveryCoords, setDeliveryCoords] = (0, import_react.useState)(() => {
		try {
			const saved = localStorage.getItem("ub_customer_delivery_coords");
			if (saved) {
				const parsed = JSON.parse(saved);
				if (isValidCoordinatePair(parsed?.lat, parsed?.lng)) return {
					lat: parsed.lat,
					lng: parsed.lng,
					accuracy: typeof parsed.accuracy === "number" ? parsed.accuracy : void 0
				};
			}
		} catch {}
		return null;
	});
	const [deliveryPhone, setDeliveryPhone] = (0, import_react.useState)(() => {
		return currentUser?.phone || localStorage.getItem("ub_checkout_phone") || "";
	});
	const [paymentMethod, setPaymentMethod] = (0, import_react.useState)("PayAt");
	const [useWalletBalance, setUseWalletBalance] = (0, import_react.useState)(true);
	const [isSubmitting, setIsSubmitting] = (0, import_react.useState)(false);
	const [errorMessage, setErrorMessage] = (0, import_react.useState)(null);
	const [payAtResult, setPayAtResult] = (0, import_react.useState)(null);
	const payAtFinalizedRef = import_react.useRef(false);
	const payAtCreatedOrderRef = import_react.useRef(null);
	const [isDetectingLocation, setIsDetectingLocation] = (0, import_react.useState)(false);
	const [locationStatusMsg, setLocationStatusMsg] = (0, import_react.useState)(null);
	const [isMapPickerOpen, setIsMapPickerOpen] = (0, import_react.useState)(false);
	const cartWatchIdRef = import_react.useRef(null);
	const cartGpsTimerRef = import_react.useRef(null);
	const stopCartWatch = () => {
		if (cartWatchIdRef.current !== null && typeof navigator !== "undefined" && navigator.geolocation) {
			navigator.geolocation.clearWatch(cartWatchIdRef.current);
			cartWatchIdRef.current = null;
		}
		if (cartGpsTimerRef.current) {
			clearTimeout(cartGpsTimerRef.current);
			cartGpsTimerRef.current = null;
		}
	};
	import_react.useEffect(() => {
		return () => stopCartWatch();
	}, []);
	const persistCustomerLocation = (coords, addressLabel) => {
		setDeliveryCoords(coords);
		window.currentDeliveryLat = coords.lat;
		window.currentDeliveryLng = coords.lng;
		try {
			localStorage.setItem("ub_customer_delivery_coords", JSON.stringify(coords));
			if (addressLabel) localStorage.setItem("ub_customer_delivery_address", addressLabel);
		} catch {}
		const locDocId = currentUser?.id && currentUser.id !== "guest_user" ? currentUser.id : "latest";
		try {
			setDoc(doc(db, "customer_locations", locDocId), {
				userId: currentUser?.id || "guest",
				lat: coords.lat,
				lng: coords.lng,
				accuracy: coords.accuracy ?? null,
				address: addressLabel || deliveryAddress || "",
				source: "customer_gps_lock",
				updatedAt: Date.now()
			}, { merge: true }).catch(() => {});
		} catch {}
	};
	const handleUseCurrentLocation = async () => {
		stopCartWatch();
		setIsDetectingLocation(true);
		setLocationStatusMsg("Checking location permission...");
		const perm = await ensureLocationPermission();
		if (!perm.granted) {
			setLocationStatusMsg(perm.message || "Please allow Location permission in device settings.");
			setIsDetectingLocation(false);
			return;
		}
		if (typeof navigator === "undefined" || !navigator.geolocation) {
			setLocationStatusMsg("GPS is not supported on this device/browser");
			setIsDetectingLocation(false);
			return;
		}
		setLocationStatusMsg("Locking your exact GPS location... stay still a few seconds.");
		let bestFix = null;
		const finalizeCustomerFix = async (lat, lng, acc) => {
			stopCartWatch();
			let realAddress = `GPS Pin (${lat.toFixed(5)}, ${lng.toFixed(5)})`;
			try {
				const revRes = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`, { headers: { Accept: "application/json" } });
				if (revRes.ok) {
					const revData = await revRes.json();
					if (revData && revData.display_name) {
						const cleanParts = revData.display_name.split(",").slice(0, 3).join(",").trim();
						if (cleanParts) realAddress = `${cleanParts} (${lat.toFixed(5)}, ${lng.toFixed(5)})`;
					}
				}
			} catch {}
			setDeliveryAddress(realAddress);
			persistCustomerLocation({
				lat,
				lng,
				accuracy: acc
			}, realAddress);
			setLocationStatusMsg(`✅ Location locked & kept (±${Math.round(acc)}m)`);
			setIsDetectingLocation(false);
		};
		cartGpsTimerRef.current = setTimeout(() => {
			if (bestFix && bestFix.accuracy <= 200) finalizeCustomerFix(bestFix.lat, bestFix.lng, bestFix.accuracy);
			else if (bestFix) finalizeCustomerFix(bestFix.lat, bestFix.lng, bestFix.accuracy);
			else {
				stopCartWatch();
				setIsDetectingLocation(false);
				setLocationStatusMsg("GPS signal slow — tap \"Pick on Map\" or step outside and retry.");
			}
		}, 1e4);
		cartWatchIdRef.current = navigator.geolocation.watchPosition(async (pos) => {
			const lat = pos.coords.latitude;
			const lng = pos.coords.longitude;
			const acc = pos.coords.accuracy;
			if (isBannedLocation(lat, lng)) {
				stopCartWatch();
				setLocationStatusMsg("❌ Fake location blocked - Go OUTSIDE for real GPS");
				setIsDetectingLocation(false);
				return;
			}
			if (!bestFix || acc < bestFix.accuracy) bestFix = {
				lat,
				lng,
				accuracy: acc
			};
			setLocationStatusMsg(`Refining GPS accuracy: ±${Math.round(acc)}m...`);
			if (acc <= 25) await finalizeCustomerFix(lat, lng, acc);
		}, async (err) => {
			stopCartWatch();
			const friendlyMsg = formatGeolocationError(err);
			console.warn("GPS notice on checkout:", friendlyMsg);
			setLocationStatusMsg(`📍 GPS unavailable (${friendlyMsg}). Tap "Pick on Map" or retry outside.`);
			setIsMapPickerOpen(true);
			setIsDetectingLocation(false);
		}, {
			enableHighAccuracy: true,
			maximumAge: 0,
			timeout: 25e3
		});
	};
	if (!isOpen) return null;
	const currentStore = stores.find((s) => s.id === storeId);
	const storeDeliveryPrices = resolveStoreDeliveryPricing(currentStore, deliveryPricing);
	const selectedDeliveryMeta = DELIVERY_OPTION_META[deliveryType];
	const selectedDeliveryPrice = storeDeliveryPrices[selectedDeliveryMeta.key];
	const totalQuantity = cartSummary.totalQuantity;
	const subtotal = cartSummary.subtotal;
	const deliveryFee = checkoutType === "DELIVERY" ? selectedDeliveryPrice : 0;
	const platformFee = cartSummary.platformFee;
	const total = cartSummary.total + deliveryFee;
	const walletDeduction = useWalletBalance && paymentMethod !== "Wallet" ? Math.min(currentWalletBalance, total) : paymentMethod === "Wallet" ? Math.min(currentWalletBalance, total) : 0;
	const externalAmount = paymentMethod === "Wallet" ? 0 : Math.max(0, total - walletDeduction);
	const getRealLocationForOrder = async () => {
		if (!(await ensureLocationPermission()).granted) return null;
		return new Promise((resolve) => {
			if (typeof navigator === "undefined" || !navigator.geolocation) return resolve(null);
			navigator.geolocation.getCurrentPosition((pos) => {
				const lat = pos.coords.latitude;
				const lng = pos.coords.longitude;
				const accuracy = pos.coords.accuracy;
				if (isBannedLocation(lat, lng)) return resolve(null);
				resolve({
					lat,
					lng,
					accuracy,
					address: document.getElementById("addressInput")?.value || deliveryAddress
				});
			}, (err) => {
				console.warn("GPS checkout status:", formatGeolocationError(err));
				resolve(null);
			}, {
				enableHighAccuracy: true,
				timeout: 2e4,
				maximumAge: 0
			});
		});
	};
	const handleCheckout = async (e) => {
		e.preventDefault();
		setErrorMessage(null);
		if (!isStoreOnline) {
			setErrorMessage(`Cannot place order: No staff or owner phone from "${storeName}" is currently online to see your order. Sales are paused until staff are online.`);
			return;
		}
		const cleanPhone = (checkoutType === "COLLECTION" ? customerPhone : deliveryPhone).trim();
		if (!cleanPhone || cleanPhone.replace(/[^0-9]/g, "").length < 7) {
			setErrorMessage("Phone number is strictly required for order verification.");
			return;
		}
		if (checkoutType === "DELIVERY" && (!deliveryAddress || deliveryAddress.length < 5)) {
			setErrorMessage("Delivery address is required for delivery orders.");
			return;
		}
		if (items.length === 0) {
			setErrorMessage("Your cart is empty.");
			return;
		}
		if (paymentMethod === "Wallet" && currentWalletBalance < total) {
			setErrorMessage(`Insufficient wallet balance (Need R${total.toFixed(2)}, available R${currentWalletBalance.toFixed(2)}). Top up your wallet or select Pay@ Gateway.`);
			return;
		}
		setIsSubmitting(true);
		try {
			localStorage.setItem("ub_checkout_phone", cleanPhone);
			const chosenDate = collectionDateType === "Today" ? "Today" : scheduledDate;
			let realLoc = null;
			if (checkoutType === "DELIVERY") {
				if (deliveryCoords && isValidCoordinatePair(deliveryCoords.lat, deliveryCoords.lng)) realLoc = {
					lat: deliveryCoords.lat,
					lng: deliveryCoords.lng,
					accuracy: deliveryCoords.accuracy,
					address: deliveryAddress
				};
				else {
					const parsedFromAddr = parseCoordsFromAddress(deliveryAddress);
					if (parsedFromAddr) realLoc = {
						lat: parsedFromAddr.lat,
						lng: parsedFromAddr.lng,
						address: deliveryAddress
					};
					else try {
						const fresh = await getRealLocationForOrder();
						if (fresh && isValidCoordinatePair(fresh.lat, fresh.lng)) {
							realLoc = fresh;
							persistCustomerLocation({
								lat: fresh.lat,
								lng: fresh.lng,
								accuracy: fresh.accuracy
							}, deliveryAddress);
						}
					} catch (_) {}
				}
				if (!realLoc || !isValidCoordinatePair(realLoc.lat, realLoc.lng)) {
					setErrorMessage("Please tap \"Use Current Location\" or \"Pick on Map\" so your exact GPS coordinates are saved for the driver.");
					setIsSubmitting(false);
					return;
				}
			}
			const hostStore = stores.find((s) => s.id === storeId);
			const validUserId = currentUser?.id && currentUser.id !== "guest_user" ? currentUser.id : void 0;
			const resolvedQrId = resolveCustomerQrId(validUserId, currentUser?.customerQrId) || void 0;
			const orderPayload = {
				storeId,
				storeName,
				storeLocation: storeLocation || hostStore?.location || "Universal Band Mall",
				storeOwnerId: storeOwnerId || hostStore?.ownerId,
				storeLat: isValidCoordinatePair(hostStore?.lat, hostStore?.lng) ? hostStore?.lat : void 0,
				storeLng: isValidCoordinatePair(hostStore?.lat, hostStore?.lng) ? hostStore?.lng : void 0,
				customerId: validUserId,
				customerQrId: resolvedQrId,
				customerPhone: cleanPhone,
				customerName: customerName.trim() || currentUser?.name || "Customer",
				collectionDate: chosenDate,
				walletDeduction,
				checkoutType,
				deliveryType: checkoutType === "DELIVERY" ? deliveryType : void 0,
				deliveryTypeLabel: checkoutType === "DELIVERY" ? selectedDeliveryMeta.label : void 0,
				deliveryAddress: checkoutType === "DELIVERY" ? realLoc?.address || deliveryAddress : void 0,
				deliveryPhone: checkoutType === "DELIVERY" ? deliveryPhone : void 0,
				deliveryFee,
				deliveryLat: realLoc?.lat,
				deliveryLng: realLoc?.lng,
				gpsAccuracy: realLoc?.accuracy
			};
			if (paymentMethod === "PayAt") {
				const payRands = externalAmount > 0 ? externalAmount : total;
				if (payRands < 5) {
					setErrorMessage(`Pay@ Gateway requires at least R5.00. Remaining total is R${payRands.toFixed(2)} — pay with Wristband Wallet for orders under R5.00.`);
					setIsSubmitting(false);
					return;
				}
				const orderNumber = `STORE-${Date.now().toString().slice(-8)}`;
				const originBase = typeof window !== "undefined" && window.location?.origin && /^https:\/\/.+/i.test(window.location.origin) ? window.location.origin : "";
				const amountInCents = Math.round(payRands * 100);
				const successUrl = originBase ? `${originBase}/checkout/success?type=store_order&ref=${encodeURIComponent(orderNumber)}&amount=${amountInCents}` : void 0;
				const failureUrl = originBase ? `${originBase}/checkout/failed?type=store_order&ref=${encodeURIComponent(orderNumber)}&amount=${amountInCents}` : void 0;
				try {
					const res = await safeApiFetch("/api/create-payment", {
						method: "POST",
						headers: { "Content-Type": "application/json" },
						body: JSON.stringify({
							amount: payRands,
							amountInRands: payRands,
							userId: currentUser?.id && currentUser.id !== "guest_user" ? currentUser.id : void 0,
							orderId: orderNumber,
							orderNumber,
							description: `Store Order (${storeName})`,
							customerId: currentUser?.id && currentUser.id !== "guest_user" ? currentUser.id : void 0,
							customerName: orderPayload.customerName,
							customerPhone: cleanPhone,
							customerEmail: currentUser?.email || void 0,
							successUrl,
							failureUrl,
							cancelUrl: failureUrl ? `${failureUrl}&cancelled=1` : void 0
						})
					});
					const data = await res.json().catch(() => ({}));
					const checkoutUrl = String(data?.checkout_url || data?.paymentUrl || "");
					if (!res.ok || !data.success || !isSafeHttpsPaymentUrl(checkoutUrl)) throw new Error(data?.error || `Pay@ server returned HTTP ${res.status}`);
					const paymentKey = String(data.paymentKey || data.sessionId || "");
					const resolvedMode = data.environment === "staging" ? "sandbox" : "live";
					const resolvedRef = String(data.merchantReference || data.reference || orderNumber);
					try {
						localStorage.setItem("ub_pending_payat_order", JSON.stringify({
							orderType: "store_order",
							orderDocId: resolvedRef,
							orderNumber: resolvedRef,
							paymentKey,
							sessionId: paymentKey,
							accountNumber: data.accountNumber,
							expiresAt: data.expiresAt,
							totalRands: payRands,
							mode: resolvedMode,
							paymentUrl: checkoutUrl,
							orderPayload: {
								...orderPayload,
								items
							},
							timestamp: Date.now()
						}));
					} catch {}
					payAtFinalizedRef.current = false;
					payAtCreatedOrderRef.current = null;
					setPayAtResult({
						orderDocId: resolvedRef,
						orderNumber: resolvedRef,
						totalRands: payRands,
						paymentUrl: checkoutUrl,
						paymentKey,
						sessionId: paymentKey,
						attachToken: data.attachToken,
						accountNumber: data.accountNumber,
						expiresAt: data.expiresAt,
						mode: resolvedMode,
						orderPayload,
						items: [...items]
					});
				} catch (payErr) {
					setErrorMessage(payErr?.message || "Could not initialize Pay@ Gateway checkout.");
					setIsSubmitting(false);
					return;
				}
				return;
			}
			const res = await createMallOrder({
				storeId: orderPayload.storeId,
				storeName: orderPayload.storeName,
				storeLocation: orderPayload.storeLocation,
				storeOwnerId: orderPayload.storeOwnerId,
				storeLat: orderPayload.storeLat,
				storeLng: orderPayload.storeLng,
				customerPhone: orderPayload.customerPhone,
				customerName: orderPayload.customerName,
				collectionDate: orderPayload.collectionDate,
				paymentMethod: "wallet",
				walletAmountToDeduct: total,
				checkoutType: orderPayload.checkoutType,
				deliveryType: orderPayload.deliveryType,
				deliveryTypeLabel: orderPayload.deliveryTypeLabel,
				deliveryAddress: orderPayload.deliveryAddress,
				deliveryPhone: orderPayload.deliveryPhone,
				deliveryFee: orderPayload.deliveryFee,
				deliveryLat: orderPayload.deliveryLat,
				deliveryLng: orderPayload.deliveryLng,
				gpsAccuracy: orderPayload.gpsAccuracy
			});
			if (!res.success || !res.order) {
				setErrorMessage(res.error || "Failed to place order. Please try again.");
				setIsSubmitting(false);
				return;
			}
			onClose();
			if (onOrderCreated) onOrderCreated(res.order);
		} catch (err) {
			setErrorMessage(err?.message || "Error processing checkout.");
		} finally {
			setIsSubmitting(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "fixed inset-0 z-50 flex justify-end bg-black/80 backdrop-blur-sm animate-in fade-in duration-200",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "w-full max-w-md bg-white text-black h-full flex flex-col shadow-2xl overflow-hidden relative",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-[#0D47A1] text-white p-4 flex items-center justify-between shrink-0 shadow-md",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShoppingBag, { className: "w-5 h-5 text-white" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
								className: "text-base font-black tracking-tight leading-tight",
								children: [storeName, " Cart"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-[11px] text-blue-100 flex items-center gap-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Universal Band Mall" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "•" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
										totalQuantity,
										" ",
										totalQuantity === 1 ? "item" : "items"
									] })
								]
							})] })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: onClose,
							className: "w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition cursor-pointer",
							"aria-label": "Close cart",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex-1 overflow-y-auto p-4 space-y-4",
						children: items.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "h-64 flex flex-col items-center justify-center text-center p-6 text-gray-500 space-y-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "w-16 h-16 rounded-2xl bg-gray-100 flex items-center justify-center",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShoppingBag, { className: "w-8 h-8 text-gray-400" })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "text-sm font-bold text-gray-800",
									children: "Your store cart is empty"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-gray-500 mt-1",
									children: [
										"Add drinks or food items from ",
										storeName,
										" to get started."
									]
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: onClose,
									className: "mt-2 px-4 py-2 bg-[#0D47A1] text-white text-xs font-bold rounded-xl hover:bg-blue-900 transition cursor-pointer",
									children: "Browse Menu"
								})
							]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between text-xs font-black text-gray-700 px-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
										"ORDER ITEMS (",
										totalQuantity,
										")"
									] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => clearCart(storeId),
										className: "text-red-600 hover:text-red-700 font-bold text-[11px] cursor-pointer",
										children: "Clear All"
									})]
								}), items.map((item) => {
									const isCustomizable = item.ingredients && item.ingredients.length > 0 || item.allowIngredientRemoval;
									const itemIngs = item.ingredients && item.ingredients.length > 0 ? item.ingredients : [
										"rice",
										"chicken",
										"achaar",
										"salad"
									];
									const isItemExpanded = expandedCustomizerId === item.id;
									const removedList = item.removedIngredients || [];
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "bg-gray-50 rounded-2xl p-3 border border-gray-200/80 flex flex-col gap-2 shadow-xs transition",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-3",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
													src: item.image || "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=400&q=80",
													alt: item.name,
													className: "w-14 h-14 rounded-xl object-cover shrink-0 border border-gray-200"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex-1 min-w-0",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
															className: "text-xs font-black text-gray-900 truncate",
															children: item.name
														}),
														removedList.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
															className: "mt-0.5",
															children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																className: "inline-flex items-center gap-1 text-[10px] font-bold text-rose-700 bg-rose-50 border border-rose-200 px-1.5 py-0.5 rounded-md",
																children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["❌ No ", removedList.map((i) => i.charAt(0).toUpperCase() + i.slice(1)).join(", ")] })
															})
														}) : isCustomizable ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "text-[10px] text-gray-500 truncate mt-0.5",
															children: ["Standard: ", itemIngs.join(", ")]
														}) : null,
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "text-xs font-extrabold text-[#D32F2F] mt-0.5",
															children: ["R", item.price.toFixed(2)]
														})
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center gap-1.5 bg-white border border-gray-200 rounded-xl p-1 shadow-xs shrink-0",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
															type: "button",
															onClick: () => updateCartQuantity(storeId, item.id, item.quantity - 1),
															className: "w-6 h-6 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-700 font-bold cursor-pointer",
															children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Minus, { className: "w-3 h-3" })
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "w-6 text-center text-xs font-black text-gray-900",
															children: item.quantity
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
															type: "button",
															onClick: () => updateCartQuantity(storeId, item.id, item.quantity + 1),
															className: "w-6 h-6 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-700 font-bold cursor-pointer",
															children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-3 h-3" })
														})
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => removeFromCart(storeId, item.id),
													className: "text-gray-400 hover:text-red-600 p-1 cursor-pointer transition",
													title: "Remove item",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-4 h-4" })
												})
											]
										}), isCustomizable && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "pt-1.5 border-t border-gray-200/70",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												onClick: () => setExpandedCustomizerId(isItemExpanded ? null : item.id),
												className: `w-full py-1.5 px-2.5 rounded-xl border text-[11px] font-black flex items-center justify-between transition cursor-pointer ${removedList.length > 0 ? "bg-amber-100/80 border-amber-400 text-amber-950" : "bg-amber-50 hover:bg-amber-100 border-amber-300 text-amber-900"}`,
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "flex items-center gap-1.5 truncate",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Utensils, { className: "w-3.5 h-3.5 text-amber-600 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "truncate",
														children: removedList.length > 0 ? `Customized: No ${removedList.map((i) => i.charAt(0).toUpperCase() + i.slice(1)).join(", ")}` : "Press to see ingredients & cancel unwanted items"
													})]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[10px] bg-amber-200/90 text-amber-950 px-2 py-0.5 rounded-md font-black shrink-0 ml-1.5",
													children: isItemExpanded ? "Close ▲" : "Cancel Items ▼"
												})]
											}), isItemExpanded && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "mt-2 p-3 bg-white rounded-xl border-2 border-amber-400 shadow-sm space-y-2 animate-in fade-in duration-150",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex items-center justify-between",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-[11px] font-black uppercase text-amber-950 tracking-wider",
															children: "Tap any ingredient to cancel:"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-[9px] text-gray-500 font-bold",
															children: "Kitchen leaves out canceled items"
														})]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "flex flex-wrap gap-1.5",
														children: itemIngs.map((ing) => {
															const isCancelled = removedList.some((r) => r.toLowerCase() === ing.toLowerCase());
															return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
																type: "button",
																onClick: () => {
																	const nextRemoved = removedList.some((r) => r.toLowerCase() === ing.toLowerCase()) ? removedList.filter((r) => r.toLowerCase() !== ing.toLowerCase()) : [...removedList, ing];
																	updateCartItemRemovedIngredients(storeId, item.id, nextRemoved);
																},
																className: `py-1.5 px-2.5 rounded-xl text-xs font-black transition flex items-center gap-1.5 cursor-pointer select-none active:scale-95 ${isCancelled ? "bg-rose-100 hover:bg-rose-200 border-2 border-rose-500 text-rose-900 line-through" : "bg-emerald-50 hover:bg-emerald-100 border-2 border-emerald-400 text-emerald-900"}`,
																children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: ing.charAt(0).toUpperCase() + ing.slice(1) }), isCancelled ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																	className: "text-[9px] font-black bg-rose-600 text-white px-1.5 py-0.2 rounded no-underline",
																	children: "CANCELED"
																}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																	className: "text-[9px] font-black text-emerald-700",
																	children: "✓ Keep"
																})]
															}, ing);
														})
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "text-[10px] p-2 rounded-lg bg-gray-50 border border-gray-200",
														children: removedList.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "text-rose-700 font-black",
															children: [
																"🚫 Kitchen instruction: Do NOT include ",
																removedList.map((i) => i.charAt(0).toUpperCase() + i.slice(1)).join(", "),
																"."
															]
														}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "text-emerald-700 font-bold",
															children: [
																"✓ Full meal: All ingredients (",
																itemIngs.join(", "),
																") will be included."
															]
														})
													})
												]
											})]
										})]
									}, item.id);
								})]
							}),
							customizableItems.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-amber-50 rounded-2xl p-4 border-2 border-amber-300 shadow-sm space-y-2.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex items-center justify-between",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "w-8 h-8 rounded-xl bg-amber-400 text-black flex items-center justify-center font-black shadow-xs",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Utensils, { className: "w-4 h-4" })
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
											className: "text-xs font-black text-amber-950 uppercase tracking-wide",
											children: "Meal Ingredients Customization"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[11px] text-amber-800 font-medium",
											children: "Press any ingredient to cancel it from your meal before checking out:"
										})] })]
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "space-y-2 pt-1",
									children: customizableItems.map((cItem) => {
										const allIngs = cItem.ingredients && cItem.ingredients.length > 0 ? cItem.ingredients : [
											"rice",
											"chicken",
											"achaar",
											"salad"
										];
										const removed = cItem.removedIngredients || [];
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "bg-white rounded-xl p-3 border border-amber-200 space-y-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center justify-between",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-xs font-black text-gray-900",
													children: cItem.name
												}), removed.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "text-[10px] font-black text-rose-700 bg-rose-50 border border-rose-300 px-2 py-0.5 rounded-md",
													children: ["❌ CANCELED: ", removed.map((i) => i.charAt(0).toUpperCase() + i.slice(1)).join(", ")]
												}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-300 px-2 py-0.5 rounded-md",
													children: "✓ All standard ingredients"
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "flex flex-wrap gap-1.5",
												children: allIngs.map((ingredient) => {
													const isCancelled = removed.some((r) => r.toLowerCase() === ingredient.toLowerCase());
													return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
														type: "button",
														onClick: () => {
															const nextRemoved = removed.some((r) => r.toLowerCase() === ingredient.toLowerCase()) ? removed.filter((r) => r.toLowerCase() !== ingredient.toLowerCase()) : [...removed, ingredient];
															updateCartItemRemovedIngredients(storeId, cItem.id, nextRemoved);
														},
														className: `py-1.5 px-2.5 rounded-xl text-xs font-black transition flex items-center gap-1.5 cursor-pointer select-none active:scale-95 ${isCancelled ? "bg-rose-100 hover:bg-rose-200 border-2 border-rose-500 text-rose-900 line-through" : "bg-emerald-50 hover:bg-emerald-100 border-2 border-emerald-400 text-emerald-900"}`,
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: ingredient.charAt(0).toUpperCase() + ingredient.slice(1) }), isCancelled ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-[9px] font-black bg-rose-600 text-white px-1.5 py-0.2 rounded no-underline",
															children: "CANCELED"
														}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-[9px] font-black text-emerald-700",
															children: "✓ Keep"
														})]
													}, ingredient);
												})
											})]
										}, cItem.id);
									})
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-gray-50 rounded-2xl p-3.5 border border-gray-200 space-y-2.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-xs font-black text-gray-800",
									children: "Select Service Type"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-2 gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setCheckoutType("COLLECTION"),
										className: `py-2 px-3 rounded-xl text-xs font-black border transition cursor-pointer ${checkoutType === "COLLECTION" ? "bg-[#0D47A1] text-white border-[#0D47A1] shadow-md" : "bg-white text-gray-700 border-gray-200 hover:bg-gray-100"}`,
										children: "Collection"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setCheckoutType("DELIVERY"),
										className: `py-2 px-3 rounded-xl text-xs font-black border transition cursor-pointer ${checkoutType === "DELIVERY" ? "bg-[#0D47A1] text-white border-[#0D47A1] shadow-md" : "bg-white text-gray-700 border-gray-200 hover:bg-gray-100"}`,
										children: "Delivery"
									})]
								})]
							}),
							checkoutType === "COLLECTION" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-gray-50 rounded-2xl p-3.5 border border-gray-200 space-y-2.5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "text-xs font-black text-gray-800 flex items-center gap-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, { className: "w-3.5 h-3.5 text-[#0D47A1]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "When will you collect this order?" })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "grid grid-cols-2 gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => setCollectionDateType("Today"),
											className: `py-2 px-3 rounded-xl text-xs font-black border transition cursor-pointer flex flex-col items-center justify-center gap-0.5 ${collectionDateType === "Today" ? "bg-[#0D47A1] text-white border-[#0D47A1] shadow-md" : "bg-white text-gray-700 border-gray-200 hover:bg-gray-100"}`,
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Zap, { className: "w-3.5 h-3.5 text-yellow-300" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Collect Today" })]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[10px] font-normal opacity-90",
												children: "Store alerted immediately"
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => setCollectionDateType("Scheduled"),
											className: `py-2 px-3 rounded-xl text-xs font-black border transition cursor-pointer flex flex-col items-center justify-center gap-0.5 ${collectionDateType === "Scheduled" ? "bg-[#0D47A1] text-white border-[#0D47A1] shadow-md" : "bg-white text-gray-700 border-gray-200 hover:bg-gray-100"}`,
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, { className: "w-3.5 h-3.5 text-blue-300" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Schedule Date" })]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[10px] font-normal opacity-90",
												children: "Pick future date"
											})]
										})]
									}),
									collectionDateType === "Today" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "bg-emerald-50 border border-emerald-200 rounded-xl p-2.5 text-[11px] text-emerald-800 flex items-center gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-4 h-4 text-emerald-600 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Store Owner Notification:" }),
											" Because you are collecting ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "TODAY" }),
											", the vendor will receive an instant order notification with what you ordered!"
										] })]
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "pt-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "text-[11px] font-bold text-gray-600 block mb-1",
											children: "Select Collection Date:"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "date",
											value: scheduledDate,
											onChange: (e) => setScheduledDate(e.target.value),
											className: "w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs text-gray-900 font-bold focus:outline-none focus:border-[#0D47A1]"
										})]
									})
								]
							}),
							checkoutType === "DELIVERY" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-gray-50 rounded-2xl p-3.5 border border-gray-200 space-y-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
												className: "text-xs font-black text-gray-800 flex items-center gap-1.5",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Truck, { className: "w-3.5 h-3.5 text-[#0D47A1]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Choose Delivery Option *" })]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[10px] font-bold text-[#0D47A1]",
												children: "3 Options"
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "space-y-1.5",
											children: [
												{
													id: "on_road",
													icon: Truck,
													price: storeDeliveryPrices.onRoad,
													...DELIVERY_OPTION_META.on_road
												},
												{
													id: "house",
													icon: House,
													price: storeDeliveryPrices.house,
													...DELIVERY_OPTION_META.house
												},
												{
													id: "call_out",
													icon: PhoneCall,
													price: storeDeliveryPrices.callOut,
													...DELIVERY_OPTION_META.call_out
												}
											].map((opt) => {
												const Icon = opt.icon;
												const isSelected = deliveryType === opt.id;
												return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													onClick: () => setDeliveryType(opt.id),
													className: `w-full p-2.5 rounded-xl border-2 text-left transition flex items-center justify-between gap-2.5 cursor-pointer ${isSelected ? "bg-blue-50 border-[#0D47A1] shadow-sm" : "bg-white border-gray-200 hover:border-gray-300"}`,
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex items-center gap-2.5 min-w-0",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
															className: `w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${isSelected ? "bg-[#0D47A1] text-white" : "bg-gray-100 text-gray-600"}`,
															children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "w-4 h-4" })
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "min-w-0",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																className: "text-xs font-black text-gray-900 truncate",
																children: opt.label
															}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																className: "text-[10px] text-gray-500 leading-tight",
																children: opt.description
															})]
														})]
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: `text-xs font-black px-2.5 py-1 rounded-lg shrink-0 font-mono ${isSelected ? "bg-[#0D47A1] text-white" : "bg-gray-100 text-gray-900"}`,
														children: ["R", opt.price.toFixed(2)]
													})]
												}, opt.id);
											})
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between pt-1 border-t border-gray-200",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
											className: "text-xs font-black text-gray-800 flex items-center gap-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "w-3.5 h-3.5 text-[#D32F2F]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Delivery Drop-off Address" })]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: handleUseCurrentLocation,
												disabled: isDetectingLocation,
												className: "py-1 px-2 rounded-lg bg-blue-50 border border-blue-200 hover:bg-blue-100 text-[11px] font-bold text-[#0D47A1] flex items-center gap-1 cursor-pointer transition disabled:opacity-50",
												title: "Auto-detect current GPS location",
												children: isDetectingLocation ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-3 h-3 animate-spin text-[#0D47A1]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Locating..." })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Navigation, { className: "w-3 h-3 text-[#0D47A1]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Use Current Location" })] })
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												onClick: () => setIsMapPickerOpen(true),
												className: "py-1 px-2 rounded-lg bg-red-50 border border-red-200 hover:bg-red-100 text-[11px] font-bold text-[#D32F2F] flex items-center gap-1 cursor-pointer transition",
												title: "Open interactive map to tap location",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Compass, { className: "w-3 h-3 text-[#D32F2F]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Pick on Map" })]
											})]
										})]
									}),
									locationStatusMsg && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "bg-blue-50/90 border border-blue-300 text-blue-900 text-[11px] font-bold px-3 py-1.5 rounded-xl flex items-center gap-2 animate-in fade-in",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-3.5 h-3.5 text-[#0D47A1] shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "leading-snug",
											children: locationStatusMsg
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										required: true,
										value: deliveryAddress,
										onChange: (e) => setDeliveryAddress(e.target.value),
										placeholder: "Enter street address or tap Use Current Location",
										className: "w-full bg-white border-2 border-gray-300 focus:border-[#D32F2F] rounded-xl px-3.5 py-2.5 text-xs text-gray-900 font-bold transition shadow-xs"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "text-xs font-black text-gray-800 flex items-center justify-between mb-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "flex items-center gap-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Phone, { className: "w-3.5 h-3.5 text-[#D32F2F]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Delivery Recipient Phone" })]
										}), customerPhone && deliveryPhone !== customerPhone && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => setDeliveryPhone(customerPhone),
											className: "text-[10px] text-[#0D47A1] font-bold hover:underline cursor-pointer",
											children: [
												"Use my phone (",
												customerPhone,
												")"
											]
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "tel",
										required: true,
										value: deliveryPhone,
										onChange: (e) => setDeliveryPhone(e.target.value),
										placeholder: "e.g. 071 234 5678",
										className: "w-full bg-white border-2 border-gray-300 focus:border-[#D32F2F] rounded-xl px-3.5 py-2.5 text-xs text-gray-900 font-bold transition"
									})] })
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-gray-50 rounded-2xl p-3.5 border border-gray-200 space-y-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
											className: "text-xs font-black text-gray-800 flex items-center gap-1.5",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Phone, { className: "w-3.5 h-3.5 text-[#D32F2F]" }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Customer Phone Number" }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[#D32F2F] font-black",
													children: "* (Required)"
												})
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[10px] bg-red-100 text-[#D32F2F] font-black px-1.5 py-0.5 rounded",
											children: "MANDATORY"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "tel",
										required: true,
										value: customerPhone,
										onChange: (e) => setCustomerPhone(e.target.value),
										placeholder: "e.g. 071 234 5678 or +27712345678",
										className: "w-full bg-white border-2 border-gray-300 focus:border-[#D32F2F] focus:ring-1 focus:ring-[#D32F2F] rounded-xl px-3.5 py-2.5 text-xs text-gray-900 font-bold placeholder-gray-400 transition"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-[10px] text-gray-500 leading-relaxed",
										children: [
											"🔒 ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Parcel Security:" }),
											" Your phone number is registered with this order. You can scan your ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "QR code for free" }),
											" to collect",
											MALL_FEES.PHONE_LOOKUP_TOTAL > 0 ? `, or if you don't have your QR code, the vendor can look up your parcel using this phone number for an R${MALL_FEES.PHONE_LOOKUP_TOTAL.toFixed(2)} fee (R${MALL_FEES.PHONE_LOOKUP_STORE_SHARE} to store, R${MALL_FEES.PHONE_LOOKUP_PLATFORM_SHARE} to mall).` : ", or the vendor can look up your parcel using this phone number (R0.00 fee during testing)."
										]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-gray-50 rounded-2xl p-3.5 border border-gray-200 space-y-2.5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "text-xs font-black text-gray-800 flex items-center justify-between",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Checkout Payment Method" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[10px] text-[#0D47A1] font-bold",
											children: "MODE 1: DAILY STORE"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "grid grid-cols-2 gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => setPaymentMethod("PayAt"),
											className: `p-2.5 rounded-xl border text-left transition cursor-pointer flex items-center justify-between ${paymentMethod === "PayAt" ? "bg-[#0D47A1] text-white border-[#0D47A1] shadow-md" : "bg-white text-gray-800 border-gray-200 hover:bg-gray-100"}`,
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "text-[11px] font-black flex items-center gap-1.5",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-3.5 h-3.5 text-yellow-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Pay@ Gateway" })]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[9px] opacity-80 block mt-0.5",
												children: "Secure E-Pay Checkout"
											})] })
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => setPaymentMethod("Wallet"),
											className: `p-2.5 rounded-xl border text-left transition cursor-pointer flex flex-col justify-between ${paymentMethod === "Wallet" ? "bg-[#0D47A1] text-white border-[#0D47A1] shadow-md" : "bg-white text-gray-800 border-gray-200 hover:bg-gray-100"}`,
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "text-[11px] font-black flex items-center gap-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CreditCard, { className: "w-3.5 h-3.5 text-[#FACC15]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Wristband Wallet" })]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-[9px] opacity-80 mt-0.5",
												children: [
													"R",
													currentWalletBalance.toFixed(2),
													" available"
												]
											})]
										})]
									}),
									paymentMethod !== "Wallet" && currentWalletBalance > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "bg-blue-50 border border-blue-200 rounded-xl p-2.5 space-y-1 text-[11px]",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
											className: "flex items-center gap-2 font-black text-[#0D47A1] cursor-pointer",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "checkbox",
												checked: useWalletBalance,
												onChange: (e) => setUseWalletBalance(e.target.checked),
												className: "w-4 h-4 accent-[#0D47A1] rounded cursor-pointer"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
												"Use Wallet Balance + ",
												paymentMethod,
												" (Split Payment)"
											] })]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-[10px] text-gray-600 pl-6 leading-tight",
											children: [
												"Deducts ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: ["R", walletDeduction.toFixed(2)] }),
												" from your wallet balance and pays remaining ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: ["R", externalAmount.toFixed(2)] }),
												" via ",
												paymentMethod,
												"."
											]
										})]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-gray-50 rounded-2xl p-3.5 border border-gray-200 space-y-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xs font-black text-gray-800 uppercase tracking-wider",
										children: "Payment Breakdown"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-1.5 text-xs text-gray-600",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center justify-between",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
													"Items Subtotal (",
													totalQuantity,
													" items):"
												] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "font-bold text-gray-900",
													children: ["R", subtotal.toFixed(2)]
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center justify-between",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center gap-1",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Universal Band Mall Fee:" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-[10px] bg-blue-100 text-[#0D47A1] font-extrabold px-1.5 py-0.2 rounded",
														children: "R4 flat + R1/item"
													})]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "font-bold text-[#0D47A1]",
													children: ["R", platformFee.toFixed(2)]
												})]
											}),
											checkoutType === "DELIVERY" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center justify-between",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
													"Delivery Fee (",
													selectedDeliveryMeta.label,
													"):"
												] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "font-bold text-[#D32F2F]",
													children: ["R", deliveryFee.toFixed(2)]
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "border-t border-gray-200 pt-2 flex items-center justify-between text-xs font-bold text-gray-900",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Total Order Amount:" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "text-sm font-black text-[#D32F2F]",
													children: ["R", total.toFixed(2)]
												})]
											}),
											walletDeduction > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex justify-between text-emerald-700 font-bold text-xs",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Paid from Wristband Wallet:" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["-R", walletDeduction.toFixed(2)] })]
											}),
											externalAmount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex justify-between text-[#0D47A1] font-black text-xs border-t border-gray-200 pt-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
													"Paid via ",
													paymentMethod,
													":"
												] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["R", externalAmount.toFixed(2)] })]
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "pt-2 border-t border-gray-200 flex items-center justify-between text-xs",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-1.5",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CreditCard, { className: "w-3.5 h-3.5 text-gray-500" }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-gray-600",
													children: "Wallet Balance:"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "font-black text-emerald-700",
													children: ["R", currentWalletBalance.toFixed(2)]
												})
											]
										}), currentWalletBalance < total && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => {
												onClose();
												setActiveModal("wallet");
											},
											className: "text-[11px] font-black text-[#0D47A1] hover:underline cursor-pointer",
											children: "+ Top Up Wallet"
										})]
									})
								]
							}),
							errorMessage && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-start gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "w-4 h-4 text-red-500 shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "leading-snug",
									children: errorMessage
								})]
							})
						] })
					}),
					items.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-4 bg-gray-50 border-t border-gray-200 shrink-0 space-y-2",
						children: [!isStoreOnline && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-2.5 rounded-xl bg-red-100 border border-red-300 text-red-900 text-xs flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "w-4 h-4 text-red-600 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-[11px] font-bold leading-tight",
								children: [
									"No staff or store owner phone is online from ",
									storeName,
									". Orders cannot be placed at this time."
								]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							disabled: isSubmitting || !isStoreOnline,
							onClick: handleCheckout,
							className: `w-full py-3.5 px-4 rounded-2xl font-black text-xs sm:text-sm text-white shadow-lg flex items-center justify-center gap-2 transition active:scale-95 cursor-pointer ${!isStoreOnline ? "bg-gray-400 cursor-not-allowed opacity-80" : "bg-[#D32F2F] hover:bg-red-700"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CreditCard, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isSubmitting ? paymentMethod === "PayAt" ? "Creating secure payment..." : "Processing Order..." : !isStoreOnline ? "Sales Paused (Staff Phone Offline)" : walletDeduction > 0 && externalAmount > 0 ? `Pay R${total.toFixed(2)} (R${walletDeduction.toFixed(2)} Wallet + R${externalAmount.toFixed(2)} via ${paymentMethod})` : paymentMethod === "Wallet" ? `Pay R${total.toFixed(2)} with Wallet` : `Pay with Pay@ Gateway • R${total.toFixed(2)}` })]
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LocationPickerModal, {
				isOpen: isMapPickerOpen,
				onClose: () => setIsMapPickerOpen(false),
				initialAddress: deliveryAddress,
				initialCoords: deliveryCoords || void 0,
				onSelectLocation: (selectedAddress, coords) => {
					setDeliveryAddress(selectedAddress);
					if (coords && isValidCoordinatePair(coords.lat, coords.lng)) {
						persistCustomerLocation({
							lat: coords.lat,
							lng: coords.lng
						}, selectedAddress);
						setLocationStatusMsg(`📍 Map location saved (${coords.lat.toFixed(5)}, ${coords.lng.toFixed(5)})`);
					} else setLocationStatusMsg("📍 Delivery location confirmed on map!");
					setTimeout(() => setLocationStatusMsg(null), 4e3);
				}
			}),
			payAtResult && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PayAtWebViewModal, {
				isOpen: true,
				orderType: "store_order",
				orderDocId: payAtResult.orderDocId,
				orderNumber: payAtResult.orderNumber,
				totalRands: payAtResult.totalRands,
				paymentUrl: payAtResult.paymentUrl,
				paymentKey: payAtResult.paymentKey,
				sessionId: payAtResult.sessionId,
				attachToken: payAtResult.attachToken,
				accountNumber: payAtResult.accountNumber,
				expiresAt: payAtResult.expiresAt,
				mode: payAtResult.mode,
				eventTitle: storeName,
				ticketTier: `${(payAtResult.items || items).reduce((s, i) => s + (i.quantity || 1), 0)} item${(payAtResult.items || items).reduce((s, i) => s + (i.quantity || 1), 0) === 1 ? "" : "s"}`,
				attendeeName: payAtResult.orderPayload.customerName,
				paidItems: (payAtResult.items || items).map((ci) => ({
					name: ci.name,
					quantity: ci.quantity || 1,
					price: ci.price * (ci.quantity || 1),
					details: ci.removedIngredients?.length ? `No ${ci.removedIngredients.join(", ")}` : void 0
				})),
				successHeading: "Order Confirmed!",
				successActionLabel: "View Order Pass",
				onPaymentSuccess: async () => {
					if (payAtFinalizedRef.current) {
						if (payAtCreatedOrderRef.current) return {
							collectionCode: payAtCreatedOrderRef.current.collectionCode,
							orderNumber: payAtCreatedOrderRef.current.orderNumber,
							deliveryPin: payAtCreatedOrderRef.current.deliveryPin
						};
						return;
					}
					payAtFinalizedRef.current = true;
					const p = payAtResult.orderPayload;
					const orderItems = payAtResult.items && payAtResult.items.length > 0 ? payAtResult.items : items;
					const res = await createMallOrder({
						storeId: p.storeId,
						storeName: p.storeName,
						storeLocation: p.storeLocation,
						storeOwnerId: p.storeOwnerId,
						storeLat: p.storeLat,
						storeLng: p.storeLng,
						customerId: p.customerId,
						customerQrId: p.customerQrId,
						customerPhone: p.customerPhone,
						customerName: p.customerName,
						collectionDate: p.collectionDate,
						paymentMethod: "payat",
						walletAmountToDeduct: p.walletDeduction,
						customItems: orderItems.length > 0 ? orderItems : void 0,
						checkoutType: p.checkoutType,
						deliveryType: p.deliveryType,
						deliveryTypeLabel: p.deliveryTypeLabel,
						deliveryAddress: p.deliveryAddress,
						deliveryPhone: p.deliveryPhone,
						deliveryFee: p.deliveryFee,
						deliveryLat: p.deliveryLat,
						deliveryLng: p.deliveryLng,
						gpsAccuracy: p.gpsAccuracy
					});
					if (res.success && res.order) {
						try {
							localStorage.removeItem("ub_pending_payat_order");
						} catch {}
						payAtCreatedOrderRef.current = res.order;
						return {
							collectionCode: res.order.collectionCode,
							orderNumber: res.order.orderNumber,
							deliveryPin: res.order.deliveryPin
						};
					} else {
						payAtFinalizedRef.current = false;
						setErrorMessage(res.error || "Payment verified, but order creation failed.");
						setPayAtResult(null);
					}
				},
				onViewTicket: () => {
					const createdOrder = payAtCreatedOrderRef.current;
					setPayAtResult(null);
					onClose();
					if (createdOrder && onOrderCreated) onOrderCreated(createdOrder);
				},
				onClose: () => {
					const createdOrder = payAtCreatedOrderRef.current;
					setPayAtResult(null);
					if (createdOrder) {
						onClose();
						if (onOrderCreated) onOrderCreated(createdOrder);
					}
				}
			})
		]
	});
};
export { StoreCartDrawer as t };
