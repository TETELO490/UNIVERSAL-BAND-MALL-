import { r as __toESM } from "./rolldown-runtime-SbdDWaPq-v12.js";
import { Bt as CircleCheck, Ht as CircleAlert, M as Save, Qt as Building2, R as Plus, S as Smartphone, T as ShieldCheck, _ as Trash2, _t as Globe, f as Upload, ht as Headphones, q as Music, s as Volume2, sn as ArrowLeft, tn as Bell, un as require_react, w as Shield, z as Play } from "./vendor-icons-O6RP-fHD-v12.js";
import { K as playNewOrderSound, Lt as isAuthorizedAdminEmail, Q as checkNotificationsPermissionGranted, W as BUILT_IN_ORDER_SOUNDS, X as stopActiveOrderSound, Y as requestAdminNotificationPermission, Z as unlockAdminAudio, et as ensureFilesPermission, n as useApp } from "./index-B7GAm4hK-v12.js";
import { t as require_jsx_runtime } from "./vendor-react-BIa8ob-y-v12.js";
// src/pages/AdminPayshapSettingsPage.tsx
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var AdminPayshapSettingsPage = () => {
	const { currentUser, firebaseUser, tymebankPayshapNumber, updateTymebankPayshapNumber, supportedBanks, updateSupportedBanks, appBaseUrl, updateAppBaseUrl, newOrderSound, updateNewOrderSound, supportRingEnabled, setSupportRingEnabled, navigateTo } = useApp();
	Boolean(firebaseUser || currentUser?.isRegistered && currentUser?.id !== "guest_user");
	const has5LocksPassed = typeof window !== "undefined" && sessionStorage.getItem("ub_admin_5locks_passed") === "true" && localStorage.getItem("ub_admin_session") === "true";
	const isAdmin = Boolean(firebaseUser && has5LocksPassed && isAuthorizedAdminEmail(firebaseUser.email || void 0) && isAuthorizedAdminEmail(currentUser?.email));
	const [payshapInput, setPayshapInput] = (0, import_react.useState)(tymebankPayshapNumber || "");
	const [isSaving, setIsSaving] = (0, import_react.useState)(false);
	const [successMsg, setSuccessMsg] = (0, import_react.useState)(null);
	const [errorMsg, setErrorMsg] = (0, import_react.useState)(null);
	const [newBankInput, setNewBankInput] = (0, import_react.useState)("");
	const [bankSavedMsg, setBankSavedMsg] = (0, import_react.useState)(null);
	const [baseUrlInput, setBaseUrlInput] = (0, import_react.useState)(appBaseUrl || "");
	const [baseUrlSavedMsg, setBaseUrlSavedMsg] = (0, import_react.useState)(null);
	const [isSavingBaseUrl, setIsSavingBaseUrl] = (0, import_react.useState)(false);
	const [draftSound, setDraftSound] = (0, import_react.useState)(newOrderSound);
	const [soundSaving, setSoundSaving] = (0, import_react.useState)(false);
	const [soundSuccessMsg, setSoundSuccessMsg] = (0, import_react.useState)(null);
	const [soundErrorMsg, setSoundErrorMsg] = (0, import_react.useState)(null);
	const [notifStatus, setNotifStatus] = (0, import_react.useState)("default");
	const fileInputRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		setBaseUrlInput(appBaseUrl || "");
	}, [appBaseUrl]);
	(0, import_react.useEffect)(() => {
		checkNotificationsPermissionGranted().then((granted) => {
			setNotifStatus(granted ? "granted" : "default");
		});
	}, []);
	(0, import_react.useEffect)(() => {
		if (tymebankPayshapNumber) setPayshapInput(tymebankPayshapNumber);
	}, [tymebankPayshapNumber]);
	(0, import_react.useEffect)(() => {
		setDraftSound(newOrderSound);
	}, [newOrderSound]);
	(0, import_react.useEffect)(() => {
		return () => {
			stopActiveOrderSound();
		};
	}, []);
	const handleSave = async (e) => {
		e.preventDefault();
		setErrorMsg(null);
		setSuccessMsg(null);
		const trimmed = payshapInput.trim();
		if (!trimmed || trimmed.length < 6) {
			setErrorMsg("Please enter a valid TymeBank PayShap ID or cell phone number.");
			return;
		}
		setIsSaving(true);
		try {
			await updateTymebankPayshapNumber(trimmed);
			setSuccessMsg("PayShap ID updated successfully");
		} catch {
			setErrorMsg("Could not save PayShap ID. Please try again.");
		} finally {
			setIsSaving(false);
		}
	};
	const handleAudioFileUpload = (e) => {
		setSoundErrorMsg(null);
		setSoundSuccessMsg(null);
		const file = e.target.files?.[0];
		if (!file) return;
		if (!file.type.startsWith("audio/") && !/\.(mp3|wav|ogg|m4a|aac)$/i.test(file.name)) {
			setSoundErrorMsg("Please choose an MP3, WAV, M4A, or OGG audio ringtone file.");
			return;
		}
		if (file.size > 15e5) {
			setSoundErrorMsg("Audio file must be under 1.5MB so it plays instantly and saves reliably.");
			return;
		}
		const reader = new FileReader();
		reader.onload = () => {
			const dataUrl = String(reader.result || "");
			if (!dataUrl.startsWith("data:")) {
				setSoundErrorMsg("Could not load audio file.");
				return;
			}
			setDraftSound((prev) => ({
				...prev,
				mode: "custom",
				customName: file.name,
				customDataUrl: dataUrl
			}));
			setSoundSuccessMsg(`Loaded "${file.name}". Tap Test Sound or Save Sound.`);
		};
		reader.onerror = () => {
			setSoundErrorMsg("Failed to read selected audio file.");
		};
		reader.readAsDataURL(file);
	};
	const handleTestSound = async () => {
		setSoundErrorMsg(null);
		await unlockAdminAudio();
		playNewOrderSound(draftSound);
	};
	const handleSaveSound = async () => {
		setSoundErrorMsg(null);
		setSoundSuccessMsg(null);
		setSoundSaving(true);
		try {
			await unlockAdminAudio();
			await updateNewOrderSound(draftSound);
			setSoundSuccessMsg("Notification sound saved for Support Chat and store orders.");
		} catch {
			setSoundErrorMsg("Could not save notification sound. Please try again.");
		} finally {
			setSoundSaving(false);
		}
	};
	const handleEnableBackgroundAlerts = async () => {
		await unlockAdminAudio();
		const res = await requestAdminNotificationPermission();
		setNotifStatus(res);
	};
	if (!isAdmin) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "pb-24 pt-6 px-4 max-w-md mx-auto",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bg-[#1A1A1A] border border-rose-500/30 rounded-2xl p-6 text-center space-y-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shield, { className: "w-10 h-10 text-rose-400 mx-auto" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-lg font-extrabold text-white",
					children: "Admin Access Only"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-gray-400",
					children: "Only the administrator can open Admin Settings and change the PayShap ID or New Order Sound."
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
	const activePresetMeta = BUILT_IN_ORDER_SOUNDS.find((s) => s.id === draftSound.presetId);
	const activeSoundLabel = draftSound.mode === "custom" && draftSound.customDataUrl ? draftSound.customName || "Uploaded Custom Ringtone" : activePresetMeta?.label || "Classic Loud Ringtone";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "pb-24 pt-4 px-4 max-w-md mx-auto space-y-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => navigateTo("/profile"),
					className: "min-h-[44px] inline-flex items-center gap-1.5 text-xs font-bold text-gray-300 hover:text-white bg-white/5 hover:bg-white/10 px-3.5 py-2 rounded-xl border border-white/10 transition cursor-pointer",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-4 h-4 text-[#FACC15]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Back" })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-xs font-bold text-[#FACC15] tracking-wide",
					children: "Admin Settings"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-2xl font-extrabold text-white tracking-tight",
				children: "Admin & App Settings"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-gray-400 mt-1",
				children: "Configure your QR Domain / Base URL, TymeBank PayShap ID, supported banks, and New Order ringtone alert."
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: async (e) => {
					e.preventDefault();
					setIsSavingBaseUrl(true);
					setBaseUrlSavedMsg(null);
					try {
						await updateAppBaseUrl(baseUrlInput);
						setBaseUrlSavedMsg(baseUrlInput.trim() ? "Domain / Base URL saved! All QR codes now start with your domain." : "Cleared — QR codes will use the default Google AI Studio link.");
						setTimeout(() => setBaseUrlSavedMsg(null), 4e3);
					} finally {
						setIsSavingBaseUrl(false);
					}
				},
				className: "bg-[#1A1A1A] border border-[#FACC15]/30 rounded-2xl p-4 space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Globe, { className: "w-4 h-4 text-[#FACC15]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs font-extrabold uppercase tracking-wider text-[#FACC15]",
								children: "Domain / Base URL"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[10px] font-mono text-gray-400",
							children: "app_settings/config"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-[11px] text-gray-400 leading-snug",
						children: [
							"Paste your bought domain (e.g. ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-mono text-white",
								children: "https://www.my-domain.co.za"
							}),
							"). All event and organiser QR codes will use ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-mono text-[#FACC15]",
								children: "{baseUrl}/event/{eventId}"
							}),
							". Leave empty to fall back to the default link."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "text",
						value: baseUrlInput,
						onChange: (e) => setBaseUrlInput(e.target.value),
						placeholder: "https://www.my-domain.co.za",
						className: "w-full min-h-[44px] bg-[#121212] border border-white/15 focus:border-[#FACC15] rounded-xl px-3 py-2 text-xs font-mono text-white focus:outline-none"
					}),
					baseUrlSavedMsg && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-2.5 bg-emerald-950/60 border border-emerald-500/40 rounded-xl text-emerald-200 text-xs font-semibold flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 text-emerald-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: baseUrlSavedMsg })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "submit",
						disabled: isSavingBaseUrl,
						className: "w-full min-h-[44px] bg-[#FACC15] hover:bg-yellow-400 active:scale-[0.98] text-black font-black text-xs rounded-xl flex items-center justify-center gap-1.5 cursor-pointer transition disabled:opacity-50",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Save, { className: "w-4 h-4 stroke-[2.5]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isSavingBaseUrl ? "Saving..." : "Save Domain / Base URL" })]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-[#141414] border border-emerald-500/30 rounded-2xl p-4 space-y-2.5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 text-emerald-400",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs font-black uppercase tracking-wider",
							children: "How Your Bought Domain Redirects to Google AI Studio"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-[11px] text-gray-300 leading-relaxed",
						children: [
							"1. Your saved domain (",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-mono text-[#FACC15]",
								children: appBaseUrl || "https://www.my-domain.co.za"
							}),
							") is now embedded at the start of all event QR codes (",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-mono text-white",
								children: `${appBaseUrl || "https://www.my-domain.co.za"}/event/soweto-fest`
							}),
							")."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-[11px] text-gray-300 leading-relaxed",
						children: [
							"2. To make visitors on your domain redirect to Google AI Studio (",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-mono text-cyan-300",
								children: window.location.origin
							}),
							"), set up a 301 Redirect or CNAME on your domain host (Cloudflare, Cpanel, Vercel) pointing ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-mono text-white",
								children: "my-domain.co.za"
							}),
							" to ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-mono text-cyan-300",
								children: window.location.origin
							}),
							", or paste this meta redirect on your domain index:"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "bg-black/80 border border-white/15 rounded-xl p-2.5 font-mono text-[10px] text-emerald-300 select-all overflow-x-auto",
						children: `<meta http-equiv="refresh" content="0; url=${window.location.origin}">`
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-[#1A1A1A] border border-[#FACC15]/30 rounded-2xl p-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-[11px] font-bold uppercase tracking-wider text-gray-400 block",
					children: "Current TymeBank PayShap ID"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-1.5 flex items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-2xl font-mono font-black text-[#FACC15] tracking-wide tabular-nums break-all",
						children: tymebankPayshapNumber || "Not configured"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Smartphone, { className: "w-5 h-5 text-[#FACC15] shrink-0" })]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: handleSave,
				className: "bg-[#1A1A1A] border border-white/10 rounded-2xl p-5 space-y-4 shadow-xl",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							htmlFor: "admin-payshap-id-input",
							className: "block text-xs font-bold text-gray-200 mb-1.5",
							children: "New TymeBank PayShap ID / Cell Number"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							id: "admin-payshap-id-input",
							type: "text",
							value: payshapInput,
							onChange: (e) => {
								setPayshapInput(e.target.value);
								if (successMsg) setSuccessMsg(null);
								if (errorMsg) setErrorMsg(null);
							},
							placeholder: "e.g. 0821234567 or myname@tymebank",
							className: "w-full min-h-[44px] bg-black/70 border border-white/15 focus:border-[#FACC15] rounded-xl px-3.5 py-2.5 text-sm font-mono font-bold text-white placeholder-gray-500 focus:outline-none"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] text-gray-400 mt-1.5",
							children: "Saving immediately updates \"TymeBank PayShap ID\" on the ticket payment screen and wallet top-up screen."
						})
					] }),
					successMsg && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-3 rounded-xl bg-emerald-950/70 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 text-emerald-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: successMsg })]
					}),
					errorMsg && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-3 rounded-xl bg-rose-950/70 border border-rose-500/40 text-rose-300 text-xs font-bold flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "w-4 h-4 text-rose-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: errorMsg })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "submit",
						disabled: isSaving,
						className: "w-full min-h-[48px] bg-[#FACC15] hover:bg-yellow-400 active:scale-[0.99] text-black font-black text-sm rounded-xl flex items-center justify-center gap-2 shadow-lg transition cursor-pointer disabled:opacity-50",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Save, { className: "w-4 h-4 stroke-[2.5]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isSaving ? "SAVING..." : "SAVE" })]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-[#1A1A1A] border border-white/10 rounded-2xl p-5 space-y-4 shadow-xl",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							className: "text-sm font-black text-white flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Building2, { className: "w-4 h-4 text-[#FACC15]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Supported Customer Banks" })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] text-gray-400 mt-0.5",
							children: "Customers choose their bank from this list so you know which banking app to send their payment request to."
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-[10px] font-black text-[#FACC15] bg-[#FACC15]/10 border border-[#FACC15]/30 px-2 py-0.5 rounded-full shrink-0",
							children: [supportedBanks.length, " Banks"]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: async (e) => {
							e.preventDefault();
							const clean = newBankInput.trim();
							if (!clean) return;
							if (supportedBanks.some((b) => b.toLowerCase() === clean.toLowerCase())) {
								setNewBankInput("");
								return;
							}
							await updateSupportedBanks([...supportedBanks, clean]);
							setNewBankInput("");
							setBankSavedMsg(`Added "${clean}" to customer bank list.`);
							setTimeout(() => setBankSavedMsg(null), 3e3);
						},
						className: "flex gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "text",
							value: newBankInput,
							onChange: (e) => setNewBankInput(e.target.value),
							placeholder: "Add bank name (e.g. Capitec, FNB, Absa)...",
							className: "flex-1 min-h-[44px] bg-black/70 border border-white/15 focus:border-[#FACC15] rounded-xl px-3.5 py-2 text-xs font-bold text-white placeholder-gray-500 focus:outline-none"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "submit",
							disabled: !newBankInput.trim(),
							className: "min-h-[44px] px-4 bg-[#FACC15] hover:bg-yellow-400 active:scale-95 text-black font-black text-xs rounded-xl flex items-center gap-1 transition cursor-pointer disabled:opacity-40 shrink-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-4 h-4 stroke-[2.5]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Add" })]
						})]
					}),
					bankSavedMsg && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-2.5 rounded-xl bg-emerald-950/70 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 text-emerald-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: bankSavedMsg })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-y-1.5 max-h-60 overflow-y-auto pr-1",
						children: supportedBanks.map((bank) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-2 bg-black/60 border border-white/10 rounded-xl px-3 py-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs font-bold text-white truncate",
								children: bank
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								disabled: supportedBanks.length <= 1,
								onClick: async () => {
									const next = supportedBanks.filter((b) => b !== bank);
									if (next.length === 0) return;
									await updateSupportedBanks(next);
									setBankSavedMsg(`Removed "${bank}" from customer bank list.`);
									setTimeout(() => setBankSavedMsg(null), 3e3);
								},
								className: "text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 p-1.5 rounded-lg transition cursor-pointer disabled:opacity-30",
								title: "Remove bank",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-3.5 h-3.5" })
							})]
						}, bank))
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-[#1A1A1A] border border-emerald-500/30 rounded-2xl p-5 space-y-4 shadow-xl",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex items-center justify-between gap-3",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						className: "text-base font-extrabold text-white flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-5 h-5 text-emerald-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Pending Payment Approvals" })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-gray-400 mt-0.5",
						children: "Review waiting PayShap transfers and approve customer tickets or orders manually."
					})] })
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => navigateTo("/admin/live-payments"),
					className: "w-full min-h-[48px] bg-emerald-600 hover:bg-emerald-500 active:scale-[0.99] text-white font-black text-xs rounded-xl flex items-center justify-center gap-2 shadow-lg transition cursor-pointer",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "OPEN PAYMENT APPROVALS" })]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-[#1A1A1A] border border-white/10 rounded-2xl p-5 space-y-4 shadow-xl",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-start justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							className: "text-base font-extrabold text-white flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, { className: "w-4 h-4 text-[#FACC15]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Support & Store Notification Sound" })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-gray-400 mt-0.5",
							children: "Plays when customers send Support Chat messages or store updates."
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Music, { className: "w-5 h-5 text-[#FACC15] shrink-0" })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-black/50 border border-[#FACC15]/30 rounded-xl p-3 flex items-center justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[10px] font-bold uppercase tracking-wider text-gray-400 block",
								children: "Selected Notification Sound"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-sm font-bold text-[#FACC15] truncate block",
								children: activeSoundLabel
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: handleTestSound,
							className: "min-h-[44px] px-3.5 py-2 bg-[#FACC15] hover:bg-yellow-400 text-black font-black text-xs rounded-xl flex items-center gap-1.5 shrink-0 cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "w-3.5 h-3.5 fill-black" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "TEST SOUND" })]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs font-bold text-gray-200 block",
							children: "Pick an App Sound / Ringtone"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-1.5",
							children: BUILT_IN_ORDER_SOUNDS.map((sound) => {
								const isSelected = draftSound.mode === "preset" && draftSound.presetId === sound.id;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										setSoundSuccessMsg(null);
										setSoundErrorMsg(null);
										setDraftSound((prev) => ({
											...prev,
											mode: "preset",
											presetId: sound.id
										}));
									},
									className: `w-full min-h-[48px] text-left p-3 rounded-xl border transition flex items-center justify-between gap-3 cursor-pointer ${isSelected ? "bg-[#FACC15]/15 border-[#FACC15] text-white" : "bg-black/40 border-white/10 text-gray-300 hover:border-white/25"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xs font-bold block",
											children: sound.label
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[11px] text-gray-400 block",
											children: sound.description
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: `w-4 h-4 rounded-full border-2 shrink-0 flex items-center justify-center ${isSelected ? "border-[#FACC15]" : "border-gray-500"}`,
										children: isSelected && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "w-2 h-2 rounded-full bg-[#FACC15]" })
									})]
								}, sound.id);
							})
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-black/40 border border-white/10 rounded-xl p-3.5 space-y-2.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs font-bold text-white block",
									children: "Or Upload Your Own MP3 / Phone Ringtone"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[11px] text-gray-400 block",
									children: "MP3, WAV, M4A, or OGG (max 1.5MB)"
								})] }), draftSound.customDataUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setDraftSound((prev) => ({
										...prev,
										mode: "preset",
										customDataUrl: void 0,
										customName: void 0
									})),
									className: "min-h-[44px] px-2.5 text-rose-400 hover:text-rose-300 text-xs font-bold flex items-center gap-1 cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Remove" })]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								ref: fileInputRef,
								type: "file",
								accept: "audio/*",
								onChange: handleAudioFileUpload,
								className: "hidden"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: async () => {
									if (!(await ensureFilesPermission()).granted) return;
									fileInputRef.current?.click();
								},
								className: "w-full min-h-[44px] bg-white/10 hover:bg-white/15 border border-white/15 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 cursor-pointer transition",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, { className: "w-4 h-4 text-[#FACC15]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: draftSound.customName ? `Uploaded: ${draftSound.customName}` : "Choose MP3 / Ringtone from Phone" })]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between text-xs mb-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-bold text-gray-200",
							children: "Alert Volume"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "font-mono font-bold text-[#FACC15] tabular-nums",
							children: [Math.round((draftSound.volume ?? 1) * 100), "%"]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "range",
						min: .2,
						max: 1,
						step: .05,
						value: draftSound.volume ?? 1,
						onChange: (e) => setDraftSound((prev) => ({
							...prev,
							volume: parseFloat(e.target.value)
						})),
						className: "w-full accent-[#FACC15]"
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-black/40 border border-white/10 rounded-xl p-3 flex items-center justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-xs font-bold text-white flex items-center gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, { className: "w-3.5 h-3.5 text-[#FACC15]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Background Lock-Screen Alerts" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[11px] text-gray-400 block mt-0.5",
								children: notifStatus === "granted" ? "Active — device notifies on support chat alerts" : "Tap Enable for background support chat notifications"
							})]
						}), notifStatus !== "granted" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: handleEnableBackgroundAlerts,
							className: "min-h-[44px] px-3 bg-white/10 hover:bg-white/20 text-[#FACC15] font-bold text-xs rounded-xl shrink-0 cursor-pointer",
							children: "Enable"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs font-bold text-emerald-400 shrink-0",
							children: "Active"
						})]
					}),
					soundSuccessMsg && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-3 rounded-xl bg-emerald-950/70 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 text-emerald-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: soundSuccessMsg })]
					}),
					soundErrorMsg && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-3 rounded-xl bg-rose-950/70 border border-rose-500/40 text-rose-300 text-xs font-bold flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "w-4 h-4 text-rose-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: soundErrorMsg })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						disabled: soundSaving,
						onClick: handleSaveSound,
						className: "w-full min-h-[48px] bg-[#FACC15] hover:bg-yellow-400 active:scale-[0.99] text-black font-black text-sm rounded-xl flex items-center justify-center gap-2 shadow-lg transition cursor-pointer disabled:opacity-50",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Save, { className: "w-4 h-4 stroke-[2.5]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: soundSaving ? "SAVING SOUND..." : "SAVE SOUND" })]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "bg-[#141414] border border-emerald-500/30 rounded-2xl p-4 space-y-3 shadow-lg",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-start gap-2.5 min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Headphones, { className: "w-4 h-4" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-xs font-black text-white uppercase tracking-wide",
								children: "Support Notifications"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-gray-400 mt-0.5 leading-snug",
								children: "Ring ON / OFF when a customer sends a message or payment proof in Support Chat"
							})]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						role: "switch",
						"aria-checked": supportRingEnabled,
						onClick: () => {
							const next = !supportRingEnabled;
							setSupportRingEnabled(next);
							if (next) unlockAdminAudio().then(() => {
								playNewOrderSound(draftSound);
							});
							else stopActiveOrderSound();
						},
						className: `px-3.5 py-2 rounded-xl font-black text-xs transition shrink-0 cursor-pointer border ${supportRingEnabled ? "bg-emerald-600 text-white border-emerald-400/50 shadow-md shadow-emerald-950/50" : "bg-zinc-800 text-gray-400 border-white/10"}`,
						children: supportRingEnabled ? "Ring ON" : "Ring OFF"
					})]
				})
			})
		]
	});
};
export { AdminPayshapSettingsPage, AdminPayshapSettingsPage as default };
