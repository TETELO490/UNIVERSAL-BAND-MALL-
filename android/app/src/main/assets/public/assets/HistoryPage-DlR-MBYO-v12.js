import { r as __toESM } from "./rolldown-runtime-SbdDWaPq-v12.js";
import { F as Receipt, Jt as ChartPie, Lt as CircleX, N as RotateCcw, St as FileSpreadsheet, Xt as Calendar, an as ArrowUpRight, c as Utensils, cn as ArrowDownLeft, kt as CreditCard, mt as History, o as Wallet, un as require_react, v as Ticket, x as Sparkles, yt as Funnel } from "./vendor-icons-O6RP-fHD-v12.js";
import { C as doesUserPersonallyOwnTicket, Cn as query, D as isLegacyTestTicket, Dt as isTicketPaid, Ln as where, Sn as onSnapshot, an as collection, cn as db, n as useApp } from "./index-B7GAm4hK-v12.js";
import { t as require_jsx_runtime } from "./vendor-react-BIa8ob-y-v12.js";
// src/pages/HistoryPage.tsx
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var HistoryPage = () => {
	const { currentUser, tickets, walletTransactions, setActiveModal, navigateTo } = useApp();
	const [firestoreTransactions, setFirestoreTransactions] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [dateFilter, setDateFilter] = (0, import_react.useState)("all");
	const [typeFilter, setTypeFilter] = (0, import_react.useState)("all");
	const [selectedTx, setSelectedTx] = (0, import_react.useState)(null);
	const walletId = currentUser?.id && currentUser.id !== "guest_user" ? currentUser.id : "";
	(0, import_react.useEffect)(() => {
		if (!walletId) {
			setFirestoreTransactions([]);
			setLoading(false);
			return;
		}
		const q = query(collection(db, "transactions"), where("userId", "==", walletId));
		const unsubscribe = onSnapshot(q, (snapshot) => {
			const list = [];
			snapshot.forEach((docSnap) => {
				const data = docSnap.data();
				list.push({
					id: docSnap.id,
					userId: data.userId || walletId,
					customerId: data.customerId,
					customerName: data.customerName,
					type: data.type || "food",
					description: data.description || "Transaction",
					amount: Number(data.amount || 0),
					storeId: data.storeId,
					storeName: data.storeName,
					paymentMethod: data.paymentMethod || "Wallet",
					status: data.status || "Paid",
					reference: data.reference,
					timestamp: data.timestamp,
					createdAt: data.createdAt || (/* @__PURE__ */ new Date()).toISOString()
				});
			});
			setFirestoreTransactions(list);
			setLoading(false);
		}, (error) => {
			console.warn("Error fetching spending transactions:", error);
			setLoading(false);
		});
		return () => unsubscribe();
	}, [walletId]);
	const allTransactions = (0, import_react.useMemo)(() => {
		if (!walletId) return [];
		const combined = [...firestoreTransactions];
		const existingIds = new Set(combined.map((t) => t.id));
		try {
			const localSpending = JSON.parse(localStorage.getItem("ub_spending_history") || "[]");
			for (const item of localSpending) {
				if (!item || item.userId !== walletId) continue;
				if (!existingIds.has(item.id)) {
					combined.push({
						id: item.id,
						userId: walletId,
						type: item.type || "food",
						description: item.description,
						amount: Number(item.amount),
						paymentMethod: item.paymentMethod || "Wallet",
						status: item.status || "Paid",
						storeName: item.storeName,
						reference: item.reference,
						timestamp: null,
						createdAt: item.date || (/* @__PURE__ */ new Date()).toISOString()
					});
					existingIds.add(item.id);
				}
			}
		} catch (e) {}
		for (const t of tickets) {
			if (isLegacyTestTicket(t)) continue;
			if (!doesUserPersonallyOwnTicket(t, currentUser)) continue;
			if (!isTicketPaid(t)) continue;
			const ticketTxId = `tx-ticket-${t.id}`;
			if (!existingIds.has(ticketTxId)) {
				const priceNum = parseFloat(t.price.replace(/[^\d.]/g, "")) || 0;
				combined.push({
					id: ticketTxId,
					userId: walletId,
					customerId: t.attendeePhone || t.customerPhone,
					customerName: t.attendeeName || t.customerName,
					type: "ticket",
					description: `Ticket: ${t.eventTitle || t.eventName}`,
					amount: priceNum,
					storeId: t.storeId,
					storeName: t.storeName,
					paymentMethod: t.payshapReference ? "PayShap" : "Wallet",
					status: t.status === "valid" || t.status === "Valid" ? "Paid" : "Used",
					reference: t.ticketId || t.bandCode,
					timestamp: null,
					createdAt: t.paidAt || t.createdAt || t.purchaseDate || (/* @__PURE__ */ new Date()).toISOString()
				});
				existingIds.add(ticketTxId);
			}
		}
		for (const wt of walletTransactions) {
			if (wt.userId && wt.userId !== walletId) continue;
			const wtId = wt.id || `tx-topup-${wt.date}`;
			if (!existingIds.has(wtId)) {
				combined.push({
					id: wtId,
					userId: walletId,
					type: wt.type === "refund" ? "refund" : wt.type === "purchase" ? "food" : "topup",
					description: wt.title || "Wallet Top-Up",
					amount: Math.abs(wt.amount),
					paymentMethod: wt.subtitle?.includes("Card") ? "Card" : "OneVoucher",
					status: "Paid",
					reference: wt.reference,
					timestamp: null,
					createdAt: wt.date.includes("T") ? wt.date : (/* @__PURE__ */ new Date()).toISOString()
				});
				existingIds.add(wtId);
			}
		}
		combined.sort((a, b) => {
			const timeA = new Date(a.createdAt).getTime() || 0;
			return (new Date(b.createdAt).getTime() || 0) - timeA;
		});
		return combined;
	}, [
		firestoreTransactions,
		tickets,
		walletTransactions,
		walletId,
		currentUser
	]);
	const filteredTransactions = (0, import_react.useMemo)(() => {
		const now = /* @__PURE__ */ new Date();
		const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
		const weekStart = todayStart - 6048e5;
		const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
		return allTransactions.filter((tx) => {
			if (typeFilter !== "all") {
				if (typeFilter === "food" && tx.type !== "food") return false;
				if (typeFilter === "drink" && tx.type !== "drink") return false;
				if (typeFilter === "ticket" && tx.type !== "ticket") return false;
				if (typeFilter === "topup" && tx.type !== "topup") return false;
				if (typeFilter === "refund" && tx.type !== "refund") return false;
			}
			if (dateFilter !== "all") {
				const txTime = new Date(tx.createdAt).getTime();
				if (isNaN(txTime)) return true;
				if (dateFilter === "today" && txTime < todayStart) return false;
				if (dateFilter === "week" && txTime < weekStart) return false;
				if (dateFilter === "month" && txTime < monthStart) return false;
			}
			return true;
		});
	}, [
		allTransactions,
		dateFilter,
		typeFilter
	]);
	const totalSpent = (0, import_react.useMemo)(() => {
		return allTransactions.filter((t) => t.type !== "topup" && t.status !== "Cancelled" && t.status !== "Refunded").reduce((acc, t) => acc + Math.abs(t.amount), 0);
	}, [allTransactions]);
	const totalRemainingBalance = currentUser.walletBalance;
	const handleExportCSV = () => {
		const headers = [
			"Date",
			"Time",
			"Transaction ID",
			"Type",
			"Description",
			"Venue / Store",
			"Amount (ZAR)",
			"Payment Method",
			"Status",
			"Reference"
		];
		const rows = filteredTransactions.map((tx) => {
			const dt = new Date(tx.createdAt);
			const datePart = !isNaN(dt.getTime()) ? dt.toLocaleDateString() : "N/A";
			const timePart = !isNaN(dt.getTime()) ? dt.toLocaleTimeString([], {
				hour: "2-digit",
				minute: "2-digit"
			}) : "N/A";
			return [
				`"${datePart}"`,
				`"${timePart}"`,
				`"${tx.id}"`,
				`"${tx.type.toUpperCase()}"`,
				`"${(tx.description || "").replace(/"/g, "\"\"")}"`,
				`"${(tx.storeName || "Universal Band Hub").replace(/"/g, "\"\"")}"`,
				tx.type === "topup" ? `+${tx.amount.toFixed(2)}` : `-${tx.amount.toFixed(2)}`,
				`"${tx.paymentMethod}"`,
				`"${tx.status}"`,
				`"${tx.reference || "N/A"}"`
			].join(",");
		});
		const csvContent = [headers.join(","), ...rows].join("\n");
		const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
		const url = URL.createObjectURL(blob);
		const link = document.createElement("a");
		link.href = url;
		link.setAttribute("download", `universal_band_spending_history_${Date.now()}.csv`);
		document.body.appendChild(link);
		link.click();
		document.body.removeChild(link);
	};
	const getTypeIcon = (type) => {
		switch (type) {
			case "ticket": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ticket, { className: "w-4 h-4 text-[#FACC15]" });
			case "food": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Utensils, { className: "w-4 h-4 text-emerald-400" });
			case "drink": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-4 h-4 text-cyan-400" });
			case "topup": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowDownLeft, { className: "w-4 h-4 text-blue-400" });
			case "refund": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "w-4 h-4 text-amber-400" });
			default: return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CreditCard, { className: "w-4 h-4 text-gray-400" });
		}
	};
	const getStatusBadge = (status) => {
		switch (status) {
			case "Paid": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "bg-emerald-950/70 text-emerald-400 border border-emerald-500/30 text-[9px] font-black px-2 py-0.5 rounded-full",
				children: "Paid"
			});
			case "Used": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "bg-blue-950/70 text-blue-400 border border-blue-500/30 text-[9px] font-black px-2 py-0.5 rounded-full",
				children: "Used"
			});
			case "Refunded": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "bg-amber-950/70 text-amber-400 border border-amber-500/30 text-[9px] font-black px-2 py-0.5 rounded-full",
				children: "Refunded"
			});
			case "Cancelled": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "bg-rose-950/70 text-rose-400 border border-rose-500/30 text-[9px] font-black px-2 py-0.5 rounded-full",
				children: "Cancelled"
			});
			default: return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "bg-zinc-800 text-gray-300 text-[9px] font-black px-2 py-0.5 rounded-full",
				children: status
			});
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "pb-28 pt-4 px-4 max-w-md mx-auto",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between mb-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
					className: "text-2xl font-black text-white tracking-tight flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(History, { className: "w-6 h-6 text-[#FACC15]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Wallet & Spending" })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-gray-400 mt-0.5",
					children: "Full transaction history & balance statement"
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: handleExportCSV,
					className: "inline-flex items-center gap-1.5 text-xs font-black text-black bg-[#FACC15] hover:bg-yellow-400 active:scale-95 px-3 py-1.5 rounded-xl transition shadow-md cursor-pointer",
					title: "Export CSV",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileSpreadsheet, { className: "w-3.5 h-3.5 stroke-[2.5]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Export CSV" })]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 gap-3 mb-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-gradient-to-br from-[#1E1E1E] to-[#141414] border border-white/10 rounded-2xl p-4 shadow-xl",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between text-gray-400 text-xs mb-1 font-semibold",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "TOTAL SPENT" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUpRight, { className: "w-4 h-4 text-rose-400" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-2xl font-black text-white tracking-tight",
							children: ["R", totalSpent.toFixed(2)]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[10px] text-gray-500 mt-1",
							children: "Across tickets, food & drinks"
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-gradient-to-br from-[#1F1C12] to-[#141414] border border-[#FACC15]/30 rounded-2xl p-4 shadow-xl relative overflow-hidden",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between text-[#FACC15] text-xs mb-1 font-bold",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "REMAINING BALANCE" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wallet, { className: "w-4 h-4 text-[#FACC15]" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-2xl font-black text-[#FACC15] tracking-tight",
							children: ["R", totalRemainingBalance.toFixed(2)]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setActiveModal("wallet"),
							className: "text-[10px] font-black text-[#FACC15] hover:underline mt-1 block cursor-pointer",
							children: "+ Top Up Wallet"
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: () => navigateTo("/every-cent"),
				className: "w-full mb-4 p-3.5 rounded-2xl bg-gradient-to-r from-yellow-500/20 via-amber-500/10 to-transparent border border-[#FACC15]/40 hover:border-[#FACC15] flex items-center justify-between text-left transition shadow-lg cursor-pointer group",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "w-9 h-9 rounded-xl bg-[#FACC15] text-black flex items-center justify-center font-black shrink-0 shadow-md",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChartPie, { className: "w-5 h-5 stroke-[2.5]" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-xs font-black text-white group-hover:text-[#FACC15] flex items-center gap-1.5 transition",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "See Where Every Cent Went" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[9px] bg-[#FACC15] text-black px-1.5 py-0.2 rounded font-extrabold",
							children: "NEW"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[10px] text-gray-400 mt-0.5",
						children: "Cent-by-cent audit, venue cash flow & category breakdown"
					})] })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-[#FACC15] text-xs font-black group-hover:translate-x-1 transition-transform",
					children: "➔"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2 mb-4 bg-[#141414] border border-white/5 rounded-2xl p-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between gap-1 overflow-x-auto no-scrollbar",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-[10px] uppercase font-black text-gray-400 flex items-center gap-1 shrink-0 mr-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, { className: "w-3 h-3 text-[#FACC15]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Date:" })]
					}), [
						"all",
						"today",
						"week",
						"month"
					].map((df) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setDateFilter(df),
						className: `text-[11px] font-black px-2.5 py-1 rounded-lg transition whitespace-nowrap cursor-pointer ${dateFilter === df ? "bg-[#FACC15] text-black shadow" : "bg-white/5 text-gray-400 hover:text-white"}`,
						children: df === "all" ? "All Time" : df === "today" ? "Today" : df === "week" ? "This Week" : "This Month"
					}, df))]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-1 overflow-x-auto no-scrollbar pt-1 border-t border-white/5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-[10px] uppercase font-black text-gray-400 flex items-center gap-1 shrink-0 mr-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Funnel, { className: "w-3 h-3 text-[#FACC15]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Type:" })]
					}), [
						"all",
						"ticket",
						"food",
						"drink",
						"topup",
						"refund"
					].map((tf) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setTypeFilter(tf),
						className: `text-[10px] font-black px-2 py-0.5 rounded-lg transition whitespace-nowrap cursor-pointer ${typeFilter === tf ? "bg-white text-black shadow" : "bg-white/5 text-gray-400 hover:text-white"}`,
						children: tf === "all" ? "All" : tf === "ticket" ? "Tickets" : tf === "food" ? "Food" : tf === "drink" ? "Drinks" : tf === "topup" ? "Top-Ups" : "Refunds"
					}, tf))]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between px-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-xs font-black uppercase tracking-wider text-gray-400",
						children: [
							"Transactions (",
							filteredTransactions.length,
							")"
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-[10px] text-gray-500 font-medium",
						children: "Tap item for receipt"
					})]
				}), loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "p-8 text-center text-gray-500 text-xs",
					children: "Loading spending history..."
				}) : filteredTransactions.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-[#141414] border border-white/5 rounded-2xl p-8 text-center",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Receipt, { className: "w-10 h-10 text-gray-600 mx-auto mb-2" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm font-bold text-white mb-1",
							children: "No Transactions Found"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-gray-400 max-w-xs mx-auto mb-3",
							children: "No transactions match the selected date or category filter."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => {
								setDateFilter("all");
								setTypeFilter("all");
							},
							className: "text-xs font-bold text-[#FACC15] hover:underline cursor-pointer",
							children: "Reset Filters"
						})
					]
				}) : filteredTransactions.map((tx) => {
					const isCredit = tx.type === "topup" || tx.type === "refund";
					const dt = new Date(tx.createdAt);
					const dateStr = !isNaN(dt.getTime()) ? `${dt.toLocaleDateString([], {
						month: "short",
						day: "numeric"
					})} • ${dt.toLocaleTimeString([], {
						hour: "2-digit",
						minute: "2-digit"
					})}` : "Recent";
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						onClick: () => setSelectedTx(tx),
						className: "bg-[#141414] hover:bg-[#1A1A1A] border border-white/5 hover:border-white/15 rounded-2xl p-3.5 transition cursor-pointer flex items-center justify-between gap-3 shadow-md group",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-3 min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0 group-hover:scale-105 transition",
								children: getTypeIcon(tx.type)
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
									className: "text-xs font-black text-white truncate group-hover:text-[#FACC15] transition",
									children: tx.description
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2 text-[10px] text-gray-400 mt-0.5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: dateStr }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "•" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-semibold text-gray-300",
											children: tx.paymentMethod
										})
									]
								})]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-right shrink-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: `text-sm font-black ${isCredit ? "text-emerald-400" : "text-white"}`,
								children: isCredit ? `+R${tx.amount.toFixed(2)}` : `-R${tx.amount.toFixed(2)}`
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-0.5",
								children: getStatusBadge(tx.status)
							})]
						})]
					}, tx.id);
				})]
			}),
			selectedTx && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-[#1A1A1A] border border-white/10 rounded-3xl p-5 max-w-sm w-full shadow-2xl text-white animate-in zoom-in-95 duration-200",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between pb-3 border-b border-white/10",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-xs font-black text-[#FACC15] uppercase tracking-wider flex items-center gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Receipt, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Transaction Receipt" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setSelectedTx(null),
								className: "text-gray-400 hover:text-white p-1 rounded-lg",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "w-5 h-5" })
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "py-4 text-center",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "w-12 h-12 rounded-2xl bg-white/5 border border-white/10 mx-auto flex items-center justify-center mb-2",
									children: getTypeIcon(selectedTx.type)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "text-base font-black text-white",
									children: selectedTx.description
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-2xl font-black text-[#FACC15] mt-1",
									children: selectedTx.type === "topup" ? `+R${selectedTx.amount.toFixed(2)}` : `-R${selectedTx.amount.toFixed(2)}`
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-black/50 rounded-2xl p-3.5 border border-white/5 space-y-2 text-xs font-mono mb-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-gray-400 font-sans",
										children: "Payment Method:"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-white font-bold",
										children: selectedTx.paymentMethod
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-gray-400 font-sans",
										children: "Status:"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-emerald-400 font-bold uppercase",
										children: selectedTx.status
									})]
								}),
								selectedTx.storeName && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-gray-400 font-sans",
										children: "Venue:"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-white font-bold",
										children: selectedTx.storeName
									})]
								}),
								selectedTx.reference && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-gray-400 font-sans",
										children: "Reference:"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[#FACC15] font-bold",
										children: selectedTx.reference
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-gray-400 font-sans",
										children: "Date:"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-gray-300",
										children: new Date(selectedTx.createdAt).toLocaleString()
									})]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setSelectedTx(null),
							className: "w-full py-3 rounded-xl bg-[#FACC15] hover:bg-yellow-400 text-black font-black text-xs transition cursor-pointer shadow",
							children: "Close Receipt"
						})
					]
				})
			})
		]
	});
};
export { HistoryPage };
