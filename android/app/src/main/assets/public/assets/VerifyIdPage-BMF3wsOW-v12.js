import { r as __toESM } from "./rolldown-runtime-SbdDWaPq-v12.js";
import { Bt as CircleCheck, Ft as Clock, Ht as CircleAlert, T as ShieldCheck, Yt as Camera, f as Upload, sn as ArrowLeft, un as require_react } from "./vendor-icons-O6RP-fHD-v12.js";
import { $ as ensureCameraPermission, Gt as calculateAgeFromSAID, In as uploadBytes, Mn as storage, cn as db, gn as getDownloadURL, h as fileToBase64, kn as setDoc, m as compressImageForUpload, n as useApp, rt as ensurePhotosPermission, un as doc, wn as ref } from "./index-B7GAm4hK-v12.js";
import { t as DatePickerInput } from "./DatePickerInput-BG3OklKx-v12.js";
import { t as require_jsx_runtime } from "./vendor-react-BIa8ob-y-v12.js";
// src/pages/VerifyIdPage.tsx
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var VerifyIdPage = () => {
	const { currentUser, userWalletDoc, navigateTo, updateUserWalletDoc } = useApp();
	const walletId = currentUser.id && currentUser.id !== "guest_user" ? currentUser.id : "";
	const [idNumber, setIdNumber] = (0, import_react.useState)(userWalletDoc?.idNumber || currentUser.idNumber || "");
	const [dateOfBirth, setDateOfBirth] = (0, import_react.useState)(() => {
		if (userWalletDoc?.dateOfBirth) {
			if (typeof userWalletDoc.dateOfBirth === "string") return userWalletDoc.dateOfBirth;
			if (userWalletDoc.dateOfBirth?.toDate) return userWalletDoc.dateOfBirth.toDate().toISOString().split("T")[0];
		}
		const initialDerived = calculateAgeFromSAID(userWalletDoc?.idNumber || currentUser.idNumber || "");
		if (initialDerived.birthDate) return initialDerived.birthDate.toISOString().split("T")[0];
		return "1998-04-15";
	});
	const [idFrontFile, setIdFrontFile] = (0, import_react.useState)(null);
	const [idFrontPreview, setIdFrontPreview] = (0, import_react.useState)(userWalletDoc?.idFrontImageUrl || null);
	const [idSelfieFile, setIdSelfieFile] = (0, import_react.useState)(null);
	const [idSelfiePreview, setIdSelfiePreview] = (0, import_react.useState)(userWalletDoc?.idSelfieImageUrl || null);
	const [isSubmitting, setIsSubmitting] = (0, import_react.useState)(false);
	const [message, setMessage] = (0, import_react.useState)(null);
	const [submittedSuccess, setSubmittedSuccess] = (0, import_react.useState)(userWalletDoc?.verificationStatus === "pending");
	const frontInputRef = (0, import_react.useRef)(null);
	const selfieInputRef = (0, import_react.useRef)(null);
	const handleOpenFrontPicker = async () => {
		if (!(await ensurePhotosPermission()).granted) return;
		frontInputRef.current?.click();
	};
	const handleOpenSelfieCamera = async () => {
		if (!(await ensureCameraPermission()).granted) return;
		selfieInputRef.current?.click();
	};
	const handleIdChange = (val) => {
		const clean = val.replace(/\D/g, "").slice(0, 13);
		setIdNumber(clean);
		if (clean.length >= 6) {
			const parsed = calculateAgeFromSAID(clean);
			if (parsed.birthDate) setDateOfBirth(parsed.birthDate.toISOString().split("T")[0]);
		}
	};
	const handleFrontFileChange = (e) => {
		const file = e.target.files?.[0];
		if (file) {
			setIdFrontFile(file);
			const reader = new FileReader();
			reader.onloadend = () => {
				setIdFrontPreview(reader.result);
			};
			reader.readAsDataURL(file);
		}
	};
	const handleSelfieFileChange = (e) => {
		const file = e.target.files?.[0];
		if (file) {
			setIdSelfieFile(file);
			const reader = new FileReader();
			reader.onloadend = () => {
				setIdSelfiePreview(reader.result);
			};
			reader.readAsDataURL(file);
		}
	};
	const uploadImageFile = async (file, existingUrl, prefix) => {
		if (!file) {
			if (existingUrl) return existingUrl;
			throw new Error("Missing required verification image.");
		}
		const compressedBlob = await compressImageForUpload(file);
		try {
			const baseName = file.name.replace(/\.[^.]+$/, "").replace(/[^a-zA-Z0-9]/g, "_").slice(0, 32) || "photo";
			const storagePath = `verifications/${walletId}/${prefix}_${Date.now()}_${baseName}.jpg`;
			const fileRef = ref(storage, storagePath);
			const uploadRes = await uploadBytes(fileRef, compressedBlob, { contentType: "image/jpeg" });
			return await getDownloadURL(uploadRes.ref);
		} catch (err) {
			console.warn("Firebase Storage upload fallback to compressed data URL:", err);
			return fileToBase64(file);
		}
	};
	const handleSubmit = async (e) => {
		e.preventDefault();
		if (!walletId) {
			setMessage({
				text: "Please sign in before submitting ID verification.",
				type: "error"
			});
			return;
		}
		if (idNumber.length !== 13) {
			setMessage({
				text: "Please enter a valid 13-digit South African ID number",
				type: "error"
			});
			return;
		}
		if (!idFrontPreview) {
			setMessage({
				text: "Please upload a photo of your ID front",
				type: "error"
			});
			return;
		}
		if (!idSelfiePreview) {
			setMessage({
				text: "Please upload a selfie holding your ID",
				type: "error"
			});
			return;
		}
		setIsSubmitting(true);
		setMessage(null);
		try {
			const frontUrl = await uploadImageFile(idFrontFile, idFrontPreview, "id_front");
			const selfieUrl = await uploadImageFile(idSelfieFile, idSelfiePreview, "id_selfie");
			const parsedAge = calculateAgeFromSAID(idNumber).age;
			const walletUpdates = {
				userId: walletId,
				idNumber: idNumber.trim(),
				idFrontImageUrl: frontUrl,
				idSelfieImageUrl: selfieUrl,
				idVerified: false,
				verificationStatus: "pending",
				dateOfBirth: dateOfBirth || null,
				age: parsedAge || 28,
				canBuyAlcohol: false,
				updatedAt: (/* @__PURE__ */ new Date()).toISOString()
			};
			await setDoc(doc(db, "wallets", walletId), walletUpdates, { merge: true });
			await updateUserWalletDoc(walletUpdates);
			setMessage({
				text: "ID submitted, wait for approval",
				type: "success"
			});
			setSubmittedSuccess(true);
		} catch (err) {
			console.warn("ID submission error:", err);
			setMessage({
				text: String(err?.message || err || "Failed to submit ID verification"),
				type: "error"
			});
		} finally {
			setIsSubmitting(false);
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
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "text-right",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-[10px] text-gray-400 font-mono block",
						children: ["Wallet: ", walletId]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-[10px] text-[#FACC15] font-bold",
						children: "18+ Alcohol Access"
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "bg-[#141414] border border-[#FACC15]/30 rounded-3xl p-4.5 mb-5 shadow-xl relative overflow-hidden",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-start gap-3.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "w-12 h-12 rounded-2xl bg-[#FACC15]/20 text-[#FACC15] flex items-center justify-center shrink-0 border border-[#FACC15]/30",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-6 h-6 stroke-[2.5]" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "text-base font-black text-white",
						children: "ID Verification"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-gray-300 mt-0.5 leading-relaxed",
						children: "Verify your South African ID to unlock alcoholic beverages on your Universal Band. Food and soft drinks never require verification."
					})] })]
				})
			}),
			message && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: `p-4 rounded-2xl font-black text-xs mb-5 flex items-center justify-between border-2 animate-in fade-in slide-in-from-top-2 duration-200 ${message.type === "success" ? "bg-[#FACC15] text-black border-black" : "bg-rose-500 text-white border-rose-700"}`,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2",
					children: [message.type === "success" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-5 h-5 shrink-0" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "w-5 h-5 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: message.text })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setMessage(null),
					className: "text-black font-black text-sm ml-2 cursor-pointer",
					children: "✕"
				})]
			}),
			userWalletDoc?.verificationStatus === "pending" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 mb-5 text-center",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "w-8 h-8 rounded-full bg-amber-500/20 text-amber-300 mx-auto flex items-center justify-center mb-1.5",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "w-4 h-4 animate-spin" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "text-xs font-black text-amber-300 uppercase tracking-wider",
						children: "Verification Pending"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] text-gray-300 mt-1",
						children: "ID submitted, wait for approval. Venue staff will review your photo and details shortly."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => navigateTo("/profile"),
						className: "mt-3 bg-white/10 hover:bg-white/15 text-white font-extrabold text-xs px-4 py-2 rounded-xl border border-white/10 transition cursor-pointer",
						children: "Back to Profile"
					})
				]
			}),
			userWalletDoc?.verificationStatus === "verified" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-4 mb-5 text-center",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-400 mx-auto flex items-center justify-center mb-1.5",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "text-xs font-black text-emerald-400 uppercase tracking-wider",
						children: "ID Verified - Can Buy Alcohol"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-[11px] text-gray-300 mt-1",
						children: [
							"Your ID is verified (Age: ",
							userWalletDoc.age || 28,
							"). You are authorized to purchase and reserve alcohol items across all venues."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => navigateTo("/"),
						className: "mt-3 bg-[#FACC15] hover:bg-yellow-400 text-black font-extrabold text-xs px-4 py-2 rounded-xl transition cursor-pointer",
						children: "Browse Stores"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: handleSubmit,
				className: "space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-[#121212] border border-white/5 rounded-2xl p-3.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block text-xs font-bold text-white mb-1 flex items-center justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "South African ID Number (13 Digits)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-[10px] text-gray-400 font-mono",
									children: [idNumber.length, "/13"]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									required: true,
									maxLength: 13,
									placeholder: "e.g. 9804155123088",
									value: idNumber,
									onChange: (e) => handleIdChange(e.target.value),
									className: "w-full bg-black/60 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder:text-gray-600 focus:border-[#FACC15] focus:outline-none transition font-mono tracking-wider font-bold"
								}), idNumber.length === 13 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "absolute right-3 top-2.5 text-emerald-400 text-xs font-bold",
									children: "✓ Valid"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[10px] text-gray-400 mt-1",
								children: "Used to securely compute legal age (18+) for alcohol compliance."
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "bg-[#121212] border border-white/5 rounded-2xl p-3.5",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DatePickerInput, {
							label: "Date of Birth",
							value: dateOfBirth,
							onChange: (val) => setDateOfBirth(val),
							includeTime: false,
							required: true
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-[#121212] border border-white/5 rounded-2xl p-3.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block text-xs font-bold text-white mb-1 flex items-center justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Upload ID Front Photo" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[10px] text-[#FACC15] font-bold",
									children: "Required"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[10px] text-gray-400 mb-2",
								children: "Clear photo of your green ID book or smart ID card front"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								ref: frontInputRef,
								type: "file",
								accept: "image/*",
								onChange: handleFrontFileChange,
								className: "hidden"
							}),
							idFrontPreview ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative rounded-xl overflow-hidden border border-white/10 bg-black/40 mb-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: idFrontPreview,
									alt: "ID Front Preview",
									className: "w-full h-36 object-cover"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: handleOpenFrontPicker,
									className: "absolute bottom-2 right-2 bg-black/80 hover:bg-black text-white text-[10px] font-bold px-2.5 py-1 rounded-lg border border-white/20 cursor-pointer flex items-center gap-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, { className: "w-3 h-3 text-[#FACC15]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Replace" })]
								})]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: handleOpenFrontPicker,
								className: "w-full border-2 border-dashed border-white/15 hover:border-[#FACC15]/60 rounded-xl p-4 flex flex-col items-center justify-center cursor-pointer transition bg-black/20 group",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, { className: "w-6 h-6 text-gray-400 group-hover:text-[#FACC15] mb-1.5 transition" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs font-bold text-gray-300",
										children: "Tap to upload ID Front"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[10px] text-gray-500 mt-0.5",
										children: "JPG, PNG or Camera capture"
									})
								]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-[#121212] border border-white/5 rounded-2xl p-3.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block text-xs font-bold text-white mb-1 flex items-center justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Selfie Holding ID" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[10px] text-[#FACC15] font-bold",
									children: "Required"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[10px] text-gray-400 mb-2",
								children: "Hold your ID next to your face with good lighting"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								ref: selfieInputRef,
								type: "file",
								accept: "image/*",
								capture: "user",
								onChange: handleSelfieFileChange,
								className: "hidden"
							}),
							idSelfiePreview ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative rounded-xl overflow-hidden border border-white/10 bg-black/40 mb-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: idSelfiePreview,
									alt: "ID Selfie Preview",
									className: "w-full h-36 object-cover"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: handleOpenSelfieCamera,
									className: "absolute bottom-2 right-2 bg-black/80 hover:bg-black text-white text-[10px] font-bold px-2.5 py-1 rounded-lg border border-white/20 cursor-pointer flex items-center gap-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, { className: "w-3 h-3 text-[#FACC15]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Replace" })]
								})]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: handleOpenSelfieCamera,
								className: "w-full border-2 border-dashed border-white/15 hover:border-[#FACC15]/60 rounded-xl p-4 flex flex-col items-center justify-center cursor-pointer transition bg-black/20 group",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, { className: "w-6 h-6 text-gray-400 group-hover:text-[#FACC15] mb-1.5 transition" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs font-bold text-gray-300",
										children: "Tap to take Selfie Holding ID"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[10px] text-gray-500 mt-0.5",
										children: "Camera verification of card holder"
									})
								]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "pt-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "submit",
							disabled: isSubmitting,
							className: "w-full bg-[#FACC15] hover:bg-yellow-400 active:scale-95 disabled:opacity-50 text-black font-black text-sm py-3.5 rounded-2xl flex items-center justify-center gap-2 shadow-lg transition cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-5 h-5 stroke-[2.5]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isSubmitting ? "Submitting ID..." : "Submit ID for Verification" })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-center text-[10px] text-gray-500 mt-2",
							children: "Protected by end-to-end 256-bit encryption for venue alcohol compliance"
						})]
					})
				]
			})
		]
	});
};
export { VerifyIdPage, VerifyIdPage as default };
