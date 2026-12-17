import { r as __toESM } from "./rolldown-runtime-SbdDWaPq-v12.js";
import { B as Phone, Bt as CircleCheck, Et as Download, I as Radio, Nt as Coffee, P as RefreshCw, R as Plus, Vt as CircleCheckBig, Xt as Calendar, Yt as Camera, c as Utensils, f as Upload, h as TrendingUp, n as X, r as Wine, un as require_react, v as Ticket, y as Store } from "./vendor-icons-O6RP-fHD-v12.js";
import { D as isLegacyTestTicket, Dt as isTicketPaid, E as getUserOwnedStoreIds, N as isEventExpired, Sn as onSnapshot, T as getUserOwnedEventIds, Tt as syncPendingMovementsWithFirestore, V as normalizePhoneDigits, an as collection, cn as db, gt as downloadEventTicketsLocally, h as fileToBase64, ht as getTicketQuantity, k as isUserVerifiedAdminSession, ln as deleteDoc, n as useApp, rt as ensurePhotosPermission, un as doc, xt as getPendingSyncCount, yt as formatPhoneForViewer } from "./index-B7GAm4hK-v12.js";
import { TicketQrScannerModal } from "./TicketQrScannerModal-0rrb2L_T-v12.js";
import { t as EventQrShareCard } from "./EventQrShareCard-Ckiasd8N-v12.js";
import { t as require_jsx_runtime } from "./vendor-react-BIa8ob-y-v12.js";
import { t as VendorOrderPickupModal } from "./VendorOrderPickupModal-DDp5xe_2-v12.js";
// src/components/modals/AddMenuItemModal.tsx
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var AddMenuItemModal = ({ type, onClose }) => {
	const { addMenuItem, selectedStoreId, currentUser } = useApp();
	const fileInputRef = (0, import_react.useRef)(null);
	const roleLower = (currentUser?.role || "").toLowerCase();
	const targetStoreId = roleLower === "promoter" || roleLower === "event organiser" || roleLower === "organizer" || roleLower === "seller" || roleLower === "vendor" || roleLower === "store manager" || roleLower === "manager" ? currentUser?.assignedStoreId || selectedStoreId || (currentUser?.id && currentUser.id !== "guest_user" ? `org_${currentUser.id}` : "") : selectedStoreId || currentUser?.assignedStoreId || "";
	const [name, setName] = (0, import_react.useState)("");
	const [price, setPrice] = (0, import_react.useState)(type === "food" ? "R50" : type === "alcohol" ? "R40" : "R20");
	const [imageUrl, setImageUrl] = (0, import_react.useState)(type === "food" ? "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=400&q=80" : type === "alcohol" ? "https://images.unsplash.com/photo-1608270119332-9cb76f1837b0?auto=format&fit=crop&w=400&q=80" : "https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&w=400&q=80");
	const [imageFileName, setImageFileName] = (0, import_react.useState)("");
	const [description, setDescription] = (0, import_react.useState)("");
	const [ingredientsText, setIngredientsText] = (0, import_react.useState)("rice, chicken, achaar, salad");
	const [allowIngredientRemoval, setAllowIngredientRemoval] = (0, import_react.useState)(true);
	const [loading, setLoading] = (0, import_react.useState)(false);
	const [success, setSuccess] = (0, import_react.useState)(false);
	const [errorMsg, setErrorMsg] = (0, import_react.useState)(null);
	const handleImageFileChange = async (e) => {
		const file = e.target.files?.[0];
		if (!file) return;
		try {
			setErrorMsg(null);
			setImageFileName(file.name);
			const base64 = await fileToBase64(file, {
				maxWidth: 800,
				maxHeight: 800,
				quality: .85
			});
			setImageUrl(base64);
		} catch (err) {
			console.error("Image upload error:", err);
			setErrorMsg("Failed to process image. Please try another photo.");
		}
	};
	const getTitle = () => {
		switch (type) {
			case "food": return "Add Food Item";
			case "alcohol": return "Add Alcohol Drink";
			case "softdrink": return "Add Soft Drink";
		}
	};
	const getCollection = () => {
		switch (type) {
			case "food": return "menu_food";
			case "alcohol": return "menu_alcohol";
			case "softdrink": return "menu_softdrinks";
		}
	};
	const handleSubmit = async (e) => {
		e.preventDefault();
		if (!name.trim()) return;
		if (!targetStoreId) {
			setErrorMsg("No target store selected. Open a store first before adding menu items.");
			return;
		}
		setLoading(true);
		const formattedPrice = price.trim().startsWith("R") ? price.trim() : `R${price.trim()}`;
		const parsedIngredients = type === "food" ? ingredientsText.split(",").map((s) => s.trim().toLowerCase()).filter(Boolean) : void 0;
		const successRes = await addMenuItem(getCollection(), {
			name: name.trim(),
			price: formattedPrice,
			imageUrl: imageUrl.trim(),
			description: description.trim() || void 0,
			category: type,
			storeId: targetStoreId,
			ingredients: parsedIngredients,
			allowIngredientRemoval: type === "food" ? allowIngredientRemoval : void 0
		});
		setLoading(false);
		if (successRes) {
			setSuccess(true);
			setTimeout(() => {
				onClose();
			}, 1200);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-sm bg-[#1A1A1A] rounded-2xl border border-white/10 p-5 shadow-2xl relative animate-in fade-in zoom-in-95",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: onClose,
					className: "absolute top-4 right-4 text-gray-400 hover:text-white p-1 rounded-lg focus:outline-none",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-5 h-5" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2.5 mb-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "w-8 h-8 rounded-full bg-[#FACC15] flex items-center justify-center text-black font-black text-xs",
						children: type === "food" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Utensils, { className: "w-4 h-4" }) : type === "alcohol" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wine, { className: "w-4 h-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Coffee, { className: "w-4 h-4" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-base font-bold text-white tracking-tight",
						children: getTitle()
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-[11px] text-gray-400",
						children: ["Save to Firestore ", getCollection()]
					})] })]
				}),
				success ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "py-8 text-center",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheckBig, { className: "w-12 h-12 text-[#FACC15] mx-auto mb-2 animate-bounce" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-white font-bold text-base",
							children: "Item Added to Menu!"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-gray-400 mt-1",
							children: "Available immediately for patrons to tap & pay"
						})
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: handleSubmit,
					className: "space-y-3.5 text-xs",
					children: [
						errorMsg && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "p-2.5 rounded-xl bg-rose-950/80 border border-rose-500/40 text-rose-200 text-xs font-bold",
							children: errorMsg
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "block text-gray-300 font-semibold mb-1",
							children: type === "food" ? "Food Name" : "Drink Name"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "text",
							required: true,
							placeholder: type === "food" ? "e.g. Special Kota or Burger" : type === "alcohol" ? "e.g. Heineken or Savanna" : "e.g. Coke or Fanta",
							value: name,
							onChange: (e) => setName(e.target.value),
							className: "w-full bg-[#121212] text-white p-2.5 rounded-xl border border-white/10 focus:outline-none focus:border-[#FACC15]",
							autoFocus: true
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "block text-gray-300 font-semibold mb-1",
							children: "Price (ZAR)"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "text",
							required: true,
							placeholder: "R50",
							value: price,
							onChange: (e) => setPrice(e.target.value),
							className: "w-full bg-[#121212] text-white p-2.5 rounded-xl border border-white/10 focus:outline-none focus:border-[#FACC15]"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block text-gray-300 font-semibold mb-1 flex items-center justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Item Picture (Upload from Phone)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[10px] text-emerald-400",
									children: "Gallery & Camera"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								ref: fileInputRef,
								type: "file",
								accept: "image/*",
								onChange: handleImageFileChange,
								className: "hidden"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								onClick: async () => {
									if (!(await ensurePhotosPermission()).granted) return;
									fileInputRef.current?.click();
								},
								className: "border-2 border-dashed border-white/20 hover:border-[#FACC15] rounded-xl p-3 text-center cursor-pointer transition bg-[#121212] hover:bg-[#1a1a1a] flex items-center gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center shrink-0",
									children: imageUrl && imageUrl.startsWith("data:") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
										src: imageUrl,
										alt: "Preview",
										className: "w-10 h-10 object-cover rounded-lg"
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, { className: "w-5 h-5 text-[#FACC15]" })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-left flex-1 min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs font-bold text-white truncate",
										children: imageFileName ? `Selected: ${imageFileName}` : "Choose Photo or Take Picture"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[10px] text-gray-400",
										children: "Tap to open phone gallery or camera"
									})]
								})]
							})
						] }),
						type === "food" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block text-gray-300 font-semibold mb-1",
								children: "Description"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
								rows: 2,
								placeholder: "e.g. Quarter roasted chicken with golden rice, achaar and salad",
								value: description,
								onChange: (e) => setDescription(e.target.value),
								className: "w-full bg-[#121212] text-white p-2.5 rounded-xl border border-white/10 focus:outline-none focus:border-[#FACC15]"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between mb-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "text-gray-300 font-semibold",
										children: "Ingredients (comma-separated)"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[10px] text-gray-400",
										children: "e.g. rice, chicken, achaar, salad"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									placeholder: "rice, chicken, achaar, salad",
									value: ingredientsText,
									onChange: (e) => setIngredientsText(e.target.value),
									className: "w-full bg-[#121212] text-white p-2.5 rounded-xl border border-white/10 focus:outline-none focus:border-[#FACC15]"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex flex-wrap gap-1 mt-1.5",
									children: [
										"rice",
										"chicken",
										"achaar",
										"salad",
										"chips",
										"beef patty",
										"cheese",
										"gravy"
									].map((chip) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => {
											const current = ingredientsText.split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
											if (!current.includes(chip)) setIngredientsText(current.concat(chip).join(", "));
										},
										className: "px-2 py-0.5 rounded-lg bg-white/5 hover:bg-white/15 text-gray-300 hover:text-white text-[10px] font-medium border border-white/10 transition cursor-pointer",
										children: ["+", chip]
									}, chip))
								})
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-[#121212] p-3 rounded-xl border border-white/10 flex items-center justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									htmlFor: "allowRemovalToggle",
									className: "text-white font-bold text-xs block cursor-pointer",
									children: "Allow Ingredient Removal"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[10px] text-gray-400",
									children: "Customers can uncheck ingredients (e.g. \"No salad\" or \"No achaar\")"
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "relative inline-flex items-center cursor-pointer shrink-0 ml-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										id: "allowRemovalToggle",
										type: "checkbox",
										checked: allowIngredientRemoval,
										onChange: (e) => setAllowIngredientRemoval(e.target.checked),
										className: "sr-only peer"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "w-10 h-6 bg-zinc-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#FACC15]" })]
								})]
							})
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "submit",
							disabled: loading,
							className: "w-full mt-3 bg-[#FACC15] hover:bg-yellow-400 active:scale-95 text-black font-extrabold py-3 rounded-xl transition flex items-center justify-center gap-1.5 shadow-md shadow-yellow-400/10 text-xs disabled:opacity-50",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-4 h-4 stroke-[3]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: loading ? "Saving to Firestore..." : `Save ${getTitle()}` })]
						})
					]
				})
			]
		})
	});
};
// src/components/modals/PromoterDashboardModal.tsx
var PromoterDashboardModal = () => {
	const { stores, events, tickets, menuFood, menuAlcohol, menuSoftDrinks, mallOrders, markOrderReady, currentUser, currentRoute, setActiveModal, navigateTo, checkInTicket, checkOutTicket, setSelectedStoreId, setEditingEvent } = useApp();
	const [scanCode, setScanCode] = (0, import_react.useState)("");
	const [scanResult, setScanResult] = (0, import_react.useState)(null);
	const [isQrScannerOpen, setIsQrScannerOpen] = (0, import_react.useState)(false);
	const [isOrderPickupOpen, setIsOrderPickupOpen] = (0, import_react.useState)(false);
	const [markingReadyId, setMarkingReadyId] = (0, import_react.useState)(null);
	const [scopedReservations, setScopedReservations] = (0, import_react.useState)([]);
	const [offlineNotice, setOfflineNotice] = (0, import_react.useState)(null);
	const [pendingSyncCount, setPendingSyncCount] = (0, import_react.useState)(() => getPendingSyncCount());
	const [isSyncing, setIsSyncing] = (0, import_react.useState)(false);
	const isViewingAdmin = isUserVerifiedAdminSession(currentUser);
	const handleClose = () => {
		setActiveModal(null);
		if (currentRoute === "/promoter" || currentRoute.startsWith("/promoter") || currentRoute === "/dashboard" || currentRoute.startsWith("/dashboard")) navigateTo("/");
	};
	(0, import_react.useEffect)(() => {
		const handleKeyDown = (e) => {
			if (e.key === "Escape") handleClose();
		};
		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, [currentRoute]);
	const ownedStoreIds = (0, import_react.useMemo)(() => getUserOwnedStoreIds(currentUser, stores), [currentUser, stores]);
	const ownedEventIds = (0, import_react.useMemo)(() => getUserOwnedEventIds(currentUser, events, stores), [
		currentUser,
		events,
		stores
	]);
	const assignedStore = (0, import_react.useMemo)(() => {
		if (currentUser?.assignedStoreId) {
			const explicit = stores.find((s) => s.id === currentUser.assignedStoreId);
			if (explicit) return explicit;
		}
		return stores.find((s) => ownedStoreIds.has(s.id));
	}, [
		stores,
		currentUser?.assignedStoreId,
		ownedStoreIds
	]);
	const assignedStoreId = assignedStore?.id || currentUser?.assignedStoreId || "";
	const storeTickets = (0, import_react.useMemo)(() => {
		const activeEventSet = new Set(events.map((e) => e.id));
		return tickets.filter((t) => {
			if (isLegacyTestTicket(t, activeEventSet)) return false;
			if (!isTicketPaid(t)) return false;
			if (t.eventId && ownedEventIds.has(t.eventId)) return true;
			if (t.storeId && ownedStoreIds.has(t.storeId)) return true;
			return false;
		});
	}, [
		tickets,
		events,
		ownedEventIds,
		ownedStoreIds
	]);
	const organiserEvents = (0, import_react.useMemo)(() => {
		return events.filter((ev) => !isEventExpired(ev) && ownedEventIds.has(ev.id));
	}, [events, ownedEventIds]);
	const [addMenuType, setAddMenuType] = (0, import_react.useState)(null);
	const standaloneOrgStoreId = currentUser?.id ? `org_${currentUser.id}` : "";
	const storeMenuItems = (0, import_react.useMemo)(() => {
		const matchesOwner = (i) => i.storeId && ownedStoreIds.has(i.storeId) || currentUser?.id && i.creatorId === currentUser.id || standaloneOrgStoreId && i.storeId === standaloneOrgStoreId;
		const food = menuFood.filter(matchesOwner);
		const alcohol = menuAlcohol.filter(matchesOwner);
		const soft = menuSoftDrinks.filter(matchesOwner);
		return [
			...food,
			...alcohol,
			...soft
		];
	}, [
		menuFood,
		menuAlcohol,
		menuSoftDrinks,
		ownedStoreIds,
		currentUser?.id,
		standaloneOrgStoreId
	]);
	(0, import_react.useEffect)(() => {
		if (!currentUser?.id || currentUser.id === "guest_user") {
			setScopedReservations([]);
			return;
		}
		const unsub = onSnapshot(collection(db, "reservations"), (snap) => {
			const list = [];
			snap.forEach((docSnap) => {
				const data = docSnap.data();
				const matchesEvent = Boolean(data.eventId && ownedEventIds.has(data.eventId));
				const matchesStore = Boolean(data.storeId && (ownedStoreIds.has(data.storeId) || standaloneOrgStoreId && data.storeId === standaloneOrgStoreId));
				if ((matchesEvent || matchesStore) && data.status !== "refunded" && data.status !== "cancelled") list.push({
					id: docSnap.id,
					...data
				});
			});
			setScopedReservations(list);
		}, (err) => {
			console.warn("Organizer reservations listener notice:", err);
		});
		return () => unsub();
	}, [
		currentUser?.id,
		ownedEventIds,
		ownedStoreIds,
		standaloneOrgStoreId
	]);
	const organizerMallOrders = (0, import_react.useMemo)(() => {
		return mallOrders.filter((o) => {
			if (o.status === "cancelled") return false;
			if (o.paymentStatus === "WAITING FOR PAYMENT" || o.paymentStatus === "PENDING_PAYMENT") return false;
			if (o.eventId && ownedEventIds.has(o.eventId)) return true;
			if (o.storeId && ownedStoreIds.has(o.storeId)) return true;
			if (standaloneOrgStoreId && o.storeId === standaloneOrgStoreId) return true;
			if (currentUser?.id && o.storeOwnerId === currentUser.id) return true;
			return false;
		});
	}, [
		mallOrders,
		ownedEventIds,
		ownedStoreIds,
		standaloneOrgStoreId,
		currentUser?.id
	]);
	const standalonePreorderReservations = (0, import_react.useMemo)(() => {
		const orderCodes = new Set(organizerMallOrders.map((o) => o.collectionCode || o.orderNumber).filter(Boolean));
		return scopedReservations.filter((r) => {
			if (r.collectionCode && orderCodes.has(r.collectionCode)) return false;
			return r.status === "paid" || r.status === "reserved" || r.status === "reserved_for_event" || r.status === "collected";
		});
	}, [scopedReservations, organizerMallOrders]);
	const totalPreOrdersCount = organizerMallOrders.length + standalonePreorderReservations.length;
	const liveStats = (0, import_react.useMemo)(() => {
		let total = 0;
		let inside = 0;
		let outside = 0;
		let exited = 0;
		let totalRevenue = 0;
		storeTickets.filter((t) => isTicketPaid(t)).forEach((t) => {
			const qty = getTicketQuantity(t);
			total += qty;
			const status = t.attendanceStatus || (t.status === "used" ? "INSIDE" : "OUTSIDE");
			if (status === "INSIDE") inside += qty;
			else if (status === "EXITED") exited += qty;
			else outside += qty;
			const pNum = parseFloat(String(t.price || "").replace(/[^0-9.]/g, "")) || 0;
			totalRevenue += pNum;
		});
		return {
			total,
			inside,
			outside,
			exited,
			revenue: totalRevenue
		};
	}, [storeTickets]);
	const handleDirectTicketClearance = async (e) => {
		e.preventDefault();
		if (!scanCode.trim()) return;
		const res = await checkInTicket(scanCode.trim());
		if (res.success && res.ticket) {
			const timeStr = res.ticket.insideSince || res.ticket.lastMovementAt || "just now";
			setScanResult(`CHECK-IN APPROVED: ${res.ticket.attendeeName || res.ticket.customerName} - INSIDE THE EVENT - ${timeStr}`);
		} else setScanResult(res.message);
	};
	const handleGoToMyStore = () => {
		if (!assignedStore) return;
		setActiveModal(null);
		setSelectedStoreId(assignedStore.id);
		navigateTo(`/store/${assignedStore.id}`);
	};
	const handleDownloadEventData = () => {
		if (!assignedStore) return;
		const res = downloadEventTicketsLocally(assignedStore.id, assignedStore.name, storeTickets);
		if (res.success) setOfflineNotice(`✓ Cached ${res.count} tickets & phone numbers for offline gate scanning!`);
		else setOfflineNotice("Offline cache failed.");
		setTimeout(() => setOfflineNotice(null), 4e3);
	};
	const handleSyncOffline = async () => {
		setIsSyncing(true);
		const res = await syncPendingMovementsWithFirestore();
		setIsSyncing(false);
		setPendingSyncCount(getPendingSyncCount());
		if (res.success) setOfflineNotice(`✓ Synced ${res.synced} offline timestamps with Firestore!`);
		setTimeout(() => setOfflineNotice(null), 4e3);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		onClick: (e) => {
			if (e.target === e.currentTarget) handleClose();
		},
		className: "fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "w-full max-w-sm bg-[#1A1A1A] rounded-3xl border border-white/10 p-5 shadow-2xl relative animate-in fade-in zoom-in-95 max-h-[92vh] overflow-y-auto my-auto",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: handleClose,
						"aria-label": "Close Promoter Portal",
						title: "Close Promoter Portal",
						className: "absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 active:scale-90 text-gray-300 hover:text-white flex items-center justify-center transition-all cursor-pointer z-20 shadow-md border border-white/10",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-5 h-5 stroke-[2.5]" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 mb-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "w-8 h-8 rounded-full bg-[#FACC15] flex items-center justify-center text-black font-black text-xs",
							children: "UB"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-base font-bold text-white tracking-tight",
							children: "Promoter Portal"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] text-gray-400",
							children: "Scoped Venue Management"
						})] })]
					}),
					assignedStore ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-[#121212] rounded-2xl p-3.5 border border-white/5 mb-3.5 flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2.5",
							children: [assignedStore.imageUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: assignedStore.imageUrl,
								alt: assignedStore.name,
								className: "w-10 h-10 rounded-xl object-cover border border-white/10"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-[#FACC15]",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Store, { className: "w-5 h-5" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[10px] text-[#FACC15] font-extrabold uppercase tracking-wider block",
									children: "My Assigned Store"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "text-sm font-bold text-white",
									children: assignedStore.name
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[11px] text-gray-400",
									children: assignedStore.location
								})
							] })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: handleGoToMyStore,
							className: "text-[11px] bg-white/10 hover:bg-[#FACC15] hover:text-black text-gray-200 px-2.5 py-1 rounded-lg font-bold transition cursor-pointer",
							children: "Visit →"
						})]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-[#121212] rounded-2xl p-3.5 border border-white/5 mb-3.5 text-xs text-gray-300",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[10px] text-[#FACC15] font-extrabold uppercase tracking-wider block mb-0.5",
							children: "Event Organiser Mode"
						}), "Manage your events, food & drink pre-order menus, attendee tickets, and gate scans below."]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-[#121212] rounded-2xl p-3.5 border border-[#FACC15]/25 mb-3.5 space-y-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, { className: "w-4 h-4 text-[#FACC15]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-[11px] font-black uppercase tracking-wider text-white",
									children: [
										"My Events & Auto QR (",
										organiserEvents.length,
										")"
									]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									setEditingEvent(null);
									setActiveModal("add-event");
								},
								className: "bg-[#FACC15] hover:bg-yellow-400 text-black font-black text-[10px] px-2.5 py-1 rounded-lg flex items-center gap-1 cursor-pointer transition",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-3 h-3 stroke-[3]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "New Event" })]
							})]
						}), organiserEvents.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] text-gray-400 bg-black/40 p-2.5 rounded-xl border border-white/5",
							children: "No active events posted yet. Tap \"New Event\" to publish an event and automatically generate its unique QR code & link."
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-3 max-h-96 overflow-y-auto pr-0.5",
							children: organiserEvents.map((ev) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-[#181818] border border-white/10 rounded-xl p-2.5 space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-start justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
											className: "text-xs font-black text-white truncate",
											children: ev.title
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-[10px] text-gray-400",
											children: [
												ev.date,
												" • ",
												ev.price
											]
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => {
											setEditingEvent(ev);
											setActiveModal("add-event");
										},
										className: "text-[10px] bg-white/10 hover:bg-white/20 text-gray-200 font-bold px-2 py-1 rounded-lg cursor-pointer shrink-0",
										children: "Edit"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EventQrShareCard, {
									event: ev,
									compact: true
								})]
							}, ev.id))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-[#121212] rounded-2xl p-3.5 border border-[#FACC15]/25 mb-3.5 space-y-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Utensils, { className: "w-4 h-4 text-[#FACC15]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-[11px] font-black uppercase tracking-wider text-white",
									children: [
										"Food Menu & Pre-Orders (",
										storeMenuItems.length,
										")"
									]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => setAddMenuType("food"),
										className: "bg-[#FACC15] hover:bg-yellow-400 text-black font-black text-[10px] px-2 py-1 rounded-lg flex items-center gap-1 cursor-pointer transition",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-3 h-3 stroke-[3]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "+ Food" })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => setAddMenuType("alcohol"),
										className: "bg-amber-500 hover:bg-amber-400 text-black font-black text-[10px] px-2 py-1 rounded-lg flex items-center gap-1 cursor-pointer transition",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-3 h-3 stroke-[3]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "+ Alcohol" })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => setAddMenuType("softdrink"),
										className: "bg-blue-500 hover:bg-blue-400 text-white font-black text-[10px] px-2 py-1 rounded-lg flex items-center gap-1 cursor-pointer transition",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-3 h-3 stroke-[3]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "+ Drink" })]
									})
								]
							})]
						}), storeMenuItems.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] text-gray-400 bg-black/40 p-2.5 rounded-xl border border-white/5",
							children: "No food or drink items added yet. Tap \"+ Food\" or \"+ Alcohol\" to create items for event pre-orders."
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-2 max-h-48 overflow-y-auto pr-0.5",
							children: storeMenuItems.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-[#181818] border border-white/10 rounded-xl p-2.5 flex items-center justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2 min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
										src: item.imageUrl,
										alt: item.name,
										className: "w-8 h-8 rounded-lg object-cover shrink-0 border border-white/10"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h5", {
											className: "text-xs font-black text-white truncate",
											children: item.name
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-[10px] text-[#FACC15] font-semibold",
											children: [
												item.price,
												" • ",
												item.category
											]
										})]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: async () => {
										try {
											const col = item.category === "alcohol" ? "menu_alcohol" : item.category === "softdrink" ? "menu_softdrinks" : "menu_food";
											await deleteDoc(doc(db, col, item.id));
										} catch (err) {
											console.warn("Delete menu item error:", err);
										}
									},
									className: "text-[10px] bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 px-2 py-1 rounded-lg cursor-pointer transition",
									children: "Delete"
								})]
							}, item.id))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-[#121212] rounded-2xl p-3.5 border border-purple-500/30 mb-3.5 space-y-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Utensils, { className: "w-4 h-4 text-purple-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-[11px] font-black uppercase tracking-wider text-white",
									children: [
										"Customer Pre-Orders (",
										totalPreOrdersCount,
										")"
									]
								})]
							}), (assignedStoreId || standaloneOrgStoreId) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setIsOrderPickupOpen(true),
								className: "bg-purple-500 hover:bg-purple-400 text-black font-black text-[10px] px-2.5 py-1 rounded-lg flex items-center gap-1 cursor-pointer transition",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, { className: "w-3 h-3 stroke-[2.5]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Scan Handover QR" })]
							})]
						}), totalPreOrdersCount === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] text-gray-400 bg-black/40 p-2.5 rounded-xl border border-white/5",
							children: "When a customer buys a ticket and places a food or drink pre-order for your event, their name, items, and order status appear here immediately."
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2 max-h-60 overflow-y-auto pr-0.5",
							children: [organizerMallOrders.map((ord) => {
								const isDone = ord.status === "collected" || ord.status === "delivered";
								const isReady = ord.status === "ready_for_pickup";
								const linkedEventTitle = ord.eventName || (ord.eventId ? events.find((ev) => ev.id === ord.eventId)?.title : "") || ord.storeName;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-[#181818] border border-purple-500/25 rounded-xl p-2.5 space-y-1.5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-start justify-between gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "min-w-0",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center gap-1.5 flex-wrap",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-xs font-black text-white truncate",
														children: ord.customerName
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-[9px] font-mono text-[#FACC15] bg-[#FACC15]/10 px-1.5 py-0.5 rounded",
														children: ord.orderNumber
													})]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-[10px] text-gray-400 truncate",
													children: [
														formatPhoneForViewer(ord.customerPhone, currentUser, isViewingAdmin),
														" • ",
														linkedEventTitle
													]
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-xs font-black text-emerald-400 shrink-0 tabular-nums",
												children: ["R", Number(ord.total || 0).toFixed(2)]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "bg-black/40 rounded-lg px-2.5 py-1.5 text-[11px] text-gray-200 space-y-0.5",
											children: ord.items.map((it, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center justify-between gap-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "truncate",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [it.quantity, "×"] }),
														" ",
														it.name,
														it.removedIngredients && it.removedIngredients.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "text-rose-300 text-[10px] ml-1",
															children: [
																"(No ",
																it.removedIngredients.join(", No "),
																")"
															]
														})
													]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "text-gray-400 shrink-0",
													children: ["R", (Number(it.price || 0) * (it.quantity || 1)).toFixed(0)]
												})]
											}, `${ord.id}-it-${idx}`))
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between gap-2 pt-0.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: `text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${isDone ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30" : isReady ? "bg-yellow-500/20 text-yellow-300 border border-yellow-500/30" : "bg-purple-500/20 text-purple-300 border border-purple-500/30"}`,
												children: isDone ? "Collected ✅" : isReady ? "Ready for Pickup" : "New Pre-Order (Paid)"
											}), !isDone && !isReady && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												disabled: Boolean(markingReadyId),
												onClick: async () => {
													setMarkingReadyId(ord.id);
													try {
														await markOrderReady(ord.id);
													} finally {
														setMarkingReadyId(null);
													}
												},
												className: "text-[10px] font-black bg-emerald-500 hover:bg-emerald-400 text-black px-2.5 py-1 rounded-lg cursor-pointer transition disabled:opacity-50",
												children: markingReadyId === ord.id ? "Updating..." : "Mark Ready"
											})]
										})
									]
								}, ord.id);
							}), standalonePreorderReservations.map((res) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-[#181818] border border-white/10 rounded-xl p-2.5 flex items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-xs font-black text-white block truncate",
										children: [
											res.quantity || 1,
											"× ",
											res.itemName
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-[10px] text-gray-400 block truncate",
										children: [
											res.customerName || "Attendee",
											" ",
											res.customerPhone ? `(${formatPhoneForViewer(res.customerPhone, currentUser, isViewingAdmin)})` : "",
											" •",
											" ",
											res.eventName || res.storeName
										]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-right shrink-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-xs font-black text-[#FACC15] block tabular-nums",
										children: ["R", Number(res.total || res.price || 0).toFixed(2)]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[9px] font-black uppercase text-emerald-400",
										children: res.status
									})]
								})]
							}, res.id))]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-3 p-2.5 bg-black/60 rounded-2xl border border-white/5 flex items-center justify-between text-xs",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "w-4 h-4 text-[#FACC15]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-extrabold text-white block text-[11px]",
								children: "Offline Gate Data"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[10px] text-gray-400",
								children: "Cache tickets & phone list"
							})] })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-1.5",
							children: [pendingSyncCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: handleSyncOffline,
								disabled: isSyncing,
								className: "px-2 py-1 bg-amber-500/20 text-amber-300 border border-amber-500/40 rounded-lg text-[10px] font-bold hover:bg-amber-500/30 transition flex items-center gap-1 cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: `w-3 h-3 ${isSyncing ? "animate-spin" : ""}` }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
									"Sync (",
									pendingSyncCount,
									")"
								] })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: handleDownloadEventData,
								className: "px-2.5 py-1 bg-white/10 hover:bg-white/20 active:scale-95 text-white rounded-lg text-[10px] font-black border border-white/10 transition cursor-pointer flex items-center gap-1",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Download" })
							})]
						})]
					}),
					offlineNotice && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-3 p-2 bg-emerald-950/90 border border-emerald-500/40 text-emerald-300 text-[11px] rounded-xl flex items-center gap-1.5 animate-in fade-in",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-3.5 h-3.5 text-emerald-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: offlineNotice })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-[#121212] p-3 rounded-2xl border border-white/5 mb-3.5 space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-2 h-2 rounded-full bg-emerald-400 animate-ping" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[10px] font-black uppercase tracking-wider text-gray-300",
									children: "Live Gate Status (My Venue)"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded font-black border border-emerald-500/30",
								children: [liveStats.inside, " INSIDE NOW"]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-3 gap-2 text-center pt-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-black/50 p-2 rounded-xl border border-white/5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[10px] text-gray-400 block font-semibold",
										children: "Total Passes"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-base font-black text-white",
										children: liveStats.total
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-emerald-950/40 p-2 rounded-xl border border-emerald-500/30",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[10px] text-emerald-400 block font-semibold",
										children: "Inside Venue"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-base font-black text-emerald-400",
										children: liveStats.inside
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-zinc-900/60 p-2 rounded-xl border border-white/5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[10px] text-gray-400 block font-semibold",
										children: "Outside / Left"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-base font-black text-gray-300",
										children: liveStats.outside
									})]
								})
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setIsQrScannerOpen(true),
						className: "w-full mb-2.5 bg-gradient-to-r from-[#FACC15] via-yellow-400 to-amber-500 hover:brightness-105 active:scale-[0.98] text-black font-black p-3.5 rounded-2xl text-xs flex items-center justify-between shadow-xl shadow-yellow-400/20 cursor-pointer group",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "w-9 h-9 rounded-xl bg-black text-[#FACC15] flex items-center justify-center font-black shadow-md shrink-0",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, { className: "w-5 h-5 stroke-[2.5]" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-left",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-black text-sm tracking-tight",
										children: "Open Gate Scanner"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[9px] bg-black text-[#FACC15] px-1.5 py-0.2 rounded font-extrabold uppercase",
										children: "Live Camera"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-[11px] text-black/80 font-semibold mt-0.5",
									children: ["Admit & track attendees for ", assignedStore?.name || "your venue"]
								})]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-black/15 group-hover:bg-black/25 px-2.5 py-1.5 rounded-xl font-extrabold text-[11px] flex items-center gap-1 transition",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Scan" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs",
								children: "➔"
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => {
							setIsQrScannerOpen(true);
						},
						className: "w-full mb-3 bg-white/10 hover:bg-white/15 active:scale-95 text-white font-extrabold py-2.5 px-4 rounded-xl text-xs flex items-center justify-center gap-2 border border-white/10 cursor-pointer transition",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Phone, { className: "w-4 h-4 text-[#FACC15] stroke-[2.5]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Search by Phone Number (Gate Fallback)" })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-2 gap-2.5 mb-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-[#121212] p-3 rounded-xl border border-white/5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-1.5 text-gray-400 text-[11px] mb-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ticket, { className: "w-3.5 h-3.5 text-[#FACC15]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Venue Passes" })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xl font-black text-white",
									children: storeTickets.length
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[10px] text-emerald-400 block mt-0.5",
									children: "Active tickets"
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-[#121212] p-3 rounded-xl border border-white/5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-1.5 text-gray-400 text-[11px] mb-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrendingUp, { className: "w-3.5 h-3.5 text-emerald-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Venue Sales" })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-xl font-black text-[#FACC15]",
									children: ["R", liveStats.revenue.toFixed(0)]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[10px] text-gray-400 block mt-0.5",
									children: "Wristband ZAR"
								})
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-[#121212] rounded-2xl p-3 border border-white/5 mb-3.5 space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-[10px] text-gray-400 font-extrabold uppercase tracking-wider block",
							children: [
								"Recent Attendee Movements (",
								storeTickets.length,
								")"
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "max-h-48 overflow-y-auto space-y-1.5 pr-0.5",
							children: storeTickets.slice(0, 15).map((t) => {
								const status = t.attendanceStatus || (t.status === "used" ? "INSIDE" : "OUTSIDE");
								const isInside = status === "INSIDE";
								const isExited = status === "EXITED";
								const tPhoneDigits = normalizePhoneDigits(t.attendeePhone || t.customerPhone || "");
								const matchingPreorder = organizerMallOrders.find((o) => o.id === t.preorderOrderId || t.eventId && o.eventId === t.eventId && (t.userId && o.customerId === t.userId || t.customerQrId && o.customerQrId === t.customerQrId || tPhoneDigits.length >= 7 && normalizePhoneDigits(o.customerPhone) === tPhoneDigits)) || null;
								const preorderLabel = t.preorderSummary || (matchingPreorder ? matchingPreorder.items.map((it) => `${it.quantity}× ${it.name}`).join(", ") : "");
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-black/50 p-2 rounded-xl border border-white/5 space-y-1 text-[11px]",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "min-w-0 pr-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-bold text-white block truncate",
												children: t.attendeeName || t.customerName
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-[10px] text-gray-400 font-mono",
												children: [
													formatPhoneForViewer(t.attendeePhone || t.customerPhone, currentUser, isViewingAdmin),
													" • ",
													t.ticketId || t.bandCode
												]
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: `font-black uppercase text-[9px] px-2 py-0.5 rounded-full shrink-0 ${isInside ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30" : isExited ? "bg-blue-500/20 text-blue-300 border border-blue-500/30" : "bg-zinc-800 text-gray-400"}`,
											children: status
										})]
									}), preorderLabel && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "bg-purple-950/60 border border-purple-500/30 rounded-lg px-2 py-1 text-[10px] text-purple-200 font-semibold truncate",
										children: ["🍔 Pre-Order: ", preorderLabel]
									})]
								}, t.id);
							})
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-[#121212] rounded-xl p-3 border border-white/5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 mb-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Radio, { className: "w-3.5 h-3.5 text-[#FACC15] animate-pulse" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
									className: "text-xs font-bold text-white",
									children: "Direct Ticket Code Clearance"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-[10px] text-gray-400 mb-2",
								children: ["Enter serial (e.g. UB-84729) or phone to admit guest to ", assignedStore?.name || "your venue"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
								onSubmit: handleDirectTicketClearance,
								className: "flex gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										placeholder: "e.g. UB-84729 or phone...",
										value: scanCode,
										onChange: (e) => setScanCode(e.target.value),
										className: "flex-1 bg-black text-white text-xs px-3 py-2 rounded-lg border border-white/10 font-mono focus:outline-none focus:border-[#FACC15]"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setIsQrScannerOpen(true),
										className: "bg-white/10 hover:bg-[#FACC15] hover:text-black text-[#FACC15] px-2.5 py-2 rounded-lg transition cursor-pointer flex items-center justify-center border border-white/10",
										title: "Open Camera QR Scanner",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, { className: "w-4 h-4 stroke-[2.5]" })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "submit",
										className: "bg-[#FACC15] hover:bg-yellow-400 text-black text-xs font-extrabold px-3 py-2 rounded-lg cursor-pointer transition active:scale-95",
										children: "Admit"
									})
								]
							}),
							scanResult && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-2.5 p-2 rounded-lg bg-black text-[11px] border border-white/10 text-gray-300",
								children: scanResult
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "pt-3 mt-3 border-t border-white/10 flex items-center justify-between text-xs shrink-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[11px] text-gray-400",
							children: "Tap outside or click to leave"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: handleClose,
							className: "px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 active:scale-95 text-white font-bold text-xs transition cursor-pointer flex items-center gap-1.5 border border-white/10",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Close & Exit" })]
						})]
					})
				]
			}),
			addMenuType && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AddMenuItemModal, {
				type: addMenuType,
				onClose: () => setAddMenuType(null)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TicketQrScannerModal, {
				isOpen: isQrScannerOpen,
				onClose: () => setIsQrScannerOpen(false),
				onTicketScanned: (t) => {
					setScanCode(t.bandCode || t.ticketId || t.id);
				},
				defaultEventId: organiserEvents[0]?.id || assignedStore?.id || ""
			}),
			(assignedStoreId || standaloneOrgStoreId) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VendorOrderPickupModal, {
				storeId: assignedStoreId || standaloneOrgStoreId,
				storeName: assignedStore?.name || organiserEvents[0]?.title || "Event Pre-Orders",
				isOpen: isOrderPickupOpen,
				onClose: () => setIsOrderPickupOpen(false)
			})
		]
	});
};
export { PromoterDashboardModal };
