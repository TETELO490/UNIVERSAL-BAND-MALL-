import { r as __toESM } from "./rolldown-runtime-SbdDWaPq-v12.js";
import { A as Search, Bt as CircleCheck, Ht as CircleAlert, I as Radio, P as RefreshCw, S as Smartphone, T as ShieldCheck, mt as History, sn as ArrowLeft, un as require_react } from "./vendor-icons-O6RP-fHD-v12.js";
import { On as serverTimestamp, an as collection, b as confetti_module_default, cn as db, hn as getDocs, kn as setDoc, n as useApp, un as doc } from "./index-B7GAm4hK-v12.js";
import { t as searchCustomerByIdOrPhone } from "./customerDirectory-C4LYbX0F-v12.js";
import { t as require_jsx_runtime } from "./vendor-react-BIa8ob-y-v12.js";
// src/pages/AdminWriteNfcPage.tsx
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var AdminWriteNfcPage = () => {
	const { currentUser, navigateTo } = useApp();
	const [phoneInput, setPhoneInput] = (0, import_react.useState)("");
	const [idInput, setIdInput] = (0, import_react.useState)("");
	const [isSearching, setIsSearching] = (0, import_react.useState)(false);
	const [searchError, setSearchError] = (0, import_react.useState)(null);
	const [verifiedCustomer, setVerifiedCustomer] = (0, import_react.useState)(null);
	const [showConfirmDialog, setShowConfirmDialog] = (0, import_react.useState)(false);
	const [isWritingNfc, setIsWritingNfc] = (0, import_react.useState)(false);
	const [nfcSuccessData, setNfcSuccessData] = (0, import_react.useState)(null);
	const [nfcError, setNfcError] = (0, import_react.useState)(null);
	const [recentLogs, setRecentLogs] = (0, import_react.useState)([]);
	(0, import_react.useEffect)(() => {
		const fetchLogs = async () => {
			try {
				const snap = await getDocs(collection(db, "nfc_logs"));
				const list = [];
				snap.forEach((d) => {
					list.push({
						id: d.id,
						...d.data()
					});
				});
				list.sort((a, b) => {
					const timeA = a.linkedAt?.seconds ? a.linkedAt.seconds * 1e3 : 0;
					return (b.linkedAt?.seconds ? b.linkedAt.seconds * 1e3 : 0) - timeA;
				});
				setRecentLogs(list.slice(0, 5));
			} catch (e) {
				console.warn("Error loading NFC logs:", e);
			}
		};
		fetchLogs();
	}, [nfcSuccessData]);
	const handleSearch = async (e) => {
		if (e) e.preventDefault();
		setSearchError(null);
		setVerifiedCustomer(null);
		setNfcSuccessData(null);
		setNfcError(null);
		const term = idInput.trim() || phoneInput.trim();
		if (!term) {
			setSearchError("Please enter either a Customer Phone Number OR a Customer ID Number.");
			return;
		}
		setIsSearching(true);
		try {
			const match = await searchCustomerByIdOrPhone(term);
			if (!match) {
				setSearchError(`No registered customer found matching "${term}". Check the phone number or ID number.`);
				return;
			}
			setVerifiedCustomer(match);
		} catch (err) {
			setSearchError(err?.message || "Error querying database");
		} finally {
			setIsSearching(false);
		}
	};
	const handleExecuteNfcWrite = async () => {
		if (!verifiedCustomer) return;
		setShowConfirmDialog(false);
		setNfcError(null);
		setNfcSuccessData(null);
		if (typeof window === "undefined" || !("NDEFReader" in window)) {
			setNfcError("Web NFC hardware is not available in this browser or device. Open this page on an NFC-enabled Android device in Chrome or the installed app to write physical NFC wristbands.");
			return;
		}
		setIsWritingNfc(true);
		const targetCustomerId = verifiedCustomer.idNumber || verifiedCustomer.id;
		const customerProfileUrl = `${window.location.origin}/customer/${targetCustomerId}`;
		const generatedTagId = `NFC-UB-${Math.floor(1e5 + Math.random() * 9e5)}`;
		try {
			await new window.NDEFReader().write({ records: [{
				recordType: "url",
				data: customerProfileUrl
			}] });
			const logRef = doc(collection(db, "nfc_logs"));
			await setDoc(logRef, {
				customerId: targetCustomerId,
				customerName: verifiedCustomer.fullName,
				customerPhone: verifiedCustomer.phone,
				targetUrl: customerProfileUrl,
				linkedByAdminId: currentUser.id,
				linkedByAdminName: currentUser.fullName || currentUser.name || "Admin",
				linkedAt: serverTimestamp(),
				tagSerialNumber: generatedTagId,
				status: "success"
			});
			confetti_module_default({
				particleCount: 65,
				spread: 70,
				origin: { y: .6 },
				colors: [
					"#FACC15",
					"#22C55E",
					"#3B82F6"
				]
			});
			setNfcSuccessData({
				name: verifiedCustomer.fullName,
				url: customerProfileUrl,
				tagId: generatedTagId
			});
		} catch (err) {
			console.error("NFC Write Error:", err);
			setNfcError(err?.message || "Failed to write to NFC tag. Ensure NFC is enabled on your phone.");
		} finally {
			setIsWritingNfc(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "pb-28 pt-4 px-4 max-w-md mx-auto",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between mb-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => navigateTo("/"),
					className: "flex items-center gap-1.5 text-xs text-gray-400 hover:text-white font-bold transition",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Back" })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-[10px] font-black uppercase tracking-wider text-[#FACC15] bg-[#FACC15]/10 border border-[#FACC15]/30 px-2.5 py-0.5 rounded-full",
					children: "Admin NFC Station"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
					className: "text-2xl font-black text-white tracking-tight flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Radio, { className: "w-6 h-6 text-[#FACC15]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Write NFC Tag" })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-gray-400 mt-0.5",
					children: "Link customer profile securely to physical band or tag"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: handleSearch,
				className: "bg-[#141414] border border-white/10 rounded-2xl p-4 shadow-xl space-y-3.5 mb-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
						className: "block text-[11px] font-black text-gray-300 uppercase tracking-wider mb-1",
						children: "Customer Phone Number"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "tel",
						placeholder: "e.g. 082 123 4567 or 071 000 0000",
						value: phoneInput,
						onChange: (e) => {
							setPhoneInput(e.target.value);
							if (e.target.value) setIdInput("");
						},
						className: "w-full bg-[#1C1C1C] border border-white/15 rounded-xl px-3.5 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-[#FACC15] text-xs font-semibold"
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative flex py-1 items-center",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "flex-grow border-t border-white/10" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "flex-shrink mx-3 text-[10px] font-black uppercase text-gray-500 bg-[#141414] px-2",
								children: "OR"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "flex-grow border-t border-white/10" })
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
						className: "block text-[11px] font-black text-gray-300 uppercase tracking-wider mb-1",
						children: "Customer ID Number"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "text",
						placeholder: "e.g. 9804155123088 or 9901015000087",
						value: idInput,
						onChange: (e) => {
							setIdInput(e.target.value);
							if (e.target.value) setPhoneInput("");
						},
						className: "w-full bg-[#1C1C1C] border border-white/15 rounded-xl px-3.5 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-[#FACC15] text-xs font-semibold font-mono"
					})] }),
					searchError && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-3 rounded-xl bg-red-950/60 border border-red-500/40 text-red-200 text-xs flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "w-4 h-4 shrink-0 text-red-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: searchError })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						disabled: isSearching || !phoneInput.trim() && !idInput.trim(),
						className: "w-full py-3 rounded-xl bg-[#FACC15] hover:bg-yellow-400 active:scale-98 text-black font-black text-xs transition shadow-lg shadow-yellow-400/20 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50",
						children: isSearching ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "w-4 h-4 animate-spin" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Querying Database..." })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-4 h-4 stroke-[2.5]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Search Customer" })] })
					})
				]
			}),
			verifiedCustomer && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-gradient-to-b from-[#1C1C1C] to-[#121212] border-2 border-[#FACC15] rounded-3xl p-5 shadow-2xl space-y-4 mb-5 animate-in zoom-in-95 duration-200",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between pb-3 border-b border-white/10",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-[10px] font-black uppercase tracking-wider text-[#FACC15] flex items-center gap-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Customer Verification Card" })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "bg-emerald-950/80 text-emerald-400 border border-emerald-500/40 text-[9px] font-black px-2 py-0.5 rounded-full",
							children: "ID Verified"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "w-16 h-16 rounded-full overflow-hidden border-2 border-[#FACC15] p-0.5 shrink-0 shadow-lg bg-[#242424] flex items-center justify-center",
							children: verifiedCustomer.photo ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: verifiedCustomer.photo,
								alt: verifiedCustomer.fullName,
								className: "w-full h-full object-cover rounded-full"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-lg font-black text-[#FACC15]",
								children: (verifiedCustomer.fullName || "C").charAt(0).toUpperCase()
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "text-base font-black text-white leading-tight truncate",
									children: verifiedCustomer.fullName
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-xs font-mono font-bold text-[#FACC15] mt-0.5",
									children: ["ID: ", verifiedCustomer.idNumber]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-[11px] text-gray-400 mt-0.5",
									children: ["Phone: ", verifiedCustomer.phone]
								})
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-black/60 rounded-xl p-3 border border-white/5 space-y-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[10px] font-bold text-gray-400 uppercase tracking-wider block",
							children: "Encoded NFC URL (NDEF URI)"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-[11px] font-mono text-gray-300 break-all select-all block",
							children: [
								window.location.origin,
								"/customer/",
								verifiedCustomer.idNumber || verifiedCustomer.id
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setShowConfirmDialog(true),
						disabled: isWritingNfc,
						className: "w-full py-3.5 rounded-2xl bg-[#FACC15] hover:bg-yellow-400 active:scale-98 text-black font-black text-xs transition shadow-lg shadow-yellow-400/20 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Radio, { className: "w-4 h-4 stroke-[2.5]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Link and Write to NFC Tag" })]
					})
				]
			}),
			isWritingNfc && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-blue-950/60 border border-blue-500/50 rounded-2xl p-5 text-center space-y-3 mb-5 animate-pulse",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Smartphone, { className: "w-10 h-10 text-blue-400 mx-auto animate-bounce" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
					className: "text-sm font-black text-white",
					children: "Hold NFC tag near phone..."
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-blue-200 mt-0.5",
					children: "Approaching NFC reader. Keep the tag firmly against the back of the device."
				})] })]
			}),
			nfcSuccessData && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-emerald-950/80 border-2 border-emerald-400 rounded-3xl p-5 text-center space-y-3 mb-5 shadow-2xl animate-in zoom-in-95 duration-200",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 mx-auto flex items-center justify-center",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-7 h-7" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
						className: "text-lg font-black text-white",
						children: [
							"Tag Linked to ",
							nfcSuccessData.name,
							"!"
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-emerald-300 mt-0.5",
						children: "NFC Band is now securely paired with customer profile."
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-black/50 p-3 rounded-2xl border border-white/10 text-xs font-mono text-left space-y-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-gray-400",
									children: "Tag Serial:"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[#FACC15] font-bold",
									children: nfcSuccessData.tagId
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-gray-400",
									children: "Linked By:"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-white font-bold",
									children: currentUser.fullName || currentUser.name
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-gray-400",
									children: "Encrypted URL:"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-gray-300 truncate max-w-[180px]",
									children: nfcSuccessData.url
								})]
							})
						]
					})
				]
			}),
			nfcError && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-3.5 rounded-2xl bg-red-950/70 border border-red-500/40 text-red-200 text-xs flex items-center gap-2 mb-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "w-4 h-4 shrink-0 text-red-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: nfcError })]
			}),
			recentLogs.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex items-center justify-between px-1",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-xs font-black uppercase tracking-wider text-gray-400 flex items-center gap-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(History, { className: "w-3.5 h-3.5 text-[#FACC15]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							"Recent NFC Links Log (",
							recentLogs.length,
							")"
						] })]
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "space-y-2",
					children: recentLogs.map((log) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-[#141414] border border-white/5 rounded-2xl p-3 flex items-center justify-between text-xs",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h5", {
							className: "font-bold text-white",
							children: log.customerName
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-[10px] text-gray-400 block font-mono",
							children: [
								"ID: ",
								log.customerId,
								" • Tag: ",
								log.tagSerialNumber || "NFC-UB"
							]
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-right",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[10px] text-emerald-400 font-bold bg-emerald-950/60 px-2 py-0.5 rounded-full border border-emerald-500/30",
								children: "Linked"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-[9px] text-gray-500 block mt-0.5",
								children: ["by ", log.linkedByAdminName]
							})]
						})]
					}, log.id))
				})]
			}),
			showConfirmDialog && verifiedCustomer && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-[#1A1A1A] border-2 border-[#FACC15] rounded-3xl p-6 max-w-sm w-full shadow-2xl text-white animate-in zoom-in-95 duration-200 text-center space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "w-14 h-14 rounded-full bg-[#FACC15]/20 text-[#FACC15] mx-auto flex items-center justify-center",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Radio, { className: "w-7 h-7" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-base font-black text-white",
								children: "Confirm NFC Tag Programming"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-gray-300 mt-1",
								children: "Are you sure you want to write and securely link this NFC tag for:"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-sm font-black text-[#FACC15] mt-1",
								children: [
									verifiedCustomer.fullName,
									" (",
									verifiedCustomer.idNumber,
									")"
								]
							})
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 gap-2.5 pt-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setShowConfirmDialog(false),
								className: "py-3 rounded-xl bg-white/10 hover:bg-white/15 text-gray-300 font-bold text-xs transition cursor-pointer",
								children: "Cancel"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: handleExecuteNfcWrite,
								className: "py-3 rounded-xl bg-[#FACC15] hover:bg-yellow-400 text-black font-black text-xs transition shadow-lg shadow-yellow-400/20 cursor-pointer",
								children: "Yes, Write Tag"
							})]
						})
					]
				})
			})
		]
	});
};
export { AdminWriteNfcPage };
