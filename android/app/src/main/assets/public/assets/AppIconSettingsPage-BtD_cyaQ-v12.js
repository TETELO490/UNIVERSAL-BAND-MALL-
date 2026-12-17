import { r as __toESM } from "./rolldown-runtime-SbdDWaPq-v12.js";
import { Bt as CircleCheck, Ht as CircleAlert, N as RotateCcw, S as Smartphone, T as ShieldCheck, Tt as ExternalLink, U as Palette, _t as Globe, at as LoaderCircle, ct as Layers, f as Upload, lt as Laptop, qt as Check, sn as ArrowLeft, un as require_react, x as Sparkles } from "./vendor-icons-O6RP-fHD-v12.js";
import { In as uploadBytes, Lt as isAuthorizedAdminEmail, Mn as storage, cn as db, gn as getDownloadURL, kn as setDoc, m as compressImageForUpload, mn as getDoc, n as useApp, rt as ensurePhotosPermission, un as doc, wn as ref } from "./index-B7GAm4hK-v12.js";
import { t as require_jsx_runtime } from "./vendor-react-BIa8ob-y-v12.js";
// src/pages/AppIconSettingsPage.tsx
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Optimized image scaler for App Icons.
* Ensures the icon is scaled to 512x512 with safe padding,
* outputting a crisp lightweight Data URL (~20KB - 50KB).
*/
var processIconFile = (file, size = 512) => {
	return new Promise((resolve) => {
		const timer = setTimeout(() => {
			try {
				resolve(URL.createObjectURL(file));
			} catch {
				resolve("/icon.svg");
			}
		}, 2500);
		const reader = new FileReader();
		reader.onload = (e) => {
			const src = e.target?.result;
			if (!src) {
				clearTimeout(timer);
				resolve(URL.createObjectURL(file));
				return;
			}
			const img = new Image();
			img.onload = () => {
				clearTimeout(timer);
				try {
					const canvas = document.createElement("canvas");
					canvas.width = size;
					canvas.height = size;
					const ctx = canvas.getContext("2d");
					if (!ctx) {
						resolve(src);
						return;
					}
					ctx.fillStyle = "#000000";
					ctx.fillRect(0, 0, size, size);
					let dw = size;
					let dh = size;
					let dx = 0;
					let dy = 0;
					if (img.width > img.height) {
						dh = Math.round(img.height * size / img.width);
						dy = Math.round((size - dh) / 2);
					} else if (img.height > img.width) {
						dw = Math.round(img.width * size / img.height);
						dx = Math.round((size - dw) / 2);
					}
					ctx.drawImage(img, dx, dy, dw, dh);
					resolve(canvas.toDataURL("image/png"));
				} catch {
					resolve(src);
				}
			};
			img.onerror = () => {
				clearTimeout(timer);
				resolve(src);
			};
			img.src = src;
		};
		reader.onerror = () => {
			clearTimeout(timer);
			resolve(URL.createObjectURL(file));
		};
		reader.readAsDataURL(file);
	});
};
var PRESET_ICONS = [{
	id: "official-luxury",
	name: "Official Gold Pass",
	description: "Black obsidian with thin gold border (#C9A86A) and UB monogram",
	url: "/icon.svg",
	bg: "#000000",
	border: "#C9A86A"
}, {
	id: "vector-emblem",
	name: "Vector Crest",
	description: "Ultra-crisp gold circular crest with smart signal waves",
	url: "/universal-band-logo.jpg",
	bg: "#080706",
	border: "#C9A86A"
}];
var AppIconSettingsPage = () => {
	const { customAppIconUrl, updateCustomAppIcon, customLogoUrl, currentUser, firebaseUser, navigateTo } = useApp();
	const isUserLoggedIn = Boolean(firebaseUser || currentUser?.isRegistered && currentUser?.id !== "guest_user");
	const has5LocksPassed = typeof window !== "undefined" && sessionStorage.getItem("ub_admin_5locks_passed") === "true" && localStorage.getItem("ub_admin_session") === "true";
	Boolean(firebaseUser && isUserLoggedIn && has5LocksPassed && isAuthorizedAdminEmail(firebaseUser.email || void 0) && isAuthorizedAdminEmail(currentUser?.email));
	const [selectedFile, setSelectedFile] = (0, import_react.useState)(null);
	const [previewIconUrl, setPreviewIconUrl] = (0, import_react.useState)(customAppIconUrl || "/app-icon-preview.png");
	const [activePreviewDevice, setActivePreviewDevice] = (0, import_react.useState)("mobile");
	const [isUploading, setIsUploading] = (0, import_react.useState)(false);
	const [statusMessage, setStatusMessage] = (0, import_react.useState)(null);
	const [studioMonogram, setStudioMonogram] = (0, import_react.useState)("UB");
	const [studioBgColor, setStudioBgColor] = (0, import_react.useState)("#000000");
	const [studioBorderColor, setStudioBorderColor] = (0, import_react.useState)("#C9A86A");
	const [showStudio, setShowStudio] = (0, import_react.useState)(false);
	const fileInputRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		if (!selectedFile) setPreviewIconUrl(customAppIconUrl || "/app-icon-preview.png");
	}, [customAppIconUrl, selectedFile]);
	(0, import_react.useEffect)(() => {
		let isMounted = true;
		const fetchCurrentIcon = async () => {
			try {
				const snap = await getDoc(doc(db, "settings", "branding"));
				if (snap.exists() && isMounted) {
					const data = snap.data();
					if (data?.appIconUrl && !selectedFile) setPreviewIconUrl(data.appIconUrl);
				}
			} catch (err) {
				console.warn("Could not load current icon setting:", err);
			}
		};
		fetchCurrentIcon();
		return () => {
			isMounted = false;
		};
	}, []);
	const handleFileSelect = async (e) => {
		const file = e.target.files?.[0];
		if (!file) return;
		setSelectedFile(file);
		setStatusMessage(null);
		try {
			const instantUrl = URL.createObjectURL(file);
			setPreviewIconUrl(instantUrl);
		} catch {}
		try {
			const processed = await processIconFile(file);
			setPreviewIconUrl(processed);
			setStatusMessage({
				type: "success",
				text: `Selected "${file.name}". Ready! Click "SAVE APP ICON FOR ALL USERS" below.`
			});
		} catch {
			setStatusMessage({
				type: "success",
				text: `Selected "${file.name}". Ready to save!`
			});
		}
	};
	const handleGenerateStudioIcon = () => {
		const canvas = document.createElement("canvas");
		canvas.width = 512;
		canvas.height = 512;
		const ctx = canvas.getContext("2d");
		if (!ctx) return;
		ctx.fillStyle = studioBgColor;
		ctx.fillRect(0, 0, 512, 512);
		ctx.strokeStyle = studioBorderColor;
		ctx.lineWidth = 10;
		ctx.beginPath();
		ctx.arc(256, 256, 230, 0, Math.PI * 2);
		ctx.stroke();
		ctx.strokeStyle = studioBorderColor;
		ctx.lineWidth = 2;
		ctx.beginPath();
		ctx.arc(256, 256, 215, 0, Math.PI * 2);
		ctx.stroke();
		ctx.strokeStyle = studioBorderColor;
		ctx.lineWidth = 4;
		ctx.beginPath();
		ctx.arc(256, 175, 40, Math.PI * 1.2, Math.PI * 1.8);
		ctx.stroke();
		ctx.fillStyle = studioBorderColor;
		ctx.font = "bold 150px serif";
		ctx.textAlign = "center";
		ctx.textBaseline = "middle";
		ctx.fillText(studioMonogram.slice(0, 3).toUpperCase(), 256, 275);
		ctx.font = "bold 22px sans-serif";
		ctx.letterSpacing = "6px";
		ctx.fillText("UNIVERSAL BAND", 256, 390);
		const generatedUrl = canvas.toDataURL("image/png");
		setPreviewIconUrl(generatedUrl);
		setSelectedFile(null);
		setStatusMessage({
			type: "success",
			text: "Custom Studio icon generated! Click \"SAVE APP ICON FOR ALL USERS\" to apply."
		});
	};
	const handleApplyPreset = (preset) => {
		setPreviewIconUrl(preset.url);
		setSelectedFile(null);
		setStatusMessage({
			type: "success",
			text: `Selected preset: "${preset.name}". Click "SAVE APP ICON FOR ALL USERS" to apply.`
		});
	};
	const handleSyncWithBrandLogo = () => {
		if (customLogoUrl && !customLogoUrl.includes("universal-band-logo.jpg")) {
			setPreviewIconUrl(customLogoUrl);
			setSelectedFile(null);
			setStatusMessage({
				type: "success",
				text: "Synced with current Brand Logo! Click \"SAVE APP ICON FOR ALL USERS\" to apply."
			});
		} else {
			setPreviewIconUrl("/universal-band-logo.jpg");
			setSelectedFile(null);
			setStatusMessage({
				type: "success",
				text: "Synced with official Universal Band emblem."
			});
		}
	};
	const handleSaveAppIcon = async () => {
		setIsUploading(true);
		setStatusMessage(null);
		const safetyTimer = setTimeout(() => {
			setIsUploading(false);
		}, 5e3);
		let finalIconUrl = previewIconUrl;
		try {
			if (selectedFile && (!finalIconUrl || finalIconUrl.startsWith("blob:"))) try {
				finalIconUrl = await processIconFile(selectedFile);
			} catch (e) {
				console.warn("Fallback processing note:", e);
			}
			if (selectedFile && storage) try {
				const compressedBlob = await compressImageForUpload(selectedFile);
				const storagePromise = (async () => {
					const storageRef = ref(storage, "branding/app-icon.jpg");
					const snap = await uploadBytes(storageRef, compressedBlob, {
						contentType: "image/jpeg",
						customMetadata: {
							uploadedBy: currentUser?.email || "Admin",
							type: "app_icon",
							updatedAt: (/* @__PURE__ */ new Date()).toISOString()
						}
					});
					return await getDownloadURL(snap.ref);
				})();
				const timeoutPromise = new Promise((_, reject) => setTimeout(() => reject(/* @__PURE__ */ new Error("Storage timeout")), 1e3));
				const storageUrl = await Promise.race([storagePromise, timeoutPromise]);
				if (storageUrl) finalIconUrl = storageUrl;
			} catch (storageErr) {
				console.info("Storage non-blocking note (using real-time Firestore sync):", storageErr);
			}
			await setDoc(doc(db, "settings", "branding"), {
				appIconUrl: finalIconUrl,
				updatedAt: (/* @__PURE__ */ new Date()).toISOString(),
				updatedBy: currentUser?.email || "Admin",
				storagePath: "branding/app-icon.png"
			}, { merge: true });
			await updateCustomAppIcon(finalIconUrl);
			setSelectedFile(null);
			try {
				document.querySelectorAll("link[rel*='icon'], link[rel='apple-touch-icon']").forEach((link) => {
					link.href = finalIconUrl;
				});
			} catch {}
			setStatusMessage({
				type: "success",
				text: "App icon successfully saved and updated for all users in real time!"
			});
		} catch (err) {
			console.error("Error saving app icon:", err);
			if (finalIconUrl) await updateCustomAppIcon(finalIconUrl);
			setStatusMessage({
				type: "error",
				text: `Error saving to cloud: ${err?.message || "Network delay"}. Local icon updated.`
			});
		} finally {
			clearTimeout(safetyTimer);
			setIsUploading(false);
		}
	};
	const handleResetToDefault = async () => {
		setIsUploading(true);
		setStatusMessage(null);
		const defaultIcon = "/icon.svg";
		const safetyTimer = setTimeout(() => {
			setIsUploading(false);
		}, 4e3);
		try {
			await setDoc(doc(db, "settings", "branding"), {
				appIconUrl: defaultIcon,
				updatedAt: (/* @__PURE__ */ new Date()).toISOString(),
				updatedBy: currentUser?.email || "Admin"
			}, { merge: true });
			await updateCustomAppIcon(defaultIcon);
			setSelectedFile(null);
			setPreviewIconUrl(defaultIcon);
			setStatusMessage({
				type: "success",
				text: "App icon reset to default official Universal Band luxury gold emblem."
			});
		} catch (err) {
			console.error("Error resetting icon:", err);
			await updateCustomAppIcon(defaultIcon);
			setPreviewIconUrl(defaultIcon);
			setStatusMessage({
				type: "success",
				text: "Reset to default icon locally."
			});
		} finally {
			clearTimeout(safetyTimer);
			setIsUploading(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-[#0A0A0A] text-white pb-24 pt-4 px-4 max-w-md mx-auto",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between mb-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					onClick: () => navigateTo("/"),
					className: "flex items-center gap-2 text-xs font-bold text-gray-300 hover:text-white transition-colors cursor-pointer py-1.5 px-3 rounded-full bg-white/5 border border-white/10 active:scale-95",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-4 h-4 text-[#C9A86A]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Back to App" })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#C9A86A]/10 border border-[#C9A86A]/30 text-[#C9A86A] text-[11px] font-bold",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Globe, { className: "w-3.5 h-3.5 text-emerald-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "App Icon Sync: Active" })]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-[#141414] border border-[#C9A86A]/30 rounded-3xl p-6 shadow-2xl backdrop-blur-xl relative overflow-hidden",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute top-0 right-0 w-36 h-36 bg-[#C9A86A]/10 rounded-full blur-3xl pointer-events-none" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-center mb-6",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#C9A86A]/15 border border-[#C9A86A]/30 text-[#C9A86A] text-xs font-black uppercase tracking-wider mb-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Smartphone, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "App Icon Settings" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
								className: "text-2xl font-black tracking-tight text-white",
								children: "Change App Icon"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-gray-400 mt-1 max-w-xs mx-auto",
								children: "Customize the icon used on mobile home screens (PWA), browser tabs (favicon), and app notifications."
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-center gap-1.5 p-1 bg-black/60 rounded-2xl border border-white/10 mb-5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setActivePreviewDevice("mobile"),
								className: `flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-xl text-xs font-bold transition-all ${activePreviewDevice === "mobile" ? "bg-[#C9A86A] text-black shadow-md" : "text-gray-400 hover:text-white"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Smartphone, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Phone Icon" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setActivePreviewDevice("browser"),
								className: `flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-xl text-xs font-bold transition-all ${activePreviewDevice === "browser" ? "bg-[#C9A86A] text-black shadow-md" : "text-gray-400 hover:text-white"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Laptop, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Browser Tab" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setActivePreviewDevice("badge"),
								className: `flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-xl text-xs font-bold transition-all ${activePreviewDevice === "badge" ? "bg-[#C9A86A] text-black shadow-md" : "text-gray-400 hover:text-white"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Layers, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "App Badge" })]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-6 p-4 rounded-2xl bg-black border border-white/10 flex flex-col items-center justify-center min-h-[170px] relative overflow-hidden",
						children: [
							activePreviewDevice === "mobile" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-col items-center animate-in fade-in duration-300",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										onClick: () => fileInputRef.current?.click(),
										title: "Tap to change icon",
										className: "w-20 h-20 rounded-[22px] overflow-hidden p-1 shadow-2xl relative cursor-pointer group hover:scale-105 transition-transform",
										style: {
											backgroundColor: "#000000",
											border: "1.5px solid #C9A86A"
										},
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
											src: previewIconUrl || "/icon.svg",
											alt: "App Icon Preview",
											className: "w-full h-full object-contain rounded-[18px]",
											onError: (e) => {
												const target = e.currentTarget;
												if (!target.src.includes("icon.svg")) target.src = "/icon.svg";
											}
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "absolute inset-0 bg-black/50 rounded-[22px] opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-[10px] font-bold text-white",
											children: "Tap to Edit"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs font-bold text-gray-200 mt-2 tracking-tight",
										children: "Universal Band"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[10px] text-gray-500 font-mono",
										children: "PWA Home Screen (192×192 / 512×512)"
									})
								]
							}),
							activePreviewDevice === "browser" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "w-full max-w-xs flex flex-col items-center animate-in fade-in duration-300",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "w-full bg-[#1A1A1A] rounded-t-xl px-3 py-2 border-b border-white/10 flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-1.5",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "w-2.5 h-2.5 rounded-full bg-red-500/80" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "w-2.5 h-2.5 rounded-full bg-yellow-500/80" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "w-2.5 h-2.5 rounded-full bg-green-500/80" })
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex-1 bg-[#0A0A0A] rounded-lg px-2.5 py-1 flex items-center gap-2 border border-white/5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
											src: previewIconUrl || "/icon.svg",
											alt: "Favicon",
											className: "w-4 h-4 object-contain rounded-sm"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[11px] font-medium text-gray-300 truncate",
											children: "UB Universal Band | Smart Pass"
										})]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[10px] text-gray-500 font-mono mt-3",
									children: "Live Favicon & Browser Tab Shortcut"
								})]
							}),
							activePreviewDevice === "badge" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-col items-center animate-in fade-in duration-300",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "w-24 h-24 rounded-full flex items-center justify-center p-2 shadow-2xl relative",
									style: {
										backgroundColor: "#000000",
										border: "2px solid #C9A86A"
									},
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
										src: previewIconUrl || "/icon.svg",
										alt: "App Badge",
										className: "w-full h-full object-contain rounded-full"
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[10px] text-gray-400 font-mono mt-2",
									children: "Circle • Gold Border (#C9A86A) • Black (#000000)"
								})]
							})
						]
					}),
					statusMessage && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `mb-5 p-3.5 rounded-2xl flex items-start gap-2.5 text-xs font-medium animate-in fade-in duration-200 ${statusMessage.type === "success" ? "bg-emerald-500/15 border border-emerald-500/30 text-emerald-300" : "bg-rose-500/15 border border-rose-500/30 text-rose-300"}`,
						children: [statusMessage.type === "success" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 shrink-0 text-emerald-400 mt-0.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "w-4 h-4 shrink-0 text-rose-400 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "leading-relaxed",
							children: statusMessage.text
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "file",
								ref: fileInputRef,
								onChange: handleFileSelect,
								accept: "image/*",
								className: "hidden",
								id: "choose-app-icon-file-input"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: async () => {
									if (!(await ensurePhotosPermission()).granted) return;
									fileInputRef.current?.click();
								},
								disabled: isUploading,
								className: "w-full py-3.5 px-4 rounded-2xl font-bold text-sm bg-white/10 hover:bg-white/15 active:bg-white/20 text-white border border-[#C9A86A]/40 hover:border-[#C9A86A] flex items-center justify-center gap-2.5 transition-all cursor-pointer shadow-lg active:scale-98 disabled:opacity-50",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, { className: "w-4 h-4 text-[#C9A86A]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "tracking-wide",
									children: "Choose App Icon Image"
								})]
							}),
							selectedFile ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-center text-[11px] text-[#C9A86A] mt-2 truncate font-mono",
								children: ["Selected: ", selectedFile.name]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-center text-[11px] text-gray-500 mt-2 font-mono",
								children: "PNG, JPG, WEBP, or SVG supported (square recommended)"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-5 space-y-2.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between text-xs font-bold text-gray-300 px-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Fast Presets & Tools" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setShowStudio(!showStudio),
									className: "text-[#C9A86A] hover:underline flex items-center gap-1 text-[11px]",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Palette, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: showStudio ? "Hide Studio" : "Open Icon Studio" })]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-2 gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: handleSyncWithBrandLogo,
									className: "p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-left transition-all cursor-pointer group active:scale-98",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2 mb-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-3.5 h-3.5 text-[#C9A86A]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xs font-bold text-white group-hover:text-[#C9A86A]",
											children: "Sync With Logo"
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[10px] text-gray-400 line-clamp-1",
										children: "Use your uploaded brand logo"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => handleApplyPreset(PRESET_ICONS[0]),
									className: "p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-left transition-all cursor-pointer group active:scale-98",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2 mb-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-3.5 h-3.5 text-[#C9A86A]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xs font-bold text-white group-hover:text-[#C9A86A]",
											children: "Official Pass"
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[10px] text-gray-400 line-clamp-1",
										children: "Gold & black luxury emblem"
									})]
								})]
							}),
							showStudio && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-4 rounded-2xl bg-black border border-[#C9A86A]/30 space-y-3 animate-in fade-in duration-200",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xs font-black text-[#C9A86A] uppercase tracking-wider",
											children: "Live Icon Studio"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[10px] text-gray-500 font-mono",
											children: "Custom Monogram"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "text-[11px] text-gray-400 block mb-1",
										children: "Monogram Letters (1-3 chars):"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										maxLength: 3,
										value: studioMonogram,
										onChange: (e) => setStudioMonogram(e.target.value),
										className: "w-full bg-[#141414] border border-white/15 rounded-xl px-3 py-1.5 text-sm text-white font-bold uppercase tracking-wider",
										placeholder: "UB"
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "grid grid-cols-2 gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "text-[11px] text-gray-400 block mb-1",
											children: "Background:"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
											value: studioBgColor,
											onChange: (e) => setStudioBgColor(e.target.value),
											className: "w-full bg-[#141414] border border-white/15 rounded-xl px-2 py-1.5 text-xs text-white",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "#000000",
													children: "Pure Black (#000000)"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "#111111",
													children: "Obsidian (#111111)"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "#0A0E17",
													children: "Midnight Navy (#0A0E17)"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "#061A12",
													children: "Deep Emerald (#061A12)"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "#1A090D",
													children: "Wine Velvet (#1A090D)"
												})
											]
										})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "text-[11px] text-gray-400 block mb-1",
											children: "Accent Border:"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
											value: studioBorderColor,
											onChange: (e) => setStudioBorderColor(e.target.value),
											className: "w-full bg-[#141414] border border-white/15 rounded-xl px-2 py-1.5 text-xs text-white",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "#C9A86A",
													children: "Classic Gold (#C9A86A)"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "#FACC15",
													children: "Vibrant Yellow (#FACC15)"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "#E5E7EB",
													children: "Platinum Silver (#E5E7EB)"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "#DFBF82",
													children: "Champagne Gold (#DFBF82)"
												})
											]
										})] })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: handleGenerateStudioIcon,
										className: "w-full py-2 px-3 rounded-xl bg-[#C9A86A] hover:bg-yellow-500 text-black font-extrabold text-xs transition-all active:scale-98 cursor-pointer",
										children: "Generate & Preview Studio Icon"
									})
								]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3 pt-3 border-t border-white/10",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: handleSaveAppIcon,
							disabled: isUploading,
							className: "w-full py-3.5 px-4 rounded-2xl font-black text-sm bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-white shadow-xl shadow-emerald-950/40 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed uppercase tracking-wide active:scale-98 border border-emerald-400/30",
							children: isUploading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-4 h-4 animate-spin mr-1 text-white" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "SAVING APP ICON..." })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-4 h-4 stroke-[3]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "SAVE APP ICON FOR ALL USERS" })] })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: handleResetToDefault,
							disabled: isUploading,
							className: "w-full py-3 px-4 rounded-2xl font-extrabold text-xs bg-red-600/90 hover:bg-red-600 active:bg-red-700 text-white shadow-lg shadow-red-950/30 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed uppercase tracking-wider active:scale-98 border border-red-500/30",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "RESET TO DEFAULT ICON" })]
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-5 p-4 rounded-2xl bg-white/[0.03] border border-white/10 flex items-center justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "text-xs font-bold text-gray-200",
					children: "Looking for Header & Banner Logo?"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-[11px] text-gray-400",
					children: "Change the top header logo and hero banners"
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					onClick: () => navigateTo("/admin/logo-settings"),
					className: "flex items-center gap-1.5 py-1.5 px-3 rounded-xl bg-white/10 hover:bg-white/15 text-[#C9A86A] text-xs font-bold active:scale-95 transition-all cursor-pointer",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Logo Settings" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "w-3 h-3" })]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 p-4 rounded-2xl bg-white/[0.03] border border-[#C9A86A]/20 text-[11px] text-gray-400 space-y-1.5 font-mono",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "font-bold text-gray-200 flex items-center gap-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Globe, { className: "w-3.5 h-3.5 text-emerald-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "PWA & Device Integration Active" })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"• Mobile PWA: ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-gray-300",
							children: "manifest.json > icons"
						}),
						" (192×192 & 512×512)"
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["• Browser: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-gray-300",
						children: "link[rel=icon] & link[rel=apple-touch-icon]"
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["• Firestore: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-gray-300",
						children: "settings / branding > appIconUrl"
					})] })
				]
			})
		]
	});
};
export { AppIconSettingsPage };
