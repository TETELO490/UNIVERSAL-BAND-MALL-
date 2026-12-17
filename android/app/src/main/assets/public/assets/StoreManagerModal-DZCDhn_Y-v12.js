import { r as __toESM } from "./rolldown-runtime-SbdDWaPq-v12.js";
import { Bt as CircleCheck, Ht as CircleAlert, K as Navigation, Kt as ChevronDown, P as RefreshCw, Q as MapPin, Tt as ExternalLink, Yt as Camera, _ as Trash2, f as Upload, ft as Image$1, n as X, p as Truck, un as require_react, x as Sparkles, y as Store } from "./vendor-icons-O6RP-fHD-v12.js";
import { Bt as formatGeolocationError, Ht as isBannedLocation, Jt as DEFAULT_DELIVERY_PRICING, Lt as isAuthorizedAdminEmail, Ut as isValidCoordinatePair, b as confetti_module_default, h as fileToBase64, n as useApp, rt as ensurePhotosPermission, tt as ensureLocationPermission } from "./index-B7GAm4hK-v12.js";
import { t as require_leaflet_src } from "./vendor-leaflet-DqYIF0fl-v12.js";
import { t as require_jsx_runtime } from "./vendor-react-BIa8ob-y-v12.js";
// src/utils/signboardGenerator.ts
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_leaflet_src = /* @__PURE__ */ __toESM(require_leaflet_src());
async function generateStoreSignboard(imageSource, options) {
	const { storeName, signWidthRatio = .68, yPositionRatio = .18 } = options;
	return new Promise((resolve, reject) => {
		const img = new Image();
		img.crossOrigin = "anonymous";
		img.onerror = () => {
			reject(/* @__PURE__ */ new Error("Failed to load base image for signboard editing"));
		};
		if (typeof imageSource === "string") img.src = imageSource;
		else {
			const reader = new FileReader();
			reader.onload = (e) => {
				img.src = e.target?.result;
			};
			reader.onerror = () => reject(/* @__PURE__ */ new Error("Failed to read image file"));
			reader.readAsDataURL(imageSource);
		}
	});
}
// src/components/modals/StoreManagerModal.tsx
var import_jsx_runtime = require_jsx_runtime();
var CATEGORIES = [
	"Nightclub & Lounge",
	"Resort & Pool Club",
	"Restaurant & Bar",
	"Live Music & Arena",
	"Cocktail Bar & Rooftop",
	"Festival Grounds & Events",
	"Boutique Store & Merch"
];
var StoreManagerModal = () => {
	const { currentUser, firebaseUser, activeModal, setActiveModal, editingStore, setEditingStore, addNewStore, updateStore, deleteStore, deliveryPricing } = useApp();
	const isUserLoggedIn = Boolean(firebaseUser || currentUser?.isRegistered && currentUser?.id && currentUser?.id !== "guest_user");
	const has5LocksPassed = typeof window !== "undefined" && sessionStorage.getItem("ub_admin_5locks_passed") === "true" && localStorage.getItem("ub_admin_session") === "true";
	const isAdmin = Boolean(isUserLoggedIn && firebaseUser && has5LocksPassed && isAuthorizedAdminEmail(firebaseUser.email || void 0) && isAuthorizedAdminEmail(currentUser?.email));
	isUserLoggedIn && currentUser?.role;
	const isVisible = activeModal === "store-manager" || activeModal === "add-store";
	const [name, setName] = (0, import_react.useState)("");
	const [category, setCategory] = (0, import_react.useState)(CATEGORIES[0]);
	const [location, setLocation] = (0, import_react.useState)("Central Hub");
	const [description, setDescription] = (0, import_react.useState)("");
	const [onRoadPrice, setOnRoadPrice] = (0, import_react.useState)("");
	const [housePrice, setHousePrice] = (0, import_react.useState)("");
	const [callOutPrice, setCallOutPrice] = (0, import_react.useState)("");
	const [uploadedImage, setUploadedImage] = (0, import_react.useState)("");
	const [imageFileName, setImageFileName] = (0, import_react.useState)("");
	const [imagePreview, setImagePreview] = (0, import_react.useState)("");
	const [apply3DSignboard, setApply3DSignboard] = (0, import_react.useState)(false);
	const [signboardImage, setSignboardImage] = (0, import_react.useState)("");
	const [isGeneratingSignboard, setIsGeneratingSignboard] = (0, import_react.useState)(false);
	const [isUploading, setIsUploading] = (0, import_react.useState)(false);
	const [isSaving, setIsSaving] = (0, import_react.useState)(false);
	const [errorMessage, setErrorMessage] = (0, import_react.useState)(null);
	const [confirmDelete, setConfirmDelete] = (0, import_react.useState)(false);
	const fileInputRef = (0, import_react.useRef)(null);
	const [vendorLat, setVendorLat] = (0, import_react.useState)(null);
	const [vendorLng, setVendorLng] = (0, import_react.useState)(null);
	const [isLocatingShop, setIsLocatingShop] = (0, import_react.useState)(false);
	const [shopGpsStatus, setShopGpsStatus] = (0, import_react.useState)("");
	const [shopGpsLocked, setShopGpsLocked] = (0, import_react.useState)(false);
	const [isShopMapReady, setIsShopMapReady] = (0, import_react.useState)(false);
	const mapRef = (0, import_react.useRef)(null);
	const markerRef = (0, import_react.useRef)(null);
	const mapContainerRef = (0, import_react.useRef)(null);
	const shopWatchIdRef = (0, import_react.useRef)(null);
	const shopTimeoutRef = (0, import_react.useRef)(null);
	const stopShopWatch = () => {
		if (shopWatchIdRef.current !== null && typeof navigator !== "undefined" && navigator.geolocation) {
			navigator.geolocation.clearWatch(shopWatchIdRef.current);
			shopWatchIdRef.current = null;
		}
		if (shopTimeoutRef.current) {
			clearTimeout(shopTimeoutRef.current);
			shopTimeoutRef.current = null;
		}
	};
	(0, import_react.useEffect)(() => {
		if (!isVisible) return;
		if (editingStore) {
			setName(editingStore.name || "");
			setCategory(editingStore.category || CATEGORIES[0]);
			setLocation(editingStore.location || "Central Hub");
			setDescription(editingStore.description || "");
			const hasSavedCoords = isValidCoordinatePair(editingStore.lat, editingStore.lng);
			setVendorLat(hasSavedCoords ? editingStore.lat : null);
			setVendorLng(hasSavedCoords ? editingStore.lng : null);
			setShopGpsLocked(hasSavedCoords);
			setShopGpsStatus(hasSavedCoords ? `Saved Shop GPS (${editingStore.lat.toFixed(5)}, ${editingStore.lng.toFixed(5)})` : "Tap \"Use My Location\" at your shop to register accurate GPS.");
			const currentImg = editingStore.imageUrl || "";
			setUploadedImage(currentImg);
			setImagePreview(currentImg);
			setImageFileName("Current Store Photo");
			setApply3DSignboard(false);
			setSignboardImage("");
			setOnRoadPrice(editingStore.deliveryPrices?.onRoad !== void 0 ? String(editingStore.deliveryPrices.onRoad) : String(deliveryPricing?.onRoad ?? DEFAULT_DELIVERY_PRICING.onRoad));
			setHousePrice(editingStore.deliveryPrices?.house !== void 0 ? String(editingStore.deliveryPrices.house) : String(deliveryPricing?.house ?? DEFAULT_DELIVERY_PRICING.house));
			setCallOutPrice(editingStore.deliveryPrices?.callOut !== void 0 ? String(editingStore.deliveryPrices.callOut) : String(deliveryPricing?.callOut ?? DEFAULT_DELIVERY_PRICING.callOut));
		} else {
			setName("");
			setCategory(CATEGORIES[0]);
			setLocation("");
			setDescription("");
			setOnRoadPrice(String(deliveryPricing?.onRoad ?? DEFAULT_DELIVERY_PRICING.onRoad));
			setHousePrice(String(deliveryPricing?.house ?? DEFAULT_DELIVERY_PRICING.house));
			setCallOutPrice(String(deliveryPricing?.callOut ?? DEFAULT_DELIVERY_PRICING.callOut));
			setVendorLat(null);
			setVendorLng(null);
			setShopGpsLocked(false);
			setShopGpsStatus("Tap \"Use My Location\" at your shop to register exact GPS coordinates.");
			setUploadedImage("");
			setImagePreview("");
			setImageFileName("");
			setApply3DSignboard(false);
			setSignboardImage("");
		}
		setIsLocatingShop(false);
		setConfirmDelete(false);
		setErrorMessage(null);
		return () => stopShopWatch();
	}, [editingStore, isVisible]);
	(0, import_react.useEffect)(() => {
		if (!isVisible) {
			setIsShopMapReady(false);
			return;
		}
		const timer = setTimeout(() => {
			if (mapContainerRef.current && !mapRef.current) {
				const hasSaved = isValidCoordinatePair(editingStore?.lat, editingStore?.lng);
				const startCenter = hasSaved ? [editingStore.lat, editingStore.lng] : [-25.5, 28.5];
				const map = import_leaflet_src.default.map(mapContainerRef.current, {
					center: startCenter,
					zoom: hasSaved ? 17 : 5
				});
				import_leaflet_src.default.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
					maxZoom: 19,
					attribution: "© OpenStreetMap"
				}).addTo(map);
				mapRef.current = map;
				setIsShopMapReady(true);
				map.on("click", (e) => {
					setVendorLat(e.latlng.lat);
					setVendorLng(e.latlng.lng);
					setShopGpsLocked(true);
					setShopGpsStatus(`Pin placed on map (${e.latlng.lat.toFixed(5)}, ${e.latlng.lng.toFixed(5)})`);
				});
			}
		}, 100);
		return () => {
			clearTimeout(timer);
			if (mapRef.current) {
				mapRef.current.remove();
				mapRef.current = null;
				markerRef.current = null;
			}
			setIsShopMapReady(false);
		};
	}, [isVisible, editingStore]);
	(0, import_react.useEffect)(() => {
		const map = mapRef.current;
		if (!isVisible || !isShopMapReady || !map) return;
		if (!isValidCoordinatePair(vendorLat, vendorLng)) {
			if (markerRef.current) {
				markerRef.current.remove();
				markerRef.current = null;
			}
			return;
		}
		const lat = vendorLat;
		const lng = vendorLng;
		if (!markerRef.current) {
			const shopIcon = import_leaflet_src.default.divIcon({
				className: "vendor-shop-pin",
				html: `<div style="background-color: #D32F2F; color: white; width: 38px; height: 38px; border-radius: 50%; display: flex; align-items: center; justify-content: center; box-shadow: 0 6px 14px rgba(0,0,0,0.5); border: 3px solid white; font-size: 18px; transform: translate(-50%, -50%); cursor: grab;">🏪</div>`,
				iconSize: [38, 38],
				iconAnchor: [19, 19]
			});
			const marker = import_leaflet_src.default.marker([lat, lng], {
				draggable: true,
				icon: shopIcon,
				title: "Drag to exact shop location"
			}).addTo(map);
			marker.on("dragend", (e) => {
				const p = e.target.getLatLng();
				setVendorLat(p.lat);
				setVendorLng(p.lng);
				setShopGpsLocked(true);
				setShopGpsStatus(`Pin placed on map (${p.lat.toFixed(5)}, ${p.lng.toFixed(5)})`);
			});
			markerRef.current = marker;
			map.setView([lat, lng], 17);
		} else markerRef.current.setLatLng([lat, lng]);
	}, [
		isVisible,
		isShopMapReady,
		vendorLat,
		vendorLng
	]);
	const getMyLocation = async () => {
		setErrorMessage(null);
		stopShopWatch();
		setIsLocatingShop(true);
		setShopGpsStatus("Checking GPS permission...");
		const perm = await ensureLocationPermission();
		if (!perm.granted) {
			setIsLocatingShop(false);
			setShopGpsStatus("");
			setErrorMessage(perm.message || "Location permission is required to grab shop coordinates.");
			return;
		}
		if (typeof navigator === "undefined" || !navigator.geolocation) {
			setIsLocatingShop(false);
			setShopGpsStatus("");
			setErrorMessage("GPS is not supported on this device/browser");
			return;
		}
		setShopGpsStatus("Locking shop GPS satellites... stay still for accurate fix");
		let bestFix = null;
		const commitShopLocation = async (lat, lng, accuracy) => {
			stopShopWatch();
			setVendorLat(lat);
			setVendorLng(lng);
			setShopGpsLocked(true);
			setIsLocatingShop(false);
			setShopGpsStatus(`✅ Shop GPS locked (±${Math.round(accuracy)}m) • ${lat.toFixed(5)}, ${lng.toFixed(5)}`);
			if (mapRef.current && markerRef.current) {
				mapRef.current.setView([lat, lng], 18);
				markerRef.current.setLatLng([lat, lng]);
			}
			if (!location.trim() || location.trim() === "Central Hub" || location.trim() === "Central Venue") try {
				const rev = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`, { headers: { Accept: "application/json" } });
				if (rev.ok) {
					const data = await rev.json();
					if (data?.display_name) {
						const shortAddr = data.display_name.split(",").slice(0, 3).join(",").trim();
						if (shortAddr) setLocation(shortAddr);
					}
				}
			} catch {}
		};
		shopTimeoutRef.current = setTimeout(() => {
			if (bestFix) commitShopLocation(bestFix.lat, bestFix.lng, bestFix.accuracy);
			else {
				stopShopWatch();
				setIsLocatingShop(false);
				setShopGpsStatus("GPS timed out — tap \"Use My Location\" outside or tap the map.");
			}
		}, 1e4);
		shopWatchIdRef.current = navigator.geolocation.watchPosition((pos) => {
			const latitude = pos.coords.latitude;
			const longitude = pos.coords.longitude;
			const accuracy = pos.coords.accuracy;
			if (isBannedLocation(latitude, longitude)) {
				stopShopWatch();
				setIsLocatingShop(false);
				setErrorMessage("❌ Fake location blocked (-25.3273, 28.9422) - Please stand outside at your shop.");
				return;
			}
			if (!bestFix || accuracy < bestFix.accuracy) {
				bestFix = {
					lat: latitude,
					lng: longitude,
					accuracy
				};
				setVendorLat(latitude);
				setVendorLng(longitude);
				if (mapRef.current && markerRef.current) {
					mapRef.current.setView([latitude, longitude], 17);
					markerRef.current.setLatLng([latitude, longitude]);
				}
			}
			setShopGpsStatus(`Refining shop GPS (±${Math.round(accuracy)}m)...`);
			if (accuracy <= 25) commitShopLocation(latitude, longitude, accuracy);
		}, (err) => {
			stopShopWatch();
			setIsLocatingShop(false);
			const friendlyMsg = formatGeolocationError(err);
			console.warn("GPS shop location notice:", friendlyMsg);
			setErrorMessage(friendlyMsg);
		}, {
			enableHighAccuracy: true,
			timeout: 2e4,
			maximumAge: 0
		});
	};
	const handleFileChange = async (e) => {
		const file = e.target.files?.[0];
		if (!file) return;
		setIsUploading(true);
		setErrorMessage(null);
		try {
			const base64Data = await fileToBase64(file, {
				maxWidth: 1200,
				maxHeight: 1200,
				quality: .88
			});
			setUploadedImage(base64Data);
			setImagePreview(base64Data);
			setImageFileName(file.name || "uploaded_image.jpg");
			if (apply3DSignboard && name.trim()) try {
				const generated = await generateStoreSignboard(base64Data, {
					storeName: name.trim().toUpperCase(),
					category
				});
				setSignboardImage(generated);
				setImagePreview(generated);
			} catch (err) {
				console.warn("Signboard generation note:", err);
				setImagePreview(base64Data);
			}
		} catch (err) {
			console.error("Image processing error:", err);
			setErrorMessage(err?.message || "Failed to process image file");
		} finally {
			setIsUploading(false);
			if (fileInputRef.current) fileInputRef.current.value = "";
		}
	};
	const handleToggleSignboard = async () => {
		if (!uploadedImage) {
			setErrorMessage("Please upload an image first to preview the 3D signboard");
			return;
		}
		const nextState = !apply3DSignboard;
		setApply3DSignboard(nextState);
		if (nextState) {
			setIsGeneratingSignboard(true);
			try {
				const generated = await generateStoreSignboard(uploadedImage, {
					storeName: name.trim() || "STORE NAME",
					category
				});
				setSignboardImage(generated);
				setImagePreview(generated);
			} catch (err) {
				console.warn("Signboard error:", err);
				setImagePreview(uploadedImage);
			} finally {
				setIsGeneratingSignboard(false);
			}
		} else setImagePreview(uploadedImage);
	};
	const handleClose = () => {
		setActiveModal(null);
		setEditingStore(null);
		setConfirmDelete(false);
	};
	const handleSave = async (e) => {
		e.preventDefault();
		if (!name.trim()) {
			setErrorMessage("Please enter a Store Name");
			return;
		}
		if (!imagePreview && !uploadedImage) {
			setErrorMessage("Please upload an image from your gallery/camera before saving");
			return;
		}
		if (!shopGpsLocked || !isValidCoordinatePair(vendorLat, vendorLng)) {
			setErrorMessage("Please tap \"Use My Current Location\" or tap the exact shop spot on the map so drivers know where the shop is.");
			return;
		}
		setIsSaving(true);
		setErrorMessage(null);
		const finalImage = apply3DSignboard && signboardImage ? signboardImage : uploadedImage;
		const finalLat = vendorLat;
		const finalLng = vendorLng;
		const googleMapsUrl = `https://www.google.com/maps?q=${finalLat},${finalLng}`;
		const parsedDeliveryPrices = {
			onRoad: Math.max(0, Number(onRoadPrice) || 0),
			house: Math.max(0, Number(housePrice) || 0),
			callOut: Math.max(0, Number(callOutPrice) || 0)
		};
		try {
			if (editingStore) await updateStore(editingStore.id, {
				name: name.trim(),
				category,
				location: location.trim() || "Central Venue",
				imageUrl: finalImage,
				originalImageUrl: uploadedImage,
				description: description.trim(),
				lat: finalLat,
				lng: finalLng,
				googleMapsUrl,
				deliveryPrices: parsedDeliveryPrices
			});
			else await addNewStore({
				name: name.trim(),
				category,
				location: location.trim() || "Central Venue",
				imageUrl: finalImage,
				originalImageUrl: uploadedImage,
				description: description.trim(),
				lat: finalLat,
				lng: finalLng,
				googleMapsUrl,
				deliveryPrices: parsedDeliveryPrices
			});
			confetti_module_default({
				particleCount: 50,
				spread: 60,
				origin: { y: .6 },
				colors: [
					"#FACC15",
					"#22C55E",
					"#3B82F6",
					"#EF4444"
				]
			});
			handleClose();
		} catch (err) {
			console.error("Error saving store:", err);
			setErrorMessage(err?.message || "Error saving store to database");
		} finally {
			setIsSaving(false);
		}
	};
	const handleDelete = async () => {
		if (!editingStore) return;
		setIsSaving(true);
		try {
			await deleteStore(editingStore.id);
			handleClose();
		} catch (err) {
			setErrorMessage("Error deleting store: " + err.message);
		} finally {
			setIsSaving(false);
		}
	};
	if (!isVisible) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md overflow-y-auto animate-in fade-in duration-200",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bg-[#121212] border border-white/10 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden my-auto max-h-[94vh] flex flex-col",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-4 border-b border-white/10 flex items-center justify-between bg-[#181818] sticky top-0 z-10",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "w-9 h-9 rounded-xl bg-[#FACC15]/20 border border-[#FACC15]/40 text-[#FACC15] flex items-center justify-center",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Store, { className: "w-5 h-5" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-base font-black text-white leading-tight",
						children: editingStore ? "Edit Store" : "Add Store"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] text-gray-400",
						children: editingStore ? "Update venue details or upload a new photo" : "Upload your venue photo from your phone or desktop"
					})] })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex items-center gap-2",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: handleClose,
						className: "w-8 h-8 rounded-full bg-white/5 hover:bg-white/15 text-gray-300 hover:text-white flex items-center justify-center transition cursor-pointer",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
					})
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: handleSave,
				className: "p-4 sm:p-5 overflow-y-auto space-y-4 text-xs flex-1",
				children: [
					errorMessage && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-3 rounded-xl bg-red-950/70 border border-red-500/40 text-red-200 flex items-center gap-2 text-xs",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "w-4 h-4 flex-shrink-0 text-red-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: errorMessage })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "block text-gray-300 font-bold mb-1.5 flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "STORE NAME *" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[10px] text-gray-500",
							children: "Required"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "text",
						required: true,
						value: name,
						onChange: (e) => setName(e.target.value),
						placeholder: "e.g. Your Lounge, Grill or Bottle Store",
						className: "w-full bg-[#1C1C1C] border border-white/15 rounded-xl px-3.5 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-[#FACC15] focus:ring-1 focus:ring-[#FACC15] text-sm font-semibold tracking-wide"
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
						className: "block text-gray-300 font-bold mb-1.5",
						children: "CATEGORY DROPDOWN *"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							value: category,
							onChange: (e) => setCategory(e.target.value),
							className: "w-full bg-[#1C1C1C] border border-white/15 rounded-xl px-3.5 py-2.5 text-white appearance-none focus:outline-none focus:border-[#FACC15] focus:ring-1 focus:ring-[#FACC15] text-xs font-semibold pr-9 cursor-pointer",
							children: CATEGORIES.map((cat) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: cat,
								className: "bg-[#181818] text-white",
								children: cat
							}, cat))
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: "w-4 h-4 text-gray-400 absolute right-3 top-3 pointer-events-none" })]
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block text-gray-300 font-bold flex items-center justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "STORE IMAGE UPLOAD *" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[10px] text-emerald-400 font-semibold",
									children: "Mobile Gallery & Camera Supported"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								ref: fileInputRef,
								type: "file",
								accept: "image/*",
								onChange: handleFileChange,
								className: "hidden"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								onClick: async () => {
									if (!(await ensurePhotosPermission()).granted) return;
									fileInputRef.current?.click();
								},
								className: `border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition group ${imagePreview ? "border-emerald-500/40 bg-[#161616] hover:bg-[#1A1A1A]" : "border-white/20 hover:border-[#FACC15]/60 bg-[#161616] hover:bg-[#1A1A1A]"}`,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-col items-center justify-center gap-1.5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "w-10 h-10 rounded-full bg-white/5 group-hover:bg-[#FACC15]/10 flex items-center justify-center transition",
											children: imagePreview ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, { className: "w-5 h-5 text-emerald-400" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, { className: "w-5 h-5 text-gray-400 group-hover:text-[#FACC15]" })
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs font-bold text-white",
											children: imagePreview ? "Click to change photo from phone/gallery" : "Upload Image from Gallery or Camera"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[10px] text-gray-400",
											children: imageFileName ? `Selected: ${imageFileName}` : "Accepts JPG, PNG, WEBP, HEIC (Converted to Base64)"
										})
									]
								})
							}),
							imagePreview ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-[#0A0A0A] border border-white/10 rounded-xl p-2.5 space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between px-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-[11px] font-black uppercase text-emerald-400 flex items-center gap-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Active Image Preview" })]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => fileInputRef.current?.click(),
											className: "text-[10px] font-bold text-gray-300 hover:text-white underline cursor-pointer",
											children: "Change Photo"
										}), uploadedImage && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: handleToggleSignboard,
											className: `text-[10px] font-bold px-2 py-0.5 rounded-full border transition cursor-pointer flex items-center gap-1 ${apply3DSignboard ? "bg-blue-600 text-white border-blue-400" : "bg-white/5 text-gray-400 hover:text-white border-white/10"}`,
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-2.5 h-2.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: apply3DSignboard ? "3D Sign Active" : "+ Add 3D Sign" })]
										})]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "relative rounded-lg overflow-hidden border border-white/10 bg-black aspect-[16/10] flex items-center justify-center",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
										src: imagePreview,
										alt: "Store Preview",
										className: "w-full h-full object-cover"
									}), (isUploading || isGeneratingSignboard) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "absolute inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center gap-2 text-white",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "w-5 h-5 animate-spin text-[#FACC15]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xs font-bold",
											children: isUploading ? "Reading Photo..." : "Rendering 3D Sign..."
										})]
									})]
								})]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-[11px] text-gray-500 italic p-2 bg-[#161616] rounded-xl border border-white/5 flex items-center gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Image$1, { className: "w-3.5 h-3.5 flex-shrink-0 text-gray-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "No image selected yet. Please upload a photo of your venue." })]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "block text-gray-300 font-bold mb-1",
							children: "LOCATION / ADDRESS"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "text",
							value: location,
							onChange: (e) => setLocation(e.target.value),
							placeholder: "e.g. Main Street, Shop 4",
							className: "w-full bg-[#1C1C1C] border border-white/15 rounded-xl px-3 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-[#FACC15] text-xs"
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "block text-gray-300 font-bold mb-1",
							children: "WHAT THEY SELL / SHORT INFO"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "text",
							value: description,
							onChange: (e) => setDescription(e.target.value),
							placeholder: "e.g. Food, Drinks, Clothes",
							className: "w-full bg-[#1C1C1C] border border-white/15 rounded-xl px-3 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-[#FACC15] text-xs"
						})] })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-[#141414] border border-white/10 rounded-xl p-3 space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "text-[11px] font-black text-[#FACC15] uppercase flex items-center gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Truck, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Delivery Prices (3 Customer Options)" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[9px] text-gray-400",
								children: "ZAR (R)"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-3 gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "block text-[10px] text-gray-300 font-bold mb-1",
									children: "On-Road (R)"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "number",
									min: "0",
									step: "0.01",
									value: onRoadPrice,
									onChange: (e) => setOnRoadPrice(e.target.value),
									placeholder: String(deliveryPricing?.onRoad ?? DEFAULT_DELIVERY_PRICING.onRoad),
									className: "w-full bg-[#1C1C1C] border border-white/15 rounded-xl px-2.5 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-[#FACC15] text-xs font-bold"
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "block text-[10px] text-gray-300 font-bold mb-1",
									children: "To House (R)"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "number",
									min: "0",
									step: "0.01",
									value: housePrice,
									onChange: (e) => setHousePrice(e.target.value),
									placeholder: String(deliveryPricing?.house ?? DEFAULT_DELIVERY_PRICING.house),
									className: "w-full bg-[#1C1C1C] border border-white/15 rounded-xl px-2.5 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-[#FACC15] text-xs font-bold"
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "block text-[10px] text-gray-300 font-bold mb-1",
									children: "Call Out (R)"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "number",
									min: "0",
									step: "0.01",
									value: callOutPrice,
									onChange: (e) => setCallOutPrice(e.target.value),
									placeholder: String(deliveryPricing?.callOut ?? DEFAULT_DELIVERY_PRICING.callOut),
									className: "w-full bg-[#1C1C1C] border border-white/15 rounded-xl px-2.5 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-[#FACC15] text-xs font-bold"
								})] })
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `border rounded-xl p-3 space-y-2.5 ${shopGpsLocked ? "bg-emerald-950/20 border-emerald-500/40" : "bg-[#181818] border-[#FACC15]/40"}`,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "text-xs font-black text-white flex items-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "w-4 h-4 text-[#FACC15]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Shop Map Location (Required)" })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[10px] text-gray-300 font-mono font-semibold",
									children: isValidCoordinatePair(vendorLat, vendorLng) ? `${vendorLat.toFixed(5)}, ${vendorLng.toFixed(5)}` : "GPS not set yet"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: getMyLocation,
								disabled: isLocatingShop,
								className: "w-full py-2.5 px-3 bg-black hover:bg-gray-900 active:scale-98 text-white font-black text-xs rounded-xl shadow-md border border-white/20 transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60",
								children: isLocatingShop ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "w-4 h-4 text-[#FACC15] animate-spin" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Grabbing Accurate Shop GPS..." })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Navigation, { className: "w-4 h-4 text-[#FACC15]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "📍 Use My Location (Register Shop on Map)" })] })
							}),
							shopGpsStatus && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: `text-[11px] font-bold px-2.5 py-1.5 rounded-lg border ${shopGpsLocked ? "bg-emerald-950/50 border-emerald-500/30 text-emerald-300" : "bg-amber-950/50 border-amber-500/30 text-amber-200"}`,
								children: shopGpsStatus
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								ref: mapContainerRef,
								className: "w-full h-44 rounded-xl border border-white/10 overflow-hidden bg-black"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between text-[11px] text-gray-400 pt-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Tap \"Use My Location\" or drag the red pin onto the shop." }), isValidCoordinatePair(vendorLat, vendorLng) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
									href: `https://www.google.com/maps?q=${vendorLat},${vendorLng}`,
									target: "_blank",
									rel: "noreferrer",
									className: "text-[#FACC15] hover:underline font-bold flex items-center gap-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Open in Maps" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "w-3 h-3" })]
								})]
							})
						]
					}),
					isAdmin && editingStore && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "pt-3 border-t border-white/10",
						children: confirmDelete ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-3 bg-red-950/60 border border-red-500/40 rounded-xl space-y-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2 text-red-300 font-bold",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Are you sure you want to delete this store?" })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-[11px] text-gray-400",
									children: [
										"This will permanently remove \"",
										editingStore.name,
										"\" from your active venues."
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2 pt-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: handleDelete,
										disabled: isSaving,
										className: "bg-red-600 hover:bg-red-700 text-white font-bold px-3 py-1.5 rounded-lg text-xs transition cursor-pointer",
										children: "Yes, Delete Permanently"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setConfirmDelete(false),
										className: "bg-[#262626] hover:bg-[#333] text-gray-300 px-3 py-1.5 rounded-lg text-xs transition cursor-pointer",
										children: "Cancel"
									})]
								})
							]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setConfirmDelete(true),
							className: "flex items-center gap-1.5 text-red-400 hover:text-red-300 text-xs font-bold transition py-1 cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Delete Store" })]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "pt-3 border-t border-white/10 flex items-center justify-end gap-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: handleClose,
							className: "px-4 py-2.5 rounded-xl text-gray-400 hover:text-white bg-[#222] hover:bg-[#2A2A2A] font-bold text-xs transition cursor-pointer",
							children: "Cancel"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "submit",
							disabled: isSaving || isUploading || !imagePreview && !uploadedImage,
							className: "px-5 py-2.5 rounded-xl bg-[#FACC15] hover:bg-yellow-400 active:scale-95 text-black font-extrabold text-xs transition flex items-center gap-2 shadow-lg shadow-yellow-400/20 cursor-pointer disabled:opacity-50",
							children: isSaving ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "w-3.5 h-3.5 animate-spin" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Saving Store..." })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: editingStore ? "Update Store" : "Save & Publish Store" })] })
						})]
					})
				]
			})]
		})
	});
};
export { StoreManagerModal };
