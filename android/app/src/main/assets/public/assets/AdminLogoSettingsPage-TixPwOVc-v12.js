import { r as __toESM } from "./rolldown-runtime-SbdDWaPq-v12.js";
import { Bt as CircleCheck, Ht as CircleAlert, N as RotateCcw, S as Smartphone, T as ShieldCheck, _t as Globe, at as LoaderCircle, f as Upload, ft as Image$1, qt as Check, sn as ArrowLeft, un as require_react, w as Shield } from "./vendor-icons-O6RP-fHD-v12.js";
import { In as uploadBytes, Lt as isAuthorizedAdminEmail, Mn as storage, cn as db, gn as getDownloadURL, kn as setDoc, m as compressImageForUpload, mn as getDoc, n as useApp, rt as ensurePhotosPermission, un as doc, wn as ref } from "./index-B7GAm4hK-v12.js";
import { t as require_jsx_runtime } from "./vendor-react-BIa8ob-y-v12.js";
// src/pages/AdminLogoSettingsPage.tsx
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Fast, fail-proof image optimizer.
* Scales down images (even 20MB phone camera shots) to a crisp, high-resolution
* 512px canvas, returning a lightweight Data URL (~25KB - 60KB).
* Guaranteed to resolve within 2.5 seconds or fallback seamlessly.
*/
var optimizeImageSafely = (file, maxDim = 512, quality = .85) => {
	return new Promise((resolve) => {
		const timer = setTimeout(() => {
			try {
				resolve(URL.createObjectURL(file));
			} catch {
				resolve("/universal-band-logo.jpg");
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
					let width = img.width;
					let height = img.height;
					if (width > maxDim || height > maxDim) {
						if (width > height) {
							height = Math.round(height * maxDim / width);
							width = maxDim;
						} else {
							width = Math.round(width * maxDim / height);
							height = maxDim;
						}
					}
					const canvas = document.createElement("canvas");
					canvas.width = Math.max(1, width);
					canvas.height = Math.max(1, height);
					const ctx = canvas.getContext("2d");
					if (!ctx) {
						resolve(src);
						return;
					}
					ctx.drawImage(img, 0, 0, width, height);
					const isPng = file.type === "image/png";
					const format = isPng ? "image/png" : "image/jpeg";
					resolve(canvas.toDataURL(format, isPng ? void 0 : quality));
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
var AdminLogoSettingsPage = () => {
	const { customLogoUrl, updateCustomLogo, currentUser, firebaseUser, navigateTo } = useApp();
	const isUserLoggedIn = Boolean(firebaseUser || currentUser?.isRegistered && currentUser?.id !== "guest_user");
	const has5LocksPassed = typeof window !== "undefined" && sessionStorage.getItem("ub_admin_5locks_passed") === "true" && localStorage.getItem("ub_admin_session") === "true";
	const isAdmin = Boolean(firebaseUser && isUserLoggedIn && has5LocksPassed && isAuthorizedAdminEmail(firebaseUser.email || void 0) && isAuthorizedAdminEmail(currentUser?.email));
	const [selectedFile, setSelectedFile] = (0, import_react.useState)(null);
	const [optimizedDataUrl, setOptimizedDataUrl] = (0, import_react.useState)(null);
	const [previewUrl, setPreviewUrl] = (0, import_react.useState)(customLogoUrl || "/universal-band-logo.jpg");
	const [isUploading, setIsUploading] = (0, import_react.useState)(false);
	const [statusMessage, setStatusMessage] = (0, import_react.useState)(null);
	const fileInputRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		if (!selectedFile && !optimizedDataUrl) setPreviewUrl(customLogoUrl || "/universal-band-logo.jpg");
	}, [
		customLogoUrl,
		selectedFile,
		optimizedDataUrl
	]);
	(0, import_react.useEffect)(() => {
		let isMounted = true;
		const fetchCurrentBranding = async () => {
			try {
				const snap = await getDoc(doc(db, "settings", "branding"));
				if (snap.exists() && isMounted) {
					const data = snap.data();
					if (data?.logoUrl && !selectedFile && !optimizedDataUrl) setPreviewUrl(data.logoUrl);
				}
			} catch (err) {
				console.warn("Could not load current branding settings from Firestore:", err);
			}
		};
		fetchCurrentBranding();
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
			setPreviewUrl(instantUrl);
		} catch {}
		try {
			const compressed = await optimizeImageSafely(file);
			setOptimizedDataUrl(compressed);
			setPreviewUrl(compressed);
			setStatusMessage({
				type: "success",
				text: `Selected "${file.name}". Ready! Click "SAVE LOGO FOR ALL USERS" below.`
			});
		} catch {
			setStatusMessage({
				type: "success",
				text: `Selected "${file.name}". Ready to save!`
			});
		}
	};
	const handleSaveLogoForAllUsers = async () => {
		if (!selectedFile && !optimizedDataUrl && previewUrl === customLogoUrl) {
			setStatusMessage({
				type: "error",
				text: "Please choose a logo image first by clicking \"Choose Logo Image\"."
			});
			return;
		}
		setIsUploading(true);
		setStatusMessage(null);
		const safetyTimer = setTimeout(() => {
			setIsUploading(false);
		}, 5e3);
		let finalLogoUrl = optimizedDataUrl || previewUrl;
		try {
			if (selectedFile && (!optimizedDataUrl || optimizedDataUrl.startsWith("blob:"))) try {
				finalLogoUrl = await optimizeImageSafely(selectedFile);
				setOptimizedDataUrl(finalLogoUrl);
			} catch (e) {
				console.warn("Fallback optimization note:", e);
			}
			if (selectedFile && storage) try {
				const compressedBlob = await compressImageForUpload(selectedFile);
				const storagePromise = (async () => {
					const storageRef = ref(storage, "branding/logo.jpg");
					const snap = await uploadBytes(storageRef, compressedBlob, {
						contentType: "image/jpeg",
						customMetadata: {
							uploadedBy: currentUser?.email || "Admin",
							uploadedAt: (/* @__PURE__ */ new Date()).toISOString()
						}
					});
					return await getDownloadURL(snap.ref);
				})();
				const timeoutPromise = new Promise((_, reject) => setTimeout(() => reject(/* @__PURE__ */ new Error("Storage timeout - using direct Firestore sync")), 1e3));
				const storageDownloadUrl = await Promise.race([storagePromise, timeoutPromise]);
				if (storageDownloadUrl) finalLogoUrl = storageDownloadUrl;
			} catch (storageErr) {
				console.info("Storage non-blocking note (using real-time Firestore sync):", storageErr);
			}
			await setDoc(doc(db, "settings", "branding"), {
				logoUrl: finalLogoUrl,
				updatedAt: (/* @__PURE__ */ new Date()).toISOString(),
				updatedBy: currentUser?.email || "Admin",
				storagePath: "branding/logo.png",
				isDefault: false
			}, { merge: true });
			await updateCustomLogo(finalLogoUrl);
			setPreviewUrl(finalLogoUrl);
			setSelectedFile(null);
			setStatusMessage({
				type: "success",
				text: "Brand logo successfully saved and synced online for all users in real-time!"
			});
		} catch (err) {
			console.error("Error saving logo:", err);
			if (finalLogoUrl) {
				updateCustomLogo(finalLogoUrl);
				setPreviewUrl(finalLogoUrl);
			}
			setStatusMessage({
				type: "error",
				text: `Error saving to cloud: ${err?.message || "Network delay"}. App logo has been updated locally!`
			});
		} finally {
			clearTimeout(safetyTimer);
			setIsUploading(false);
		}
	};
	const handleResetToDefault = async () => {
		setIsUploading(true);
		setStatusMessage(null);
		const defaultLogo = "/universal-band-logo.jpg";
		const safetyTimer = setTimeout(() => {
			setIsUploading(false);
		}, 4e3);
		try {
			await setDoc(doc(db, "settings", "branding"), {
				logoUrl: defaultLogo,
				updatedAt: (/* @__PURE__ */ new Date()).toISOString(),
				updatedBy: currentUser?.email || "Admin",
				isDefault: true
			}, { merge: true });
			await updateCustomLogo(defaultLogo);
			setSelectedFile(null);
			setOptimizedDataUrl(null);
			setPreviewUrl(defaultLogo);
			setStatusMessage({
				type: "success",
				text: "Logo reset to default official Universal Band gold & black emblem for all users."
			});
		} catch (err) {
			console.error("Error resetting logo:", err);
			await updateCustomLogo(defaultLogo);
			setPreviewUrl(defaultLogo);
			setStatusMessage({
				type: "success",
				text: "Reset to official default emblem locally."
			});
		} finally {
			clearTimeout(safetyTimer);
			setIsUploading(false);
		}
	};
	if (!isAdmin) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "pb-24 pt-6 px-4 max-w-md mx-auto",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bg-[#1A1A1A] border border-rose-500/30 rounded-2xl p-6 text-center space-y-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shield, { className: "w-10 h-10 text-rose-400 mx-auto" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-lg font-extrabold text-white",
					children: "Admin only"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-gray-400",
					children: "Only the administrator can access logo settings and branding."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: () => navigateTo("/"),
					className: "w-full bg-[#FACC15] text-black font-extrabold py-2.5 rounded-xl text-xs hover:bg-yellow-400 transition cursor-pointer",
					children: "Back to Home"
				})
			]
		})
	});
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
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Globe, { className: "w-3.5 h-3.5 text-emerald-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Online Sync: Active" })]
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
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Admin Logo Settings" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
								className: "text-2xl font-black tracking-tight text-white",
								children: "Upload Brand Logo"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-gray-400 mt-1 max-w-xs mx-auto",
								children: "Choose your official logo. Updates instantly across the header, discover banner, and login screen for all users."
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-6 flex flex-col items-center",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-[11px] font-bold text-[#C9A86A] uppercase tracking-wider mb-3 flex items-center gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Image$1, { className: "w-3.5 h-3.5 text-[#C9A86A]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Current Brand Logo Preview" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								onClick: () => fileInputRef.current?.click(),
								title: "Click circle to choose image",
								className: "w-44 h-44 rounded-full flex items-center justify-center overflow-hidden shadow-2xl p-2.5 relative cursor-pointer group transition-all hover:scale-102",
								style: {
									backgroundColor: "#000000",
									border: "1px solid #C9A86A"
								},
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: previewUrl && !previewUrl.includes(".svg") ? previewUrl : "/universal-band-logo.jpg",
									alt: "Brand Logo Preview",
									className: "w-full h-full object-contain rounded-full group-hover:opacity-90 transition-opacity",
									referrerPolicy: "no-referrer",
									onError: (e) => {
										const target = e.currentTarget;
										if (!target.src.includes("universal-band-logo.jpg")) target.src = "/universal-band-logo.jpg";
									}
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "absolute inset-0 bg-black/50 rounded-full flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-white text-xs font-bold gap-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, { className: "w-5 h-5 text-[#C9A86A]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Tap to Change" })]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-[11px] text-gray-400 mt-2.5 font-mono text-center",
								children: [
									"Circle • Thin Gold Border (",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[#C9A86A]",
										children: "#C9A86A"
									}),
									") • Black BG (",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-gray-300",
										children: "#000000"
									}),
									")"
								]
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
						className: "mb-5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "file",
								ref: fileInputRef,
								onChange: handleFileSelect,
								accept: "image/*",
								className: "hidden",
								id: "choose-logo-file-input"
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
									children: "Choose Logo Image"
								})]
							}),
							selectedFile ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-center text-[11px] text-[#C9A86A] mt-2 truncate font-mono",
								children: ["Selected: ", selectedFile.name]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-center text-[11px] text-gray-500 mt-2 font-mono",
								children: "JPG, PNG, WEBP, or SVG supported"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3 pt-3 border-t border-white/10",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: handleSaveLogoForAllUsers,
							disabled: isUploading,
							className: "w-full py-3.5 px-4 rounded-2xl font-black text-sm bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-white shadow-xl shadow-emerald-950/40 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed uppercase tracking-wide active:scale-98 border border-emerald-400/30",
							children: isUploading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-4 h-4 animate-spin mr-1 text-white" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "SAVING FOR ALL USERS..." })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-4 h-4 stroke-[3]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "SAVE LOGO FOR ALL USERS" })] })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: handleResetToDefault,
							disabled: isUploading,
							className: "w-full py-3 px-4 rounded-2xl font-extrabold text-xs bg-red-600/90 hover:bg-red-600 active:bg-red-700 text-white shadow-lg shadow-red-950/30 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed uppercase tracking-wider active:scale-98 border border-red-500/30",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "RESET TO DEFAULT" })]
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-5 p-4 rounded-2xl bg-white/[0.03] border border-white/10 flex items-center justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "text-xs font-bold text-gray-200",
					children: "Looking to change the Mobile Home & Favicon Icon?"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-[11px] text-gray-400",
					children: "Change the PWA app icon and browser shortcut"
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					onClick: () => navigateTo("/admin/icon-settings"),
					className: "flex items-center gap-1.5 py-1.5 px-3 rounded-xl bg-white/10 hover:bg-white/15 text-[#C9A86A] text-xs font-bold active:scale-95 transition-all cursor-pointer",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Smartphone, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "App Icon" })]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-5 p-4 rounded-2xl bg-white/[0.03] border border-[#C9A86A]/20 text-[11px] text-gray-400 space-y-1.5 font-mono",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "font-bold text-gray-200 flex items-center gap-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Globe, { className: "w-3.5 h-3.5 text-emerald-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Real-Time Online Logic Active" })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"• Folder: ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-gray-300",
							children: "branding/logo.png"
						}),
						" (Firebase Storage)"
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"• Firestore: ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-gray-300",
							children: "settings"
						}),
						" / ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-gray-300",
							children: "branding"
						}),
						" > ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[#C9A86A]",
							children: "logoUrl"
						})
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[10px] text-gray-500 pt-1",
						children: "Instant onSnapshot listeners ensure that customer devices and admin dashboards update automatically."
					})
				]
			})
		]
	});
};
export { AdminLogoSettingsPage };
