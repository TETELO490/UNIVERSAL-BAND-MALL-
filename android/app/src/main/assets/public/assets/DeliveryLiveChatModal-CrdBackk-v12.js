import { r as __toESM } from "./rolldown-runtime-SbdDWaPq-v12.js";
import { B as Phone, I as Radio, K as Navigation, Ot as Crosshair, Q as MapPin, X as MessageSquare, Y as Mic, _ as Trash2, b as Square, en as Bike, k as Send, n as X, rt as Lock, u as User, un as require_react } from "./vendor-icons-O6RP-fHD-v12.js";
import { t as require_jsx_runtime } from "./vendor-react-BIa8ob-y-v12.js";
import { Bt as formatGeolocationError, Ht as isBannedLocation, Qt as getDeliveryOptionLabel, Sn as onSnapshot, Ut as isValidCoordinatePair, Vt as haversineDistanceMeters, cn as db, n as useApp, nt as ensureMicrophonePermission, tt as ensureLocationPermission, un as doc, zt as formatDistance } from "./index-B7GAm4hK-v12.js";
import { t as require_leaflet_src } from "./vendor-leaflet-DqYIF0fl-v12.js";
// src/components/modals/DriverMapModal.tsx
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_leaflet_src = /* @__PURE__ */ __toESM(require_leaflet_src());
var import_jsx_runtime = require_jsx_runtime();
async function fetchOsrmRoute(from, to) {
	try {
		const url = `https://router.project-osrm.org/route/v1/driving/${from.lng},${from.lat};${to.lng},${to.lat}?overview=full&geometries=geojson`;
		const controller = new AbortController();
		const timer = setTimeout(() => controller.abort(), 5e3);
		const res = await fetch(url, { signal: controller.signal });
		clearTimeout(timer);
		if (!res.ok) return null;
		const coords = (await res.json())?.routes?.[0]?.geometry?.coordinates;
		if (!Array.isArray(coords) || coords.length < 2) return null;
		return coords.map((pt) => [pt[1], pt[0]]);
	} catch {
		return null;
	}
}
var DriverMapModal = ({ isOpen, onClose, orderId, orderNumber, orderStatus, storeLat, storeLng, customerLat, customerLng, driverLat, driverLng, storeLabel, customerLabel, viewerRole = "driver", driverName, driverPlate, driverPhone, driverLocationUpdatedAt, onDriverLocationUpdate, onOpenChat, unreadChatCount = 0 }) => {
	const isCustomerView = viewerRole === "customer";
	const mapContainerRef = (0, import_react.useRef)(null);
	const mapRef = (0, import_react.useRef)(null);
	const shopMarkerRef = (0, import_react.useRef)(null);
	const customerMarkerRef = (0, import_react.useRef)(null);
	const driverMarkerRef = (0, import_react.useRef)(null);
	const leg1LineRef = (0, import_react.useRef)(null);
	const leg2LineRef = (0, import_react.useRef)(null);
	const [isMapReady, setIsMapReady] = (0, import_react.useState)(false);
	const fittedStageRef = (0, import_react.useRef)("none");
	const latestWatchFixRef = (0, import_react.useRef)(null);
	const lastOsrmDriverOriginRef = (0, import_react.useRef)(null);
	const lastOsrmShopCustomerKeyRef = (0, import_react.useRef)("");
	const leg1RoadCoordsRef = (0, import_react.useRef)(null);
	const leg2RoadCoordsRef = (0, import_react.useRef)(null);
	const onDriverLocRef = (0, import_react.useRef)(onDriverLocationUpdate);
	onDriverLocRef.current = onDriverLocationUpdate;
	const hasValidStore = isValidCoordinatePair(storeLat, storeLng);
	const hasValidCustomer = isValidCoordinatePair(customerLat, customerLng);
	const [syncedOrderStatus, setSyncedOrderStatus] = (0, import_react.useState)(orderStatus);
	(0, import_react.useEffect)(() => {
		setSyncedOrderStatus(orderStatus);
	}, [orderStatus]);
	const effectiveStatus = syncedOrderStatus || orderStatus;
	const isPickedUpFromShop = effectiveStatus === "out_for_delivery" || effectiveStatus === "collected_by_driver";
	const [liveDriverCoords, setLiveDriverCoords] = (0, import_react.useState)(isValidCoordinatePair(driverLat, driverLng) ? {
		lat: driverLat,
		lng: driverLng
	} : null);
	const [geoStatus, setGeoStatus] = (0, import_react.useState)(isCustomerView ? "Connecting to driver live GPS..." : "Acquiring live GPS...");
	const [lastUpdatedTime, setLastUpdatedTime] = (0, import_react.useState)(driverLocationUpdatedAt ? new Date(driverLocationUpdatedAt).toLocaleTimeString([], {
		hour: "2-digit",
		minute: "2-digit",
		second: "2-digit"
	}) : "");
	const [followDriver, setFollowDriver] = (0, import_react.useState)(isCustomerView);
	(0, import_react.useEffect)(() => {
		if (isValidCoordinatePair(driverLat, driverLng)) {
			setLiveDriverCoords({
				lat: driverLat,
				lng: driverLng
			});
			if (isCustomerView) {
				setGeoStatus(driverName ? `${driverName} • Live GPS active` : "Driver live GPS active");
				if (driverLocationUpdatedAt) setLastUpdatedTime(new Date(driverLocationUpdatedAt).toLocaleTimeString([], {
					hour: "2-digit",
					minute: "2-digit",
					second: "2-digit"
				}));
			}
		} else if (isCustomerView) setGeoStatus(effectiveStatus === "driver_assigned" || isPickedUpFromShop ? "Waiting for driver GPS signal..." : "Tracking starts once a driver accepts your delivery");
	}, [
		driverLat,
		driverLng,
		driverLocationUpdatedAt,
		isCustomerView,
		driverName,
		effectiveStatus,
		isPickedUpFromShop
	]);
	(0, import_react.useEffect)(() => {
		if (!isOpen || !isCustomerView || !orderId) return;
		const unsub = onSnapshot(doc(db, "mall_orders", orderId), (snap) => {
			if (!snap.exists()) return;
			const data = snap.data();
			if (data?.status) setSyncedOrderStatus(data.status);
			if (isValidCoordinatePair(data?.driverLat, data?.driverLng)) {
				setLiveDriverCoords({
					lat: data.driverLat,
					lng: data.driverLng
				});
				setGeoStatus(data?.deliveryDriverName ? `${data.deliveryDriverName} • Live GPS active` : "Driver live GPS active");
				const ts = data?.driverLocationUpdatedAt || (/* @__PURE__ */ new Date()).toISOString();
				setLastUpdatedTime(new Date(ts).toLocaleTimeString([], {
					hour: "2-digit",
					minute: "2-digit",
					second: "2-digit"
				}));
			}
		}, () => {});
		return () => unsub();
	}, [
		isOpen,
		isCustomerView,
		orderId
	]);
	(0, import_react.useEffect)(() => {
		if (!isOpen || isCustomerView) return;
		let cancelled = false;
		let watchId = null;
		let intervalId = null;
		const applyDriverFix = (lat, lng, accuracy) => {
			if (cancelled || !isValidCoordinatePair(lat, lng)) return;
			const next = {
				lat,
				lng,
				accuracy
			};
			setLiveDriverCoords(next);
			setLastUpdatedTime((/* @__PURE__ */ new Date()).toLocaleTimeString([], {
				hour: "2-digit",
				minute: "2-digit",
				second: "2-digit"
			}));
			setGeoStatus(typeof accuracy === "number" ? `Live GPS (±${Math.round(accuracy)}m)` : "Live GPS active");
			onDriverLocRef.current?.(next);
		};
		const pollFreshPosition = () => {
			if (cancelled || typeof navigator === "undefined" || !navigator.geolocation) return;
			const recentWatch = latestWatchFixRef.current;
			if (recentWatch && Date.now() - recentWatch.ts < 4500) applyDriverFix(recentWatch.lat, recentWatch.lng, recentWatch.accuracy);
			navigator.geolocation.getCurrentPosition((pos) => {
				const lat = pos.coords.latitude;
				const lng = pos.coords.longitude;
				const acc = pos.coords.accuracy;
				if (isBannedLocation(lat, lng)) {
					if (!cancelled) setGeoStatus("Fake location blocked — step outside for real GPS");
					return;
				}
				latestWatchFixRef.current = {
					lat,
					lng,
					accuracy: acc,
					ts: Date.now()
				};
				applyDriverFix(lat, lng, acc);
			}, (err) => {
				if (!cancelled && !latestWatchFixRef.current) setGeoStatus(formatGeolocationError(err));
			}, {
				enableHighAccuracy: true,
				timeout: 4500,
				maximumAge: 0
			});
		};
		(async () => {
			const perm = await ensureLocationPermission();
			if (!perm.granted) {
				if (!cancelled) setGeoStatus(perm.message || "Location permission required for live tracking.");
				return;
			}
			if (cancelled || typeof navigator === "undefined" || !navigator.geolocation) {
				if (!cancelled) setGeoStatus("GPS is not supported on this device.");
				return;
			}
			watchId = navigator.geolocation.watchPosition((pos) => {
				const lat = pos.coords.latitude;
				const lng = pos.coords.longitude;
				const acc = pos.coords.accuracy;
				if (isBannedLocation(lat, lng)) return;
				const isFirstFix = !latestWatchFixRef.current;
				latestWatchFixRef.current = {
					lat,
					lng,
					accuracy: acc,
					ts: Date.now()
				};
				if (isFirstFix) applyDriverFix(lat, lng, acc);
			}, (err) => {
				if (!cancelled && !latestWatchFixRef.current) setGeoStatus(formatGeolocationError(err));
			}, {
				enableHighAccuracy: true,
				maximumAge: 0,
				timeout: 15e3
			});
			pollFreshPosition();
			intervalId = setInterval(() => {
				pollFreshPosition();
			}, 5e3);
		})();
		return () => {
			cancelled = true;
			if (watchId !== null && typeof navigator !== "undefined" && navigator.geolocation) navigator.geolocation.clearWatch(watchId);
			if (intervalId) clearInterval(intervalId);
		};
	}, [isOpen, isCustomerView]);
	const fitAllRoutePoints = (0, import_react.useCallback)(() => {
		const map = mapRef.current;
		if (!map) return;
		const pts = [];
		const hasDriver = Boolean(liveDriverCoords && isValidCoordinatePair(liveDriverCoords.lat, liveDriverCoords.lng));
		if (hasDriver && liveDriverCoords) pts.push([liveDriverCoords.lat, liveDriverCoords.lng]);
		if (hasValidStore) pts.push([storeLat, storeLng]);
		if (hasValidCustomer) pts.push([customerLat, customerLng]);
		if (pts.length >= 2) {
			map.fitBounds(import_leaflet_src.default.latLngBounds(pts), {
				padding: [46, 46],
				maxZoom: 17
			});
			fittedStageRef.current = hasDriver ? "full" : "endpoints";
		} else if (pts.length === 1) {
			map.setView(pts[0], 16);
			fittedStageRef.current = hasDriver ? "full" : "endpoints";
		}
	}, [
		liveDriverCoords,
		hasValidStore,
		hasValidCustomer,
		storeLat,
		storeLng,
		customerLat,
		customerLng
	]);
	const initialCenter = liveDriverCoords && isValidCoordinatePair(liveDriverCoords.lat, liveDriverCoords.lng) ? [liveDriverCoords.lat, liveDriverCoords.lng] : hasValidStore ? [storeLat, storeLng] : hasValidCustomer ? [customerLat, customerLng] : null;
	(0, import_react.useEffect)(() => {
		if (!isOpen) {
			fittedStageRef.current = "none";
			lastOsrmDriverOriginRef.current = null;
			lastOsrmShopCustomerKeyRef.current = "";
			leg1RoadCoordsRef.current = null;
			leg2RoadCoordsRef.current = null;
			setIsMapReady(false);
			return;
		}
		if (!initialCenter || mapRef.current || !mapContainerRef.current) return;
		const map = import_leaflet_src.default.map(mapContainerRef.current, {
			center: initialCenter,
			zoom: 15,
			zoomControl: true
		});
		import_leaflet_src.default.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
			maxZoom: 19,
			attribution: "&copy; OpenStreetMap"
		}).addTo(map);
		mapRef.current = map;
		setIsMapReady(true);
		setTimeout(() => {
			try {
				map.invalidateSize();
			} catch {}
		}, 120);
	}, [isOpen, Boolean(initialCenter)]);
	(0, import_react.useEffect)(() => {
		if (isOpen) return;
		if (mapRef.current) {
			mapRef.current.remove();
			mapRef.current = null;
		}
		shopMarkerRef.current = null;
		customerMarkerRef.current = null;
		driverMarkerRef.current = null;
		leg1LineRef.current = null;
		leg2LineRef.current = null;
		setIsMapReady(false);
	}, [isOpen]);
	(0, import_react.useEffect)(() => {
		return () => {
			if (mapRef.current) {
				mapRef.current.remove();
				mapRef.current = null;
			}
			shopMarkerRef.current = null;
			customerMarkerRef.current = null;
			driverMarkerRef.current = null;
			leg1LineRef.current = null;
			leg2LineRef.current = null;
		};
	}, []);
	(0, import_react.useEffect)(() => {
		const map = mapRef.current;
		if (!isOpen || !map) return;
		let cancelled = false;
		const shopPos = hasValidStore ? {
			lat: storeLat,
			lng: storeLng
		} : null;
		const customerPos = hasValidCustomer ? {
			lat: customerLat,
			lng: customerLng
		} : null;
		const driverPos = liveDriverCoords && isValidCoordinatePair(liveDriverCoords.lat, liveDriverCoords.lng) ? {
			lat: liveDriverCoords.lat,
			lng: liveDriverCoords.lng
		} : null;
		const buildSafePopupContent = (heading, labelText) => {
			const container = document.createElement("div");
			const strong = document.createElement("strong");
			strong.textContent = heading;
			container.appendChild(strong);
			container.appendChild(document.createElement("br"));
			container.appendChild(document.createTextNode(labelText));
			return container;
		};
		if (shopPos) {
			if (!shopMarkerRef.current) {
				const shopIcon = import_leaflet_src.default.divIcon({
					className: "shop-marker",
					html: `<div style="background-color:#D32F2F;color:white;width:36px;height:36px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:17px;border:3px solid white;box-shadow:0 4px 12px rgba(211,47,47,0.45);transform:translate(-50%,-50%);">🏪</div>`,
					iconSize: [36, 36],
					iconAnchor: [18, 18]
				});
				shopMarkerRef.current = import_leaflet_src.default.marker([shopPos.lat, shopPos.lng], { icon: shopIcon }).addTo(map).bindPopup(buildSafePopupContent("SHOP PICKUP", storeLabel || "Registered Shop"));
			} else shopMarkerRef.current.setLatLng([shopPos.lat, shopPos.lng]);
		}
		if (customerPos) {
			if (!customerMarkerRef.current) {
				const customerIcon = import_leaflet_src.default.divIcon({
					className: "customer-marker",
					html: `<div style="background-color:#10B981;color:white;width:36px;height:36px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:17px;border:3px solid white;box-shadow:0 4px 12px rgba(16,185,129,0.45);transform:translate(-50%,-50%);">🏠</div>`,
					iconSize: [36, 36],
					iconAnchor: [18, 18]
				});
				customerMarkerRef.current = import_leaflet_src.default.marker([customerPos.lat, customerPos.lng], { icon: customerIcon }).addTo(map).bindPopup(buildSafePopupContent("CUSTOMER DROP-OFF", customerLabel || "Customer Location"));
			} else customerMarkerRef.current.setLatLng([customerPos.lat, customerPos.lng]);
		}
		if (driverPos) {
			if (!driverMarkerRef.current) {
				const driverIcon = import_leaflet_src.default.divIcon({
					className: "driver-marker",
					html: `<div style="background-color:#0D47A1;color:white;width:40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:19px;border:3px solid #FACC15;box-shadow:0 0 0 6px rgba(13,71,161,0.22),0 6px 14px rgba(13,71,161,0.55);transform:translate(-50%,-50%);">🛵</div>`,
					iconSize: [40, 40],
					iconAnchor: [20, 20]
				});
				driverMarkerRef.current = import_leaflet_src.default.marker([driverPos.lat, driverPos.lng], {
					icon: driverIcon,
					zIndexOffset: 1e3
				}).addTo(map).bindPopup(isCustomerView ? buildSafePopupContent("DRIVER LIVE", driverName || "Assigned Courier") : buildSafePopupContent("YOU (DRIVER — LIVE)", driverName || "Courier"));
			} else driverMarkerRef.current.setLatLng([driverPos.lat, driverPos.lng]);
			if (followDriver) map.panTo([driverPos.lat, driverPos.lng], { animate: true });
		}
		const drawPolylines = () => {
			if (cancelled || !mapRef.current) return;
			const leg1Start = driverPos;
			const leg1End = isPickedUpFromShop ? customerPos : shopPos || customerPos;
			const leg2Start = shopPos;
			const leg2End = customerPos;
			if (leg1Start && leg1End) {
				const coords = leg1RoadCoordsRef.current ? [[leg1Start.lat, leg1Start.lng], ...leg1RoadCoordsRef.current.slice(1)] : [[leg1Start.lat, leg1Start.lng], [leg1End.lat, leg1End.lng]];
				const color = isPickedUpFromShop ? "#10B981" : "#0D47A1";
				if (!leg1LineRef.current) leg1LineRef.current = import_leaflet_src.default.polyline(coords, {
					color,
					weight: 5,
					opacity: .92
				}).addTo(mapRef.current);
				else {
					leg1LineRef.current.setLatLngs(coords);
					leg1LineRef.current.setStyle({
						color,
						weight: 5,
						opacity: .92,
						dashArray: void 0
					});
				}
			} else if (leg1LineRef.current) {
				leg1LineRef.current.remove();
				leg1LineRef.current = null;
			}
			if (leg2Start && leg2End) {
				const coords = leg2RoadCoordsRef.current || [[leg2Start.lat, leg2Start.lng], [leg2End.lat, leg2End.lng]];
				const color = isPickedUpFromShop ? "#64748B" : "#10B981";
				const weight = isPickedUpFromShop ? 3 : 4.5;
				const opacity = isPickedUpFromShop ? .5 : .9;
				const dashArray = isPickedUpFromShop ? "6, 8" : "10, 6";
				if (!leg2LineRef.current) leg2LineRef.current = import_leaflet_src.default.polyline(coords, {
					color,
					weight,
					opacity,
					dashArray
				}).addTo(mapRef.current);
				else {
					leg2LineRef.current.setLatLngs(coords);
					leg2LineRef.current.setStyle({
						color,
						weight,
						opacity,
						dashArray
					});
				}
			} else if (leg2LineRef.current) {
				leg2LineRef.current.remove();
				leg2LineRef.current = null;
			}
		};
		drawPolylines();
		if (driverPos && fittedStageRef.current !== "full") fitAllRoutePoints();
		else if (!driverPos && fittedStageRef.current === "none") fitAllRoutePoints();
		(async () => {
			const leg1Start = driverPos;
			const leg1End = isPickedUpFromShop ? customerPos : shopPos || customerPos;
			if (leg1Start && leg1End) {
				const prevOrigin = lastOsrmDriverOriginRef.current;
				const movedMeters = prevOrigin ? haversineDistanceMeters(prevOrigin, leg1Start) : Infinity;
				const ageMs = prevOrigin ? Date.now() - prevOrigin.ts : Infinity;
				if (movedMeters >= 25 || ageMs >= 15e3 || !leg1RoadCoordsRef.current) {
					lastOsrmDriverOriginRef.current = {
						lat: leg1Start.lat,
						lng: leg1Start.lng,
						ts: Date.now()
					};
					const roadPts = await fetchOsrmRoute(leg1Start, leg1End);
					if (!cancelled && roadPts) {
						leg1RoadCoordsRef.current = roadPts;
						drawPolylines();
					}
				}
			}
			if (shopPos && customerPos) {
				const key = `${shopPos.lat.toFixed(5)},${shopPos.lng.toFixed(5)}->${customerPos.lat.toFixed(5)},${customerPos.lng.toFixed(5)}`;
				if (lastOsrmShopCustomerKeyRef.current !== key || !leg2RoadCoordsRef.current) {
					lastOsrmShopCustomerKeyRef.current = key;
					const roadPts = await fetchOsrmRoute(shopPos, customerPos);
					if (!cancelled && roadPts) {
						leg2RoadCoordsRef.current = roadPts;
						drawPolylines();
					}
				}
			}
		})();
		return () => {
			cancelled = true;
		};
	}, [
		isOpen,
		isMapReady,
		liveDriverCoords,
		hasValidStore,
		hasValidCustomer,
		storeLat,
		storeLng,
		customerLat,
		customerLng,
		storeLabel,
		customerLabel,
		isPickedUpFromShop,
		followDriver,
		fitAllRoutePoints
	]);
	if (!isOpen) return null;
	const driverPoint = liveDriverCoords && isValidCoordinatePair(liveDriverCoords.lat, liveDriverCoords.lng) ? {
		lat: liveDriverCoords.lat,
		lng: liveDriverCoords.lng
	} : null;
	const shopPoint = hasValidStore ? {
		lat: storeLat,
		lng: storeLng
	} : null;
	const customerPoint = hasValidCustomer ? {
		lat: customerLat,
		lng: customerLng
	} : null;
	const distDriverToShop = driverPoint && shopPoint ? formatDistance(haversineDistanceMeters(driverPoint, shopPoint)) : "—";
	const distShopToCustomer = shopPoint && customerPoint ? formatDistance(haversineDistanceMeters(shopPoint, customerPoint)) : "—";
	const distDriverToCustomer = driverPoint && customerPoint ? formatDistance(haversineDistanceMeters(driverPoint, customerPoint)) : "—";
	const fullRouteMapsUrl = shopPoint && customerPoint ? `https://www.google.com/maps/dir/?api=1&${driverPoint ? `origin=${driverPoint.lat},${driverPoint.lng}&` : ""}waypoints=${shopPoint.lat},${shopPoint.lng}&destination=${customerPoint.lat},${customerPoint.lng}` : customerPoint ? `https://www.google.com/maps/dir/?api=1&destination=${customerPoint.lat},${customerPoint.lng}` : shopPoint ? `https://www.google.com/maps/dir/?api=1&destination=${shopPoint.lat},${shopPoint.lng}` : `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(customerLabel || storeLabel || "")}`;
	const storeMapsUrl = shopPoint ? `https://www.google.com/maps/dir/?api=1&destination=${shopPoint.lat},${shopPoint.lng}` : `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(storeLabel || "")}`;
	const customerMapsUrl = customerPoint ? `https://www.google.com/maps/dir/?api=1&destination=${customerPoint.lat},${customerPoint.lng}` : `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(customerLabel || "")}`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-3 sm:p-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-md bg-white text-black rounded-3xl overflow-hidden shadow-2xl flex flex-col h-[92vh] border border-gray-200",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-[#0D47A1] text-white px-4 py-3 flex items-center justify-between shrink-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-black text-sm",
							children: isCustomerView ? orderNumber ? `Live Driver • ${orderNumber}` : "Live Driver Tracker" : orderNumber ? `Route • ${orderNumber}` : "Live Delivery Route"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "bg-emerald-400 text-black text-[9px] font-black px-2 py-0.5 rounded-full flex items-center gap-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Radio, { className: "w-2.5 h-2.5 animate-pulse" }), isCustomerView ? "LIVE TRACK" : "5s LIVE GPS"]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[10px] text-blue-100 mt-0.5",
						children: isCustomerView ? isPickedUpFromShop ? `${driverName || "Your driver"} is on the way to you` : `${driverName || "Driver"} is heading to ${storeLabel || "the store"}` : isPickedUpFromShop ? "Active Leg: Driver 🛵 → Customer 🏠" : "Full Route: Driver 🛵 → Shop 🏪 → Customer 🏠"
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-1.5",
						children: [onOpenChat && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: onOpenChat,
							className: "relative px-2.5 py-1.5 rounded-full bg-[#FACC15] hover:bg-yellow-300 text-black font-black text-[10px] flex items-center gap-1 cursor-pointer shadow",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquare, { className: "w-3.5 h-3.5" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Chat / VN" }),
								unreadChatCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "px-1.5 py-0.2 rounded-full bg-[#D32F2F] text-white text-[9px] font-black",
									children: unreadChatCount
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: onClose,
							className: "p-1.5 rounded-full bg-white/10 hover:bg-white/20 transition cursor-pointer",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
						})]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-gray-900 text-white px-3.5 py-2 text-[11px] flex flex-wrap items-center justify-between gap-2 shrink-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-1.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-2 h-2 rounded-full bg-emerald-400 animate-ping" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-bold text-emerald-300",
								children: geoStatus
							}),
							lastUpdatedTime && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-[10px] text-gray-400 font-mono",
								children: [
									"(",
									lastUpdatedTime,
									")"
								]
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 font-bold text-[10px]",
						children: [!isPickedUpFromShop && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "bg-blue-600/40 border border-blue-400/40 px-2 py-0.5 rounded-md",
							children: ["🛵→🏪 ", distDriverToShop]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "bg-emerald-600/40 border border-emerald-400/40 px-2 py-0.5 rounded-md",
							children: isPickedUpFromShop ? `🛵→🏠 ${distDriverToCustomer}` : `🏪→🏠 ${distShopToCustomer}`
						})]
					})]
				}),
				(!hasValidStore || !hasValidCustomer) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "bg-amber-50 border-b border-amber-200 px-3.5 py-2 text-[11px] text-amber-900 font-bold shrink-0",
					children: !hasValidStore && !hasValidCustomer ? "⚠️ Shop and Customer GPS pins are missing on this order." : !hasValidStore ? "⚠️ Shop GPS pin not registered yet." : "⚠️ Customer GPS pin not saved on this order."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative flex-1 w-full bg-gray-100",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							ref: mapContainerRef,
							className: "w-full h-full"
						}),
						!initialCenter && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "absolute inset-0 z-[500] bg-gray-900/85 text-white flex flex-col items-center justify-center p-6 text-center space-y-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Radio, { className: "w-8 h-8 text-[#FACC15] animate-pulse" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm font-black",
									children: isCustomerView ? "Waiting for Driver Live Location..." : "Locking Your Real GPS Location..."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-gray-300 max-w-xs",
									children: geoStatus
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "absolute top-2.5 left-2.5 z-[400] bg-white/95 backdrop-blur-xs border border-gray-200 rounded-xl px-2.5 py-1.5 shadow-md text-[10px] font-bold space-y-0.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-1.5 text-[#0D47A1]",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "🛵" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isCustomerView ? `Driver: ${driverName || "Courier"}` : "You (Live every 5s)" })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-1.5 text-[#D32F2F]",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "🏪" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "truncate max-w-[140px]",
										children: ["Shop: ", storeLabel || "Pickup"]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-1.5 text-emerald-700",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "🏠" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "truncate max-w-[140px]",
										children: isCustomerView ? "Your Drop-off" : `Customer: ${customerLabel || "Drop-off"}`
									})]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "absolute bottom-3 right-3 z-[400] flex flex-col gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									setFollowDriver(false);
									fitAllRoutePoints();
								},
								className: "px-2.5 py-1.5 bg-white hover:bg-gray-50 text-gray-900 border border-gray-300 rounded-xl shadow-md text-[10px] font-black flex items-center gap-1 cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Crosshair, { className: "w-3.5 h-3.5 text-[#0D47A1]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Fit Full Route" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setFollowDriver((prev) => !prev),
								className: `px-2.5 py-1.5 border rounded-xl shadow-md text-[10px] font-black flex items-center gap-1 cursor-pointer ${followDriver ? "bg-[#0D47A1] text-white border-[#0D47A1]" : "bg-white text-gray-800 border-gray-300"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Navigation, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: followDriver ? "Following Driver" : "Follow Driver" })]
							})]
						})
					]
				}),
				isCustomerView ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-3 bg-gray-50 border-t border-gray-200 space-y-2 shrink-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between text-xs px-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-black text-gray-900 block truncate",
								children: driverName ? `${driverName} (${driverPlate || "Courier"})` : "Assigning Driver..."
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[11px] text-gray-600 block",
								children: driverPoint && customerPoint ? `Approx. ${distDriverToCustomer} away from your drop-off` : isPickedUpFromShop ? "Parcel collected from store — heading to you" : "Driver heading to store to collect your order"
							})]
						}), driverPhone && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
							href: `tel:${driverPhone}`,
							className: "px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs flex items-center gap-1.5 shrink-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Phone, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Call" })]
						})]
					}), onOpenChat && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: onOpenChat,
						className: "w-full py-2.5 px-4 bg-[#0D47A1] hover:bg-blue-900 text-white font-black text-xs rounded-xl flex items-center justify-center gap-2 cursor-pointer shadow",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquare, { className: "w-4 h-4 text-[#FACC15]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Chat & Send Voice Notes to Driver", unreadChatCount > 0 ? ` (${unreadChatCount} new)` : ""] })]
					})]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-3 bg-gray-50 border-t border-gray-200 space-y-2 shrink-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
							href: storeMapsUrl,
							target: "_blank",
							rel: "noopener noreferrer",
							className: "flex-1 py-2.5 bg-[#D32F2F] hover:bg-red-700 text-white font-black text-xs rounded-xl flex items-center justify-center gap-1.5 cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "1. To Shop" })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
							href: customerMapsUrl,
							target: "_blank",
							rel: "noopener noreferrer",
							className: "flex-1 py-2.5 bg-[#10B981] hover:bg-emerald-600 text-white font-black text-xs rounded-xl flex items-center justify-center gap-1.5 cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Navigation, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "2. To Customer" })]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-2",
						children: [!isPickedUpFromShop && shopPoint && customerPoint && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
							href: fullRouteMapsUrl,
							target: "_blank",
							rel: "noopener noreferrer",
							className: "flex-1 py-2 bg-[#0D47A1] hover:bg-blue-900 text-white font-black text-[11px] rounded-xl flex items-center justify-center gap-1.5 cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Navigation, { className: "w-3.5 h-3.5 text-[#FACC15]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Full Route (Maps)" })]
						}), onOpenChat && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: onOpenChat,
							className: "flex-1 py-2 px-3 bg-[#FACC15] hover:bg-yellow-400 text-black font-black text-[11px] rounded-xl flex items-center justify-center gap-1.5 cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquare, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Customer Chat / VN", unreadChatCount > 0 ? ` (${unreadChatCount})` : ""] })]
						})]
					})]
				})
			]
		})
	});
};
// src/components/mall/DeliveryLiveChatModal.tsx
var DeliveryLiveChatModal = ({ order, isOpen, onClose, viewerRole, onOpenLiveMap }) => {
	const { mallOrders, sendDeliveryChatMessage, markDeliveryChatRead } = useApp();
	const [directSnapshotOrder, setDirectSnapshotOrder] = (0, import_react.useState)(null);
	const [textInput, setTextInput] = (0, import_react.useState)("");
	const [isSending, setIsSending] = (0, import_react.useState)(false);
	const [errorMsg, setErrorMsg] = (0, import_react.useState)(null);
	const [isRecording, setIsRecording] = (0, import_react.useState)(false);
	const [recordingSec, setRecordingSec] = (0, import_react.useState)(0);
	const [pendingAudioUrl, setPendingAudioUrl] = (0, import_react.useState)(null);
	const [pendingAudioDuration, setPendingAudioDuration] = (0, import_react.useState)(0);
	const mediaRecorderRef = (0, import_react.useRef)(null);
	const mediaStreamRef = (0, import_react.useRef)(null);
	const audioChunksRef = (0, import_react.useRef)([]);
	const recordTimerRef = (0, import_react.useRef)(null);
	const recordSecRef = (0, import_react.useRef)(0);
	const messagesEndRef = (0, import_react.useRef)(null);
	const contextOrder = order ? mallOrders.find((o) => o.id === order.id) : void 0;
	const liveOrder = directSnapshotOrder?.id === order?.id ? {
		...contextOrder || order,
		...directSnapshotOrder
	} : contextOrder || order;
	const stopRecordingCleanup = () => {
		if (recordTimerRef.current) {
			clearInterval(recordTimerRef.current);
			recordTimerRef.current = null;
		}
		if (mediaStreamRef.current) {
			mediaStreamRef.current.getTracks().forEach((t) => {
				try {
					t.stop();
				} catch {}
			});
			mediaStreamRef.current = null;
		}
		mediaRecorderRef.current = null;
		setIsRecording(false);
	};
	(0, import_react.useEffect)(() => {
		if (!isOpen || !order?.id) {
			stopRecordingCleanup();
			setPendingAudioUrl(null);
			setPendingAudioDuration(0);
			setErrorMsg(null);
			return;
		}
		const unsub = onSnapshot(doc(db, "mall_orders", order.id), (snap) => {
			if (snap.exists()) setDirectSnapshotOrder({
				id: snap.id,
				...snap.data()
			});
		}, () => {});
		return () => {
			unsub();
			stopRecordingCleanup();
		};
	}, [isOpen, order?.id]);
	const messages = Array.isArray(liveOrder?.deliveryMessages) ? liveOrder.deliveryMessages : [];
	(0, import_react.useEffect)(() => {
		if (!isOpen || !liveOrder?.id) return;
		markDeliveryChatRead(liveOrder.id, viewerRole);
	}, [
		isOpen,
		liveOrder?.id,
		messages.length,
		viewerRole
	]);
	(0, import_react.useEffect)(() => {
		if (!isOpen) return;
		messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
	}, [isOpen, messages.length]);
	if (!isOpen || !liveOrder) return null;
	const isDeliveryActive = liveOrder.status !== "delivered" && liveOrder.status !== "collected" && liveOrder.status !== "cancelled";
	const counterpartName = viewerRole === "customer" ? liveOrder.deliveryDriverName || "Waiting for Driver" : liveOrder.customerName || "Customer";
	const counterpartPhone = viewerRole === "customer" ? liveOrder.deliveryDriverPhone || "" : liveOrder.customerPhone || "";
	const deliveryOptionLabel = getDeliveryOptionLabel(liveOrder.deliveryType, liveOrder.deliveryTypeLabel);
	const quickReplies = viewerRole === "customer" ? [
		"I'm outside waiting",
		"Please call when you arrive",
		"At the main gate"
	] : [
		"On my way to pick up your order",
		"Collected parcel — heading to you now",
		"I've arrived outside"
	];
	const handleToggleVoiceRecord = async () => {
		if (!isDeliveryActive) return;
		setErrorMsg(null);
		if (isRecording && mediaRecorderRef.current) {
			try {
				mediaRecorderRef.current.stop();
			} catch {
				stopRecordingCleanup();
			}
			return;
		}
		const perm = await ensureMicrophonePermission();
		if (!perm.granted) {
			setErrorMsg(perm.message || "Microphone permission is required to record voice notes.");
			return;
		}
		if (typeof navigator === "undefined" || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === "undefined") {
			setErrorMsg("Voice recording is not supported on this device/browser.");
			return;
		}
		try {
			const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
			mediaStreamRef.current = stream;
			audioChunksRef.current = [];
			recordSecRef.current = 0;
			setRecordingSec(0);
			let recorder;
			try {
				recorder = new MediaRecorder(stream, { audioBitsPerSecond: 24e3 });
			} catch {
				recorder = new MediaRecorder(stream);
			}
			mediaRecorderRef.current = recorder;
			recorder.ondataavailable = (ev) => {
				if (ev.data && ev.data.size > 0) audioChunksRef.current.push(ev.data);
			};
			recorder.onstop = () => {
				const mimeType = recorder.mimeType || "audio/webm";
				const blob = new Blob(audioChunksRef.current, { type: mimeType });
				const finalSec = Math.max(1, recordSecRef.current);
				stopRecordingCleanup();
				if (blob.size <= 0) return;
				if (blob.size > 409600) {
					setErrorMsg("Voice note too large. Please keep voice notes under 30 seconds.");
					return;
				}
				const reader = new FileReader();
				reader.onloadend = () => {
					if (typeof reader.result === "string") {
						setPendingAudioUrl(reader.result);
						setPendingAudioDuration(finalSec);
					}
				};
				reader.readAsDataURL(blob);
			};
			recorder.start();
			setIsRecording(true);
			recordTimerRef.current = setInterval(() => {
				recordSecRef.current += 1;
				setRecordingSec(recordSecRef.current);
				if (recordSecRef.current >= 30 && mediaRecorderRef.current?.state === "recording") try {
					mediaRecorderRef.current.stop();
				} catch {}
			}, 1e3);
		} catch {
			stopRecordingCleanup();
			setErrorMsg("Microphone permission denied or unavailable.");
		}
	};
	const handleSend = async (e, overrideText) => {
		if (e) e.preventDefault();
		if (!isDeliveryActive || isSending) return;
		const cleanText = (overrideText !== void 0 ? overrideText : textInput).trim();
		if (!cleanText && !pendingAudioUrl) return;
		setIsSending(true);
		setErrorMsg(null);
		const res = await sendDeliveryChatMessage({
			orderId: liveOrder.id,
			senderRole: viewerRole,
			text: cleanText,
			audioUrl: pendingAudioUrl || void 0,
			audioDurationSec: pendingAudioDuration || void 0
		});
		setIsSending(false);
		if (res.success) {
			if (overrideText === void 0) setTextInput("");
			setPendingAudioUrl(null);
			setPendingAudioDuration(0);
		} else setErrorMsg(res.error || "Could not send message.");
	};
	const formatDuration = (sec) => {
		if (!sec || sec <= 0) return "VN";
		const m = Math.floor(sec / 60);
		const s = sec % 60;
		return `${m}:${String(s).padStart(2, "0")}`;
	};
	const formatMsgTime = (iso) => {
		if (!iso) return "";
		try {
			return new Date(iso).toLocaleTimeString([], {
				hour: "2-digit",
				minute: "2-digit"
			});
		} catch {
			return "";
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 animate-in fade-in duration-200",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-md h-[90vh] max-h-[780px] bg-[#111317] text-white rounded-3xl overflow-hidden border border-white/15 shadow-2xl flex flex-col",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-[#0D47A1] px-4 py-3 flex items-center justify-between gap-2 shrink-0 shadow",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2.5 min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "w-10 h-10 rounded-full bg-white/15 border border-white/25 flex items-center justify-center shrink-0",
							children: viewerRole === "customer" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bike, { className: "w-5 h-5 text-[#FACC15]" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(User, { className: "w-5 h-5 text-[#FACC15]" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "text-sm font-black truncate",
									children: counterpartName
								}), isDeliveryActive && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-emerald-400 text-black text-[9px] font-black shrink-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Radio, { className: "w-2.5 h-2.5 animate-pulse" }), "LIVE"]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-[10px] text-blue-100 truncate",
								children: [
									liveOrder.orderNumber,
									" • ",
									deliveryOptionLabel
								]
							})]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-1.5 shrink-0",
						children: [
							onOpenLiveMap && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: onOpenLiveMap,
								className: "px-2.5 py-1.5 rounded-xl bg-[#FACC15] hover:bg-yellow-300 text-black font-black text-[10px] flex items-center gap-1 cursor-pointer shadow",
								title: "View Live Driver Map",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Live Map" })]
							}),
							counterpartPhone && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								href: `tel:${counterpartPhone}`,
								className: "p-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black transition",
								title: "Call",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Phone, { className: "w-4 h-4" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: onClose,
								className: "p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition cursor-pointer",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
							})
						]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-[#181B22] border-b border-white/10 px-3.5 py-2 flex items-center justify-between text-[11px] shrink-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-gray-300 truncate",
						children: viewerRole === "customer" ? liveOrder.deliveryDriverName ? `${liveOrder.deliveryDriverName} (${liveOrder.deliveryDriverPlate || "Courier"})` : "Driver will appear here as soon as assigned" : `Drop-off: ${liveOrder.deliveryAddress || "Customer Address"}`
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: `px-2 py-0.5 rounded-full text-[9px] font-black uppercase shrink-0 ${isDeliveryActive ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30" : "bg-gray-700 text-gray-300"}`,
						children: liveOrder.status.replace(/_/g, " ")
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex-1 overflow-y-auto p-3.5 space-y-2.5 bg-[#0C0E12]",
					children: [messages.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "h-full flex flex-col items-center justify-center text-center p-6 space-y-2 text-gray-400",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mic, { className: "w-6 h-6 text-[#FACC15]" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-black text-white",
								children: "Delivery Chat & Voice Notes"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] max-w-xs leading-relaxed",
								children: viewerRole === "customer" ? "Send a message or tap the microphone to send a voice note to your driver during this delivery." : "Message or send a voice note to the customer during pickup and drop-off."
							})
						]
					}) : messages.map((msg) => {
						const isMine = msg.senderRole === viewerRole;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: `flex ${isMine ? "justify-end" : "justify-start"}`,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: `max-w-[82%] rounded-2xl px-3.5 py-2.5 space-y-1.5 shadow ${isMine ? "bg-[#0D47A1] text-white rounded-br-sm border border-blue-400/30" : "bg-[#1D2028] text-gray-100 rounded-bl-sm border border-white/10"}`,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-3 text-[10px] opacity-80",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-black",
											children: isMine ? "You" : msg.senderName
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-mono",
											children: formatMsgTime(msg.timestamp)
										})]
									}),
									msg.audioUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "bg-black/30 rounded-xl p-2 space-y-1 border border-white/10",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between text-[10px] font-bold text-[#FACC15]",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "flex items-center gap-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mic, { className: "w-3 h-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Voice Note" })]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-mono",
												children: formatDuration(msg.audioDurationSec)
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("audio", {
											controls: true,
											src: msg.audioUrl,
											className: "w-full h-8"
										})]
									}),
									msg.text && !(msg.audioUrl && msg.text === "🎤 Voice note") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs leading-relaxed whitespace-pre-wrap break-words",
										children: msg.text
									})
								]
							})
						}, msg.id);
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { ref: messagesEndRef })]
				}),
				!isDeliveryActive ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-3.5 bg-[#181B22] border-t border-white/10 flex items-center justify-center gap-2 text-xs text-gray-300 shrink-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "w-4 h-4 text-gray-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Delivery ended — chat and voice notes are only open during an active delivery." })]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-3 bg-[#161920] border-t border-white/10 space-y-2 shrink-0",
					children: [
						errorMsg && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-[11px] font-bold text-rose-300 bg-rose-950/60 border border-rose-500/40 rounded-xl px-3 py-1.5",
							children: errorMsg
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5",
							children: quickReplies.map((q) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								disabled: isSending,
								onClick: () => void handleSend(void 0, q),
								className: "px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 text-[10px] font-bold text-gray-200 whitespace-nowrap transition cursor-pointer shrink-0",
								children: q
							}, q))
						}),
						pendingAudioUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-black/50 border border-[#FACC15]/40 rounded-2xl p-2.5 flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex-1 min-w-0 space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between text-[10px] font-black text-[#FACC15]",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
										"Voice Note Ready (",
										formatDuration(pendingAudioDuration),
										")"
									] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Tap Send →" })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("audio", {
									controls: true,
									src: pendingAudioUrl,
									className: "w-full h-8"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => {
									setPendingAudioUrl(null);
									setPendingAudioDuration(0);
								},
								className: "p-2 rounded-xl bg-rose-600/20 hover:bg-rose-600 text-rose-300 hover:text-white transition cursor-pointer shrink-0",
								title: "Discard voice note",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-4 h-4" })
							})]
						}),
						isRecording && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-rose-950/80 border border-rose-500/60 rounded-2xl px-3 py-2 flex items-center justify-between text-xs",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 font-black text-rose-200",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
									"Recording Voice Note... ",
									formatDuration(recordingSec),
									" / 0:30"
								] })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: handleToggleVoiceRecord,
								className: "px-3 py-1 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-black text-[11px] flex items-center gap-1 cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Square, { className: "w-3 h-3 fill-current" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Stop" })]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							onSubmit: (e) => void handleSend(e),
							className: "flex items-center gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: handleToggleVoiceRecord,
									disabled: isSending,
									className: `w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition cursor-pointer ${isRecording ? "bg-rose-600 text-white animate-pulse" : "bg-white/10 hover:bg-white/20 text-[#FACC15]"}`,
									title: isRecording ? "Stop recording" : "Record Voice Note (VN)",
									children: isRecording ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Square, { className: "w-4 h-4 fill-current" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mic, { className: "w-5 h-5" })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: textInput,
									onChange: (e) => setTextInput(e.target.value),
									placeholder: pendingAudioUrl ? "Optional caption or tap Send..." : viewerRole === "customer" ? "Message your driver..." : "Message customer...",
									className: "flex-1 bg-black/60 border border-white/15 rounded-full px-4 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#FACC15]"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "submit",
									disabled: isSending || !textInput.trim() && !pendingAudioUrl,
									className: "w-10 h-10 rounded-full bg-[#FACC15] hover:bg-yellow-300 disabled:opacity-40 text-black flex items-center justify-center shrink-0 transition cursor-pointer shadow",
									title: "Send",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "w-4 h-4" })
								})
							]
						})
					]
				})
			]
		})
	});
};
export { DriverMapModal as n, DeliveryLiveChatModal as t };
