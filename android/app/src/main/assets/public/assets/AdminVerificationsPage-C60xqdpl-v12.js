import { r as __toESM } from "./rolldown-runtime-SbdDWaPq-v12.js";
import { Bt as CircleCheck, Ct as Eye, Ft as Clock, Lt as CircleX, n as X, sn as ArrowLeft, un as require_react, w as Shield } from "./vendor-icons-O6RP-fHD-v12.js";
import { Cn as query, Gt as calculateAgeFromSAID, Ln as where, On as serverTimestamp, Pn as updateDoc, Sn as onSnapshot, an as collection, cn as db, n as useApp, un as doc } from "./index-B7GAm4hK-v12.js";
import { t as require_jsx_runtime } from "./vendor-react-BIa8ob-y-v12.js";
// src/pages/AdminVerificationsPage.tsx
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var AdminVerificationsPage = () => {
	const { navigateTo } = useApp();
	const [pendingWallets, setPendingWallets] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [processingId, setProcessingId] = (0, import_react.useState)(null);
	const [activePhotoModal, setActivePhotoModal] = (0, import_react.useState)(null);
	const [feedback, setFeedback] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		const q = query(collection(db, "wallets"), where("verificationStatus", "==", "pending"));
		const unsub = onSnapshot(q, (snapshot) => {
			const list = [];
			snapshot.forEach((docSnap) => {
				list.push({
					id: docSnap.id,
					...docSnap.data()
				});
			});
			setPendingWallets(list);
			setLoading(false);
		}, (err) => {
			console.warn("Error querying pending verifications:", err);
			setLoading(false);
		});
		return () => unsub();
	}, []);
	const handleApprove = async (wallet) => {
		const wId = wallet.id || wallet.userId;
		setProcessingId(wId);
		setFeedback(null);
		try {
			const calculatedAge = calculateAgeFromSAID(wallet.idNumber || "").age || 28;
			await updateDoc(doc(db, "wallets", wId), {
				idVerified: true,
				canBuyAlcohol: true,
				verificationStatus: "verified",
				age: calculatedAge,
				approvedAt: serverTimestamp(),
				updatedAt: serverTimestamp()
			});
			setFeedback({
				message: `APPROVED: User ${wId} verified (Age: ${calculatedAge}). Alcohol privileges unlocked!`,
				type: "success"
			});
		} catch (err) {
			console.warn("Approval error:", err);
			setFeedback({
				message: `Failed to approve verification: ${err?.message || err}`,
				type: "error"
			});
		} finally {
			setProcessingId(null);
		}
	};
	const handleReject = async (wallet) => {
		const wId = wallet.id || wallet.userId;
		setProcessingId(wId);
		setFeedback(null);
		try {
			await updateDoc(doc(db, "wallets", wId), {
				idVerified: false,
				canBuyAlcohol: false,
				verificationStatus: "rejected",
				rejectedAt: serverTimestamp(),
				updatedAt: serverTimestamp()
			});
			setFeedback({
				message: `REJECTED: User ${wId} verification was rejected.`,
				type: "success"
			});
		} catch (err) {
			console.warn("Rejection error:", err);
			setFeedback({
				message: `Failed to reject verification: ${err?.message || err}`,
				type: "error"
			});
		} finally {
			setProcessingId(null);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "pb-28 pt-4 px-4 max-w-md mx-auto min-h-screen text-white",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between mb-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => navigateTo("/profile"),
					className: "inline-flex items-center gap-1.5 text-xs font-bold text-gray-400 hover:text-white bg-white/5 px-3 py-1.5 rounded-xl border border-white/10 transition cursor-pointer",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Profile" })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex items-center gap-1.5",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-[10px] font-black uppercase bg-[#FACC15] text-black px-2 py-0.5 rounded-lg shadow",
						children: "Admin Console"
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "bg-[#141414] border border-[#FACC15]/30 rounded-3xl p-4.5 mb-5 shadow-xl",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-start gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "w-10 h-10 rounded-2xl bg-[#FACC15]/20 text-[#FACC15] flex items-center justify-center shrink-0",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shield, { className: "w-5 h-5 stroke-[2.5]" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "text-base font-black text-white",
						children: "ID Verification Approvals"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-gray-400 mt-0.5",
						children: "Review submitted South African IDs to grant alcohol purchasing privileges."
					})] })]
				})
			}),
			feedback && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: `p-3.5 rounded-2xl font-black text-xs mb-4 flex items-center justify-between border-2 animate-in fade-in duration-200 ${feedback.type === "success" ? "bg-[#FACC15] text-black border-black" : "bg-rose-500 text-white border-rose-700"}`,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: feedback.message }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setFeedback(null),
					className: "text-black font-black text-sm ml-2 cursor-pointer",
					children: "✕"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between px-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						className: "text-xs font-extrabold uppercase tracking-wider text-gray-400",
						children: [
							"Pending Review (",
							pendingWallets.length,
							")"
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-[10px] text-gray-500 font-mono",
						children: "Live Firestore Queue"
					})]
				}), loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "text-center py-16 text-xs text-gray-400",
					children: "Loading verification requests..."
				}) : pendingWallets.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "text-center py-16 px-4 bg-[#121212] border border-white/5 rounded-3xl",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-12 h-12 text-emerald-500 mx-auto mb-2" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-base font-extrabold text-white mb-1",
							children: "Queue is Clear!"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-gray-400 max-w-xs mx-auto",
							children: "No pending ID verification requests right now. New submissions will appear here in real-time."
						})
					]
				}) : pendingWallets.map((wallet) => {
					const wId = wallet.id || wallet.userId;
					const isProcessing = processingId === wId;
					const parsedAge = calculateAgeFromSAID(wallet.idNumber || "").age || 28;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-[#141414] border border-white/10 rounded-3xl p-4 shadow-xl space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between border-b border-white/5 pb-2.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "w-8 h-8 rounded-full bg-white/5 text-[#FACC15] flex items-center justify-center font-black text-xs",
										children: wId.slice(0, 2).toUpperCase()
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-xs font-bold text-white block",
										children: ["Wallet ID: ", wId]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-[10px] text-amber-300 font-mono flex items-center gap-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "w-3 h-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Awaiting Verification" })]
									})] })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-right",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[9px] text-gray-400 uppercase font-bold block",
										children: "Computed Age"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: `text-xs font-black px-2 py-0.5 rounded-lg border ${parsedAge >= 18 ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/40" : "bg-rose-500/20 text-rose-300 border-rose-500/40"}`,
										children: [parsedAge, " Years Old"]
									})]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-black/40 rounded-2xl p-3 border border-white/5 grid grid-cols-2 gap-2 text-xs font-mono",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-gray-400 text-[10px] block",
									children: "SA ID Number:"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-white font-bold tracking-wider",
									children: wallet.idNumber || "None"
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-gray-400 text-[10px] block",
									children: "Date of Birth:"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[#FACC15] font-bold",
									children: wallet.dateOfBirth || "From ID"
								})] })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[11px] font-bold text-gray-300 block mb-1.5",
								children: "Uploaded Verification Photos:"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-2 gap-2.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-black/60 rounded-2xl p-2 border border-white/5 text-center",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[10px] text-gray-400 font-bold block mb-1",
										children: "ID Front"
									}), wallet.idFrontImageUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										onClick: () => setActivePhotoModal({
											url: wallet.idFrontImageUrl,
											title: `ID Front - ${wId}`
										}),
										className: "relative h-24 rounded-xl overflow-hidden cursor-pointer group bg-zinc-900 border border-white/10",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
											src: wallet.idFrontImageUrl,
											alt: "ID Front",
											className: "w-full h-full object-cover group-hover:scale-105 transition"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "w-5 h-5 text-white" })
										})]
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "h-24 rounded-xl bg-zinc-900 flex items-center justify-center text-[10px] text-gray-500",
										children: "No Photo"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-black/60 rounded-2xl p-2 border border-white/5 text-center",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[10px] text-gray-400 font-bold block mb-1",
										children: "Selfie Holding ID"
									}), wallet.idSelfieImageUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										onClick: () => setActivePhotoModal({
											url: wallet.idSelfieImageUrl,
											title: `Selfie - ${wId}`
										}),
										className: "relative h-24 rounded-xl overflow-hidden cursor-pointer group bg-zinc-900 border border-white/10",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
											src: wallet.idSelfieImageUrl,
											alt: "Selfie",
											className: "w-full h-full object-cover group-hover:scale-105 transition"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "w-5 h-5 text-white" })
										})]
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "h-24 rounded-xl bg-zinc-900 flex items-center justify-center text-[10px] text-gray-500",
										children: "No Photo"
									})]
								})]
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "pt-2 flex items-center gap-2 border-t border-white/5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: isProcessing,
									onClick: () => handleReject(wallet),
									className: "flex-1 py-2.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 active:scale-95 text-rose-300 border border-rose-500/30 text-xs font-extrabold flex items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-50",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Reject" })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: isProcessing,
									onClick: () => handleApprove(wallet),
									className: "flex-1 py-2.5 rounded-xl bg-[#FACC15] hover:bg-yellow-400 active:scale-95 text-black text-xs font-black flex items-center justify-center gap-1.5 shadow transition cursor-pointer disabled:opacity-50",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 stroke-[2.5]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isProcessing ? "Saving..." : "Approve (Unlock 18+)" })]
								})]
							})
						]
					}, wId);
				})]
			}),
			activePhotoModal && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-[#1A1A1A] border border-white/10 rounded-3xl max-w-sm w-full overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-3 border-b border-white/10 flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs font-bold text-white truncate",
								children: activePhotoModal.title
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setActivePhotoModal(null),
								className: "text-gray-400 hover:text-white p-1",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-5 h-5" })
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "p-3 bg-black flex items-center justify-center",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: activePhotoModal.url,
								alt: "Enlarged ID photo",
								className: "max-h-80 w-auto object-contain rounded-xl"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "p-3 text-center",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setActivePhotoModal(null),
								className: "w-full bg-white/10 hover:bg-white/20 text-white font-bold py-2 rounded-xl text-xs",
								children: "Close Preview"
							})
						})
					]
				})
			})
		]
	});
};
export { AdminVerificationsPage, AdminVerificationsPage as default };
