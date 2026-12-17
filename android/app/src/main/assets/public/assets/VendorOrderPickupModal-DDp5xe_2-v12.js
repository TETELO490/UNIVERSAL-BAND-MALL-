import { r as __toESM } from "./rolldown-runtime-SbdDWaPq-v12.js";
import { B as Phone, Bt as CircleCheck, C as ShoppingBag, Ht as CircleAlert, L as QrCode, Pt as Coins, n as X, un as require_react } from "./vendor-icons-O6RP-fHD-v12.js";
import { Qt as getDeliveryOptionLabel, Xt as MALL_FEES, n as useApp } from "./index-B7GAm4hK-v12.js";
import { t as Scanner } from "./Scanner-C21YsYMM-v12.js";
import { t as require_jsx_runtime } from "./vendor-react-BIa8ob-y-v12.js";
// src/components/mall/VendorOrderPickupModal.tsx
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var VendorOrderPickupModal = ({ storeId, storeName, isOpen, onClose }) => {
	const { mallOrders, releaseMallOrderByQr, releaseMallOrderByPhone, verifyDriverStorePickup, confirmStoreHandoverToDriver } = useApp();
	const [activeTab, setActiveTab] = (0, import_react.useState)("qr");
	const [phoneNumberInput, setPhoneNumberInput] = (0, import_react.useState)("");
	const [scanResult, setScanResult] = (0, import_react.useState)(null);
	const [driverVerification, setDriverVerification] = (0, import_react.useState)(null);
	const [isProcessingPhone, setIsProcessingPhone] = (0, import_react.useState)(false);
	const [isConfirmingHandover, setIsConfirmingHandover] = (0, import_react.useState)(false);
	if (!isOpen) return null;
	const cleanDigits = phoneNumberInput.replace(/[^0-9]/g, "");
	const matchingOrders = cleanDigits.length >= 6 ? mallOrders.filter((o) => {
		const oDigits = (o.customerPhone || "").replace(/[^0-9]/g, "");
		const phoneMatch = oDigits.includes(cleanDigits) || cleanDigits.includes(oDigits);
		const storeMatch = !storeId || o.storeId === storeId;
		const isPaidOrder = o.paymentStatus !== "WAITING FOR PAYMENT" && o.paymentStatus !== "PENDING_PAYMENT";
		const statusMatch = o.status === "ready_for_pickup" || o.status === "paid" || o.status === "driver_assigned";
		return phoneMatch && storeMatch && isPaidOrder && statusMatch;
	}) : [];
	const handleQrVerified = async (scannedText) => {
		setDriverVerification(null);
		setScanResult(null);
		let isDriverQr = scannedText.includes("DRIVER_STORE_PICKUP");
		try {
			const parsed = JSON.parse(scannedText);
			if (parsed?.type === "DRIVER_STORE_PICKUP" || parsed?.driverId) isDriverQr = true;
		} catch (e) {}
		if (isDriverQr) {
			const res = await verifyDriverStorePickup(scannedText, storeId);
			if (!res.success) setScanResult({
				success: false,
				message: res.message || "Wrong driver"
			});
			else if (res.driver && res.order) setDriverVerification({
				order: res.order,
				driver: res.driver
			});
			return;
		}
		try {
			const res = await releaseMallOrderByQr(scannedText, storeId);
			setScanResult({
				success: res.success,
				order: res.order,
				message: res.message
			});
		} catch (err) {
			setScanResult({
				success: false,
				message: err?.message || "Failed to verify QR order."
			});
		}
	};
	const handleConfirmDriverHandover = async () => {
		if (!driverVerification) return;
		setIsConfirmingHandover(true);
		try {
			const res = await confirmStoreHandoverToDriver(driverVerification.order.id);
			if (res.success) {
				setScanResult({
					success: true,
					order: res.order,
					message: "Driver has collected the order. Shop has done its part."
				});
				setDriverVerification(null);
			} else setScanResult({
				success: false,
				message: res.message
			});
		} catch (err) {
			setScanResult({
				success: false,
				message: err?.message || "Error confirming collection"
			});
		} finally {
			setIsConfirmingHandover(false);
		}
	};
	const handlePhoneCollect = async (orderId) => {
		setIsProcessingPhone(true);
		setScanResult(null);
		try {
			const res = await releaseMallOrderByPhone(phoneNumberInput, storeId, orderId);
			setScanResult({
				success: res.success,
				order: res.order,
				message: res.message,
				feeBreakdown: res.success ? {
					total: res.feeCharged,
					store: res.storeEarned,
					admin: res.adminEarned
				} : void 0
			});
		} catch (err) {
			setScanResult({
				success: false,
				message: err?.message || "Error executing phone lookup collection."
			});
		} finally {
			setIsProcessingPhone(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4 animate-in fade-in duration-200",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-md bg-white text-black rounded-3xl overflow-hidden shadow-2xl border border-gray-100 flex flex-col max-h-[92vh]",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-[#0D47A1] text-white p-4 flex items-center justify-between shrink-0 shadow-md",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShoppingBag, { className: "w-5 h-5 text-white" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-sm font-black tracking-tight leading-tight",
							children: "Order Pickup & Scanner"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-[10px] text-blue-200",
							children: [storeName, " • Universal Band Mall"]
						})] })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onClose,
						className: "w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition cursor-pointer",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-2 p-2 bg-gray-100 border-b border-gray-200 gap-1.5 shrink-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => {
							setActiveTab("qr");
							setScanResult(null);
						},
						className: `py-2 px-3 rounded-xl text-xs font-black transition cursor-pointer flex items-center justify-center gap-1.5 ${activeTab === "qr" ? "bg-white text-[#0D47A1] shadow-sm" : "text-gray-600 hover:text-black"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(QrCode, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Scan Customer QR (Free)" })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => {
							setActiveTab("phone");
							setScanResult(null);
						},
						className: `py-2 px-3 rounded-xl text-xs font-black transition cursor-pointer flex items-center justify-center gap-1.5 ${activeTab === "phone" ? "bg-white text-[#D32F2F] shadow-sm" : "text-gray-600 hover:text-black"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Phone, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: MALL_FEES.PHONE_LOOKUP_TOTAL > 0 ? `Phone Lookup (R${MALL_FEES.PHONE_LOOKUP_TOTAL} Fee)` : "Phone Lookup (Free)" })]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-4 overflow-y-auto space-y-4",
					children: [
						driverVerification && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-4 bg-emerald-50 border-2 border-emerald-400 rounded-2xl text-xs space-y-3 animate-in zoom-in-95 shadow-md",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-5 h-5 text-emerald-600 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "font-black text-sm text-emerald-950",
										children: [
											"This is the correct driver - ",
											driverVerification.driver.name,
											" - ",
											driverVerification.driver.plate,
											" - for Order ",
											driverVerification.order.orderNumber
										]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-3 bg-white p-3 rounded-xl border border-emerald-200",
									children: [driverVerification.driver.photo ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
										src: driverVerification.driver.photo,
										alt: driverVerification.driver.name,
										className: "w-14 h-14 rounded-full object-cover border-2 border-emerald-500 shrink-0"
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "w-14 h-14 rounded-full bg-emerald-100 border-2 border-emerald-500 flex items-center justify-center font-black text-lg text-emerald-800 shrink-0",
										children: (driverVerification.driver.name || "D").charAt(0).toUpperCase()
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "font-black text-sm text-gray-900",
											children: driverVerification.driver.name
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-xs text-gray-600",
											children: ["Plate Number: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
												className: "text-gray-900",
												children: driverVerification.driver.plate
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-[11px] text-gray-500",
											children: [
												"Order: ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: driverVerification.order.orderNumber }),
												" (",
												driverVerification.order.customerName,
												")"
											]
										})
									] })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-[11px] text-gray-700 bg-emerald-100/60 p-2.5 rounded-xl border border-emerald-200",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Items to give to driver:" }),
										" ",
										driverVerification.order.items.map((i) => `${i.quantity}x ${i.name}`).join(", ")
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: isConfirmingHandover,
									onClick: handleConfirmDriverHandover,
									className: "w-full py-3 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-black text-xs rounded-xl shadow-lg transition cursor-pointer flex items-center justify-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isConfirmingHandover ? "Confirming..." : "Confirm Collection" })]
								})
							]
						}),
						scanResult && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: `p-3.5 rounded-2xl border flex items-start gap-3 animate-in fade-in ${scanResult.success ? "bg-emerald-50 border-emerald-300 text-emerald-900" : "bg-red-50 border-red-300 text-red-900"}`,
							children: [scanResult.success ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-5 h-5 text-emerald-600 shrink-0 mt-0.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "w-5 h-5 text-red-600 shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex-1 text-xs",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
										className: "font-black text-sm",
										children: scanResult.success ? scanResult.order?.collectionMethod === "DELIVERY" ? "DRIVER PICKUP VERIFIED • OUT FOR DELIVERY" : "PARCEL RELEASED • COLLECTED" : "SCAN NOTICE"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-0.5",
										children: scanResult.message
									}),
									scanResult.order && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mt-2 pt-2 border-t border-emerald-200 space-y-1 text-[11px]",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Order:" }),
												" ",
												scanResult.order.orderNumber,
												" (",
												scanResult.order.customerName,
												")"
											] }),
											scanResult.order.collectionMethod === "DELIVERY" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text-emerald-800 font-bold",
												children: [
													"🛵 ",
													getDeliveryOptionLabel(scanResult.order.deliveryType, scanResult.order.deliveryTypeLabel),
													scanResult.order.deliveryDriverName ? ` • Driver: ${scanResult.order.deliveryDriverName} (${scanResult.order.deliveryDriverPlate || "Courier"})` : ""
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Items:" }),
												" ",
												scanResult.order.items.map((i) => `${i.quantity}x ${i.name}`).join(", ")
											] })
										]
									}),
									scanResult.feeBreakdown && MALL_FEES.PHONE_LOOKUP_TOTAL > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mt-2 p-2 rounded-xl bg-white/80 border border-emerald-200 text-[11px] font-bold text-gray-800",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-emerald-700 block",
												children: [
													"💰 R",
													MALL_FEES.PHONE_LOOKUP_TOTAL.toFixed(2),
													" Lookup Fee Split:"
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
												"• R",
												scanResult.feeBreakdown.store.toFixed(2),
												" credited to YOUR Store Owner Wallet"
											] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
												"• R",
												scanResult.feeBreakdown.admin.toFixed(2),
												" credited to Universal Band Mall Admin"
											] })
										]
									})
								]
							})]
						}),
						activeTab === "qr" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-blue-50 border border-blue-200 rounded-2xl p-2.5 text-xs text-blue-900 flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(QrCode, { className: "w-4 h-4 text-[#0D47A1] shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "100% Free Verification:" }), " Point camera at Customer Collection QR OR Driver Store Pickup QR."] })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "rounded-2xl overflow-hidden border-2 border-gray-200",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scanner, {
										mode: "raw",
										onTicketVerified: handleQrVerified,
										onClose
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-3 bg-gray-50 rounded-2xl border border-gray-200 text-xs space-y-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[11px] font-black text-gray-800 block",
										children: "OR Enter 6-Digit PIN (Driver or Collection PIN):"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "text",
											placeholder: "Enter 6-digit PIN code...",
											id: "vendor-manual-pin-input",
											className: "flex-1 bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs font-mono font-bold focus:outline-none focus:border-[#0D47A1]",
											onKeyDown: (e) => {
												if (e.key === "Enter") {
													const val = e.target.value;
													if (val) handleQrVerified(val);
												}
											}
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => {
												const el = document.getElementById("vendor-manual-pin-input");
												if (el && el.value) handleQrVerified(el.value);
											},
											className: "py-2 px-3 bg-[#0D47A1] text-white font-bold text-xs rounded-xl shadow cursor-pointer active:scale-95",
											children: "Verify PIN"
										})]
									})]
								})
							]
						}),
						activeTab === "phone" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-amber-50 border border-amber-200 rounded-2xl p-3 text-xs text-amber-900 space-y-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-1.5 font-black text-amber-950",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Coins, { className: "w-4 h-4 text-amber-700" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Phone Number Lookup Rule" })]
									}), MALL_FEES.PHONE_LOOKUP_TOTAL > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-[11px] leading-relaxed text-amber-800",
										children: [
											"When a customer collects using their phone number without a QR code, an",
											" ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
												"R",
												MALL_FEES.PHONE_LOOKUP_TOTAL.toFixed(2),
												" fee"
											] }),
											" is charged.",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
											"• ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: ["R", MALL_FEES.PHONE_LOOKUP_STORE_SHARE.toFixed(2)] }),
											" is automatically credited to",
											" ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "YOUR store wallet" }),
											".",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
											"• ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: ["R", MALL_FEES.PHONE_LOOKUP_PLATFORM_SHARE.toFixed(2)] }),
											" is credited to the Universal Band Mall platform."
										]
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-[11px] leading-relaxed text-amber-800",
										children: [
											"Testing mode active: Phone number lookup collection is currently ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "free (R0.00 fee)" }),
											"."
										]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "text-xs font-black text-gray-800 flex items-center gap-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Phone, { className: "w-3.5 h-3.5 text-[#D32F2F]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Enter Customer Phone Number:" })]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "relative flex items-center",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "tel",
											value: phoneNumberInput,
											onChange: (e) => setPhoneNumberInput(e.target.value),
											placeholder: "e.g. 0712345678 or +27...",
											className: "w-full bg-gray-50 border-2 border-gray-300 focus:border-[#D32F2F] rounded-xl px-3.5 py-2.5 text-xs text-gray-900 font-bold focus:outline-none"
										}), phoneNumberInput && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => setPhoneNumberInput(""),
											className: "absolute right-3 text-gray-400 hover:text-gray-600 text-xs font-bold",
											children: "Clear"
										})]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between text-xs font-black text-gray-700",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "READY FOR PICKUP ORDERS" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-gray-500 font-mono",
											children: [
												matchingOrders.length,
												" ",
												matchingOrders.length === 1 ? "match" : "matches"
											]
										})]
									}), matchingOrders.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "p-6 text-center text-gray-500 bg-gray-50 rounded-2xl border border-dashed border-gray-300 text-xs",
										children: cleanDigits.length < 6 ? "Type customer phone number above to find orders." : `No active pickup orders found for "${phoneNumberInput}" at ${storeName}.`
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "space-y-2.5",
										children: matchingOrders.map((ord) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "bg-gray-50 rounded-2xl p-3.5 border-2 border-gray-200 hover:border-[#D32F2F] transition space-y-2",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-start justify-between",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "text-xs font-black text-gray-900 block",
														children: [
															ord.orderNumber,
															" • ",
															ord.customerName
														]
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "text-[11px] text-gray-500",
														children: [
															"Phone: ",
															ord.customerPhone,
															" • Paid R",
															ord.total.toFixed(2)
														]
													})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "bg-amber-100 text-amber-800 text-[10px] font-black px-2 py-0.5 rounded-full",
														children: "READY"
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "text-[11px] text-gray-700 bg-white p-2 rounded-xl border border-gray-200",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Items:" }),
														" ",
														ord.items.map((i) => `${i.quantity}x ${i.name}${i.removedIngredients && i.removedIngredients.length > 0 ? ` (No ${i.removedIngredients.join(", ")})` : ""}`).join("; ")
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													disabled: isProcessingPhone,
													onClick: () => handlePhoneCollect(ord.id),
													className: "w-full py-2.5 px-3 bg-[#D32F2F] hover:bg-red-700 text-white font-black text-xs rounded-xl shadow transition active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Coins, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: MALL_FEES.PHONE_LOOKUP_TOTAL > 0 ? `Hand Over Parcel & Charge R${MALL_FEES.PHONE_LOOKUP_TOTAL} Fee (+R${MALL_FEES.PHONE_LOOKUP_STORE_SHARE} to Wallet)` : "Hand Over Parcel via Phone Lookup (Free)" })]
												})
											]
										}, ord.id))
									})]
								})
							]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-3 bg-gray-50 border-t border-gray-200 shrink-0 flex items-center justify-between text-xs text-gray-500",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Universal Band Mall Handover" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onClose,
						className: "text-gray-700 hover:text-black font-bold cursor-pointer",
						children: "Close"
					})]
				})
			]
		})
	});
};
export { VendorOrderPickupModal as t };
