import { r as __toESM } from "./rolldown-runtime-SbdDWaPq-v12.js";
import { A as Search, H as PenLine, Q as MapPin, R as Plus, _ as Trash2, f as Upload, m as TriangleAlert, n as X, on as ArrowRight, un as require_react, y as Store } from "./vendor-icons-O6RP-fHD-v12.js";
import { Lt as isAuthorizedAdminEmail, h as fileToBase64, n as useApp, rt as ensurePhotosPermission } from "./index-B7GAm4hK-v12.js";
import { t as require_jsx_runtime } from "./vendor-react-BIa8ob-y-v12.js";
// src/components/modals/MyStoresModal.tsx
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var MyStoresModal = () => {
	const { stores, events, currentUser, firebaseUser, addNewStore, deleteStore, navigateTo, setActiveModal, setEditingStore } = useApp();
	const isUserLoggedIn = Boolean(firebaseUser || currentUser?.isRegistered && currentUser?.id && currentUser?.id !== "guest_user");
	const has5LocksPassed = typeof window !== "undefined" && sessionStorage.getItem("ub_admin_5locks_passed") === "true" && localStorage.getItem("ub_admin_session") === "true";
	const isAdmin = Boolean(firebaseUser && isUserLoggedIn && has5LocksPassed && isAuthorizedAdminEmail(firebaseUser.email || void 0) && isAuthorizedAdminEmail(currentUser.email));
	const isPromoter = isUserLoggedIn && currentUser.role === "Promoter";
	const [searchQuery, setSearchQuery] = (0, import_react.useState)("");
	const [showAddForm, setShowAddForm] = (0, import_react.useState)(false);
	const [confirmDeleteStoreId, setConfirmDeleteStoreId] = (0, import_react.useState)(null);
	const [isDeleting, setIsDeleting] = (0, import_react.useState)(false);
	const [name, setName] = (0, import_react.useState)("");
	const [location, setLocation] = (0, import_react.useState)("");
	const [imageUrl, setImageUrl] = (0, import_react.useState)("");
	const [imageFileName, setImageFileName] = (0, import_react.useState)("");
	const [loading, setLoading] = (0, import_react.useState)(false);
	const [errorMsg, setErrorMsg] = (0, import_react.useState)(null);
	const fileInputRef = (0, import_react.useRef)(null);
	const handleImageFileChange = async (e) => {
		const file = e.target.files?.[0];
		if (!file) return;
		try {
			setErrorMsg(null);
			setImageFileName(file.name);
			const base64 = await fileToBase64(file, {
				maxWidth: 800,
				maxHeight: 800,
				quality: .85
			});
			setImageUrl(base64);
		} catch (err) {
			console.error("Image upload error:", err);
			setErrorMsg("Failed to process image. Please try another photo.");
		}
	};
	const promoterStoreId = currentUser.assignedStoreId || "";
	const accessibleStores = isAdmin ? stores : isPromoter ? stores.filter((store) => store.id === promoterStoreId || store.ownerId === currentUser.id || store.promoterEmail?.toLowerCase() === currentUser.email?.toLowerCase()) : [];
	const filteredStores = accessibleStores.filter((store) => {
		if (!searchQuery.trim()) return true;
		const q = searchQuery.toLowerCase();
		return (store.name || "").toLowerCase().includes(q) || (store.location || "").toLowerCase().includes(q) || (store.id || "").toLowerCase().includes(q);
	});
	const handleCreateStore = async (e) => {
		e.preventDefault();
		if (!name.trim()) return;
		setLoading(true);
		await addNewStore({
			name: name.trim(),
			location: location.trim() || "South Africa",
			imageUrl: imageUrl.trim() || "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=800&q=80",
			description: `Official Universal Band Cashless Venue at ${location}.`
		});
		setLoading(false);
		setShowAddForm(false);
		setName("");
		setLocation("");
		setImageUrl("");
	};
	const handleDeleteStore = async (storeId) => {
		if (!isAdmin) {
			setErrorMsg("Only platform administrators can delete venue stores.");
			return;
		}
		setIsDeleting(true);
		await deleteStore(storeId);
		setIsDeleting(false);
		setConfirmDeleteStoreId(null);
	};
	const handleOpenStore = (storeId) => {
		setActiveModal(null);
		navigateTo(`/store/${storeId}`);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-md bg-[#161616] rounded-3xl border border-white/10 p-5 shadow-2xl relative animate-in fade-in zoom-in-95 max-h-[90vh] flex flex-col",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: () => setActiveModal(null),
					className: "absolute top-4 right-4 text-gray-400 hover:text-white p-1.5 rounded-full bg-white/5 hover:bg-white/10 transition cursor-pointer",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3 mb-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "w-9 h-9 rounded-2xl bg-[#FACC15] flex items-center justify-center text-black font-black text-xs shadow-md shadow-yellow-400/20",
						children: "UB"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						className: "text-base font-black text-white tracking-tight flex items-center gap-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isAdmin ? "All Stores & Venues" : "My Assigned Store" }), isAdmin && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[10px] font-bold bg-[#FACC15]/20 text-[#FACC15] px-2 py-0.5 rounded-full border border-[#FACC15]/30",
							children: "Admin Access"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] text-gray-400",
						children: isAdmin ? `Admin Root Access: Viewing all ${stores.length} partner stores` : `Promoter Access: Scoped strictly to your assigned venue`
					})] })]
				}),
				errorMsg && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mb-3 p-2.5 rounded-xl bg-rose-950/80 border border-rose-500/40 text-rose-200 text-xs font-bold",
					children: errorMsg
				}),
				accessibleStores.length > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mb-3 relative",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "text",
						value: searchQuery,
						onChange: (e) => setSearchQuery(e.target.value),
						placeholder: "Search stores by name or location...",
						className: "w-full pl-9 pr-3 py-2 bg-black/60 border border-white/10 rounded-xl text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#FACC15]"
					})]
				}),
				showAddForm ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("form", {
					onSubmit: handleCreateStore,
					className: "space-y-3 text-xs overflow-y-auto pr-1",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-white/5 p-3 rounded-2xl border border-white/10 space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
								className: "text-white font-black text-sm flex items-center gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Store, { className: "w-4 h-4 text-[#FACC15]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Create New Venue / Store" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block text-gray-300 font-bold mb-1",
								children: "Store / Venue Name"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								required: true,
								placeholder: "e.g. Pretoria Gold Lounge",
								value: name,
								onChange: (e) => setName(e.target.value),
								className: "w-full bg-[#111] text-white p-2.5 rounded-xl border border-white/10 focus:outline-none focus:border-[#FACC15]"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block text-gray-300 font-bold mb-1",
								children: "Location"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								required: true,
								placeholder: "e.g. Hatfield Plaza, Pretoria",
								value: location,
								onChange: (e) => setLocation(e.target.value),
								className: "w-full bg-[#111] text-white p-2.5 rounded-xl border border-white/10 focus:outline-none focus:border-[#FACC15]"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "block text-gray-300 font-bold mb-1 flex items-center justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Store Image (Upload from Phone)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[10px] text-emerald-400",
										children: "Gallery & Camera"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									ref: fileInputRef,
									type: "file",
									accept: "image/*",
									onChange: handleImageFileChange,
									className: "hidden"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									onClick: async () => {
										if (!(await ensurePhotosPermission()).granted) return;
										fileInputRef.current?.click();
									},
									className: "border-2 border-dashed border-white/20 hover:border-[#FACC15] rounded-xl p-3 text-center cursor-pointer transition bg-[#111] hover:bg-[#1a1a1a] flex items-center gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center shrink-0",
										children: imageUrl && imageUrl.startsWith("data:") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
											src: imageUrl,
											alt: "Preview",
											className: "w-10 h-10 object-cover rounded-lg"
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, { className: "w-5 h-5 text-[#FACC15]" })
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-left flex-1 min-w-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs font-bold text-white truncate",
											children: imageFileName ? `Selected: ${imageFileName}` : "Choose Photo or Take Picture"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[10px] text-gray-400",
											children: "Tap to open phone gallery or camera"
										})]
									})]
								})
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex gap-2 pt-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setShowAddForm(false),
									className: "flex-1 bg-[#262626] hover:bg-[#333] text-white font-bold py-2.5 rounded-xl cursor-pointer",
									children: "Cancel"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "submit",
									disabled: loading,
									className: "flex-1 bg-[#FACC15] hover:bg-yellow-400 text-black font-extrabold py-2.5 rounded-xl cursor-pointer",
									children: loading ? "Creating..." : "Save Venue"
								})]
							})
						]
					})
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex-1 overflow-y-auto space-y-2.5 pr-1",
					children: filteredStores.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-center py-8 bg-black/40 rounded-2xl border border-white/5 p-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Store, { className: "w-8 h-8 text-gray-500 mx-auto mb-2" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-gray-300 font-bold",
								children: "No stores accessible"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-gray-500 mt-0.5",
								children: isAdmin ? "Click below to add a new venue." : "You have not been assigned to a venue yet. Contact admin."
							})
						]
					}) : filteredStores.map((store) => {
						const storeEventCount = events.filter((e) => e.storeId === store.id).length;
						const isConfirming = confirmDeleteStoreId === store.id;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-3 bg-[#111] rounded-2xl border border-white/10 hover:border-[#FACC15]/40 transition space-y-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex items-start justify-between gap-2.5",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-3 min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
										src: store.imageUrl || "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=400&q=80",
										alt: store.name,
										className: "w-12 h-12 rounded-xl object-cover shrink-0 border border-white/10"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
												className: "text-xs font-black text-white tracking-tight truncate",
												children: store.name
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-1 text-[11px] text-gray-400 truncate mt-0.5",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "w-3 h-3 text-[#FACC15] shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "truncate",
													children: store.location || "Limpopo"
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-1.5 mt-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "text-[10px] font-bold text-gray-400 bg-white/5 px-2 py-0.5 rounded-md border border-white/5",
													children: [
														storeEventCount,
														" ",
														storeEventCount === 1 ? "Event" : "Events"
													]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "text-[9px] font-mono text-gray-500",
													children: ["ID: ", store.id]
												})]
											})
										]
									})]
								})
							}), isConfirming ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-2.5 bg-rose-950/40 border border-rose-500/40 rounded-xl space-y-2 animate-in fade-in",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-1.5 text-xs text-rose-300 font-bold",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "w-3.5 h-3.5 text-rose-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
										"Delete \"",
										store.name,
										"\" and its events?"
									] })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => handleDeleteStore(store.id),
										disabled: isDeleting,
										className: "flex-1 py-1.5 px-2 bg-rose-600 hover:bg-rose-500 text-white font-extrabold text-[11px] rounded-lg cursor-pointer transition",
										children: isDeleting ? "Deleting..." : "Yes, Delete Store"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setConfirmDeleteStoreId(null),
										className: "py-1.5 px-3 bg-white/10 hover:bg-white/20 text-gray-300 font-bold text-[11px] rounded-lg cursor-pointer transition",
										children: "Cancel"
									})]
								})]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-1.5 pt-1 border-t border-white/5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => handleOpenStore(store.id),
										className: "flex-1 py-1.5 px-2.5 rounded-lg bg-[#FACC15] hover:bg-yellow-400 text-black font-black text-xs flex items-center justify-center gap-1 cursor-pointer transition active:scale-95 shadow-sm",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Access Store" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "w-3.5 h-3.5" })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => {
											setEditingStore(store);
											setActiveModal("store-manager");
										},
										className: "p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white border border-white/10 cursor-pointer transition",
										title: "Edit Store",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PenLine, { className: "w-3.5 h-3.5" })
									}),
									isAdmin && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setConfirmDeleteStoreId(store.id),
										className: "p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 hover:text-rose-300 border border-rose-500/20 cursor-pointer transition",
										title: "Delete Store",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-3.5 h-3.5" })
									})
								]
							})]
						}, store.id);
					})
				}),
				!showAddForm && isAdmin && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "pt-3 mt-3 border-t border-white/10 flex items-center gap-2",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => {
							setEditingStore(null);
							setActiveModal("store-manager");
						},
						className: "flex-1 bg-[#FACC15] hover:bg-yellow-400 text-black font-black py-2.5 rounded-2xl text-xs flex items-center justify-center gap-1.5 transition active:scale-95 cursor-pointer shadow-md shadow-yellow-400/15",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-4 h-4 stroke-[3]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Add New Store / Venue" })]
					})
				})
			]
		})
	});
};
export { MyStoresModal, MyStoresModal as default };
