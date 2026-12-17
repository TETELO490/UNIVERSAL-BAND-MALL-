import { r as __toESM } from "./rolldown-runtime-SbdDWaPq-v12.js";
import { Bt as CircleCheck, Ht as CircleAlert, I as Radio, Jt as ChartPie, O as Settings, an as ArrowUpRight, kt as CreditCard, sn as ArrowLeft, u as User, un as require_react } from "./vendor-icons-O6RP-fHD-v12.js";
import { Lt as isAuthorizedAdminEmail, Pt as isValidPublicBackendUrl, Tn as runTransaction, b as confetti_module_default, cn as db, k as isUserVerifiedAdminSession, n as useApp, un as doc } from "./index-B7GAm4hK-v12.js";
import { t as require_jsx_runtime } from "./vendor-react-BIa8ob-y-v12.js";
// src/pages/WalletPage.tsx
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var WalletPage = () => {
	const { currentUser, firebaseUser, currentWalletBalance, topUpWallet, navigateTo, walletTransactions } = useApp();
	const isVerifiedAdmin = Boolean(firebaseUser && isUserVerifiedAdminSession(currentUser) && isAuthorizedAdminEmail(firebaseUser.email || currentUser?.email));
	const [showOneVoucherModal, setShowOneVoucherModal] = (0, import_react.useState)(false);
	const [isProcessing, setIsProcessing] = (0, import_react.useState)(false);
	const [successMessage, setSuccessMessage] = (0, import_react.useState)("");
	const [errorMessage, setErrorMessage] = (0, import_react.useState)("");
	const [voucherPin, setVoucherPin] = (0, import_react.useState)("");
	const [voucherAmount, setVoucherAmount] = (0, import_react.useState)(100);
	const [onevoucherApiUrl, setOnevoucherApiUrl] = (0, import_react.useState)("");
	const [onevoucherApiKey, setOnevoucherApiKey] = (0, import_react.useState)("");
	const displayBalance = currentWalletBalance;
	(0, import_react.useEffect)(() => {
		try {
			const vUrl = localStorage.getItem("onevoucher_api_url");
			if (vUrl && isValidPublicBackendUrl(vUrl)) setOnevoucherApiUrl(vUrl.trim());
			const sKey = sessionStorage.getItem("onevoucher_api_key");
			const legacyKey = localStorage.getItem("onevoucher_api_key");
			if (sKey) setOnevoucherApiKey(sKey);
			else if (legacyKey) {
				sessionStorage.setItem("onevoucher_api_key", legacyKey);
				setOnevoucherApiKey(legacyKey);
			}
			if (legacyKey !== null) localStorage.removeItem("onevoucher_api_key");
		} catch (e) {
			console.warn("Could not read API settings:", e);
		}
	}, []);
	const handleTopUp = async (amt) => {
		if (!currentUser?.isRegistered || !currentUser?.id || currentUser.id === "guest_user") {
			setErrorMessage("Please sign in with a registered account before topping up.");
			return;
		}
		if (!Number.isFinite(amt) || amt <= 0) {
			setErrorMessage("Invalid top-up amount.");
			return;
		}
		setIsProcessing(true);
		setErrorMessage("");
		try {
			await topUpWallet(amt);
			try {
				confetti_module_default({
					particleCount: 60,
					spread: 60,
					origin: { y: .6 }
				});
			} catch (e) {}
			setSuccessMessage(`Successfully added R${amt.toFixed(2)} to your Universal Band!`);
			setShowOneVoucherModal(false);
			setTimeout(() => {
				setSuccessMessage("");
			}, 5e3);
		} catch (err) {
			setErrorMessage("Top up failed. Please try again.");
		} finally {
			setIsProcessing(false);
		}
	};
	const handleVoucherPinChange = (e) => {
		const raw = e.target.value.replace(/[^0-9]/g, "").slice(0, 16);
		const parts = raw.match(/.{1,4}/g);
		setVoucherPin(parts ? parts.join("-") : raw);
	};
	const handleOneVoucherSubmit = async (e) => {
		e.preventDefault();
		if (!currentUser?.isRegistered || !currentUser?.id || currentUser.id === "guest_user") {
			setErrorMessage("Please sign in with a registered account to redeem a voucher.");
			return;
		}
		const cleanDigits = voucherPin.replace(/[^0-9]/g, "");
		if (cleanDigits.length < 16) {
			setErrorMessage("Please enter a valid 16-digit OneVoucher PIN.");
			return;
		}
		setIsProcessing(true);
		setErrorMessage("");
		try {
			if (onevoucherApiUrl) {
				if (!isValidPublicBackendUrl(onevoucherApiUrl)) throw new Error("Configured OneVoucher API URL must be a valid public HTTPS endpoint.");
				const res = await fetch(onevoucherApiUrl, {
					method: "POST",
					headers: {
						"Content-Type": "application/json",
						...onevoucherApiKey ? { Authorization: `Bearer ${onevoucherApiKey}` } : {}
					},
					body: JSON.stringify({
						pin: cleanDigits,
						amount: voucherAmount,
						userId: currentUser.id
					})
				});
				const data = await res.json().catch(() => ({}));
				if (!res.ok) throw new Error(data?.message || data?.error || `Voucher API returned ${res.status}`);
				if (typeof data?.amount !== "number" || !Number.isFinite(data.amount) || data.amount <= 0) throw new Error("Voucher API did not return a verified positive amount.");
				await handleTopUp(data.amount);
				setVoucherPin("");
				return;
			}
			const voucherRef = doc(db, "vouchers", cleanDigits);
			const redeemedAmount = await runTransaction(db, async (tx) => {
				const snap = await tx.get(voucherRef);
				if (!snap.exists()) throw new Error("Voucher PIN not found and OneVoucher API URL is not configured in API Settings.");
				const vData = snap.data();
				if (vData.redeemed || vData.status === "redeemed") throw new Error("This voucher PIN has already been redeemed.");
				if (typeof vData.amount !== "number" || !Number.isFinite(vData.amount) || vData.amount <= 0) throw new Error("Voucher record is missing a valid positive amount.");
				tx.update(voucherRef, {
					redeemed: true,
					status: "redeemed",
					redeemedBy: currentUser.id,
					redeemedAt: (/* @__PURE__ */ new Date()).toISOString()
				});
				return vData.amount;
			});
			await handleTopUp(redeemedAmount);
			setVoucherPin("");
		} catch (err) {
			setErrorMessage(err?.message || "OneVoucher redemption failed.");
		} finally {
			setIsProcessing(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "pb-28 pt-4 px-4 max-w-md mx-auto min-h-screen text-white relative",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between mb-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => navigateTo("/"),
					className: "inline-flex items-center gap-1.5 text-xs font-bold text-gray-300 hover:text-white bg-white/5 hover:bg-white/10 px-3.5 py-2 rounded-xl border border-white/10 transition cursor-pointer",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-4 h-4 text-[#FACC15]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Back" })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-[10px] font-black uppercase tracking-wider text-[#FACC15] bg-[#FACC15]/10 border border-[#FACC15]/30 px-2.5 py-1 rounded-full",
					children: "Wristband Wallet"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-gradient-to-br from-[#121212] via-[#1A1A1A] to-[#242424] rounded-3xl p-5 border-2 border-[#FACC15]/50 mb-4 relative overflow-hidden shadow-2xl",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between mb-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs font-bold text-gray-400 uppercase tracking-wider",
							children: "Current Balance"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-1.5 bg-black/60 px-2.5 py-1 rounded-full border border-white/10",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Radio, { className: "w-3 h-3 text-emerald-400 animate-pulse" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[10px] font-bold text-emerald-400 uppercase",
								children: "NFC Linked"
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex items-baseline gap-1 my-1",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-4xl font-black text-[#FACC15] tracking-tight",
							children: ["R", displayBalance.toFixed(2)]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-xs text-gray-400",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Linked User: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
							className: "text-gray-200",
							children: currentUser.name
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-mono text-yellow-400/80 bg-yellow-400/10 px-2.5 py-0.5 rounded border border-yellow-400/20",
							children: `UB-${(currentUser.id || "USER").slice(-6).toUpperCase()}`
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-[#141414] rounded-3xl p-4 border border-[#FACC15]/30 mb-4 shadow-xl flex items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "text-xs font-black uppercase tracking-wider text-white",
						children: "Your Permanent ONE QR"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] text-gray-400 mt-0.5",
						children: "Your ONE QR lives on your Profile for tickets, food, and merch."
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => navigateTo("/profile"),
					className: "min-h-[44px] shrink-0 px-3.5 py-2 bg-[#FACC15] hover:bg-yellow-400 text-black font-black text-xs rounded-xl flex items-center gap-1.5 cursor-pointer transition",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(User, { className: "w-3.5 h-3.5 stroke-[2.5]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Open QR" })]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: () => navigateTo("/every-cent"),
				className: "w-full mb-4 p-3 rounded-2xl bg-[#181818] hover:bg-[#202020] border border-[#FACC15]/40 hover:border-[#FACC15] flex items-center justify-between transition cursor-pointer group shadow-lg",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "w-8 h-8 rounded-xl bg-[#FACC15] text-black flex items-center justify-center shrink-0",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChartPie, { className: "w-4 h-4 stroke-[2.5]" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-left",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-xs font-black text-white group-hover:text-[#FACC15] flex items-center gap-1.5 transition",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "See Where Every Cent Went" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[9px] font-black bg-[#FACC15] text-black px-1.5 py-0.2 rounded",
								children: "STATEMENT"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[10px] text-gray-400",
							children: "Cent-by-cent audit, cash flow & itemized slips"
						})]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-[#FACC15] text-xs font-black group-hover:translate-x-1 transition-transform",
					children: "➔"
				})]
			}),
			successMessage && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-4 p-3.5 bg-emerald-500/15 border border-emerald-500/50 rounded-2xl text-emerald-300 text-xs flex items-center gap-2 animate-in fade-in",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 shrink-0 text-emerald-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: successMessage })]
			}),
			errorMessage && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-4 p-3.5 bg-red-500/15 border border-red-500/50 rounded-2xl text-red-300 text-xs flex items-center gap-2 animate-in fade-in",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "w-4 h-4 shrink-0 text-red-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: errorMessage })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-[#141414] border border-white/10 rounded-3xl p-5 mb-5 shadow-xl",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between mb-3.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "text-sm font-black uppercase tracking-wider text-white",
						children: "Top Up Wallet"
					}), isVerifiedAdmin && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => navigateTo("/api-settings"),
						className: "text-[11px] font-bold text-[#FACC15] hover:underline flex items-center gap-1 cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Settings, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "API Settings" })]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-1 gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-[#181814] border border-[#FACC15]/40 rounded-2xl p-4 flex flex-col justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
							className: "text-sm font-black text-white tracking-tight",
							children: "Top Up"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] text-gray-300 mt-0.5 leading-snug",
							children: "Top up your wallet balance"
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => navigateTo("/top-up"),
							className: "w-full min-h-[44px] bg-[#FACC15] hover:bg-yellow-400 active:scale-[0.99] text-black font-black text-xs py-2.5 rounded-xl transition shadow-md flex items-center justify-center gap-1.5 cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Top Up" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUpRight, { className: "w-4 h-4 stroke-[2.5]" })]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						onClick: () => {
							setErrorMessage("");
							setShowOneVoucherModal(true);
						},
						className: "bg-[#1A0A0E] hover:bg-[#250E14] border border-[#E11D48]/30 hover:border-[#E11D48] rounded-2xl p-4 flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-[#E11D48]/10 group cursor-pointer relative overflow-hidden",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute top-0 right-0 w-20 h-20 bg-[#E11D48]/5 rounded-full blur-xl pointer-events-none" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "w-10 h-10 rounded-xl bg-[#3D0A14] border border-[#E11D48]/40 flex items-center justify-center p-2 mb-3 shadow-sm group-hover:scale-105 transition-transform",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
										className: "w-6 h-6",
										viewBox: "0 0 40 40",
										fill: "none",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
												width: "40",
												height: "40",
												rx: "8",
												fill: "#E11D48"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
												d: "M10 14C10 12.8954 10.8954 12 12 12H28C29.1046 12 30 12.8954 30 14V17C28.8954 17 28 17.8954 28 19C28 20.1046 28.8954 21 30 21V26C30 27.1046 29.1046 28 28 28H12C10.8954 28 10 27.1046 10 26V21C11.1046 21 12 20.1046 12 19C12 17.8954 11.1046 17 10 17V14Z",
												fill: "white"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
												d: "M15 16H25M15 20H25M15 24H21",
												stroke: "#E11D48",
												strokeWidth: "1.5",
												strokeLinecap: "round"
											})
										]
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
									className: "text-xs font-black text-white tracking-tight group-hover:text-[#F43F5E] transition-colors leading-snug",
									children: "Redeem OneVoucher"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[10px] text-gray-400 mt-0.5 leading-tight",
									children: "Enter 16-digit PIN"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mt-3 text-[10px] text-gray-500 py-1.5 px-2 bg-black/40 rounded-lg border border-white/5 truncate",
									children: "Flash / Shoprite"
								})
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-4 pt-2 border-t border-white/5",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: (e) => {
										e.stopPropagation();
										setErrorMessage("");
										setShowOneVoucherModal(true);
									},
									className: "w-full bg-[#E11D48] hover:bg-[#F43F5E] active:scale-95 text-white font-black text-xs py-2 rounded-xl transition shadow-md flex items-center justify-center gap-1 cursor-pointer",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Redeem" })
								})
							})
						]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-[#141414] border border-white/10 rounded-3xl p-5 mb-5 shadow-xl",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between mb-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-xs font-bold text-gray-400 uppercase tracking-wider",
						children: "Recent Cashless Activity"
					}), walletTransactions.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-[11px] text-gray-400 font-mono",
						children: ["Total: R", displayBalance.toFixed(2)]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "space-y-2 max-h-48 overflow-y-auto pr-1",
					children: walletTransactions.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "p-4 text-center bg-black/40 rounded-2xl border border-white/5 text-gray-500 text-xs",
						children: "No recent activity • Wallet starts at R0.00"
					}) : walletTransactions.map((tx) => {
						const isCredit = tx.amount > 0;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between p-2.5 rounded-xl bg-black/40 text-xs border border-white/5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: `w-7 h-7 rounded-lg flex items-center justify-center ${isCredit ? "bg-emerald-400/20 text-emerald-400" : "bg-red-400/20 text-red-400"}`,
									children: isCredit ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUpRight, { className: "w-4 h-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CreditCard, { className: "w-4 h-4" })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-white font-medium",
									children: tx.title
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-[10px] text-gray-500",
									children: [
										tx.subtitle,
										" • ",
										tx.date
									]
								})] })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: `font-bold ${isCredit ? "text-emerald-400" : "text-red-400"}`,
								children: [
									isCredit ? "+" : "",
									"R",
									Math.abs(tx.amount).toFixed(2)
								]
							})]
						}, tx.id);
					})
				})]
			}),
			showOneVoucherModal && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-[#141414] border-2 border-[#E11D48] rounded-3xl p-5 mb-5 shadow-2xl animate-in fade-in",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between pb-3 border-b border-white/10 mb-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
							className: "text-xs font-black text-white",
							children: "OneVoucher Redemption"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setShowOneVoucherModal(false),
							className: "text-gray-400 hover:text-white cursor-pointer",
							children: "Close"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
						className: "text-[11px] font-bold text-gray-300 block mb-1",
						children: "Enter 16-Digit OneVoucher PIN"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "text",
						placeholder: "XXXX - XXXX - XXXX - XXXX",
						value: voucherPin,
						onChange: handleVoucherPinChange,
						maxLength: 19,
						className: "w-full bg-black/60 border border-white/10 focus:border-[#E11D48] text-white font-mono text-center font-bold tracking-widest text-sm py-2.5 rounded-xl mb-3 focus:outline-none"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-4 gap-2 mb-3",
						children: [
							50,
							100,
							200,
							500
						].map((amt) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setVoucherAmount(amt),
							className: `py-2 rounded-xl text-xs font-black transition border ${voucherAmount === amt ? "bg-[#E11D48] text-white border-[#E11D48]" : "bg-black/40 text-gray-300 border-white/10"}`,
							children: ["R", amt]
						}, amt))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						disabled: isProcessing || voucherPin.replace(/[^0-9]/g, "").length < 16,
						onClick: handleOneVoucherSubmit,
						className: "w-full bg-[#E11D48] hover:bg-[#F43F5E] active:scale-95 text-white font-black text-xs py-3 rounded-xl flex items-center justify-center gap-1.5 shadow-lg transition cursor-pointer disabled:opacity-50",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isProcessing ? "Redeeming Voucher..." : `Redeem R${voucherAmount} OneVoucher` }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-3.5 h-3.5" })]
					})
				]
			})
		]
	});
};
export { WalletPage, WalletPage as default };
