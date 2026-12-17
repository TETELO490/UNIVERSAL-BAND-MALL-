import { r as __toESM } from "./rolldown-runtime-SbdDWaPq-v12.js";
import { H as PenLine, Ht as CircleAlert, Vt as CircleCheckBig, Yt as Camera, _ as Trash2, f as Upload, ft as Image, n as X, un as require_react, v as Ticket, x as Sparkles, y as Store, zt as CirclePlus } from "./vendor-icons-O6RP-fHD-v12.js";
import { Lt as isAuthorizedAdminEmail, N as isEventExpired, P as isSameDay, ct as generateUniqueEventSlug, dt as getPublicWebOrigin, h as fileToBase64, j as getDefaultFutureEventDate, n as useApp, pt as getEventTicketStats, rt as ensurePhotosPermission } from "./index-B7GAm4hK-v12.js";
import { t as DatePickerInput } from "./DatePickerInput-BG3OklKx-v12.js";
import { t as EventQrShareCard } from "./EventQrShareCard-Ckiasd8N-v12.js";
import { t as require_jsx_runtime } from "./vendor-react-BIa8ob-y-v12.js";
// src/components/modals/AddEventModal.tsx
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var AddEventModal = () => {
	const { events, stores, tickets, selectedStoreId, currentUser, firebaseUser, addNewEvent, updateEvent, editingEvent, setEditingEvent, eventActionError, setEventActionError, setActiveModal } = useApp();
	const fileInputRef = (0, import_react.useRef)(null);
	const roleLower = (currentUser?.role || "").toLowerCase();
	const isRegisteredUser = Boolean(currentUser?.isRegistered && currentUser?.id && currentUser.id !== "guest_user");
	const has5LocksPassed = typeof window !== "undefined" && sessionStorage.getItem("ub_admin_5locks_passed") === "true" && localStorage.getItem("ub_admin_session") === "true";
	const isAdmin = Boolean(isRegisteredUser && firebaseUser && has5LocksPassed && isAuthorizedAdminEmail(firebaseUser.email || void 0) && isAuthorizedAdminEmail(currentUser?.email));
	const isEditing = Boolean(editingEvent);
	const userOwnedStores = isAdmin ? stores : stores.filter((s) => s.ownerId === currentUser.id || currentUser.assignedStoreId && s.id === currentUser.assignedStoreId || selectedStoreId && s.id === selectedStoreId);
	const storesToChoose = userOwnedStores.length > 0 ? userOwnedStores : stores;
	const defaultStoreId = selectedStoreId && stores.some((s) => s.id === selectedStoreId) ? selectedStoreId : storesToChoose.length > 0 ? storesToChoose[0].id : "";
	const [hasStoreAttachment, setHasStoreAttachment] = (0, import_react.useState)(Boolean(defaultStoreId) && !isAdmin);
	const [storeId, setStoreId] = (0, import_react.useState)(defaultStoreId);
	const [title, setTitle] = (0, import_react.useState)("");
	const [description, setDescription] = (0, import_react.useState)("");
	const [date, setDate] = (0, import_react.useState)(() => getDefaultFutureEventDate(1, 18, 0));
	const [location, setLocation] = (0, import_react.useState)(storesToChoose[0] ? `${storesToChoose[0].name} (${storesToChoose[0].location})` : "Pretoria CBD");
	const [earlyBirdPrice, setEarlyBirdPrice] = (0, import_react.useState)("");
	const [earlyBirdVipPrice, setEarlyBirdVipPrice] = (0, import_react.useState)("");
	const [generalPrice, setGeneralPrice] = (0, import_react.useState)("");
	const [vipPrice, setVipPrice] = (0, import_react.useState)("");
	const [vvipPrice, setVvipPrice] = (0, import_react.useState)("");
	const [kidsPrice, setKidsPrice] = (0, import_react.useState)("");
	const [eventCode, setEventCode] = (0, import_react.useState)("");
	const [ticketsAvailable, setTicketsAvailable] = (0, import_react.useState)("200");
	const [category, setCategory] = (0, import_react.useState)("Events");
	const [status, setStatus] = (0, import_react.useState)("Open");
	const [imageUrl, setImageUrl] = (0, import_react.useState)("https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=800&q=80");
	const [imageUploading, setImageUploading] = (0, import_react.useState)(false);
	const [loading, setLoading] = (0, import_react.useState)(false);
	const [success, setSuccess] = (0, import_react.useState)(false);
	const [publishedEventSnapshot, setPublishedEventSnapshot] = (0, import_react.useState)(null);
	const [formError, setFormError] = (0, import_react.useState)(null);
	const soldStats = (0, import_react.useMemo)(() => {
		if (!editingEvent) return {
			soldCount: 0,
			maxLimit: null,
			remaining: null,
			hasLimit: false,
			isSoldOut: false
		};
		return getEventTicketStats(editingEvent, tickets);
	}, [editingEvent, tickets]);
	(0, import_react.useEffect)(() => {
		setFormError(null);
		setEventActionError(null);
		setSuccess(false);
		setPublishedEventSnapshot(null);
		if (editingEvent) {
			const hasAttachedStore = Boolean(editingEvent.storeId && editingEvent.storeId.trim() !== "");
			setHasStoreAttachment(hasAttachedStore);
			setStoreId(editingEvent.storeId || "");
			setTitle(editingEvent.title || "");
			setDescription(editingEvent.description || "");
			setDate(editingEvent.date || getDefaultFutureEventDate(1, 18, 0));
			setLocation(editingEvent.location || "TBA");
			const parseTierStr = (v) => {
				const n = parseFloat(String(v ?? "").replace(/[^0-9.]/g, ""));
				return !isNaN(n) && n > 0 ? String(n) : "";
			};
			setEarlyBirdPrice(parseTierStr(editingEvent.earlyBirdPrice));
			setEarlyBirdVipPrice(parseTierStr(editingEvent.earlyBirdVipPrice));
			const parsedMainPrice = parseFloat(String(editingEvent.price || "").replace(/[^0-9.]/g, ""));
			setGeneralPrice(parseTierStr(editingEvent.generalPrice) || (!isNaN(parsedMainPrice) && parsedMainPrice > 0 ? String(parsedMainPrice) : ""));
			setVipPrice(parseTierStr(editingEvent.vipPrice));
			setVvipPrice(parseTierStr(editingEvent.vvipPrice));
			setTicketsAvailable(editingEvent.ticketsAvailable !== void 0 && editingEvent.ticketsAvailable !== null ? String(editingEvent.ticketsAvailable) : "200");
			setEventCode(editingEvent.eventCode || "");
			setKidsPrice(parseTierStr(editingEvent.kidsPrice));
			setCategory(editingEvent.category || "Events");
			setStatus(editingEvent.status === "Closed" ? "Closed" : "Open");
			setImageUrl(editingEvent.imageUrl || "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=800&q=80");
		} else {
			setHasStoreAttachment(Boolean(defaultStoreId) && !isAdmin);
			setStoreId(defaultStoreId);
			setTitle("");
			setDescription("");
			setDate(getDefaultFutureEventDate(1, 18, 0));
			setLocation(storesToChoose[0] ? `${storesToChoose[0].name} (${storesToChoose[0].location})` : "Pretoria CBD");
			setEarlyBirdPrice("");
			setEarlyBirdVipPrice("");
			setGeneralPrice("");
			setVipPrice("");
			setVvipPrice("");
			setKidsPrice("");
			setEventCode("");
			setTicketsAvailable("200");
			setCategory("Events");
			setStatus("Open");
			setImageUrl("https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=800&q=80");
		}
	}, [editingEvent]);
	const handleClose = () => {
		setFormError(null);
		setEventActionError(null);
		setEditingEvent(null);
		setActiveModal(null);
	};
	const handleImageFileUpload = async (e) => {
		const file = e.target.files?.[0];
		if (!file) return;
		if (!file.type.startsWith("image/")) {
			setFormError("Please upload a valid image file (PNG, JPG, JPEG, WEBP).");
			return;
		}
		setFormError(null);
		setImageUploading(true);
		try {
			const optimizedBase64 = await fileToBase64(file, {
				maxWidth: 1080,
				maxHeight: 1080,
				quality: .82,
				maxBytes: 460800
			});
			setImageUrl(optimizedBase64);
		} catch (err) {
			setFormError(err?.message || "Could not process image. Please choose a smaller photo or paste an image URL.");
		} finally {
			setImageUploading(false);
			e.target.value = "";
		}
	};
	const finalTargetStoreId = hasStoreAttachment && storeId ? storeId : "";
	const conflictingEvent = (0, import_react.useMemo)(() => {
		if (!finalTargetStoreId) return null;
		return events.find((e) => e.id !== editingEvent?.id && e.storeId === finalTargetStoreId && isSameDay(e.date, date));
	}, [
		events,
		finalTargetStoreId,
		date,
		editingEvent
	]);
	const targetStoreObj = stores.find((s) => s.id === finalTargetStoreId);
	const minAllowedLimit = Math.max(1, soldStats.soldCount);
	const parsedTicketLimitInput = Math.floor(Number(ticketsAvailable));
	const previewRemaining = Number.isFinite(parsedTicketLimitInput) && parsedTicketLimitInput >= soldStats.soldCount ? parsedTicketLimitInput - soldStats.soldCount : 0;
	const handleSubmit = async (e) => {
		e.preventDefault();
		setFormError(null);
		setEventActionError(null);
		if (imageUploading) {
			setFormError("Please wait a moment while your poster image finishes optimizing.");
			return;
		}
		if (!title.trim()) {
			setFormError("Please enter an event title.");
			return;
		}
		if (!date.trim()) {
			setFormError("Please select an event date and time.");
			return;
		}
		if (!isEditing && isEventExpired(date.trim())) {
			setFormError(`The selected date & time (${date.trim()}) is in the past. Please choose a future date & time.`);
			return;
		}
		if (!Number.isFinite(parsedTicketLimitInput) || parsedTicketLimitInput < 1) {
			setFormError("Please enter a valid ticket sales limit (minimum 1 ticket).");
			return;
		}
		if (isEditing && parsedTicketLimitInput < soldStats.soldCount) {
			setFormError(`Ticket limit cannot be lower than already sold tickets (${soldStats.soldCount} sold).`);
			return;
		}
		if (conflictingEvent) {
			setFormError(`Schedule Conflict: ${targetStoreObj?.name || "This store"} already has an event ("${conflictingEvent.title}") on ${date}.`);
			return;
		}
		setLoading(true);
		const finalStoreId = hasStoreAttachment && storeId ? storeId : "";
		const cleanNum = (val) => {
			const parsed = parseFloat(val.replace(/[^0-9.]/g, ""));
			return isNaN(parsed) || parsed <= 0 ? void 0 : parsed;
		};
		const parsedEb = cleanNum(earlyBirdPrice);
		const parsedEbVip = cleanNum(earlyBirdVipPrice);
		const parsedGen = cleanNum(generalPrice);
		const parsedVip = cleanNum(vipPrice);
		const parsedVvip = cleanNum(vvipPrice);
		const parsedKids = cleanNum(kidsPrice);
		if (!parsedGen || parsedGen <= 0) {
			setLoading(false);
			setFormError("Please enter a valid General Ticket Price for this event.");
			return;
		}
		const finalEventCode = eventCode.trim().replace(/\s+/g, "").toUpperCase() || title.trim().replace(/\s+/g, "").slice(0, 6).toUpperCase();
		const baseDisplayPrice = parsedEb ? `R${parsedEb}` : `R${parsedGen}`;
		let ok = false;
		if (isEditing && editingEvent) ok = await updateEvent(editingEvent.id, {
			storeId: finalStoreId,
			title: title.trim(),
			description: description.trim(),
			date: date.trim(),
			location: location.trim() || "TBA",
			price: baseDisplayPrice,
			earlyBirdPrice: parsedEb ?? 0,
			earlyBirdVipPrice: parsedEbVip ?? 0,
			generalPrice: parsedGen,
			vipPrice: parsedVip ?? 0,
			vvipPrice: parsedVvip ?? 0,
			kidsPrice: parsedKids ?? 0,
			eventCode: finalEventCode,
			ticketsAvailable: parsedTicketLimitInput,
			category,
			status,
			imageUrl
		});
		else ok = await addNewEvent({
			storeId: finalStoreId,
			title: title.trim(),
			description: description.trim() || void 0,
			date: date.trim(),
			location: location.trim() || "TBA",
			price: baseDisplayPrice,
			earlyBirdPrice: parsedEb,
			generalPrice: parsedGen,
			vipPrice: parsedVip,
			vvipPrice: parsedVvip,
			kidsPrice: parsedKids,
			eventCode: finalEventCode,
			earlyBirdVipPrice: parsedEbVip,
			ticketsAvailable: parsedTicketLimitInput,
			ticketsSold: 0,
			category,
			status,
			imageUrl
		});
		setLoading(false);
		if (ok) {
			const matched = (isEditing && editingEvent ? events.find((ev) => ev.id === editingEvent.id) : events.find((ev) => ev.title.trim() === title.trim() && ev.date === date.trim())) || null;
			if (matched) setPublishedEventSnapshot(matched);
			else {
				const tempId = editingEvent?.id || `ev-${Date.now()}`;
				const slug = generateUniqueEventSlug(title.trim(), tempId, events);
				setPublishedEventSnapshot({
					id: tempId,
					storeId: finalStoreId,
					title: title.trim(),
					date: date.trim(),
					location: location.trim() || "TBA",
					price: baseDisplayPrice,
					status,
					category,
					imageUrl,
					eventSlug: slug,
					eventLink: `${getPublicWebOrigin()}/event/${slug}`
				});
			}
			setSuccess(true);
		}
	};
	if (!(isAdmin || roleLower === "promoter" || roleLower === "event organiser")) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-sm bg-[#1A1A1A] rounded-2xl border border-white/10 p-6 shadow-2xl relative text-white text-center animate-in fade-in zoom-in-95",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: handleClose,
					className: "absolute top-4 right-4 text-gray-400 hover:text-white p-1 rounded-lg focus:outline-none cursor-pointer",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-5 h-5" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "w-12 h-12 rounded-full bg-red-500/10 text-red-400 flex items-center justify-center mx-auto mb-3",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "w-6 h-6" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-base font-bold text-white mb-1",
					children: "Access Restricted"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-gray-400 text-xs mb-5",
					children: "Customers do not have permission to manage events. Only Admins and Organisers can create or edit events."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: handleClose,
					className: "bg-[#FACC15] hover:bg-yellow-400 text-black font-extrabold px-6 py-2 rounded-xl text-xs transition cursor-pointer",
					children: "Got it"
				})
			]
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-sm bg-[#1A1A1A] rounded-2xl border border-white/10 p-5 shadow-2xl relative animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: handleClose,
					className: "absolute top-4 right-4 text-gray-400 hover:text-white p-1 rounded-lg focus:outline-none cursor-pointer",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-5 h-5" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 mb-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "w-8 h-8 rounded-full bg-[#FACC15] flex items-center justify-center text-black font-black text-xs",
						children: isEditing ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PenLine, { className: "w-4 h-4 stroke-[2.5]" }) : "UB"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-base font-bold text-white tracking-tight",
						children: isEditing ? "Edit Event" : isAdmin ? "Publish Event (Admin)" : "Promote Event"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] text-gray-400",
						children: isEditing ? `Update details & ticket limit for ${editingEvent?.title}` : "Post & sell tickets on Universal Band"
					})] })]
				}),
				success ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "py-4 space-y-4 animate-in zoom-in-95",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-center",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheckBig, { className: "w-12 h-12 text-[#FACC15] mx-auto mb-2" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "text-white font-bold text-base",
									children: isEditing ? "Event Updated Successfully!" : "Published Successfully!"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-gray-300 mt-1 max-w-xs mx-auto",
									children: isEditing ? `Changes and ticket limit (${parsedTicketLimitInput} max) are now live.` : "Your unique Event Link and QR Code have been created automatically."
								})
							]
						}),
						publishedEventSnapshot && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EventQrShareCard, {
							event: events.find((ev) => ev.id === publishedEventSnapshot.id || ev.title === publishedEventSnapshot.title && ev.date === publishedEventSnapshot.date) || publishedEventSnapshot,
							compact: true
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: handleClose,
							className: "w-full py-3 rounded-xl bg-[#FACC15] hover:bg-yellow-400 text-black font-black text-xs cursor-pointer transition",
							children: "Done"
						})
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: handleSubmit,
					className: "space-y-3.5 text-xs",
					children: [
						(formError || eventActionError) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-2.5 bg-red-950/80 border border-red-500/40 rounded-xl text-red-200 text-[11px] flex items-start gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "w-4 h-4 text-red-400 shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: formError || eventActionError })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-[#121212] p-3 rounded-xl border border-white/10 space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "block text-gray-300 font-bold text-[11px]",
								children: "Event Venue / Store Destination"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "grid grid-cols-2 gap-1.5 p-1 bg-black/40 rounded-lg",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => {
												setHasStoreAttachment(false);
												setStoreId("");
											},
											className: `py-1.5 px-2 rounded-md font-bold text-[10px] transition cursor-pointer text-center ${!hasStoreAttachment ? "bg-[#FACC15] text-black shadow font-black" : "text-gray-400 hover:text-white"}`,
											children: "Standalone Event"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => {
												setHasStoreAttachment(true);
												const targetId = storeId || storesToChoose[0]?.id || "";
												setStoreId(targetId);
												const sel = stores.find((s) => s.id === targetId);
												if (sel && !isEditing) setLocation(sel.name + (sel.location ? ` - ${sel.location}` : ""));
											},
											className: `py-1.5 px-2 rounded-md font-bold text-[10px] transition cursor-pointer text-center ${hasStoreAttachment ? "bg-[#FACC15] text-black shadow font-black" : "text-gray-400 hover:text-white"}`,
											children: "Under Shop / Store"
										})]
									}),
									hasStoreAttachment && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "block text-[10px] font-semibold text-gray-300 mb-1",
											children: "Select Target Store / Venue:"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
											value: storeId,
											onChange: (e) => {
												const val = e.target.value;
												setStoreId(val);
												const sel = stores.find((s) => s.id === val);
												if (sel) setLocation(sel.name + (sel.location ? ` - ${sel.location}` : ""));
											},
											className: "w-full bg-[#1A1A1A] text-white p-2 rounded-lg border border-white/10 focus:outline-none focus:border-[#FACC15]",
											children: storesToChoose.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
												value: s.id,
												children: [
													s.name,
													" (",
													s.location || "Store Venue",
													")"
												]
											}, s.id))
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-[10px] text-[#FACC15] mt-1.5 flex items-start gap-1 font-medium bg-[#FACC15]/10 p-2 rounded-lg border border-[#FACC15]/20",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Store, { className: "w-3.5 h-3.5 shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
												"Event will show",
												" ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: ["under ", stores.find((s) => s.id === storeId)?.name || "this store"] }),
												"."
											] })]
										})
									] }),
									!hasStoreAttachment && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-[10px] text-emerald-300 flex items-center gap-1.5 bg-emerald-500/10 p-2.5 rounded-lg border border-emerald-500/20 font-medium",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-3.5 h-3.5 text-[#FACC15] shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Standalone Main Event:" }), " Appears directly on the main Discover feed & Events page!"] })]
									})
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block text-gray-300 font-semibold mb-1",
							children: ["Event Title ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[#FACC15]",
								children: "*"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "text",
							required: true,
							placeholder: "e.g. All White Soul Session or Neon Sunset",
							value: title,
							onChange: (e) => setTitle(e.target.value),
							className: "w-full bg-[#121212] text-white p-2.5 rounded-xl border border-white/10 focus:outline-none focus:border-[#FACC15]"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DatePickerInput, {
								label: "Date & Time",
								value: date,
								onChange: (val) => setDate(val),
								includeTime: true,
								required: true,
								hasError: Boolean(conflictingEvent)
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block text-gray-300 font-semibold mb-1",
								children: "Location / Venue"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								required: true,
								placeholder: "Venue or City",
								value: location,
								onChange: (e) => setLocation(e.target.value),
								className: "w-full bg-[#121212] text-white p-2.5 rounded-xl border border-white/10 focus:outline-none focus:border-[#FACC15]"
							})] })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block text-gray-300 font-semibold mb-1",
							children: ["Description ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[10px] text-gray-500",
								children: "(Optional)"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							rows: 2,
							placeholder: "Lineup, dress code, VIP info...",
							value: description,
							onChange: (e) => setDescription(e.target.value),
							className: "w-full bg-[#121212] text-white p-2.5 rounded-xl border border-white/10 focus:outline-none focus:border-[#FACC15] resize-none"
						})] }),
						conflictingEvent && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-2.5 bg-red-950/70 border border-red-500/40 rounded-xl text-red-200 text-[11px] flex items-start gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "w-4 h-4 text-red-400 shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
								className: "text-white block font-bold",
								children: "1 Event Per Day Rule:"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								targetStoreObj?.name || "This store",
								" already has \"",
								conflictingEvent.title,
								"\" on ",
								date,
								". Choose another date."
							] })] })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-[#121212] p-3 rounded-xl border border-[#FACC15]/30 space-y-1.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex items-center justify-between",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "text-[#FACC15] font-black text-[11px] uppercase tracking-wider flex items-center gap-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ticket, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Ticket Sales Limit (Max Capacity) *" })]
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "number",
									required: true,
									min: minAllowedLimit,
									step: "1",
									placeholder: "e.g. 200",
									value: ticketsAvailable,
									onChange: (e) => setTicketsAvailable(e.target.value),
									className: "w-full bg-[#1A1A1A] text-white p-2.5 rounded-lg border border-white/15 focus:outline-none focus:border-[#FACC15] font-mono font-bold text-sm"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between text-[10px] text-gray-400 pt-0.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Sales stop automatically once limit is reached." }), isEditing && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-emerald-400 font-bold",
										children: [
											"Sold: ",
											soldStats.soldCount,
											" • Left: ",
											previewRemaining
										]
									})]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-[#121212] p-3 rounded-xl border border-white/10 space-y-2.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between border-b border-white/10 pb-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "block text-[#FACC15] font-black text-[11px] uppercase tracking-wider",
										children: "Ticket Tier Pricing (ZAR)"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[9px] text-gray-400",
										children: "Leave blank if tier not available"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "block text-gray-300 font-semibold text-[11px] mb-0.5 flex items-center justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "🌅 Early Bird Price (ZAR)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[9px] text-amber-400/90 font-bold",
										children: "Optional (Hide if empty)"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									placeholder: "e.g. 100 (Leave empty if no Early Bird)",
									value: earlyBirdPrice,
									onChange: (e) => setEarlyBirdPrice(e.target.value),
									className: "w-full bg-[#1A1A1A] text-white p-2 rounded-lg border border-white/10 focus:outline-none focus:border-[#FACC15]"
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "block text-gray-300 font-semibold text-[11px] mb-0.5",
									children: "🌅 Early Bird VIP Price (ZAR)"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									placeholder: "e.g. 200 (Optional)",
									value: earlyBirdVipPrice,
									onChange: (e) => setEarlyBirdVipPrice(e.target.value),
									className: "w-full bg-[#1A1A1A] text-white p-2 rounded-lg border border-white/10 focus:outline-none focus:border-[#FACC15]"
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "block text-gray-300 font-semibold text-[11px] mb-0.5",
										children: ["🏷️ Event Code (Short code, no spaces) ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[#FACC15]",
											children: "*"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										required: true,
										placeholder: "e.g. JAZZ20",
										value: eventCode,
										onChange: (e) => setEventCode(e.target.value.replace(/\s+/g, "").toUpperCase()),
										className: "w-full bg-[#1A1A1A] text-white p-2 rounded-lg border border-white/10 focus:outline-none focus:border-[#FACC15] font-mono font-bold uppercase"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[10px] text-gray-400 mt-0.5",
										children: "Used for PayShap reference (e.g. JAZZ20 Sipho GENERAL)"
									})
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "block text-gray-300 font-semibold text-[11px] mb-0.5",
									children: ["🎟️ General Ticket Price (ZAR) ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[#FACC15]",
										children: "*"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									required: true,
									placeholder: "e.g. 150",
									value: generalPrice,
									onChange: (e) => setGeneralPrice(e.target.value),
									className: "w-full bg-[#1A1A1A] text-white p-2 rounded-lg border border-white/10 focus:outline-none focus:border-[#FACC15]"
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-2 gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block text-gray-300 font-semibold text-[11px] mb-0.5",
										children: "⭐ VIP Price (ZAR)"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										placeholder: "e.g. 350 (Optional)",
										value: vipPrice,
										onChange: (e) => setVipPrice(e.target.value),
										className: "w-full bg-[#1A1A1A] text-white p-2 rounded-lg border border-white/10 focus:outline-none focus:border-[#FACC15]"
									})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block text-gray-300 font-semibold text-[11px] mb-0.5",
										children: "👶 Kids Price (ZAR)"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										placeholder: "e.g. 50 (Optional)",
										value: kidsPrice,
										onChange: (e) => setKidsPrice(e.target.value),
										className: "w-full bg-[#1A1A1A] text-white p-2 rounded-lg border border-white/10 focus:outline-none focus:border-[#FACC15]"
									})] })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "pt-1 border-t border-white/5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block text-gray-300 font-semibold mb-1",
										children: "Ticket Sales Status"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										value: status,
										onChange: (e) => setStatus(e.target.value),
										className: "w-full bg-[#1A1A1A] text-white p-2 rounded-lg border border-white/10 focus:outline-none focus:border-[#FACC15]",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "Open",
											children: "Open (Tickets on Sale)"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "Closed",
											children: "Closed (Sales Paused)"
										})]
									})]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block text-gray-300 font-semibold mb-1 flex items-center justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Event Picture / Poster" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[10px] text-gray-400 font-normal",
									children: "Add your own photo"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 mb-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									ref: fileInputRef,
									id: "add-event-photo-upload",
									type: "file",
									accept: "image/*",
									onChange: handleImageFileUpload,
									className: "hidden"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: imageUploading,
									onClick: async () => {
										if (!(await ensurePhotosPermission()).granted) return;
										fileInputRef.current?.click();
									},
									className: "flex-1 bg-[#1E1E1E] hover:bg-[#282828] border border-white/15 hover:border-[#FACC15]/50 text-white text-xs font-bold py-2.5 px-3 rounded-xl flex items-center justify-center gap-2 transition active:scale-95 cursor-pointer shadow-sm disabled:opacity-60",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, { className: "w-4 h-4 text-[#FACC15]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: imageUploading ? "Optimizing Poster..." : "Choose Picture from Device" })]
								})]
							}),
							imageUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative rounded-xl overflow-hidden border border-[#FACC15]/50 h-36 w-full bg-black/60 mb-2 group",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
										src: imageUrl,
										alt: "Event Preview",
										className: "w-full h-full object-cover",
										onError: (e) => {
											e.target.src = "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=800&q=80";
										}
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "absolute top-2 left-2 bg-black/80 backdrop-blur-md text-[#FACC15] text-[10px] font-black px-2 py-0.5 rounded-md border border-[#FACC15]/30",
										children: "EVENT PICTURE PREVIEW"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "absolute top-2 right-2 flex items-center gap-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => fileInputRef.current?.click(),
											className: "bg-black/80 hover:bg-black text-gray-200 hover:text-white px-2 py-1 rounded-md text-[10px] font-bold border border-white/20 backdrop-blur-md transition cursor-pointer",
											children: "Change"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => setImageUrl(""),
											className: "bg-black/80 hover:bg-black text-rose-400 p-1 rounded-md border border-white/20 backdrop-blur-md transition cursor-pointer",
											title: "Remove picture",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-3.5 h-3.5" })
										})]
									})
								]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								onClick: () => fileInputRef.current?.click(),
								className: "p-3 bg-[#121212] rounded-xl border border-dashed border-white/15 hover:border-[#FACC15]/50 text-center cursor-pointer transition mb-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, { className: "w-5 h-5 text-gray-500 mx-auto mb-1" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] text-gray-300 font-bold",
										children: "No picture selected"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[10px] text-gray-500",
										children: "Tap to upload your event flyer or photo"
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "url",
									placeholder: "Or paste image URL (https://...)",
									value: imageUrl.startsWith("data:") ? "" : imageUrl,
									onChange: (e) => setImageUrl(e.target.value),
									className: "w-full bg-[#121212] border border-white/10 rounded-xl pl-8 pr-3 py-2 text-[11px] text-white placeholder:text-gray-600 focus:border-[#FACC15] focus:outline-none transition"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Image, { className: "w-3.5 h-3.5 text-gray-500 absolute left-3 top-2.5 pointer-events-none" })]
							})
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "submit",
							disabled: loading,
							className: "w-full mt-4 bg-[#FACC15] hover:bg-yellow-400 active:scale-95 text-black font-extrabold py-3 rounded-xl transition flex items-center justify-center gap-1.5 shadow-md shadow-yellow-400/10 text-xs disabled:opacity-50 cursor-pointer",
							children: [isEditing ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PenLine, { className: "w-4 h-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CirclePlus, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: loading ? isEditing ? "Saving Changes..." : "Publishing Event..." : isEditing ? "Save Event Changes" : "Publish Event" })]
						})
					]
				})
			]
		})
	});
};
export { AddEventModal, AddEventModal as default };
