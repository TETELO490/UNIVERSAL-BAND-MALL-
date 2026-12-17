import { r as __toESM } from "./rolldown-runtime-SbdDWaPq-v12.js";
import { E as ShieldAlert, I as Radio, sn as ArrowLeft, u as User, un as require_react } from "./vendor-icons-O6RP-fHD-v12.js";
import { C as doesUserPersonallyOwnTicket, Ct as maskPhoneNumber, O as isOrganizerOrVenueStaffRole, k as isUserVerifiedAdminSession, n as useApp } from "./index-B7GAm4hK-v12.js";
import { t as searchCustomerByIdOrPhone } from "./customerDirectory-C4LYbX0F-v12.js";
import { t as require_jsx_runtime } from "./vendor-react-BIa8ob-y-v12.js";
// src/pages/CustomerProfileViewPage.tsx
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var CustomerProfileViewPage = () => {
	const { currentRoute, navigateTo, tickets, currentUser, firebaseUser } = useApp();
	const [customer, setCustomer] = (0, import_react.useState)(null);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const customerIdParam = currentRoute.replace("/customer/", "").replace("/customer", "");
	const isUserLoggedIn = Boolean(firebaseUser || currentUser?.isRegistered && currentUser?.id && currentUser.id !== "guest_user");
	const roleLower = (currentUser?.role || "").toLowerCase();
	const isVerifiedAdmin = Boolean(firebaseUser && isUserVerifiedAdminSession(currentUser, firebaseUser.email));
	const isStaffInspector = Boolean(isUserLoggedIn && (isOrganizerOrVenueStaffRole(currentUser?.role) || roleLower === "worker" || roleLower === "staff" || roleLower === "shop worker"));
	const cleanParamTrimmed = customerIdParam.trim();
	const cleanDigits = cleanParamTrimmed.replace(/\D/g, "");
	const ownPhoneDigits = String(currentUser?.phone || "").replace(/\D/g, "");
	const isParamSelf = Boolean(isUserLoggedIn && cleanParamTrimmed && (cleanParamTrimmed === currentUser.id || currentUser.idNumber && cleanParamTrimmed === currentUser.idNumber || currentUser.customerQrId && cleanParamTrimmed === currentUser.customerQrId || cleanDigits.length >= 7 && ownPhoneDigits.length >= 7 && cleanDigits === ownPhoneDigits));
	const canQueryDirectory = Boolean(isVerifiedAdmin || isStaffInspector || isParamSelf);
	(0, import_react.useEffect)(() => {
		const fetchProfile = async () => {
			if (!cleanParamTrimmed || !canQueryDirectory) {
				setCustomer(null);
				setLoading(false);
				return;
			}
			setLoading(true);
			const res = await searchCustomerByIdOrPhone(cleanParamTrimmed);
			setCustomer(res);
			setLoading(false);
		};
		fetchProfile();
	}, [cleanParamTrimmed, canQueryDirectory]);
	const isSelf = Boolean(isUserLoggedIn && customer && (currentUser.id === customer.id || currentUser.customerQrId && customer.customerQrId && currentUser.customerQrId === customer.customerQrId));
	const canInspectCustomerProfile = Boolean(isSelf || isVerifiedAdmin || isStaffInspector);
	canInspectCustomerProfile && customer && tickets.filter((t) => doesUserPersonallyOwnTicket(t, {
		id: customer.id,
		phone: customer.phone,
		customerQrId: customer.customerQrId
	}));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "pb-28 pt-4 px-4 max-w-md mx-auto",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center justify-between mb-4",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: () => navigateTo("/"),
				className: "flex items-center gap-1.5 text-xs text-gray-400 hover:text-white font-bold transition",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Home" })]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "text-[10px] font-black uppercase tracking-wider text-emerald-400 bg-emerald-950/60 border border-emerald-500/40 px-2.5 py-0.5 rounded-full flex items-center gap-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Radio, { className: "w-3 h-3 text-emerald-400 animate-pulse" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "NFC Band Verified" })]
			})]
		}), loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "p-8 text-center text-gray-400 text-xs",
			children: "Reading NFC Band credentials..."
		}) : !canQueryDirectory || customer && !canInspectCustomerProfile ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bg-[#141414] border border-red-500/30 rounded-3xl p-8 text-center space-y-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldAlert, { className: "w-12 h-12 text-red-400 mx-auto" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "text-base font-bold text-white",
					children: "Private Customer Profile"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-gray-400 leading-relaxed",
					children: "For customer privacy, personal passes, phone numbers, and ID records can only be viewed by the account owner or authorized event/venue staff."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => navigateTo("/"),
					className: "px-5 py-2.5 bg-[#FACC15] text-black font-black text-xs rounded-xl cursor-pointer",
					children: "Return Home"
				})
			]
		}) : !customer ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bg-[#141414] border border-white/10 rounded-3xl p-8 text-center space-y-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(User, { className: "w-12 h-12 text-gray-600 mx-auto" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "text-base font-bold text-white",
					children: "Customer Record Not Found"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-xs text-gray-400",
					children: ["No profile matches ID: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-mono text-[#FACC15]",
						children: customerIdParam
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => navigateTo("/"),
					className: "px-4 py-2 bg-[#FACC15] text-black font-black text-xs rounded-xl",
					children: "Return to Discovery"
				})
			]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-4",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-gradient-to-b from-[#1C1C1C] to-[#121212] border-2 border-[#FACC15] rounded-3xl p-5 shadow-2xl text-center relative overflow-hidden",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "w-24 h-24 rounded-full mx-auto p-1 border-2 border-[#FACC15] relative shadow-xl mb-3 bg-[#242424] flex items-center justify-center",
						children: [customer.photo ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: customer.photo,
							alt: customer.fullName,
							className: "w-full h-full object-cover rounded-full"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-3xl font-black text-[#FACC15]",
							children: (customer.fullName || "C").charAt(0).toUpperCase()
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "absolute -bottom-1 -right-1 bg-[#FACC15] text-black text-[10px] font-black px-2 py-0.5 rounded-full shadow",
							children: "VERIFIED"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-xl font-black text-white",
						children: customer.fullName
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "inline-block mt-1 font-mono text-sm font-bold text-[#FACC15] bg-[#FACC15]/10 px-3 py-0.5 rounded-full border border-[#FACC15]/30",
						children: ["ID: ", customer.idNumber]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-black/50 border border-white/5 rounded-2xl p-3.5 my-4 space-y-1.5 text-xs text-left font-mono",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-gray-400 font-sans",
									children: "Role:"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-white font-bold",
									children: customer.role || "Event Customer"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-gray-400 font-sans",
									children: "Phone:"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-white font-bold",
									children: isVerifiedAdmin || isSelf ? customer.phone : maskPhoneNumber(customer.phone || "")
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-gray-400 font-sans",
									children: "Unique Account ID:"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-emerald-400 font-bold",
									children: customer.id
								})]
							})
						]
					}),
					customer.customerQrId && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-black/40 border border-[#FACC15]/25 rounded-xl py-2 px-3 my-1 text-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[10px] uppercase tracking-wider text-gray-400 block",
							children: "Customer ONE QR ID"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs font-mono font-bold text-[#FACC15]",
							children: customer.customerQrId
						})]
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: `grid gap-2.5 ${isVerifiedAdmin ? "grid-cols-2" : "grid-cols-1"}`,
				children: [isVerifiedAdmin && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => navigateTo("/admin/write-nfc"),
					className: "py-3 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Radio, { className: "w-3.5 h-3.5 text-[#FACC15]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "NFC Writer" })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => navigateTo(isSelf ? "/history" : "/"),
					className: "py-3 rounded-xl bg-[#FACC15] hover:bg-yellow-400 text-black font-black text-xs flex items-center justify-center gap-1.5 transition cursor-pointer",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isSelf ? "Spending History" : "Done" })
				})]
			})]
		})]
	});
};
export { CustomerProfileViewPage };
