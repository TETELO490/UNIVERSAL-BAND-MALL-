import { r as __toESM } from "./rolldown-runtime-SbdDWaPq-v12.js";
import { B as Phone, Bt as CircleCheck, Q as MapPin, T as ShieldCheck, Xt as Calendar, sn as ArrowLeft, u as User, un as require_react, v as Ticket, vt as Gift } from "./vendor-icons-O6RP-fHD-v12.js";
import { n as useApp, pt as getEventTicketStats } from "./index-B7GAm4hK-v12.js";
import { t as require_jsx_runtime } from "./vendor-react-BIa8ob-y-v12.js";
// src/pages/AdminGiveTicketPage.tsx
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var AdminGiveTicketPage = () => {
	const { events, tickets, navigateTo, adminIssueBackupTicket, setSelectedTicket, setActiveModal } = useApp();
	const [selectedEventId, setSelectedEventId] = (0, import_react.useState)(() => events[0]?.id || "");
	const [selectedTierId, setSelectedTierId] = (0, import_react.useState)("");
	const [recipientName, setRecipientName] = (0, import_react.useState)("");
	const [recipientPhone, setRecipientPhone] = (0, import_react.useState)("");
	const [quantity, setQuantity] = (0, import_react.useState)(1);
	const [issuing, setIssuing] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)(null);
	const [issuedTicket, setIssuedTicket] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (!selectedEventId && events.length > 0) setSelectedEventId(events[0].id);
	}, [events, selectedEventId]);
	const selectedEvent = (0, import_react.useMemo)(() => events.find((e) => e.id === selectedEventId) || events[0] || null, [events, selectedEventId]);
	const availableTiers = (0, import_react.useMemo)(() => {
		if (!selectedEvent) return [];
		return getEventTicketStats(selectedEvent, tickets).availableTiers;
	}, [selectedEvent, tickets]);
	(0, import_react.useEffect)(() => {
		if (availableTiers.length > 0) {
			if (!availableTiers.some((t) => t.id === selectedTierId)) setSelectedTierId(availableTiers[0].id);
		} else setSelectedTierId("");
	}, [availableTiers, selectedTierId]);
	const selectedTierObj = availableTiers.find((t) => t.id === selectedTierId) || availableTiers[0] || null;
	const handleIssue = async (e) => {
		e.preventDefault();
		setError(null);
		setIssuedTicket(null);
		if (!selectedEvent) {
			setError("Please select an event.");
			return;
		}
		if (!recipientName.trim() || recipientName.trim().length < 2) {
			setError("Please enter the recipient full name.");
			return;
		}
		if (recipientPhone.replace(/\D/g, "").length < 9) {
			setError("Please enter a valid recipient mobile phone number.");
			return;
		}
		setIssuing(true);
		try {
			const res = await adminIssueBackupTicket(selectedEvent, {
				fullName: recipientName.trim(),
				phone: recipientPhone.trim(),
				quantity,
				ticketTier: selectedTierObj?.name || "General",
				tierPrice: selectedTierObj?.formattedPrice || selectedEvent.price || "R0"
			});
			if (res.success && res.ticket) {
				setIssuedTicket(res.ticket);
				setRecipientName("");
				setRecipientPhone("");
				setQuantity(1);
			} else setError(res.error || "Could not issue backup ticket.");
		} finally {
			setIssuing(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "pb-24 pt-4 px-2 max-w-md mx-auto space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => navigateTo("/profile"),
					className: "min-h-[44px] inline-flex items-center gap-1.5 text-xs font-bold text-gray-300 hover:text-white bg-white/5 hover:bg-white/10 px-3.5 py-2 rounded-xl border border-white/10 transition cursor-pointer",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-4 h-4 text-[#FACC15]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Back" })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-xs font-black text-[#FACC15] uppercase tracking-wider",
					children: "Admin Backup Ticket"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-[#161616] border border-[#FACC15]/30 rounded-2xl p-4 space-y-1.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
					className: "text-lg font-black text-white flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Gift, { className: "w-5 h-5 text-[#FACC15]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Give Ticket (Admin Backup)" })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-xs text-gray-400",
					children: [
						"Issue a ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
							className: "text-emerald-400",
							children: "PAID & VALID"
						}),
						" ticket for any event and any tier (Early Bird, VIP, General, etc.) directly to a customer as an admin backup."
					]
				})]
			}),
			issuedTicket && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-emerald-950/40 border border-emerald-500/40 rounded-2xl p-4 space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 text-emerald-300 font-black text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-5 h-5 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Backup Ticket Issued & Marked PAID" })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-black/40 border border-white/10 rounded-xl p-3 space-y-1 text-xs",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-gray-400",
									children: "Pass Code:"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-mono font-black text-[#FACC15]",
									children: issuedTicket.bandCode
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-gray-400",
									children: "Event:"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-bold text-white truncate max-w-[190px]",
									children: issuedTicket.eventTitle
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-gray-400",
									children: "Tier:"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-bold text-[#FACC15]",
									children: [
										issuedTicket.ticketTier,
										" × ",
										issuedTicket.quantity || 1
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-gray-400",
									children: "Recipient:"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-bold text-white",
									children: issuedTicket.attendeeName
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-gray-400",
									children: "Phone:"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-mono text-gray-200",
									children: issuedTicket.attendeePhone
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => {
							setSelectedTicket(issuedTicket);
							setActiveModal("ticket-detail");
						},
						className: "w-full min-h-[44px] bg-emerald-500 hover:bg-emerald-400 text-black font-black text-xs rounded-xl flex items-center justify-center gap-2 transition cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ticket, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Open Ticket Pass" })]
					})
				]
			}),
			events.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "bg-[#161616] border border-white/10 rounded-2xl p-6 text-center text-xs text-gray-400",
				children: "No events found yet. Create an event first to issue backup tickets."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: handleIssue,
				className: "bg-[#161616] border border-white/10 rounded-2xl p-4 space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "block text-[11px] font-bold text-gray-300 uppercase tracking-wider mb-1.5",
							children: "1. Select Event"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							value: selectedEvent?.id || "",
							onChange: (e) => setSelectedEventId(e.target.value),
							className: "w-full min-h-[46px] bg-black/60 border border-white/15 focus:border-[#FACC15] rounded-xl px-3.5 text-sm font-bold text-white outline-none",
							children: events.map((ev) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
								value: ev.id,
								className: "bg-[#161616] text-white",
								children: [
									ev.title,
									" (",
									ev.date,
									")"
								]
							}, ev.id))
						}),
						selectedEvent && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-1.5 flex items-center gap-3 text-[11px] text-gray-400",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "inline-flex items-center gap-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, { className: "w-3 h-3 text-[#FACC15]" }), selectedEvent.date]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "inline-flex items-center gap-1 truncate",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "w-3 h-3 text-[#FACC15]" }), selectedEvent.location]
							})]
						})
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
						className: "block text-[11px] font-bold text-gray-300 uppercase tracking-wider mb-1.5",
						children: "2. Select Ticket Tier"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-2 gap-2",
						children: availableTiers.map((tier) => {
							const active = selectedTierObj?.id === tier.id;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setSelectedTierId(tier.id),
								className: `p-3 rounded-xl border text-left transition cursor-pointer ${active ? "bg-[#FACC15] text-black border-[#FACC15] shadow-md" : "bg-black/40 text-white border-white/15 hover:border-[#FACC15]/50"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[11px] font-black uppercase tracking-wide truncate",
									children: tier.name
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: `text-sm font-black mt-0.5 ${active ? "text-black" : "text-[#FACC15]"}`,
									children: tier.formattedPrice
								})]
							}, tier.id);
						})
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
						className: "block text-[11px] font-bold text-gray-300 uppercase tracking-wider mb-1.5",
						children: "3. Recipient Full Name"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(User, { className: "w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "text",
							value: recipientName,
							onChange: (e) => setRecipientName(e.target.value),
							placeholder: "e.g. Thabo Matlala",
							className: "w-full min-h-[46px] bg-black/50 border border-white/15 focus:border-[#FACC15] rounded-xl pl-10 pr-3.5 text-sm text-white outline-none"
						})]
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "block text-[11px] font-bold text-gray-300 uppercase tracking-wider mb-1.5",
							children: "4. Recipient Mobile Phone"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Phone, { className: "w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "tel",
								value: recipientPhone,
								onChange: (e) => setRecipientPhone(e.target.value),
								placeholder: "e.g. 0781234567",
								className: "w-full min-h-[46px] bg-black/50 border border-white/15 focus:border-[#FACC15] rounded-xl pl-10 pr-3.5 text-sm text-white outline-none"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[10px] text-gray-400 mt-1",
							children: "If this phone number belongs to a registered user, the ticket will automatically appear in their My Tickets page."
						})
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between bg-black/40 border border-white/10 rounded-xl p-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs font-bold text-gray-300",
							children: "Quantity"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setQuantity((q) => Math.max(1, q - 1)),
									className: "w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 text-white font-black text-base cursor-pointer",
									children: "-"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-base font-black text-[#FACC15] w-6 text-center",
									children: quantity
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setQuantity((q) => Math.min(20, q + 1)),
									className: "w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 text-white font-black text-base cursor-pointer",
									children: "+"
								})
							]
						})]
					}),
					error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-bold",
						children: error
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "submit",
						disabled: issuing,
						className: "w-full min-h-[48px] bg-[#FACC15] hover:bg-yellow-400 active:scale-[0.98] text-black font-black text-sm rounded-xl flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-4 h-4 stroke-[2.5]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: issuing ? "Issuing Backup Ticket..." : `Give ${selectedTierObj?.name || "Ticket"} (Mark as PAID)` })]
					})
				]
			})
		]
	});
};
export { AdminGiveTicketPage, AdminGiveTicketPage as default };
