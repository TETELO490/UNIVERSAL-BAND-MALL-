import { r as __toESM } from "./rolldown-runtime-SbdDWaPq-v12.js";
import { Ht as CircleAlert, J as Minus, R as Plus, c as Utensils, n as X, un as require_react, x as Sparkles } from "./vendor-icons-O6RP-fHD-v12.js";
import { t as require_jsx_runtime } from "./vendor-react-BIa8ob-y-v12.js";
// src/components/modals/MealCustomizerModal.tsx
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var MealCustomizerModal = ({ item, storeId, storeName, initialQuantity = 1, initialRemovedIngredients = [], isOpen, onClose, onAddToCart }) => {
	const [quantity, setQuantity] = (0, import_react.useState)(Math.max(1, initialQuantity));
	const rawIngredients = item.ingredients && item.ingredients.length > 0 ? item.ingredients : [
		"rice",
		"chicken",
		"achaar",
		"salad"
	];
	const allowRemoval = item.allowIngredientRemoval !== false;
	const [removedIngredients, setRemovedIngredients] = (0, import_react.useState)(initialRemovedIngredients);
	if (!isOpen) return null;
	const numericPrice = typeof item.price === "number" ? item.price : parseFloat(String(item.price).replace(/[^0-9.]/g, "")) || 0;
	const totalPrice = numericPrice * quantity;
	const toggleIngredient = (ingredient) => {
		if (!allowRemoval) return;
		setRemovedIngredients((prev) => {
			const lower = ingredient.toLowerCase();
			if (prev.some((i) => i.toLowerCase() === lower)) return prev.filter((i) => i.toLowerCase() !== lower);
			else return [...prev, ingredient];
		});
	};
	const handleConfirm = () => {
		const customized = rawIngredients.filter((ing) => !removedIngredients.some((rem) => rem.toLowerCase() === ing.toLowerCase()));
		onAddToCart(item, quantity, {
			removedIngredients,
			customizedIngredients: customized
		});
		onClose();
	};
	const capitalize = (str) => str.charAt(0).toUpperCase() + str.slice(1);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4 animate-in fade-in duration-200",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-sm bg-[#181818] text-white rounded-3xl overflow-hidden shadow-2xl border border-white/10 flex flex-col max-h-[92vh]",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative h-44 w-full bg-zinc-900 overflow-hidden shrink-0",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: item.image || item.imageUrl || "https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?auto=format&fit=crop&w=400&q=80",
							alt: item.name,
							className: "w-full h-full object-cover"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 bg-gradient-to-t from-[#181818] via-transparent to-black/40" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: onClose,
							className: "absolute top-3 right-3 w-8 h-8 rounded-full bg-black/60 backdrop-blur-md text-white flex items-center justify-center hover:bg-black/90 transition cursor-pointer",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "absolute top-3 left-3 flex items-center gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "bg-[#FACC15] text-black text-[10px] font-black px-2.5 py-1 rounded-full uppercase shadow",
								children: item.category?.toUpperCase() || "MEAL"
							}), allowRemoval && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "bg-black/80 backdrop-blur-md border border-[#FACC15]/40 text-[#FACC15] text-[10px] font-extrabold px-2 py-1 rounded-full",
								children: "Customizable"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "absolute bottom-3 left-3 right-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-lg font-black text-white leading-tight drop-shadow-md",
								children: item.name
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between text-xs mt-0.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-gray-300 font-medium",
									children: storeName
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-[#FACC15] font-black text-base",
									children: ["R", numericPrice.toFixed(0)]
								})]
							})]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-4 overflow-y-auto space-y-4 flex-1",
					children: [
						item.description && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-gray-300 leading-relaxed bg-black/40 p-2.5 rounded-2xl border border-white/5",
							children: item.description
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "text-xs font-black uppercase text-gray-300 tracking-wider flex items-center gap-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Utensils, { className: "w-3.5 h-3.5 text-[#FACC15]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Ingredients Customization" })]
									}), allowRemoval ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[10px] font-bold text-[#FACC15]",
										children: "Click to remove"
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[10px] font-bold text-gray-400",
										children: "Fixed recipe"
									})]
								}),
								allowRemoval ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[11px] text-[#FACC15] font-bold leading-snug",
									children: "Press any ingredient below to cancel it from your meal before checking out (e.g. Cancel achaar or Cancel salad):"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[11px] text-gray-400 leading-snug",
									children: "This meal comes prepared as a standard set recipe."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "grid grid-cols-2 gap-2 pt-1",
									children: rawIngredients.map((ingredient) => {
										const isRemoved = removedIngredients.some((rem) => rem.toLowerCase() === ingredient.toLowerCase());
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											disabled: !allowRemoval,
											onClick: () => toggleIngredient(ingredient),
											className: `p-2.5 rounded-2xl border text-xs font-bold transition flex items-center justify-between cursor-pointer select-none active:scale-95 ${isRemoved ? "bg-rose-950/80 border-2 border-rose-500 text-rose-200 line-through" : "bg-[#222222] hover:bg-[#2A2A2A] border-2 border-emerald-500/50 text-white"}`,
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "truncate",
												children: capitalize(ingredient)
											}), isRemoved ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[9px] font-black bg-rose-600 text-white px-1.5 py-0.5 rounded no-underline shrink-0 ml-1.5",
												children: "CANCELED"
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[9px] font-black text-emerald-400 shrink-0 ml-1.5",
												children: "✓ Keep"
											})]
										}, ingredient);
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: `p-2.5 rounded-2xl border text-xs font-bold flex items-center gap-2 ${removedIngredients.length > 0 ? "bg-amber-950/40 border-amber-500/40 text-amber-300" : "bg-emerald-950/30 border-emerald-500/30 text-emerald-300"}`,
									children: removedIngredients.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "w-4 h-4 text-amber-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-[11px]",
										children: ["Customized: ", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: ["No ", removedIngredients.map(capitalize).join(", No ")] })]
									})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-4 h-4 text-emerald-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-[11px]",
										children: [
											"Full Standard Meal (All ",
											rawIngredients.length,
											" ingredients included)"
										]
									})] })
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between pt-2 border-t border-white/10",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs font-black text-gray-300 uppercase tracking-wider",
								children: "Quantity"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-3 bg-[#121212] border border-white/10 rounded-2xl p-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setQuantity((q) => Math.max(1, q - 1)),
										className: "w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center font-black transition cursor-pointer",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Minus, { className: "w-3.5 h-3.5" })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "w-6 text-center text-sm font-black text-white",
										children: quantity
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setQuantity((q) => q + 1),
										className: "w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center font-black transition cursor-pointer",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-3.5 h-3.5" })
									})
								]
							})]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "p-4 bg-[#121212] border-t border-white/10 shrink-0",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: handleConfirm,
						className: "w-full py-3.5 px-4 rounded-2xl bg-[#D32F2F] hover:bg-red-700 active:scale-95 text-white font-black text-xs shadow-lg transition flex items-center justify-between cursor-pointer touch-manipulation",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: removedIngredients.length > 0 ? `Save Recipe (No ${removedIngredients.map(capitalize).join(", ")}) & Add to Cart` : "Confirm Ingredients & Add to Cart" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "bg-white/20 px-2.5 py-1 rounded-xl text-white font-mono",
							children: ["R", totalPrice.toFixed(0)]
						})]
					})
				})
			]
		})
	});
};
export { MealCustomizerModal as t };
