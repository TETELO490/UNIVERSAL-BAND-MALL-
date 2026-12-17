import { r as __toESM } from "./rolldown-runtime-SbdDWaPq-v12.js";
import { Bt as CircleCheck, C as ShoppingBag, Ht as CircleAlert, T as ShieldCheck, sn as ArrowLeft, un as require_react, v as Ticket } from "./vendor-icons-O6RP-fHD-v12.js";
import { Lt as isAuthorizedAdminEmail, n as useApp } from "./index-B7GAm4hK-v12.js";
import { t as require_jsx_runtime } from "./vendor-react-BIa8ob-y-v12.js";
// src/pages/AdminLivePaymentsPage.tsx
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var AdminLivePaymentsPage = () => {
	const { currentUser, firebaseUser, confirmTicketPaymentManually, confirmMallOrderPaymentManually, tickets, mallOrders, navigateTo } = useApp();
	const isUserLoggedIn = Boolean(firebaseUser || currentUser?.isRegistered && currentUser?.id !== "guest_user");
	const has5LocksPassed = typeof window !== "undefined" && sessionStorage.getItem("ub_admin_5locks_passed") === "true" && localStorage.getItem("ub_admin_session") === "true";
	const isAdmin = Boolean(firebaseUser && isUserLoggedIn && has5LocksPassed && isAuthorizedAdminEmail(firebaseUser.email || void 0) && isAuthorizedAdminEmail(currentUser?.email));
	const [successMsg, setSuccessMsg] = (0, import_react.useState)(null);
	const [errorMsg, setErrorMsg] = (0, import_react.useState)(null);
	const [confirmingId, setConfirmingId] = (0, import_react.useState)(null);
	const handleConfirmTicket = async (ticketId, label) => {
		setErrorMsg(null);
		setSuccessMsg(null);
		setConfirmingId(ticketId);
		try {
			if (await confirmTicketPaymentManually(ticketId)) setSuccessMsg(`Approved payment for ticket ${label} (${ticketId}). Status updated to PAID.`);
			else setErrorMsg(`Could not approve ticket ${ticketId}. Please try again.`);
		} finally {
			setConfirmingId(null);
		}
	};
	const handleConfirmOrder = async (orderId, label) => {
		setErrorMsg(null);
		setSuccessMsg(null);
		setConfirmingId(orderId);
		try {
			if (await confirmMallOrderPaymentManually(orderId)) setSuccessMsg(`Approved payment for order ${label}. Status updated to PAID.`);
			else setErrorMsg(`Could not approve order ${label}. Please try again.`);
		} finally {
			setConfirmingId(null);
		}
	};
	if (!isAdmin) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "pb-24 pt-6 px-4 max-w-md mx-auto",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bg-[#1A1A1A] border border-rose-500/30 rounded-2xl p-6 text-center space-y-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-10 h-10 text-rose-400 mx-auto" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-lg font-extrabold text-white",
					children: "Admin Access Only"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-gray-400",
					children: "Pending Payment Approvals are restricted to authorized administrators."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => navigateTo("/"),
					className: "min-h-[44px] px-5 bg-[#FACC15] text-black font-black text-xs rounded-xl cursor-pointer",
					children: "Back to Home"
				})
			]
		})
	});
	const waitingTicketsList = tickets.filter((t) => t.paymentStatus === "WAITING FOR PAYMENT" || t.paymentStatus === "PENDING_PAYMENT");
	const waitingOrdersList = mallOrders.filter((o) => o.paymentStatus === "WAITING FOR PAYMENT" || o.status === "new_order");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "pb-28 pt-4 px-4 max-w-md mx-auto space-y-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => navigateTo("/admin/payshap-settings"),
					className: "min-h-[44px] inline-flex items-center gap-1.5 text-xs font-bold text-gray-300 hover:text-white bg-white/5 hover:bg-white/10 px-3.5 py-2 rounded-xl border border-white/10 transition cursor-pointer",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-4 h-4 text-[#FACC15]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Admin Settings" })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-xs font-bold text-[#FACC15] tracking-wide",
					children: "Manual Approvals"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
				className: "text-2xl font-extrabold text-white tracking-tight flex items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-6 h-6 text-[#FACC15]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Pending Payment Approvals" })]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-gray-400 mt-1",
				children: "Review waiting customer tickets and orders and manually confirm payments once verified."
			})] }),
			successMsg && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-3 rounded-xl bg-emerald-950/70 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 text-emerald-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: successMsg })]
			}),
			errorMsg && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-3 rounded-xl bg-rose-950/70 border border-rose-500/40 text-rose-300 text-xs font-bold flex items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "w-4 h-4 text-rose-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: errorMsg })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-[#1A1A1A] border border-white/10 rounded-2xl p-4 space-y-3 shadow-xl",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
							className: "text-xs font-black text-white uppercase tracking-wider",
							children: [
								"Waiting for Payment (",
								waitingTicketsList.length + waitingOrdersList.length,
								")"
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[10px] font-bold text-amber-300 bg-amber-500/15 px-2 py-0.5 rounded-full",
							children: "Manual Approval Only"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] text-gray-400 leading-relaxed",
						children: "Tap Confirm Payment below after verifying a customer's transfer to mark their ticket or order as PAID."
					}),
					waitingTicketsList.length === 0 && waitingOrdersList.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-gray-400 py-4 text-center bg-black/40 rounded-xl border border-white/5",
						children: "No orders or tickets currently waiting for payment."
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2.5 max-h-96 overflow-y-auto pr-1",
						children: [waitingTicketsList.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-black/60 p-3 rounded-xl border border-white/10 space-y-2.5 text-xs",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-start justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-start gap-2 min-w-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ticket, { className: "w-4 h-4 text-[#FACC15] shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "min-w-0",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "font-bold text-white truncate",
													children: t.eventName || t.eventTitle
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-[11px] text-gray-300 truncate",
													children: [t.attendeeName || t.customerName, t.attendeePhone || t.customerPhone ? ` · ${t.attendeePhone || t.customerPhone}` : ""]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-[11px] text-gray-400 font-mono",
													children: [
														"ID: ",
														t.id,
														t.payshapReference ? ` · Ref: ${t.payshapReference}` : ""
													]
												})
											]
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs font-black text-[#FACC15] font-mono shrink-0",
										children: t.price
									})]
								}),
								t.selectedBank && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-white/5 border border-[#FACC15]/30 rounded-lg px-2.5 py-1.5 text-[11px] font-bold text-[#FACC15] flex items-center justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Customer Bank:" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-white",
										children: t.selectedBank
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: confirmingId === t.id,
									onClick: () => void handleConfirmTicket(t.id, t.eventName || t.eventTitle || t.id),
									className: "w-full min-h-[42px] bg-emerald-600 hover:bg-emerald-500 active:scale-[0.99] text-white font-black text-xs rounded-xl flex items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-50",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: confirmingId === t.id ? "CONFIRMING..." : "Confirm Payment (Mark PAID)" })]
								})
							]
						}, t.id)), waitingOrdersList.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-black/60 p-3 rounded-xl border border-white/10 space-y-2.5 text-xs",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-start justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-start gap-2 min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShoppingBag, { className: "w-4 h-4 text-[#FACC15] shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "font-bold text-white truncate",
												children: [
													o.storeName,
													" · ",
													o.orderNumber
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text-[11px] text-gray-300 truncate",
												children: [o.customerName, o.customerPhone ? ` · ${o.customerPhone}` : ""]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text-[11px] text-gray-400 font-mono",
												children: ["Ref: ", o.collectionCode || o.id]
											})
										]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-xs font-black text-[#FACC15] font-mono shrink-0",
									children: ["R", Number(o.total || 0).toFixed(2)]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								disabled: confirmingId === o.id,
								onClick: () => void handleConfirmOrder(o.id, `${o.storeName} ${o.orderNumber}`),
								className: "w-full min-h-[42px] bg-emerald-600 hover:bg-emerald-500 active:scale-[0.99] text-white font-black text-xs rounded-xl flex items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-50",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: confirmingId === o.id ? "CONFIRMING..." : "Confirm Payment (Mark PAID)" })]
							})]
						}, o.id))]
					})
				]
			})
		]
	});
};
export { AdminLivePaymentsPage, AdminLivePaymentsPage as default };
