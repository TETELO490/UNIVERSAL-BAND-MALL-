import { r as __toESM } from "./rolldown-runtime-SbdDWaPq-v12.js";
import { D as Share2, Ft as Clock, Q as MapPin, T as ShieldCheck, Xt as Calendar, c as Utensils, qt as Check, sn as ArrowLeft, un as require_react, v as Ticket, y as Store } from "./vendor-icons-O6RP-fHD-v12.js";
import { N as isEventExpired, at as copyTextToClipboard, mt as getEventTierStats, n as useApp, pt as getEventTicketStats, st as findEventBySlugOrId, ut as getEventShareUrl } from "./index-B7GAm4hK-v12.js";
import { t as require_jsx_runtime } from "./vendor-react-BIa8ob-y-v12.js";
// src/pages/EventDetailPage.tsx
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var EventDetailPage = () => {
	const { currentRoute, events, eventsLoaded, tickets, stores, navigateTo, setSelectedBuyingEvent, setSelectedStoreId, openEventFoodPreorder } = useApp();
	const [copiedLink, setCopiedLink] = (0, import_react.useState)(false);
	const slugOrId = (0, import_react.useMemo)(() => {
		return (currentRoute.startsWith("/event/") || currentRoute.startsWith("/events/") ? currentRoute : typeof window !== "undefined" ? window.location.pathname : "").replace(/^\/events?\//i, "");
	}, [currentRoute]);
	const event = (0, import_react.useMemo)(() => findEventBySlugOrId(events, slugOrId), [events, slugOrId]);
	const hostStore = (0, import_react.useMemo)(() => event?.storeId ? stores.find((s) => s.id === event.storeId) : void 0, [event, stores]);
	const ticketStats = (0, import_react.useMemo)(() => getEventTicketStats(event, tickets), [event, tickets]);
	const tierStats = (0, import_react.useMemo)(() => getEventTierStats(event, tickets), [event, tickets]);
	if (!event && !eventsLoaded) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-[60vh] flex flex-col items-center justify-center p-6 text-center space-y-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "w-10 h-10 border-2 border-[#FACC15]/25 border-t-[#FACC15] rounded-full animate-spin" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm font-bold text-white",
				children: "Opening Event on UNIVERSAL BAND MALL..."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-gray-400",
				children: "Loading live ticket availability"
			})
		]
	});
	if (!event) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "max-w-md mx-auto py-12 px-4 text-center space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "w-14 h-14 rounded-2xl bg-[#FACC15]/15 border border-[#FACC15]/30 text-[#FACC15] flex items-center justify-center mx-auto",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ticket, { className: "w-7 h-7" })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-[10px] font-black uppercase tracking-widest text-[#FACC15]",
					children: "UNIVERSAL BAND MALL"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-xl font-black text-white mt-1",
					children: "Event Not Found"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-gray-400 mt-1.5",
					children: "This event link may have expired or been removed by the organiser."
				})
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: () => navigateTo("/"),
				className: "bg-[#FACC15] hover:bg-yellow-400 text-black font-black text-xs px-5 py-3 rounded-xl inline-flex items-center gap-2 transition cursor-pointer",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Browse All Events" })]
			})
		]
	});
	const isExpired = isEventExpired(event);
	const isClosed = event.status === "Closed";
	const isSoldOut = ticketStats.isSoldOut;
	const salesBlocked = isExpired || isClosed || isSoldOut;
	const activeTiers = tierStats.availableTiers;
	const headlinePrice = activeTiers.length > 0 ? activeTiers[0].formattedPrice : event.price || (event.generalPrice ? `R${event.generalPrice}` : "");
	const eventShareUrl = getEventShareUrl(event, events);
	const handleCopyEventLink = async () => {
		if (await copyTextToClipboard(eventShareUrl)) {
			setCopiedLink(true);
			setTimeout(() => setCopiedLink(false), 2500);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "max-w-md mx-auto pt-3 pb-24 space-y-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center justify-between gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: () => navigateTo("/"),
				className: "inline-flex items-center gap-1.5 text-xs font-bold text-gray-300 hover:text-[#FACC15] transition cursor-pointer",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-4 h-4 text-[#FACC15]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "All Events" })]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-[10px] font-black uppercase tracking-wider text-[#FACC15] bg-[#FACC15]/10 border border-[#FACC15]/30 px-2.5 py-1 rounded-full",
				children: "UNIVERSAL BAND MALL"
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bg-[#161616] border border-white/10 rounded-3xl overflow-hidden shadow-2xl",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative h-56 sm:h-64 w-full bg-zinc-900 overflow-hidden",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: event.imageUrl || "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=800&q=80",
						alt: event.title,
						className: "w-full h-full object-cover"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "absolute top-3 left-3 right-3 flex items-center justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "bg-black/80 backdrop-blur-sm text-white text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-lg border border-white/15",
							children: event.category || "Live Event"
						}), isExpired ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "bg-zinc-900/95 text-gray-300 border border-white/20 text-[10px] font-black uppercase px-2.5 py-1 rounded-full",
							children: "Event Passed"
						}) : isSoldOut ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "bg-rose-600 text-white text-[10px] font-black uppercase px-3 py-1 rounded-full shadow",
							children: "Sold Out"
						}) : isClosed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "bg-amber-600 text-white text-[10px] font-black uppercase px-3 py-1 rounded-full shadow",
							children: "Sales Closed"
						}) : ticketStats.hasLimit && ticketStats.remaining !== null ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "bg-emerald-950/90 text-emerald-300 border border-emerald-500/40 text-[10px] font-black px-2.5 py-1 rounded-full backdrop-blur-sm",
							children: [ticketStats.remaining, " Tickets Left"]
						}) : null]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "absolute bottom-3 left-4 right-4 flex items-end justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
								className: "text-2xl font-black text-white tracking-tight leading-tight",
								children: event.title
							}), hostStore && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									setSelectedStoreId(hostStore.id);
									navigateTo(`/store/${hostStore.id}`);
								},
								className: "mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-[#FACC15] hover:underline cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Store, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: hostStore.name })]
							})]
						}), headlinePrice && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "bg-[#FACC15] text-black px-3.5 py-1.5 rounded-2xl font-black text-base shadow-lg shrink-0 font-mono",
							children: headlinePrice
						})]
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-4 sm:p-5 space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-1 gap-2.5 bg-[#111111] border border-white/10 rounded-2xl p-3.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2.5 text-xs",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "w-8 h-8 rounded-xl bg-[#FACC15]/15 text-[#FACC15] flex items-center justify-center shrink-0",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, { className: "w-4 h-4" })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[10px] text-gray-400 uppercase font-bold block",
									children: "Date & Time"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-sm font-black text-white",
									children: event.date
								})] })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2.5 text-xs",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "w-8 h-8 rounded-xl bg-[#FACC15]/15 text-[#FACC15] flex items-center justify-center shrink-0",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "w-4 h-4" })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[10px] text-gray-400 uppercase font-bold block",
									children: "Venue / Location"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-sm font-bold text-gray-200",
									children: event.location || "South Africa Venue"
								})] })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2.5 text-xs",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "w-8 h-8 rounded-xl bg-[#FACC15]/15 text-[#FACC15] flex items-center justify-center shrink-0",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ticket, { className: "w-4 h-4" })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[10px] text-gray-400 uppercase font-bold block",
											children: "Ticket Price"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-sm font-black text-[#FACC15] font-mono",
											children: headlinePrice || event.price
										})]
									}),
									ticketStats.hasLimit && ticketStats.maxLimit !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-right",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[10px] text-gray-400 uppercase font-bold block",
											children: "Sold"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-xs font-mono font-bold text-white",
											children: [
												ticketStats.soldCount,
												" / ",
												ticketStats.maxLimit
											]
										})]
									})
								]
							})
						]
					}),
					activeTiers.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[10px] font-black uppercase tracking-wider text-gray-400 block",
							children: "Available Ticket Types"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: `grid ${activeTiers.length > 1 ? "grid-cols-2" : "grid-cols-1"} gap-2`,
							children: activeTiers.map((tier) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-[#111111] border border-white/10 rounded-xl p-2.5 flex items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[11px] font-black text-white block truncate",
										children: tier.badge
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-[10px] text-gray-400 font-mono",
										children: [
											tier.remaining,
											" left (",
											tier.soldCount,
											"/",
											tier.maxLimit,
											")"
										]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-sm font-black text-[#FACC15] font-mono shrink-0",
									children: tier.formattedPrice
								})]
							}, tier.id))
						})]
					}),
					event.description && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-black/40 border border-white/5 rounded-2xl p-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[10px] font-bold text-gray-400 uppercase block mb-1",
							children: "Event Details"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-gray-300 leading-relaxed whitespace-pre-line",
							children: event.description
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						disabled: salesBlocked,
						onClick: () => setSelectedBuyingEvent(event),
						className: `w-full py-4 rounded-2xl font-black text-sm tracking-wide flex items-center justify-center gap-2 transition shadow-xl ${salesBlocked ? "bg-zinc-800 text-gray-400 border border-zinc-700 cursor-not-allowed" : "bg-[#FACC15] hover:bg-yellow-400 active:scale-[0.98] text-black shadow-yellow-400/20 cursor-pointer"}`,
						children: isExpired ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "w-5 h-5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "EVENT HAS PASSED" })] }) : isSoldOut ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ticket, { className: "w-5 h-5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "SOLD OUT" })] }) : isClosed ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "w-5 h-5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "TICKET SALES CLOSED" })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ticket, { className: "w-5 h-5 stroke-[2.5]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["BUY TICKET ", headlinePrice ? `• ${headlinePrice}` : ""] })] })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-2 gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: handleCopyEventLink,
							className: "py-2.5 px-3 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 text-gray-200 font-bold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer",
							children: [copiedLink ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-3.5 h-3.5 text-emerald-400" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share2, { className: "w-3.5 h-3.5 text-[#FACC15]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: copiedLink ? "Link Copied!" : "Share Event Link" })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => openEventFoodPreorder(event),
							className: "py-2.5 px-3 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 text-gray-200 font-bold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Utensils, { className: "w-3.5 h-3.5 text-[#FACC15]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Pre-Order Menu" })]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-center gap-1.5 text-[10px] text-gray-400 pt-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-3.5 h-3.5 text-emerald-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Official UNIVERSAL BAND MALL Direct Web Ticket Page" })]
					})
				]
			})]
		})]
	});
};
export { EventDetailPage, EventDetailPage as default };
