import "./rolldown-runtime-SbdDWaPq-v12.js";
import { Q as MapPin, T as ShieldCheck, c as Utensils, mt as History, on as ArrowRight, un as require_react } from "./vendor-icons-O6RP-fHD-v12.js";
import { n as useApp } from "./index-B7GAm4hK-v12.js";
import { t as require_jsx_runtime } from "./vendor-react-BIa8ob-y-v12.js";
require_react();
var import_jsx_runtime = require_jsx_runtime();
var FoodMenuPage = () => {
	const { stores, navigateTo, setSelectedStoreId } = useApp();
	const handleSelectStore = (storeId) => {
		setSelectedStoreId(storeId);
		navigateTo(`/store/${storeId}`);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "pb-28 pt-4 px-4 max-w-md mx-auto",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between mb-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
					className: "text-xl font-extrabold text-white tracking-tight flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Utensils, { className: "w-5 h-5 text-[#FACC15]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Select Venue to Pre-Order" })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-gray-400 mt-0.5",
					children: "Menus and collections are strictly store-scoped"
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-1.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: () => navigateTo("/reserved"),
						className: "text-xs font-bold text-black bg-[#FACC15] hover:bg-yellow-400 px-3 py-1.5 rounded-xl transition cursor-pointer flex items-center gap-1 shadow",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Utensils, { className: "w-3.5 h-3.5 stroke-[2.5]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Reserved" })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: () => navigateTo("/history"),
						className: "text-xs font-bold text-[#FACC15] bg-[#FACC15]/10 hover:bg-[#FACC15]/20 border border-[#FACC15]/30 px-3 py-1.5 rounded-xl transition cursor-pointer flex items-center gap-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(History, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "History" })]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-[#121212] border border-white/10 rounded-2xl p-3.5 mb-5 shadow-lg",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 text-xs font-bold text-[#FACC15] mb-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-4 h-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Store-Scoped Reservation Policy" })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-[11px] text-gray-400 leading-relaxed",
					children: "To ensure accurate preparation, you reserve directly inside each venue page. Orders made inside a specific store or event vendor menu can only be collected from that exact venue."
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-4",
				children: stores.map((store) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					onClick: () => handleSelectStore(store.id),
					className: "bg-[#1A1A1A] hover:bg-[#222222] border border-white/5 hover:border-[#FACC15]/40 rounded-2xl overflow-hidden shadow-xl transition-all cursor-pointer group",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "h-32 w-full bg-zinc-800 relative overflow-hidden",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: store.imageUrl,
							alt: store.name,
							className: "w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "absolute top-2 left-2",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "bg-black/80 backdrop-blur-sm text-[#FACC15] text-[10px] font-black px-2 py-0.5 rounded shadow border border-white/10",
								children: "EXCLUSIVE MENU & BAR"
							})
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-4 flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "font-extrabold text-white text-sm group-hover:text-yellow-300 transition-colors",
							children: store.name
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-1 text-xs text-gray-400 mt-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "w-3.5 h-3.5 text-[#FACC15] shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: store.location })]
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "bg-[#FACC15] group-hover:bg-yellow-400 text-black font-extrabold text-xs px-3.5 py-2 rounded-xl flex items-center gap-1.5 shadow transition cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Open Menu" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "w-3.5 h-3.5 stroke-[3]" })]
						})]
					})]
				}, store.id))
			})
		]
	});
};
export { FoodMenuPage, FoodMenuPage as default };
