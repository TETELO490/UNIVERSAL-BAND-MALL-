import { r as __toESM } from "./rolldown-runtime-SbdDWaPq-v12.js";
import { A as Search, C as ShoppingBag, J as Minus, Q as MapPin, R as Plus, W as Package, Wt as ChevronRight, X as MessageSquare, _ as Trash2, c as Utensils, en as Bike, n as X, on as ArrowRight, r as Wine, u as User, un as require_react, x as Sparkles, y as Store } from "./vendor-icons-O6RP-fHD-v12.js";
import { S as doesUserOwnReservation, Sn as onSnapshot, an as collection, cn as db, n as useApp, x as doesUserOwnMallOrder } from "./index-B7GAm4hK-v12.js";
import { t as MallOrderSuccessModal } from "./MallOrderSuccessModal-CpjdcfxL-v12.js";
import { t as StoreCartDrawer } from "./StoreCartDrawer-CuWTTpnH-v12.js";
import { t as require_jsx_runtime } from "./vendor-react-BIa8ob-y-v12.js";
// src/pages/FoodDrinksPage.tsx
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var FoodDrinksPage = () => {
	const { currentUser, navigateTo, stores, mallOrders, carts, removeFromCart, updateCartQuantity, clearCart, totalCartCount } = useApp();
	const [activeTab, setActiveTab] = (0, import_react.useState)(() => {
		if (typeof window !== "undefined") {
			const p = window.location.pathname;
			if (p === "/orders") return "orders";
			if (p === "/cart") return totalCartCount > 0 ? "cart" : "orders";
		}
		return totalCartCount > 0 ? "cart" : "orders";
	});
	const [reservations, setReservations] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [searchQuery, setSearchQuery] = (0, import_react.useState)("");
	const [selectedMallOrder, setSelectedMallOrder] = (0, import_react.useState)(null);
	const [orderModalSubMode, setOrderModalSubMode] = (0, import_react.useState)("summary");
	const [checkoutStore, setCheckoutStore] = (0, import_react.useState)(null);
	const currentId = currentUser?.id && currentUser.id !== "guest_user" ? currentUser.id : "";
	const currentIdNum = currentUser?.idNumber;
	(0, import_react.useEffect)(() => {
		if (!currentId && !currentIdNum) {
			setReservations([]);
			setLoading(false);
			return;
		}
		const unsub = onSnapshot(collection(db, "reservations"), (snapshot) => {
			const list = [];
			snapshot.forEach((docSnap) => {
				const data = docSnap.data();
				if (doesUserOwnReservation(data, currentUser)) list.push({
					id: docSnap.id,
					...data
				});
			});
			list.sort((a, b) => {
				const getTime = (val) => {
					if (!val) return 0;
					if (typeof val.toMillis === "function") return val.toMillis();
					if (typeof val.seconds === "number") return val.seconds * 1e3;
					if (val instanceof Date) return val.getTime();
					const parsed = new Date(val).getTime();
					return isNaN(parsed) ? 0 : parsed;
				};
				return getTime(b.paidAt) - getTime(a.paidAt);
			});
			setReservations(list);
			setLoading(false);
		}, (err) => {
			console.warn("Error fetching reservations:", err);
			setLoading(false);
		});
		return () => unsub();
	}, [
		currentId,
		currentIdNum,
		currentUser?.phone,
		currentUser?.customerQrId
	]);
	const myMallOrders = (0, import_react.useMemo)(() => {
		if (!currentId && !currentUser?.phone) return [];
		return mallOrders.filter((o) => doesUserOwnMallOrder(o, currentUser)).sort((a, b) => new Date(b.paidAt || 0).getTime() - new Date(a.paidAt || 0).getTime());
	}, [
		mallOrders,
		currentId,
		currentUser
	]);
	const filteredMallOrders = (0, import_react.useMemo)(() => {
		const q = searchQuery.trim().toLowerCase();
		if (!q) return myMallOrders;
		return myMallOrders.filter((ord) => {
			const storeMatch = (ord.storeName || "").toLowerCase().includes(q);
			const orderMatch = (ord.orderNumber || "").toLowerCase().includes(q);
			const codeMatch = (ord.collectionCode || "").toLowerCase().includes(q);
			const itemMatch = Array.isArray(ord.items) ? ord.items.some((it) => (it.name || "").toLowerCase().includes(q)) : false;
			return storeMatch || orderMatch || codeMatch || itemMatch;
		});
	}, [myMallOrders, searchQuery]);
	const activeCustomerDeliveries = (0, import_react.useMemo)(() => {
		if (!currentId) return [];
		return mallOrders.filter((o) => o.collectionMethod === "DELIVERY" && doesUserOwnMallOrder(o, currentUser) && o.status !== "delivered" && o.status !== "cancelled");
	}, [
		mallOrders,
		currentId,
		currentUser
	]);
	const cartEntries = (0, import_react.useMemo)(() => {
		return Object.entries(carts).filter(([_, items]) => items && items.length > 0);
	}, [carts]);
	const getStoreNameForItem = (item) => {
		if (item.storeName && item.storeName.trim() !== "") return item.storeName;
		if (item.storeId) {
			const s = stores.find((st) => st.id === item.storeId);
			if (s) return s.name;
		}
		return "Venue Store";
	};
	const storesWithReservations = (0, import_react.useMemo)(() => {
		const map = /* @__PURE__ */ new Map();
		reservations.forEach((r) => {
			const name = getStoreNameForItem(r);
			const id = r.storeId || name;
			if (name) map.set(id, name);
		});
		return Array.from(map.entries()).map(([id, name]) => ({
			id,
			name
		}));
	}, [reservations, stores]);
	const isDrinkItem = (item) => {
		const cat = (item.category || item.type || "").toLowerCase();
		const subCat = (item.subCategory || "").toLowerCase();
		return cat === "drink" || cat === "drinks" || cat === "beverage" || subCat === "soft" || subCat === "alcohol" || Boolean(item.isAlcohol);
	};
	const foodReservations = (0, import_react.useMemo)(() => {
		return reservations.filter((r) => !isDrinkItem(r));
	}, [reservations]);
	const drinkReservations = (0, import_react.useMemo)(() => {
		return reservations.filter((r) => isDrinkItem(r));
	}, [reservations]);
	const filteredFoodReservations = (0, import_react.useMemo)(() => {
		const q = searchQuery.trim().toLowerCase();
		if (!q) return foodReservations;
		return foodReservations.filter((item) => {
			const storeName = getStoreNameForItem(item).toLowerCase();
			const storeId = (item.storeId || "").toLowerCase();
			return storeName.includes(q) || storeId.includes(q);
		});
	}, [foodReservations, searchQuery]);
	const filteredDrinkReservations = (0, import_react.useMemo)(() => {
		const q = searchQuery.trim().toLowerCase();
		if (!q) return drinkReservations;
		return drinkReservations.filter((item) => {
			const storeName = getStoreNameForItem(item).toLowerCase();
			const storeId = (item.storeId || "").toLowerCase();
			return storeName.includes(q) || storeId.includes(q);
		});
	}, [drinkReservations, searchQuery]);
	const getItemImage = (item, isDrink) => {
		if (item.image && item.image.trim() !== "") return item.image;
		if (item.imageUrl && item.imageUrl.trim() !== "") return item.imageUrl;
		if (item.customerPhoto && item.customerPhoto.trim() !== "" && !item.customerPhoto.includes("unsplash.com/photo-1534528741775")) return item.customerPhoto;
		if (isDrink) {
			if (item.isAlcohol || item.subCategory === "alcohol") return "https://images.unsplash.com/photo-1608270119332-9cb76f1837b0?auto=format&fit=crop&w=500&q=80";
			return "https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&w=500&q=80";
		}
		return "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=500&q=80";
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-[#0A0A0A] text-white pb-28 pt-4 px-4 max-w-md mx-auto",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between mb-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-2xl font-black text-white tracking-tight flex items-center gap-2",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Food & Drinks" })
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-gray-400 mt-0.5",
					children: "Your shopping cart, reserved meals & beverage collections"
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => navigateTo("/menu"),
					className: "text-xs font-black text-black bg-[#FACC15] hover:bg-yellow-400 active:scale-95 px-3 py-1.5 rounded-full shadow-md transition flex items-center gap-1 cursor-pointer",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-3.5 h-3.5 stroke-[2.5]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Menu" })]
				})]
			}),
			activeCustomerDeliveries.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mb-4 space-y-2",
				children: activeCustomerDeliveries.map((ord) => {
					const unreadMsgs = (ord.deliveryMessages || []).filter((m) => {
						if (m.senderRole !== "driver") return false;
						if (!ord.lastDeliveryCustomerReadAt) return true;
						return m.timestamp > ord.lastDeliveryCustomerReadAt;
					}).length;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						onClick: () => {
							setOrderModalSubMode("summary");
							setSelectedMallOrder(ord);
						},
						className: "bg-gradient-to-r from-blue-900/60 to-indigo-950/80 border border-blue-400/40 rounded-2xl p-3 shadow-lg space-y-2.5 cursor-pointer hover:border-[#FACC15] transition",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-3 min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "w-10 h-10 rounded-xl bg-blue-600/30 border border-blue-400/40 flex items-center justify-center shrink-0",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bike, { className: "w-5 h-5 text-[#FACC15]" })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-1.5 flex-wrap",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xs font-black text-white truncate",
											children: ord.storeName
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[9px] font-bold px-1.5 py-0.5 bg-blue-500 text-white rounded uppercase",
											children: ord.status === "out_for_delivery" || ord.status === "collected_by_driver" ? "On The Way" : ord.deliveryDriverName ? "Driver Assigned" : ord.status === "ready_for_pickup" ? "Ready For Driver" : "Preparing"
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] text-gray-300 mt-0.5 truncate",
										children: ord.deliveryDriverName ? `Driver ${ord.deliveryDriverName} • Track live location & chat` : "View delivery PIN, live map & chat"
									})]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "w-4 h-4 text-gray-400 shrink-0" })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: (e) => {
									e.stopPropagation();
									setOrderModalSubMode("map");
									setSelectedMallOrder(ord);
								},
								className: "py-2 px-2.5 rounded-xl bg-[#0D47A1] hover:bg-blue-800 text-white font-black text-[11px] flex items-center justify-center gap-1.5 cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "w-3.5 h-3.5 text-[#FACC15]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Live Driver Map" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: (e) => {
									e.stopPropagation();
									setOrderModalSubMode("chat");
									setSelectedMallOrder(ord);
								},
								className: "py-2 px-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-[11px] flex items-center justify-center gap-1.5 cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquare, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Chat & VNs", unreadMsgs > 0 ? ` (${unreadMsgs})` : ""] })]
							})]
						})]
					}, ord.id);
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-4 gap-1 p-1.5 bg-[#141414] rounded-2xl border border-white/10 mb-4 shadow-inner",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setActiveTab("orders"),
						className: `py-2.5 px-1.5 rounded-xl font-black text-[11px] flex items-center justify-center gap-1 transition-all duration-200 cursor-pointer ${activeTab === "orders" ? "bg-[#FACC15] text-black shadow-lg shadow-yellow-400/20 scale-[1.02]" : "text-gray-400 hover:text-white bg-transparent hover:bg-white/5"}`,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Package, { className: `w-3.5 h-3.5 shrink-0 ${activeTab === "orders" ? "stroke-[2.5]" : "stroke-2"}` }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "ORDERS" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: `text-[9px] px-1.5 py-0.5 rounded-full font-bold ${activeTab === "orders" ? "bg-black text-[#FACC15]" : "bg-white/10 text-gray-400"}`,
								children: myMallOrders.length
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setActiveTab("cart"),
						className: `py-2.5 px-1.5 rounded-xl font-black text-[11px] flex items-center justify-center gap-1 transition-all duration-200 cursor-pointer ${activeTab === "cart" ? "bg-[#FACC15] text-black shadow-lg shadow-yellow-400/20 scale-[1.02]" : "text-gray-400 hover:text-white bg-transparent hover:bg-white/5"}`,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShoppingBag, { className: `w-3.5 h-3.5 shrink-0 ${activeTab === "cart" ? "stroke-[2.5]" : "stroke-2"}` }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "CART" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: `text-[9px] px-1.5 py-0.5 rounded-full font-bold ${activeTab === "cart" ? "bg-black text-[#FACC15]" : "bg-white/10 text-gray-400"}`,
								children: totalCartCount
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setActiveTab("food"),
						className: `py-2.5 px-1.5 rounded-xl font-black text-[11px] flex items-center justify-center gap-1 transition-all duration-200 cursor-pointer ${activeTab === "food" ? "bg-[#FACC15] text-black shadow-lg shadow-yellow-400/20 scale-[1.02]" : "text-gray-400 hover:text-white bg-transparent hover:bg-white/5"}`,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Utensils, { className: `w-3.5 h-3.5 shrink-0 ${activeTab === "food" ? "stroke-[2.5]" : "stroke-2"}` }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "FOOD" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: `text-[9px] px-1.5 py-0.5 rounded-full font-bold ${activeTab === "food" ? "bg-black text-[#FACC15]" : "bg-white/10 text-gray-400"}`,
								children: filteredFoodReservations.length
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setActiveTab("drink"),
						className: `py-2.5 px-1.5 rounded-xl font-black text-[11px] flex items-center justify-center gap-1 transition-all duration-200 cursor-pointer ${activeTab === "drink" ? "bg-[#FACC15] text-black shadow-lg shadow-yellow-400/20 scale-[1.02]" : "text-gray-400 hover:text-white bg-transparent hover:bg-white/5"}`,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wine, { className: `w-3.5 h-3.5 shrink-0 ${activeTab === "drink" ? "stroke-[2.5]" : "stroke-2"}` }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "DRINKS" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: `text-[9px] px-1.5 py-0.5 rounded-full font-bold ${activeTab === "drink" ? "bg-black text-[#FACC15]" : "bg-white/10 text-gray-400"}`,
								children: filteredDrinkReservations.length
							})
						]
					})
				]
			}),
			activeTab === "orders" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-4 animate-in fade-in duration-200",
				children: [myMallOrders.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative flex items-center",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-4 h-4 text-gray-400 absolute left-3.5 pointer-events-none" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "text",
							value: searchQuery,
							onChange: (e) => setSearchQuery(e.target.value),
							placeholder: "Search paid orders by store, item or code...",
							className: "w-full bg-[#141414] hover:bg-[#181818] focus:bg-[#181818] border border-white/10 focus:border-[#FACC15] text-white text-xs rounded-xl pl-10 pr-9 py-3 transition placeholder:text-gray-500 focus:outline-none shadow-sm font-medium"
						}),
						searchQuery && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setSearchQuery(""),
							className: "absolute right-2.5 text-gray-400 hover:text-white p-1 rounded-md transition cursor-pointer",
							title: "Clear search",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-3.5 h-3.5" })
						})
					]
				}), filteredMallOrders.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-[#141414] rounded-3xl p-8 border border-white/5 text-center shadow-lg my-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mx-auto mb-3.5",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Package, { className: "w-8 h-8 text-gray-500" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-white font-black text-base mb-1",
							children: searchQuery.trim() ? `No Orders matching "${searchQuery}"` : "No Paid Store Orders Yet"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-gray-400 text-xs max-w-xs mx-auto mb-5",
							children: "Once you pay for items from any Universal Band store, your paid order, items list, and collection code appear here."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => navigateTo("/menu"),
							className: "bg-[#FACC15] hover:bg-yellow-400 text-black font-extrabold px-5 py-2.5 rounded-xl text-xs inline-flex items-center gap-1.5 shadow-md shadow-yellow-400/20 transition cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Browse Stores & Menu" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "w-3.5 h-3.5" })]
						})
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "space-y-3.5",
					children: filteredMallOrders.map((ord) => {
						const isDelivery = ord.collectionMethod === "DELIVERY";
						const isCollected = ord.status === "collected" || ord.status === "delivered";
						const isReady = ord.status === "ready_for_pickup";
						const orderItems = Array.isArray(ord.items) ? ord.items : [];
						const statusLabel = isCollected ? isDelivery ? "DELIVERED" : "COLLECTED" : isReady ? isDelivery ? "READY FOR DRIVER" : "READY FOR PICKUP" : ord.status === "out_for_delivery" || ord.status === "collected_by_driver" ? "ON THE WAY" : "PAID • PREPARING";
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							onClick: () => setSelectedMallOrder(ord),
							className: "bg-[#161616] hover:bg-[#1C1C1C] rounded-2xl border border-white/10 hover:border-[#FACC15]/50 p-4 shadow-xl transition cursor-pointer space-y-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-start justify-between gap-2 pb-2.5 border-b border-white/10",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-1.5 flex-wrap",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Store, { className: "w-3.5 h-3.5 text-[#FACC15] shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
												className: "text-sm font-black text-white truncate",
												children: ord.storeName
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-[10px] text-gray-400 font-mono mt-0.5",
											children: [
												ord.orderNumber,
												" • ",
												isDelivery ? "Delivery" : `Pickup (${ord.collectionDate || "Today"})`
											]
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-right shrink-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: `inline-block text-[9px] font-black uppercase px-2 py-0.5 rounded-full border ${isCollected ? "bg-blue-950/80 text-blue-300 border-blue-500/40" : isReady ? "bg-emerald-950/80 text-emerald-300 border-emerald-500/40" : "bg-yellow-950/80 text-[#FACC15] border-[#FACC15]/40"}`,
											children: statusLabel
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-sm font-black text-[#FACC15] font-mono mt-1",
											children: ["R", Number(ord.total || 0).toFixed(2)]
										})]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1.5 bg-black/40 border border-white/5 rounded-xl p-2.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-[10px] font-black uppercase tracking-wider text-gray-400 block",
										children: [
											"Items Paid For (",
											orderItems.reduce((s, i) => s + (i.quantity || 1), 0),
											")"
										]
									}), orderItems.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "space-y-1",
										children: orderItems.map((it, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-start justify-between gap-2 text-xs",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "min-w-0",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "font-bold text-white",
													children: [(it.quantity || 1) > 1 ? `${it.quantity}x ` : "1x ", it.name]
												}), Array.isArray(it.removedIngredients) && it.removedIngredients.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "block text-[10px] text-rose-300",
													children: ["No ", it.removedIngredients.join(", ")]
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "font-mono text-gray-300 shrink-0",
												children: ["R", (Number(it.price || 0) * Number(it.quantity || 1)).toFixed(2)]
											})]
										}, `${it.id || it.name}-${idx}`))
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-gray-400",
										children: "Paid store order"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-2 pt-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-[11px] font-mono text-gray-300",
										children: [isDelivery ? "Delivery PIN: " : "Collection Code: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
											className: "text-[#FACC15] tracking-wider",
											children: isDelivery ? ord.deliveryPin || ord.collectionCode || "—" : ord.collectionCode || "—"
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "inline-flex items-center gap-1 text-[11px] font-black text-black bg-[#FACC15] px-3 py-1 rounded-xl",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "View Pass" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "w-3.5 h-3.5" })]
									})]
								})
							]
						}, ord.id);
					})
				})]
			}),
			activeTab === "cart" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-4 animate-in fade-in duration-200",
				children: cartEntries.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-[#141414] rounded-3xl p-8 border border-white/5 text-center shadow-lg my-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mx-auto mb-3.5",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShoppingBag, { className: "w-8 h-8 text-gray-500" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-white font-black text-base mb-1",
							children: "Your Shopping Cart is Empty"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-gray-400 text-xs max-w-xs mx-auto mb-5",
							children: "Explore our partner stores and menus to add delicious meals, snacks, and drinks to your cart."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => navigateTo("/menu"),
							className: "bg-[#FACC15] hover:bg-yellow-400 text-black font-extrabold px-5 py-2.5 rounded-xl text-xs inline-flex items-center gap-1.5 shadow-md shadow-yellow-400/20 transition cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Browse Menu & Stores" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "w-3.5 h-3.5" })]
						})
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "space-y-5",
					children: cartEntries.map(([storeId, storeItems]) => {
						const storeObj = stores.find((s) => s.id === storeId);
						const storeName = storeObj?.name || storeItems[0]?.storeName || "Venue Store";
						const storeLocation = storeObj?.location || "";
						const storeOwnerId = storeObj?.ownerId;
						const subtotal = storeItems.reduce((sum, item) => sum + item.price * (item.quantity || 1), 0);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-[#141414] border border-white/10 rounded-2xl p-4 shadow-xl space-y-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between pb-3 border-b border-white/10",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "w-8 h-8 rounded-xl bg-[#FACC15]/10 border border-[#FACC15]/30 flex items-center justify-center",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Store, { className: "w-4 h-4 text-[#FACC15]" })
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
											className: "text-sm font-black text-white",
											children: storeName
										}), storeLocation && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-[10px] text-gray-400 flex items-center gap-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "w-2.5 h-2.5 text-[#FACC15]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: storeLocation })]
										})] })]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => clearCart(storeId),
										className: "text-[10px] font-bold text-red-400 hover:text-red-300 bg-red-950/40 border border-red-500/20 px-2 py-1 rounded-lg transition cursor-pointer",
										children: "Clear Store Cart"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "space-y-2.5",
									children: storeItems.map((item) => {
										const itemImg = item.image || "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=400&q=80";
										const qty = item.quantity || 1;
										const itemTotal = item.price * qty;
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "bg-[#1c1c1c] rounded-xl p-3 border border-white/5 flex gap-3 items-center",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "w-14 h-14 rounded-lg overflow-hidden bg-black shrink-0 border border-white/10",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
													src: itemImg,
													alt: item.name,
													className: "w-full h-full object-cover"
												})
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex-1 min-w-0",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex items-start justify-between gap-1",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
															className: "text-xs font-black text-white truncate",
															children: item.name
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "text-xs font-black text-[#FACC15] font-mono",
															children: ["R", itemTotal.toFixed(2)]
														})]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
														className: "text-[10px] text-gray-400",
														children: [
															"R",
															item.price.toFixed(2),
															" each"
														]
													}),
													item.removedIngredients && item.removedIngredients.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
														className: "text-[9px] text-rose-300 bg-rose-950/60 px-1.5 py-0.5 rounded mt-1 inline-block",
														children: ["No ", item.removedIngredients.join(", No ")]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex items-center justify-between mt-2 pt-2 border-t border-white/5",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "flex items-center gap-2 bg-black/40 px-2 py-1 rounded-lg border border-white/10",
															children: [
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
																	type: "button",
																	onClick: () => updateCartQuantity(storeId, item.id, qty - 1),
																	className: "text-gray-400 hover:text-white transition cursor-pointer",
																	title: "Decrease quantity",
																	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Minus, { className: "w-3 h-3" })
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																	className: "text-xs font-black text-white font-mono px-1",
																	children: qty
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
																	type: "button",
																	onClick: () => updateCartQuantity(storeId, item.id, qty + 1),
																	className: "text-gray-400 hover:text-white transition cursor-pointer",
																	title: "Increase quantity",
																	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-3 h-3" })
																})
															]
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
															type: "button",
															onClick: () => removeFromCart(storeId, item.id),
															className: "text-gray-400 hover:text-red-400 p-1 rounded transition cursor-pointer",
															title: "Remove item",
															children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-4 h-4" })
														})]
													})
												]
											})]
										}, item.id);
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "pt-3 border-t border-white/10 flex items-center justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[10px] text-gray-400 block",
										children: "Subtotal"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-sm font-black text-white font-mono",
										children: ["R", subtotal.toFixed(2)]
									})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => setCheckoutStore({
											id: storeId,
											name: storeName,
											location: storeLocation,
											ownerId: storeOwnerId
										}),
										className: "bg-[#FACC15] hover:bg-yellow-400 active:scale-95 text-black font-black px-4 py-2.5 rounded-xl text-xs shadow-md transition flex items-center gap-1.5 cursor-pointer",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShoppingBag, { className: "w-3.5 h-3.5 stroke-[2.5]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Proceed to Checkout" })]
									})]
								})
							]
						}, storeId);
					})
				})
			}),
			(activeTab === "food" || activeTab === "drink") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-4 animate-in fade-in duration-200",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mb-4 space-y-2.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative flex items-center",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-4 h-4 text-gray-400 absolute left-3.5 pointer-events-none" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								value: searchQuery,
								onChange: (e) => setSearchQuery(e.target.value),
								placeholder: "Search store name...",
								className: "w-full bg-[#141414] hover:bg-[#181818] focus:bg-[#181818] border border-white/10 focus:border-[#FACC15] text-white text-xs rounded-xl pl-10 pr-9 py-3 transition placeholder:text-gray-500 focus:outline-none shadow-sm font-medium"
							}),
							searchQuery && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setSearchQuery(""),
								className: "absolute right-2.5 text-gray-400 hover:text-white p-1 rounded-md transition cursor-pointer",
								title: "Clear search",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-3.5 h-3.5" })
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar text-[11px]",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-[10px] text-gray-500 shrink-0 font-semibold mr-0.5 flex items-center gap-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Store, { className: "w-3 h-3 text-[#FACC15]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Stores:" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setSearchQuery(""),
								className: `px-2.5 py-1 rounded-full text-[10px] font-bold transition shrink-0 cursor-pointer ${!searchQuery ? "bg-[#FACC15] text-black font-extrabold shadow" : "bg-white/5 text-gray-400 hover:text-white border border-white/5"}`,
								children: "All Stores"
							}),
							storesWithReservations.map(({ id, name }) => {
								const isSelected = searchQuery.toLowerCase().trim() === name.toLowerCase().trim();
								return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setSearchQuery(name),
									className: `px-2.5 py-1 rounded-full text-[10px] font-bold transition shrink-0 cursor-pointer ${isSelected ? "bg-[#FACC15] text-black font-extrabold shadow" : "bg-white/5 text-gray-400 hover:text-white border border-white/5"}`,
									children: name
								}, id);
							})
						]
					})]
				}), loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "py-16 text-center text-gray-500 text-xs",
					children: "Loading your reservations..."
				}) : (activeTab === "food" ? filteredFoodReservations : filteredDrinkReservations).length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-[#141414] rounded-3xl p-8 border border-white/5 text-center shadow-lg my-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mx-auto mb-3.5",
							children: searchQuery.trim() ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Store, { className: "w-8 h-8 text-gray-500" }) : activeTab === "food" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Utensils, { className: "w-8 h-8 text-gray-500" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wine, { className: "w-8 h-8 text-gray-500" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-white font-black text-base mb-1",
							children: searchQuery.trim() ? `No ${activeTab === "food" ? "Food" : "Drinks"} for "${searchQuery}"` : `No ${activeTab === "food" ? "Food" : "Drinks"} Reserved Yet`
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-gray-400 text-xs max-w-xs mx-auto mb-5",
							children: searchQuery.trim() ? `You don't have any reserved ${activeTab} items for this store.` : activeTab === "food" ? "Pre-order delicious meals and platters for your event to skip the long venue queues." : "Pre-order your favorite beers, wines, and soft drinks ready for collection at the bar."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => navigateTo("/menu"),
							className: "bg-[#FACC15] hover:bg-yellow-400 text-black font-extrabold px-5 py-2.5 rounded-xl text-xs inline-flex items-center gap-1.5 shadow-md shadow-yellow-400/20 transition cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Browse ", activeTab === "food" ? "Food Menu" : "Drinks Menu"] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "w-3.5 h-3.5" })]
						})
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "space-y-3.5",
					children: (activeTab === "food" ? filteredFoodReservations : filteredDrinkReservations).map((item) => {
						const isDrink = isDrinkItem(item);
						const imageSrc = getItemImage(item, isDrink);
						const qty = item.quantity || 1;
						const priceVal = item.total || (item.price ? item.price * qty : 0);
						const formattedPrice = `R${Number(priceVal).toFixed(2)}`;
						const statusNormalized = (item.status || "paid").toLowerCase();
						const isPaid = statusNormalized === "paid" || statusNormalized === "reserved";
						const isCollected = statusNormalized === "collected";
						const isRefunded = statusNormalized === "refunded" || statusNormalized === "cancelled";
						const resolvedStoreName = getStoreNameForItem(item);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							onClick: () => navigateTo("/profile"),
							className: "bg-[#161616] hover:bg-[#1C1C1C] rounded-2xl border border-white/10 hover:border-[#FACC15]/40 p-3.5 shadow-xl transition-all duration-200 flex gap-3.5 cursor-pointer group relative",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "w-20 h-20 rounded-xl overflow-hidden bg-black shrink-0 relative border border-white/10",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: imageSrc,
									alt: item.itemName,
									className: "w-full h-full object-cover group-hover:scale-105 transition-transform duration-300",
									loading: "lazy",
									onError: (e) => {
										e.target.src = isDrink ? "https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&w=400&q=80" : "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=400&q=80";
									}
								}), item.isAlcohol && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "absolute bottom-1 right-1 bg-red-950/90 text-red-300 text-[8px] font-black px-1 rounded border border-red-500/40",
									children: "18+"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex-1 min-w-0 flex flex-col justify-between",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-start justify-between gap-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
												className: "text-sm font-black text-white leading-tight truncate group-hover:text-[#FACC15] transition",
												children: item.itemName
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-sm font-black text-[#FACC15] shrink-0 font-mono",
												children: formattedPrice
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-1 text-[11px] text-gray-300 mt-0.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "w-3 h-3 text-[#FACC15] shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "truncate font-semibold",
												children: resolvedStoreName
											})]
										}),
										item.removedIngredients && item.removedIngredients.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "mt-1",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-[10px] font-bold text-rose-300 bg-rose-950/60 border border-rose-500/40 px-2 py-0.5 rounded-md inline-block",
												children: ["Excluded: No ", item.removedIngredients.map((i) => i.charAt(0).toUpperCase() + i.slice(1)).join(", No ")]
											})
										})
									] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between pt-2 border-t border-white/5 mt-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-[11px] font-bold text-gray-300 bg-white/5 px-2 py-0.5 rounded-md border border-white/10",
											children: ["Qty: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-white font-mono",
												children: qty
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: `text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full border ${isPaid ? "bg-emerald-950/80 text-emerald-400 border-emerald-500/40" : isCollected ? "bg-blue-950/80 text-blue-400 border-blue-500/40" : isRefunded ? "bg-rose-950/80 text-rose-400 border-rose-500/40" : "bg-yellow-950/80 text-yellow-400 border-yellow-500/40"}`,
											children: item.status || "PAID"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mt-2.5 pt-2 border-t border-white/10 flex items-center justify-between",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-1.5 text-[11px] font-black text-black bg-[#FACC15] group-hover:bg-yellow-400 px-3 py-1.5 rounded-xl shadow-md transition",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(User, { className: "w-3.5 h-3.5 stroke-[2.5]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "SHOW PROFILE ONE QR" })]
										}), item.collectionCode && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-gray-400 font-mono text-[10px]",
											children: ["Code: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
												className: "text-white",
												children: item.collectionCode
											})]
										})]
									})
								]
							})]
						}, item.id);
					})
				})]
			}),
			checkoutStore && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StoreCartDrawer, {
				storeId: checkoutStore.id,
				storeName: checkoutStore.name,
				storeLocation: checkoutStore.location,
				storeOwnerId: checkoutStore.ownerId,
				isOpen: Boolean(checkoutStore),
				onClose: () => setCheckoutStore(null),
				onOrderCreated: (order) => {
					setCheckoutStore(null);
					setSelectedMallOrder(order);
				}
			}),
			selectedMallOrder && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MallOrderSuccessModal, {
				order: selectedMallOrder,
				isOpen: Boolean(selectedMallOrder),
				initialSubModal: orderModalSubMode,
				onClose: () => {
					setSelectedMallOrder(null);
					setOrderModalSubMode("summary");
				}
			})
		]
	});
};
export { FoodDrinksPage, FoodDrinksPage as default };
