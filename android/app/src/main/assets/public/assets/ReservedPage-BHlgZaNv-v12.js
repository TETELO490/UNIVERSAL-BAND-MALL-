import { r as __toESM } from "./rolldown-runtime-SbdDWaPq-v12.js";
import { Bt as CircleCheck, C as ShoppingBag, Ft as Clock, Ht as CircleAlert, N as RotateCcw, Q as MapPin, Wt as ChevronRight, c as Utensils, o as Wallet, sn as ArrowLeft, u as User, un as require_react, y as Store } from "./vendor-icons-O6RP-fHD-v12.js";
import { Cn as query, On as serverTimestamp, S as doesUserOwnReservation, Sn as onSnapshot, Tn as runTransaction, an as collection, cn as db, kn as setDoc, mn as getDoc, n as useApp, qt as isAlcoholItem, un as doc, vn as increment } from "./index-B7GAm4hK-v12.js";
import { t as require_jsx_runtime } from "./vendor-react-BIa8ob-y-v12.js";
// src/pages/ReservedPage.tsx
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var ReservedPage = () => {
	const { currentUser, navigateTo, setActiveModal, setSelectedStoreId, topUpWallet } = useApp();
	const [allReservations, setAllReservations] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [refundingId, setRefundingId] = (0, import_react.useState)(null);
	const [toast, setToast] = (0, import_react.useState)(null);
	const [filterMode, setFilterMode] = (0, import_react.useState)("active");
	const walletId = currentUser?.id && currentUser.id !== "guest_user" ? currentUser.id : "";
	(0, import_react.useEffect)(() => {
		if (!walletId) {
			setAllReservations([]);
			setLoading(false);
			return;
		}
		const q = query(collection(db, "reservations"));
		const unsubscribe = onSnapshot(q, (snapshot) => {
			const list = [];
			snapshot.forEach((docSnap) => {
				const data = docSnap.data();
				if (!doesUserOwnReservation(data, currentUser)) return;
				list.push({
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
			setAllReservations(list);
			setLoading(false);
		}, (error) => {
			console.warn("Error querying reservations for /reserved:", error);
			setLoading(false);
		});
		return () => unsubscribe();
	}, [
		walletId,
		currentUser?.id,
		currentUser?.idNumber,
		currentUser?.phone,
		currentUser?.customerQrId
	]);
	const activeItems = allReservations.filter((item) => item.status === "paid" || item.status === "reserved" || item.status === "reserved_for_event");
	const refundedCount = allReservations.filter((item) => item.status === "refunded").length;
	const displayedItems = filterMode === "active" ? activeItems : allReservations.filter((i) => i.status === "paid" || i.status === "reserved" || i.status === "reserved_for_event" || i.status === "refunded");
	const groupedByStore = displayedItems.reduce((acc, item) => {
		const sName = item.storeName || "Venue Store";
		const sId = item.storeId || "";
		if (!acc[sName]) acc[sName] = {
			storeId: sId,
			storeName: sName,
			items: [],
			groupTotal: 0
		};
		acc[sName].items.push(item);
		const cost = Number(item.price ?? item.total ?? 0);
		acc[sName].groupTotal += cost;
		return acc;
	}, {});
	const groupsList = Object.values(groupedByStore);
	const formatPaidAt = (val) => {
		if (!val) return "Recently";
		let dateObj;
		if (typeof val.toDate === "function") dateObj = val.toDate();
		else if (typeof val.seconds === "number") dateObj = /* @__PURE__ */ new Date(val.seconds * 1e3);
		else if (val instanceof Date) dateObj = val;
		else dateObj = new Date(val);
		if (isNaN(dateObj.getTime())) return "Recently";
		return dateObj.toLocaleDateString([], {
			day: "numeric",
			month: "short",
			hour: "2-digit",
			minute: "2-digit"
		});
	};
	const handleRefund = async (item) => {
		if (refundingId || item.status === "refunded") return;
		const itemPrice = Number(item.price ?? item.total ?? 0);
		const refundAmount = Number((itemPrice * .9).toFixed(2));
		setRefundingId(item.id);
		setToast(null);
		try {
			const wRef = doc(db, "wallets", walletId);
			const rRef = doc(db, "reservations", item.id);
			if (!(await getDoc(wRef)).exists()) await setDoc(wRef, {
				userId: walletId,
				balance: currentUser.walletBalance,
				updatedAt: (/* @__PURE__ */ new Date()).toISOString()
			});
			await runTransaction(db, async (t) => {
				if (!(await t.get(wRef)).exists()) t.set(wRef, {
					userId: walletId,
					balance: currentUser.walletBalance + refundAmount,
					updatedAt: (/* @__PURE__ */ new Date()).toISOString()
				});
				else t.update(wRef, { balance: increment(refundAmount) });
				t.update(rRef, {
					status: "refunded",
					refundedAt: serverTimestamp(),
					refundAmount
				});
			});
			await topUpWallet(refundAmount);
			setToast({
				message: `Refund of R${refundAmount.toFixed(2)} completed!`,
				type: "success"
			});
		} catch (err) {
			console.warn("Refund transaction error:", err);
			setToast({
				message: String(err?.message || err || "Refund failed"),
				type: "error"
			});
		} finally {
			setRefundingId(null);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "pb-28 pt-3 px-4 max-w-lg mx-auto min-h-screen text-white",
		children: [
			toast && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed top-16 left-1/2 -translate-x-1/2 z-50 w-[90%] max-w-sm animate-in fade-in slide-in-from-top-4 duration-200",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: `px-4 py-3 rounded-2xl font-black text-xs shadow-2xl flex items-center justify-between border-2 ${toast.type === "success" ? "bg-[#FACC15] text-black border-black" : "bg-rose-500 text-white border-rose-700"}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [toast.type === "success" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "w-5 h-5 rounded-full bg-black text-[#FACC15] flex items-center justify-center text-[10px]",
							children: "✓"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "w-5 h-5 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: toast.message })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setToast(null),
						className: "text-black font-black text-sm ml-2 cursor-pointer",
						children: "✕"
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between mb-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: () => navigateTo("/"),
						className: "flex items-center gap-1.5 text-xs font-bold text-gray-400 hover:text-white bg-white/5 px-3 py-1.5 rounded-xl border border-white/10 transition cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Stores" })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
							className: "text-base font-extrabold text-white flex items-center justify-center gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Utensils, { className: "w-4 h-4 text-[#FACC15]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Reserved Food & Drinks" })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[10px] text-gray-400",
							children: walletId ? `${currentUser.fullName || currentUser.name}` : "Personal Reservations"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: () => setActiveModal("wallet"),
						className: "flex items-center gap-1 text-xs font-black text-black bg-[#FACC15] hover:bg-yellow-400 px-3 py-1.5 rounded-xl transition cursor-pointer shadow-md",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wallet, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["R", currentUser.walletBalance.toFixed(0)] })]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-[#141414] border border-white/5 rounded-2xl p-1 mb-4 flex items-center justify-between gap-1 shadow-inner",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => setFilterMode("active"),
					className: `flex-1 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer flex items-center justify-center gap-1.5 ${filterMode === "active" ? "bg-[#FACC15] text-black shadow" : "text-gray-400 hover:text-white"}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Utensils, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
						"Active Reserved (",
						activeItems.length,
						")"
					] })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => setFilterMode("all"),
					className: `flex-1 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer flex items-center justify-center gap-1.5 ${filterMode === "all" ? "bg-[#FACC15] text-black shadow" : "text-gray-400 hover:text-white"}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
						"All / Refunded (",
						refundedCount,
						")"
					] })]
				})]
			}),
			loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "text-center py-16 text-xs text-gray-400",
				children: "Loading reserved items..."
			}) : displayedItems.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "text-center py-16 px-4 bg-[#121212] border border-white/5 rounded-2xl",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShoppingBag, { className: "w-12 h-12 text-gray-600 mx-auto mb-3" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "text-base font-extrabold text-white mb-1",
						children: "No reserved items yet"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-gray-400 max-w-xs mx-auto mb-4",
						children: "You do not have any active food or drinks pre-orders. Choose a store to reserve and pay ahead from your cashless wristband."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: () => navigateTo("/"),
						className: "inline-flex items-center gap-1.5 bg-[#FACC15] hover:bg-yellow-400 text-black font-extrabold text-xs px-4 py-2.5 rounded-xl shadow transition cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Browse Store Menus" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "w-4 h-4 stroke-[3]" })]
					})
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-5",
				children: groupsList.map((group) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-[#121212] border border-white/10 rounded-2xl overflow-hidden shadow-xl",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-gradient-to-r from-zinc-900 to-black px-4 py-3 border-b border-white/10 flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-1.5 text-sm font-black text-[#FACC15]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Store, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: group.storeName })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-1 text-[10px] text-gray-400 mt-0.5 font-mono",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "w-3 h-3 text-gray-500" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Store ID: ", group.storeId] })]
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-right",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[10px] text-gray-400 uppercase font-semibold",
								children: "Subtotal"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-sm font-black text-[#FACC15]",
								children: ["R", group.groupTotal.toFixed(2)]
							})]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "p-3 divide-y divide-white/5",
						children: group.items.map((item) => {
							const price = Number(item.price ?? item.total ?? 0);
							const refundAmount = price * .9;
							const isRefunded = item.status === "refunded";
							const isRefunding = refundingId === item.id;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								onClick: () => !isRefunded && navigateTo("/profile"),
								className: `py-3.5 px-3 first:pt-2 last:pb-2 rounded-2xl transition border ${!isRefunded ? "hover:bg-white/5 hover:border-[#FACC15]/40 border-transparent cursor-pointer group" : "border-transparent opacity-80"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-start justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-xs font-black text-white leading-snug group-hover:text-[#FACC15] transition",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Reserved at " }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[#FACC15]",
													children: item.storeName || group.storeName
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: ": " }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-white underline decoration-[#FACC15] underline-offset-2",
													children: item.itemName
												})
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-2 space-y-1 text-[11px] text-gray-300",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center gap-2 flex-wrap",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-gray-400",
															children: "Price:"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "font-extrabold text-[#FACC15]",
															children: ["R", price.toFixed(0)]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-gray-500",
															children: "•"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-gray-400",
															children: "Status:"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: `inline-flex items-center gap-1 text-[10px] font-black uppercase px-1.5 py-0.2 rounded border ${isRefunded ? "text-zinc-400 bg-zinc-800 border-zinc-700" : "text-emerald-400 bg-emerald-500/10 border-emerald-500/30"}`,
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-2.5 h-2.5" }), item.status]
														})
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center gap-1.5 text-[10px] text-gray-400",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "w-3 h-3 text-gray-500 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Paid At: ", formatPaidAt(item.paidAt)] })]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "bg-black/50 p-2 rounded-lg border border-white/5 space-y-0.5",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "flex items-center justify-between text-[10px]",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																className: "text-gray-400 font-semibold",
																children: item.reservedForOther ? "Beneficiary Customer ID:" : "Collection Customer ID:"
															}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																className: "font-mono font-bold text-[#FACC15]",
																children: item.customerId || currentUser.idNumber || currentUser.id
															})]
														}),
														item.reservedForOther && item.beneficiaryName && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "text-[10px] text-emerald-400 font-semibold",
															children: ["For: ", item.beneficiaryName]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
															className: "text-[9px] text-gray-400 italic pt-0.5",
															children: "\"Use this ID to collect your food if you don't have QR or NFC\""
														})
													]
												}),
												isAlcoholItem(item) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "pt-1",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "inline-flex items-center gap-1 text-[10px] font-black text-amber-300 bg-amber-500/15 border border-amber-500/40 px-2 py-0.5 rounded-md",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "18+ - Collect with ID" })
													})
												})
											]
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-right shrink-0",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: `text-base font-black ${isRefunded ? "text-gray-500 line-through" : "text-[#FACC15]"}`,
											children: ["R", price.toFixed(0)]
										})
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-3 pt-2.5 border-t border-white/5 flex flex-wrap items-center justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										disabled: isRefunded,
										onClick: (e) => {
											e.stopPropagation();
											navigateTo("/profile");
										},
										className: "min-h-[44px] bg-[#FACC15] hover:bg-yellow-400 disabled:opacity-40 disabled:cursor-not-allowed active:scale-95 text-black font-extrabold text-xs px-3.5 py-2 rounded-xl flex items-center gap-1.5 shadow transition cursor-pointer",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(User, { className: "w-3.5 h-3.5 stroke-[2.5]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "SHOW PROFILE ONE QR" })]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										disabled: isRefunded || isRefunding,
										onClick: (e) => {
											e.stopPropagation();
											handleRefund(item);
										},
										className: `font-black text-xs px-3.5 py-2 rounded-xl transition cursor-pointer shadow ${isRefunded ? "bg-zinc-800 text-gray-500 border border-white/5 cursor-not-allowed opacity-60" : "bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 active:scale-95 disabled:opacity-50"}`,
										children: isRefunding ? "Processing..." : `REFUND R${refundAmount.toFixed(2)}`
									})]
								})]
							}, item.id);
						})
					})]
				}, group.storeName))
			})
		]
	});
};
export { ReservedPage, ReservedPage as default };
