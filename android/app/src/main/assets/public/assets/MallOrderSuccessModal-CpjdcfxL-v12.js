import { r as __toESM } from "./rolldown-runtime-SbdDWaPq-v12.js";
import { B as Phone, Bt as CircleCheck, I as Radio, Q as MapPin, X as MessageSquare, Xt as Calendar, dt as Info, n as X, u as User, un as require_react, x as Sparkles } from "./vendor-icons-O6RP-fHD-v12.js";
import { Qt as getDeliveryOptionLabel, Ut as isValidCoordinatePair, Wt as parseCoordsFromAddress, Xt as MALL_FEES, n as useApp } from "./index-B7GAm4hK-v12.js";
import { n as DriverMapModal, t as DeliveryLiveChatModal } from "./DeliveryLiveChatModal-CrdBackk-v12.js";
import { t as require_jsx_runtime } from "./vendor-react-BIa8ob-y-v12.js";
// src/components/mall/MallOrderSuccessModal.tsx
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var MallOrderSuccessModal = ({ order, isOpen, onClose, initialSubModal = "summary" }) => {
	const { navigateTo, mallOrders, stores } = useApp();
	const [showLiveMap, setShowLiveMap] = (0, import_react.useState)(false);
	const [showDeliveryChat, setShowDeliveryChat] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (!isOpen) {
			setShowLiveMap(false);
			setShowDeliveryChat(false);
			return;
		}
		if (initialSubModal === "map") {
			setShowLiveMap(true);
			setShowDeliveryChat(false);
		} else if (initialSubModal === "chat") {
			setShowDeliveryChat(true);
			setShowLiveMap(false);
		} else {
			setShowLiveMap(false);
			setShowDeliveryChat(false);
		}
	}, [
		isOpen,
		order?.id,
		initialSubModal
	]);
	if (!isOpen || !order) return null;
	const liveOrder = mallOrders.find((o) => o.id === order.id) || order;
	const isDelivery = liveOrder.collectionMethod === "DELIVERY";
	const isToday = liveOrder.isTodayCollection || liveOrder.collectionDate === "Today";
	const isDeliveryActive = isDelivery && liveOrder.status !== "delivered" && liveOrder.status !== "collected" && liveOrder.status !== "cancelled";
	const hostStore = stores.find((s) => s.id === liveOrder.storeId);
	const storeLat = liveOrder.storeLat ?? liveOrder.vendorLat ?? hostStore?.lat;
	const storeLng = liveOrder.storeLng ?? liveOrder.vendorLng ?? hostStore?.lng;
	const parsedAddr = parseCoordsFromAddress(liveOrder.deliveryAddress || liveOrder.customerAddress);
	const customerLat = liveOrder.deliveryLat ?? liveOrder.customerLat ?? parsedAddr?.lat;
	const customerLng = liveOrder.deliveryLng ?? liveOrder.customerLng ?? parsedAddr?.lng;
	const hasDriverGps = isValidCoordinatePair(liveOrder.driverLat, liveOrder.driverLng);
	const unreadDriverCount = (liveOrder.deliveryMessages || []).filter((m) => {
		if (m.senderRole !== "driver") return false;
		if (!liveOrder.lastDeliveryCustomerReadAt) return true;
		return m.timestamp > liveOrder.lastDeliveryCustomerReadAt;
	}).length;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4 animate-in fade-in duration-200",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "w-full max-w-sm bg-white text-black rounded-3xl overflow-hidden shadow-2xl border border-gray-100 flex flex-col max-h-[92vh]",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-[#0D47A1] text-white p-4 flex items-center justify-between shrink-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-6 h-6 text-emerald-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-sm font-black tracking-tight leading-tight",
								children: isDelivery ? "Delivery Order Confirmed!" : "Order Paid & Confirmed!"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-[10px] text-blue-200",
								children: ["Universal Band Mall • ", liveOrder.orderNumber]
							})] })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: onClose,
							className: "w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition cursor-pointer",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-4 overflow-y-auto space-y-3.5 text-center",
						children: [
							isDelivery ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-[#0D47A1]/30 rounded-2xl p-3 text-left space-y-2.5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-[10px] font-black uppercase text-[#0D47A1] tracking-wider flex items-center gap-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "🛵" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "DELIVERY SERVICE MODULE" })]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "bg-[#0D47A1] text-white text-[9px] font-extrabold px-2 py-0.5 rounded-full",
											children: liveOrder.status === "delivered" ? "DELIVERED" : liveOrder.status === "out_for_delivery" || liveOrder.status === "collected_by_driver" ? "ON THE WAY" : liveOrder.deliveryDriverId ? "DRIVER ASSIGNED" : liveOrder.status === "ready_for_pickup" ? "READY FOR DRIVER" : "PREPARING"
										})]
									}),
									liveOrder.deliveryDriverName ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "bg-white p-2.5 rounded-xl border border-blue-200 text-xs text-gray-800 space-y-1",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center justify-between",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[10px] text-gray-500 font-bold",
													children: "Assigned Courier:"
												}), isDeliveryActive && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "inline-flex items-center gap-1 text-[9px] font-black text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded-full",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Radio, { className: "w-2.5 h-2.5 animate-pulse" }), hasDriverGps ? "Live GPS Active" : "Connecting GPS"]
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "font-black text-sm text-[#0D47A1]",
												children: liveOrder.deliveryDriverName
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "text-[11px] text-gray-600 flex items-center justify-between pt-0.5",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Plate: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: liveOrder.deliveryDriverPlate || "Courier" })] }), liveOrder.deliveryDriverPhone && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
													href: `tel:${liveOrder.deliveryDriverPhone}`,
													className: "text-[#0D47A1] font-bold underline",
													children: liveOrder.deliveryDriverPhone
												})]
											})
										]
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "bg-white/80 p-2 rounded-xl border border-blue-200 text-xs text-blue-900 flex items-center gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "w-2 h-2 rounded-full bg-amber-500 animate-ping" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Looking for closest driver in the area to accept..." })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-[11px] text-gray-700",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Drop-Off Destination:" }),
											" ",
											liveOrder.deliveryAddress || "Your Address"
										]
									}),
									isDeliveryActive && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "grid grid-cols-2 gap-2 pt-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => setShowLiveMap(true),
											className: "py-2.5 px-2.5 bg-[#0D47A1] hover:bg-blue-900 active:scale-95 text-white font-black text-[11px] rounded-xl flex items-center justify-center gap-1.5 cursor-pointer shadow transition",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "w-3.5 h-3.5 text-[#FACC15]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Live Driver Map" })]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => setShowDeliveryChat(true),
											className: "relative py-2.5 px-2.5 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-black text-[11px] rounded-xl flex items-center justify-center gap-1.5 cursor-pointer shadow transition",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquare, { className: "w-3.5 h-3.5" }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Chat & Voice Notes" }),
												unreadDriverCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "px-1.5 py-0.2 rounded-full bg-[#FACC15] text-black text-[9px] font-black",
													children: unreadDriverCount
												})
											]
										})]
									}),
									!isDeliveryActive && (liveOrder.deliveryMessages?.length || 0) > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => setShowDeliveryChat(true),
										className: "w-full py-2 px-3 bg-white hover:bg-gray-100 text-[#0D47A1] border border-blue-200 font-black text-[11px] rounded-xl flex items-center justify-center gap-1.5 cursor-pointer",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquare, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
											"View Delivery Chat History (",
											liveOrder.deliveryMessages?.length,
											")"
										] })]
									})
								]
							}) : isToday && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-emerald-50 border border-emerald-200 rounded-2xl p-3 text-left flex items-start gap-2.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-4 h-4 text-emerald-600 shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
									className: "text-xs font-black text-emerald-900",
									children: "⚡ TODAY PICKUP: Store Owner Notified!"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-[11px] text-emerald-700 mt-0.5 leading-snug",
									children: [
										"The store owner at ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: liveOrder.storeName }),
										" has received a notification showing what you ordered and is preparing your parcel."
									]
								})] })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-gray-50 border border-gray-200 rounded-2xl p-2.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[10px] font-black uppercase text-gray-500 tracking-wider block",
									children: isDelivery ? "Customer Delivery PIN (Backup)" : "Collection Code"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xl font-black text-[#0D47A1] tracking-widest font-mono",
									children: isDelivery ? liveOrder.deliveryPin || liveOrder.collectionCode || "—" : liveOrder.collectionCode
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-blue-50 p-4 rounded-2xl border border-[#0D47A1]/25 flex flex-col items-center justify-center space-y-2.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-extrabold text-[#0D47A1]",
									children: isDelivery ? "Added to your Profile ONE QR — show your Profile ONE QR to the driver on drop-off" : "Added to your Profile ONE QR — show your Profile ONE QR at the store counter to collect"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										onClose();
										navigateTo("/profile");
									},
									className: "w-full min-h-[44px] py-2.5 px-4 bg-[#0D47A1] hover:bg-blue-900 text-white font-black text-xs rounded-xl flex items-center justify-center gap-1.5 cursor-pointer transition",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(User, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Open My ONE QR on Profile" })]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-gray-50 rounded-2xl p-3 border border-gray-200 text-left space-y-1.5 text-xs text-gray-700",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between font-bold text-gray-900 pb-1 border-b border-gray-200",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: liveOrder.storeName }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-[#D32F2F]",
											children: [
												"R",
												liveOrder.total.toFixed(2),
												" Paid"
											]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-1.5 text-gray-600 text-[11px]",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, { className: "w-3.5 h-3.5 text-[#0D47A1] shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Type: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: isDelivery ? getDeliveryOptionLabel(liveOrder.deliveryType, liveOrder.deliveryTypeLabel) : "In-Store Collection" })] })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-1.5 text-gray-600 text-[11px]",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Phone, { className: "w-3.5 h-3.5 text-[#D32F2F] shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Customer Phone: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: liveOrder.customerPhone })] })]
									}),
									isDelivery && typeof liveOrder.deliveryFee === "number" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-[11px] text-emerald-700 font-bold",
										children: [
											"Delivery Fee (",
											getDeliveryOptionLabel(liveOrder.deliveryType, liveOrder.deliveryTypeLabel),
											"): R",
											liveOrder.deliveryFee.toFixed(2),
											" Included"
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "pt-1.5 text-[11px] text-gray-600 border-t border-gray-200",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "font-bold text-gray-800 block mb-0.5",
											children: [
												"Items Ordered (",
												liveOrder.totalQuantity,
												"):"
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
											className: "list-disc list-inside space-y-0.5 text-gray-600",
											children: liveOrder.items.map((item, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
												className: "text-left py-0.5",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "font-semibold text-gray-800",
														children: [
															item.quantity,
															"x ",
															item.name
														]
													}),
													" ",
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
														"(R",
														(item.price * item.quantity).toFixed(2),
														")"
													] }),
													item.removedIngredients && item.removedIngredients.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "block text-[10px] font-bold text-rose-700 pl-4",
														children: ["⚠️ Request: No ", item.removedIngredients.map((i) => i.charAt(0).toUpperCase() + i.slice(1)).join(", No ")]
													})
												]
											}, idx))
										})]
									})
								]
							}),
							!isDelivery && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-amber-50 border border-amber-200 rounded-2xl p-3 text-left text-xs text-amber-900 space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-1.5 font-black text-amber-950",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Info, { className: "w-3.5 h-3.5 text-amber-700 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "No QR Code with you?" })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-[11px] leading-relaxed text-amber-800",
									children: [
										"You can also collect your parcel by giving the vendor your phone number (",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: liveOrder.customerPhone }),
										").",
										" ",
										MALL_FEES.PHONE_LOOKUP_TOTAL > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
											"When using phone lookup, an ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
												"R",
												MALL_FEES.PHONE_LOOKUP_TOTAL.toFixed(2),
												" fee"
											] }),
											" is charged (R",
											MALL_FEES.PHONE_LOOKUP_STORE_SHARE,
											" to the store owner's wallet, R",
											MALL_FEES.PHONE_LOOKUP_PLATFORM_SHARE,
											" to Universal Band Mall)."
										] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
											"Testing mode active: phone lookup collection currently has ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "R0.00 fee" }),
											"."
										] })
									]
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "p-3 bg-gray-50 border-t border-gray-200 shrink-0",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: onClose,
							className: "w-full py-3 px-4 bg-[#D32F2F] hover:bg-red-700 text-white font-black text-xs rounded-xl shadow transition active:scale-95 cursor-pointer",
							children: "Done • Save to My Orders"
						})
					})
				]
			}),
			showLiveMap && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DriverMapModal, {
				isOpen: showLiveMap,
				onClose: () => setShowLiveMap(false),
				viewerRole: "customer",
				orderId: liveOrder.id,
				orderNumber: liveOrder.orderNumber,
				orderStatus: liveOrder.status,
				storeLat,
				storeLng,
				customerLat,
				customerLng,
				driverLat: liveOrder.driverLat,
				driverLng: liveOrder.driverLng,
				driverName: liveOrder.deliveryDriverName,
				driverPlate: liveOrder.deliveryDriverPlate,
				driverPhone: liveOrder.deliveryDriverPhone,
				driverLocationUpdatedAt: liveOrder.driverLocationUpdatedAt,
				storeLabel: liveOrder.storeName || liveOrder.storeLocation,
				customerLabel: liveOrder.deliveryAddress || liveOrder.customerName,
				unreadChatCount: unreadDriverCount,
				onOpenChat: () => {
					setShowLiveMap(false);
					setShowDeliveryChat(true);
				}
			}),
			showDeliveryChat && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DeliveryLiveChatModal, {
				order: liveOrder,
				isOpen: showDeliveryChat,
				onClose: () => setShowDeliveryChat(false),
				viewerRole: "customer",
				onOpenLiveMap: () => {
					setShowDeliveryChat(false);
					setShowLiveMap(true);
				}
			})
		]
	});
};
export { MallOrderSuccessModal as t };
