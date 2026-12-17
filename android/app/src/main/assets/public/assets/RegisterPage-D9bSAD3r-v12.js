import { r as __toESM } from "./rolldown-runtime-SbdDWaPq-v12.js";
import { $ as Mail, $t as Briefcase, B as Phone, Bt as CircleCheck, C as ShoppingBag, Ct as Eye, Ft as Clock, Ht as CircleAlert, Xt as Calendar, en as Bike, on as ArrowRight, rt as Lock, u as User, un as require_react, wt as EyeOff, y as Store } from "./vendor-icons-O6RP-fHD-v12.js";
import { An as signInWithEmailAndPassword, Fn as updateProfile, b as confetti_module_default, cn as db, in as auth, jn as signOut, kn as setDoc, n as useApp, sn as createUserWithEmailAndPassword, un as doc } from "./index-B7GAm4hK-v12.js";
import { t as require_jsx_runtime } from "./vendor-react-BIa8ob-y-v12.js";
// src/pages/RegisterPage.tsx
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var RegisterPage = () => {
	const { setCurrentUser, navigateTo, setWelcomeMessage, stores, setSelectedBuyingEvent, pendingCheckoutTarget, setPendingCheckoutTarget, signInWithGoogle, setAuthRegistrationLock } = useApp();
	const [fullName, setFullName] = (0, import_react.useState)("");
	const [phone, setPhone] = (0, import_react.useState)("");
	const [email, setEmail] = (0, import_react.useState)("");
	const [password, setPassword] = (0, import_react.useState)("");
	const [showPassword, setShowPassword] = (0, import_react.useState)(false);
	const [selectedRole, setSelectedRole] = (0, import_react.useState)(null);
	const [assignedStoreId, setAssignedStoreId] = (0, import_react.useState)(stores[0]?.id || "");
	const [shopName, setShopName] = (0, import_react.useState)("");
	const [whatToSell, setWhatToSell] = (0, import_react.useState)("Food");
	const [organisationName, setOrganisationName] = (0, import_react.useState)("");
	const [vehicleType, setVehicleType] = (0, import_react.useState)("Delivery Scooter / Motorbike");
	const [licensePlate, setLicensePlate] = (0, import_react.useState)("");
	const [driverLicenseNumber, setDriverLicenseNumber] = (0, import_react.useState)("");
	const [isSubmitting, setIsSubmitting] = (0, import_react.useState)(false);
	const [isGoogleLoading, setIsGoogleLoading] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)(null);
	const [toastMessage, setToastMessage] = (0, import_react.useState)(null);
	const [isPendingApprovalView, setIsPendingApprovalView] = (0, import_react.useState)(false);
	const showToast = (msg) => {
		setToastMessage(msg);
	};
	(0, import_react.useEffect)(() => {
		if (!toastMessage) return;
		const timer = setTimeout(() => setToastMessage(null), 3200);
		return () => clearTimeout(timer);
	}, [toastMessage]);
	(0, import_react.useEffect)(() => {
		if (stores.length > 0 && !assignedStoreId) setAssignedStoreId(stores[0].id);
	}, [stores, assignedStoreId]);
	const handlePhoneChange = (e) => {
		let val = e.target.value.replace(/[^\d\s+]/g, "");
		setPhone(val);
	};
	const cleanNameVal = fullName.trim();
	const cleanEmailVal = email.trim().toLowerCase();
	const cleanPhoneDigits = phone.replace(/\D/g, "");
	const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmailVal);
	const isRoleFieldsComplete = (() => {
		if (!selectedRole) return false;
		if (selectedRole === "Shop Worker") return Boolean(assignedStoreId.trim());
		if (selectedRole === "Seller") return shopName.trim().length >= 2 && Boolean(whatToSell);
		if (selectedRole === "Event Organiser") return organisationName.trim().length >= 2;
		if (selectedRole === "Driver") return Boolean(vehicleType) && licensePlate.trim().length >= 3 && driverLicenseNumber.trim().length >= 5;
		return true;
	})();
	const isFormComplete = Boolean(cleanNameVal.length >= 2 && cleanPhoneDigits.length >= 9 && emailValid && password.length >= 6 && Boolean(selectedRole) && isRoleFieldsComplete);
	const handleSubmit = async (e) => {
		e.preventDefault();
		setError(null);
		const cleanName = fullName.trim();
		const cleanEmail = email.trim().toLowerCase();
		const cleanPhone = phone.trim();
		const phoneDigits = cleanPhone.replace(/\D/g, "");
		if (!cleanName || cleanName.length < 2) {
			setError("Please enter your Full Name (at least 2 characters).");
			return;
		}
		if (!cleanPhone || phoneDigits.length < 9) {
			setError("Please enter a valid Phone Number (at least 9 digits).");
			return;
		}
		if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
			setError("Please enter a valid Real Email Address.");
			return;
		}
		if (!password || password.length < 6) {
			setError("Password must be at least 6 characters.");
			return;
		}
		if (!selectedRole) {
			showToast("Please choose your role first");
			setError("Please choose your role first.");
			return;
		}
		if (selectedRole === "Shop Worker") {
			if (!assignedStoreId.trim()) {
				setError("Please select which Shop you work for.");
				return;
			}
		} else if (selectedRole === "Seller") {
			if (shopName.trim().length < 2) {
				setError("Please enter your Shop Name (at least 2 characters).");
				return;
			}
		} else if (selectedRole === "Event Organiser") {
			if (organisationName.trim().length < 2) {
				setError("Please enter your Organisation Name (at least 2 characters).");
				return;
			}
		} else if (selectedRole === "Driver") {
			if (licensePlate.trim().length < 3 || driverLicenseNumber.trim().length < 5) {
				setError("Please enter a valid Vehicle License Plate and Driver's License Number.");
				return;
			}
		}
		setIsSubmitting(true);
		setAuthRegistrationLock(true);
		try {
			let user = auth.currentUser;
			try {
				user = (await createUserWithEmailAndPassword(auth, cleanEmail, password)).user;
			} catch (authErr) {
				if (authErr?.code === "auth/email-already-in-use") try {
					user = (await signInWithEmailAndPassword(auth, cleanEmail, password)).user;
				} catch (signInErr) {
					const sCode = signInErr?.code || "";
					if (sCode === "auth/invalid-credential" || sCode === "auth/wrong-password") throw new Error(`An account for ${cleanEmail} already exists. Tap "Log In" at the top right with your existing password, use "Continue with Google", or reset your password.`);
					throw signInErr;
				}
				else throw authErr;
			}
			if (!user) throw new Error("Could not create your session. Please try again.");
			try {
				await updateProfile(user, { displayName: cleanName });
			} catch (e) {}
			const uid = user.uid;
			const targetStoreObj = stores.find((s) => s.id === assignedStoreId);
			const isCustomer = selectedRole === "Customer";
			const userProfile = {
				id: uid,
				name: cleanName,
				fullName: cleanName,
				email: cleanEmail,
				phone: cleanPhone,
				role: selectedRole,
				status: isCustomer ? "active" : "pending",
				isApproved: isCustomer,
				createdAt: (/* @__PURE__ */ new Date()).toISOString(),
				walletBalance: 0,
				isRegistered: true,
				emailVerified: Boolean(user.emailVerified),
				...selectedRole === "Shop Worker" && {
					assignedStoreId,
					assignedStoreName: targetStoreObj?.name || "Assigned Shop"
				},
				...selectedRole === "Seller" && {
					shopName: shopName.trim(),
					whatToSell
				},
				...selectedRole === "Event Organiser" && { organisationName: organisationName.trim() },
				...selectedRole === "Driver" && {
					vehicleType,
					licensePlate: licensePlate.trim().toUpperCase(),
					driverLicenseNumber: driverLicenseNumber.trim().toUpperCase()
				}
			};
			try {
				await setDoc(doc(db, "users", uid), userProfile, { merge: true });
				if (isCustomer) await setDoc(doc(db, "wallets", uid), {
					userId: uid,
					balance: 0,
					createdAt: (/* @__PURE__ */ new Date()).toISOString()
				}, { merge: true });
			} catch (dbErr) {
				console.warn("Firestore write notice:", dbErr);
			}
			try {
				const existingRaw = localStorage.getItem("ub_registered_users");
				const filtered = (existingRaw ? JSON.parse(existingRaw) : []).filter((u) => u.email?.toLowerCase() !== cleanEmail);
				filtered.push(userProfile);
				localStorage.setItem("ub_registered_users", JSON.stringify(filtered));
			} catch (e) {}
			if (isCustomer) {
				setCurrentUser(userProfile);
				localStorage.setItem("wallet_balance", "0");
				localStorage.setItem(`ub_wallet_balance_${cleanEmail}`, "0");
				localStorage.setItem("ub_user_profile", JSON.stringify(userProfile));
				localStorage.setItem("ub_has_registered", "true");
				setWelcomeMessage(`Welcome ${cleanName}! Your account is now active.`);
				try {
					confetti_module_default({
						particleCount: 90,
						spread: 70,
						origin: { y: .6 }
					});
				} catch (e) {}
				if (pendingCheckoutTarget) {
					const target = pendingCheckoutTarget;
					setPendingCheckoutTarget(null);
					if (target.type === "ticket" && target.data) {
						setSelectedBuyingEvent(target.data);
						navigateTo("/");
						return;
					}
					if (target.type === "cart") {
						navigateTo("/food-drinks");
						return;
					}
					if (target.type === "topup") {
						navigateTo("/top-up");
						return;
					}
				}
				navigateTo("/");
			} else {
				await signOut(auth);
				localStorage.removeItem("ub_admin_session");
				localStorage.removeItem("ub_user_profile");
				localStorage.removeItem("ub_has_registered");
				setIsPendingApprovalView(true);
			}
		} catch (err) {
			console.error("Registration failed:", err);
			const code = err?.code || "";
			const msgLower = String(err?.message || "").toLowerCase();
			if (code === "auth/too-many-requests" || msgLower.includes("rate limit") || msgLower.includes("too many")) setError("Email rate limit exceeded: Supabase’s built-in emailer allows only ~2–3 signup emails per hour. Please wait a little while or ask the admin to turn off \"Confirm email\" / add custom SMTP in Supabase Authentication settings.");
			else if (code === "auth/invalid-credential" || code === "auth/wrong-password") setError(`An account for ${cleanEmail} already exists with different credentials. Tap "Log In" above or reset your password.`);
			else if (code === "auth/email-already-in-use") setError(`An account for ${cleanEmail} already exists. Please tap "Log In" above.`);
			else if (code === "auth/weak-password") setError("Password is too weak. Please choose at least 6 characters.");
			else if (code === "auth/invalid-email") setError("Please enter a valid email address.");
			else if (code === "auth/network-request-failed") setError("Network error. Please check your internet connection and try again.");
			else setError(err?.message || "Registration failed. Please check your details.");
		} finally {
			setAuthRegistrationLock(false);
			setIsSubmitting(false);
		}
	};
	const ROLE_DISPLAY_NAMES = {
		Customer: "Customer",
		"Event Organiser": "Event Organiser",
		Seller: "Seller / Vendor",
		Driver: "Driver (Order Delivery)",
		"Shop Worker": "Shop Worker"
	};
	const handleGoogleSignUp = async () => {
		setError(null);
		if (!selectedRole) {
			showToast("Please choose your role first");
			return;
		}
		if (selectedRole !== "Customer") {
			showToast("Only Customers can log in with Google. Please complete the form above for approval.");
			return;
		}
		if (isGoogleLoading || isSubmitting) return;
		setIsGoogleLoading(true);
		try {
			const res = await signInWithGoogle({ role: "Customer" });
			if (!res.success) setError(res.error || "Google sign-in cancelled.");
		} catch (err) {
			setError(err?.message || "Google sign-in failed. Please try again.");
		} finally {
			setIsGoogleLoading(false);
		}
	};
	if (isPendingApprovalView) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "min-h-[85vh] flex flex-col justify-center px-4 py-8 max-w-md mx-auto text-white animate-in fade-in duration-200",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bg-[#181818] border border-white/10 rounded-3xl p-6 shadow-2xl space-y-5 text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "w-16 h-16 rounded-3xl bg-yellow-400/20 text-[#FACC15] flex items-center justify-center mx-auto border border-[#FACC15]/40 shadow-lg",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "w-8 h-8 animate-pulse" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-[11px] font-black uppercase text-[#FACC15] bg-[#FACC15]/10 px-3 py-1 rounded-full border border-[#FACC15]/20",
							children: ["Role: ", selectedRole]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-lg font-black text-white tracking-tight leading-snug pt-2",
							children: "Your account is pending approval."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-gray-300 leading-relaxed max-w-xs mx-auto",
							children: "Our team will review your application. You will get an SMS / notification when approved."
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-black/60 p-3.5 rounded-2xl border border-white/5 text-left space-y-1.5 text-xs text-gray-300",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "font-bold text-white flex items-center gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 text-emerald-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Application Details Logged:" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-gray-400 text-[11px]",
							children: ["Name: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
								className: "text-white",
								children: fullName
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-gray-400 text-[11px]",
							children: ["Email: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
								className: "text-white",
								children: email
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-gray-400 text-[11px]",
							children: ["Phone: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
								className: "text-white",
								children: phone
							})]
						}),
						selectedRole === "Shop Worker" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-gray-400 text-[11px]",
							children: ["Workplace Shop: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
								className: "text-[#FACC15]",
								children: stores.find((s) => s.id === assignedStoreId)?.name || "Store"
							})]
						}),
						selectedRole === "Seller" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-gray-400 text-[11px]",
							children: [
								"Shop Name: ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
									className: "text-[#FACC15]",
									children: shopName
								}),
								" (",
								whatToSell,
								")"
							]
						}),
						selectedRole === "Event Organiser" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-gray-400 text-[11px]",
							children: ["Organisation: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
								className: "text-[#FACC15]",
								children: organisationName
							})]
						}),
						selectedRole === "Driver" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-gray-400 text-[11px]",
							children: [
								"Vehicle: ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
									className: "text-[#FACC15]",
									children: vehicleType
								}),
								" (",
								licensePlate,
								")"
							]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2 pt-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => navigateTo("/"),
						className: "w-full py-3.5 bg-[#FACC15] hover:bg-yellow-400 text-black font-black text-xs rounded-2xl shadow-xl transition cursor-pointer flex items-center justify-center gap-2 active:scale-95",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Browse Discovery as Guest" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "w-4 h-4 stroke-[3]" })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => {
							setIsPendingApprovalView(false);
							setSelectedRole("Customer");
						},
						className: "text-xs text-gray-400 hover:text-white underline pt-1 block mx-auto cursor-pointer",
						children: "Register a different account"
					})]
				})
			]
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-[#0A0A0A] text-white flex flex-col justify-center px-4 py-8 max-w-md mx-auto",
		children: [
			toastMessage && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				role: "alert",
				className: "fixed top-16 left-1/2 -translate-x-1/2 z-50 w-[90%] max-w-sm bg-[#161616] border border-[#FACC15] text-[#FACC15] px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-2.5 text-xs font-black animate-in fade-in slide-in-from-top-2 duration-150",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "w-4 h-4 shrink-0 text-[#FACC15]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: toastMessage })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "text-center mb-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => navigateTo("/"),
						className: "w-14 h-14 rounded-2xl bg-[#FACC15] text-black flex items-center justify-center font-black text-xl mx-auto shadow-xl mb-2.5 active:scale-95 transition cursor-pointer",
						title: "Back to Discovery",
						children: "UB"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "text-xl font-black tracking-tight text-white uppercase",
						children: "Universal Band Mall"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-gray-400 mt-0.5",
						children: "Discovery, Ticketing & Marketplace for South Africa"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-[#161616] border border-white/10 rounded-3xl p-5 shadow-2xl space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between pb-3 border-b border-white/10",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-sm font-black text-white uppercase tracking-wide",
							children: "Create an Account"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] text-gray-400",
							children: "Pick your role to get access in seconds"
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => navigateTo("/login"),
							className: "text-xs text-[#FACC15] font-black hover:underline cursor-pointer",
							children: "Log In ➔"
						})]
					}),
					error && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-3 bg-rose-950/80 border border-rose-500/40 text-rose-200 text-xs rounded-2xl flex items-start gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "w-4 h-4 shrink-0 text-rose-400 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: error })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: handleSubmit,
						className: "space-y-3.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block text-xs font-bold text-gray-300 mb-1 flex items-center gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(User, { className: "w-3.5 h-3.5 text-gray-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Full Name *" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								required: true,
								value: fullName,
								onChange: (e) => setFullName(e.target.value),
								placeholder: "e.g. Tetelo Phokwane",
								className: "w-full bg-black/60 border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white font-bold focus:outline-none focus:border-[#FACC15]"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block text-xs font-bold text-gray-300 mb-1 flex items-center gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Phone, { className: "w-3.5 h-3.5 text-gray-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Phone Number *" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "absolute left-3 top-2.5 text-xs font-black text-[#FACC15]",
									children: "🇿🇦 +27"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "tel",
									required: true,
									value: phone,
									onChange: handlePhoneChange,
									placeholder: "082 123 4567",
									className: "w-full bg-black/60 border border-white/15 rounded-xl pl-16 pr-3.5 py-2.5 text-xs text-white font-bold focus:outline-none focus:border-[#FACC15]"
								})]
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block text-xs font-bold text-gray-300 mb-1 flex items-center gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, { className: "w-3.5 h-3.5 text-gray-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Email Address *" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "email",
								required: true,
								value: email,
								onChange: (e) => setEmail(e.target.value),
								placeholder: "e.g. admin@universalband.co.za",
								className: "w-full bg-black/60 border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white font-bold focus:outline-none focus:border-[#FACC15]"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block text-xs font-bold text-gray-300 mb-1 flex items-center gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "w-3.5 h-3.5 text-gray-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Password (Min 6 characters) *" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: showPassword ? "text" : "password",
									required: true,
									value: password,
									onChange: (e) => setPassword(e.target.value),
									placeholder: "••••••••",
									className: "w-full bg-black/60 border border-white/15 rounded-xl px-3.5 pr-10 py-2.5 text-xs text-white font-bold focus:outline-none focus:border-[#FACC15]"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setShowPassword(!showPassword),
									className: "absolute right-3 top-2.5 text-gray-400 hover:text-white",
									"aria-label": "Toggle password visibility",
									children: showPassword ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, { className: "w-4 h-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "w-4 h-4" })
								})]
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "pt-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "block text-xs font-black text-[#FACC15] uppercase tracking-wide mb-2",
									children: "What are you registering as? *"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "grid grid-cols-1 gap-2",
									children: [
										{
											role: "Customer",
											label: "a) Customer",
											desc: "Buy event tickets, food & merchandise (Instant access)",
											icon: ShoppingBag
										},
										{
											role: "Event Organiser",
											label: "b) Event Organiser",
											desc: "Create events, sell tickets & scan passes at gates",
											icon: Calendar
										},
										{
											role: "Seller",
											label: "c) Seller / Vendor",
											desc: "Manage your shop, list products & fulfill orders",
											icon: Store
										},
										{
											role: "Driver",
											label: "d) Driver (Order Delivery)",
											desc: "Deliver store food, drinks & merchandise orders to customers",
											icon: Bike
										},
										{
											role: "Shop Worker",
											label: "e) Shop Worker",
											desc: "Works inside an approved shop to prepare orders",
											icon: Briefcase
										}
									].map((option) => {
										const Icon = option.icon;
										const isSelected = selectedRole === option.role;
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => setSelectedRole(option.role),
											className: `w-full p-3 rounded-2xl border transition text-left flex items-center gap-3 cursor-pointer ${isSelected ? "bg-[#FACC15]/15 border-[#FACC15] text-white shadow-md" : "bg-black/40 border-white/10 text-gray-300 hover:bg-black/70"}`,
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: `w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${isSelected ? "bg-[#FACC15] text-black font-black" : "bg-white/5 text-gray-400"}`,
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "w-4 h-4" })
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex-1 min-w-0",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-xs font-black block tracking-tight",
														children: option.label
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-[10px] text-gray-400 block truncate",
														children: option.desc
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: `w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${isSelected ? "border-[#FACC15] bg-[#FACC15]" : "border-white/30"}`,
													children: isSelected && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "w-1.5 h-1.5 rounded-full bg-black" })
												})
											]
										}, option.role);
									})
								})]
							}),
							selectedRole === "Shop Worker" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-3.5 bg-black/70 border border-emerald-500/30 rounded-2xl space-y-2 animate-in fade-in",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block text-xs font-bold text-emerald-400",
										children: "Which Shop do you work for? *"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
										value: assignedStoreId,
										onChange: (e) => setAssignedStoreId(e.target.value),
										className: "w-full bg-[#181818] border border-white/20 rounded-xl px-3 py-2.5 text-xs text-white font-bold focus:outline-none focus:border-[#FACC15]",
										children: stores.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
											value: s.id,
											className: "bg-black text-white",
											children: [
												s.name,
												" (",
												s.location || "Limpopo",
												")"
											]
										}, s.id))
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[10px] text-gray-400",
										children: "You will only have access to this shop's order queue once approved."
									})
								]
							}),
							selectedRole === "Seller" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-3.5 bg-black/70 border border-yellow-500/30 rounded-2xl space-y-3 animate-in fade-in",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "block text-xs font-bold text-yellow-300 mb-1",
									children: "Shop Name *"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									required: true,
									value: shopName,
									onChange: (e) => setShopName(e.target.value),
									placeholder: "e.g. Marbi Grill Masters",
									className: "w-full bg-[#181818] border border-white/20 rounded-xl px-3 py-2 text-xs text-white font-bold focus:outline-none focus:border-[#FACC15]"
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "block text-xs font-bold text-yellow-300 mb-1",
									children: "What do you sell? *"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "grid grid-cols-2 gap-1.5",
									children: [
										"Food",
										"Drinks",
										"Both",
										"Merch & Fashion"
									].map((opt) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setWhatToSell(opt),
										className: `py-1.5 px-2 rounded-xl text-[11px] font-black border transition cursor-pointer ${whatToSell === opt ? "bg-[#FACC15] text-black border-[#FACC15]" : "bg-black/50 text-gray-300 border-white/10 hover:bg-black/80"}`,
										children: opt
									}, opt))
								})] })]
							}),
							selectedRole === "Event Organiser" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-3.5 bg-black/70 border border-purple-500/30 rounded-2xl space-y-2 animate-in fade-in",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block text-xs font-bold text-purple-300",
										children: "Organisation Name *"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										required: true,
										value: organisationName,
										onChange: (e) => setOrganisationName(e.target.value),
										placeholder: "e.g. Limpopo Summer Fest Promotions",
										className: "w-full bg-[#181818] border border-white/20 rounded-xl px-3 py-2 text-xs text-white font-bold focus:outline-none focus:border-[#FACC15]"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[10px] text-gray-400",
										children: "Your organisation profile will be displayed on ticket checkout and passes."
									})
								]
							}),
							selectedRole === "Driver" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-3.5 bg-black/70 border border-blue-500/30 rounded-2xl space-y-3 animate-in fade-in",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "block text-xs font-bold text-blue-300 mb-1",
											children: "Delivery Vehicle Type *"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
											value: vehicleType,
											onChange: (e) => setVehicleType(e.target.value),
											className: "w-full bg-[#181818] border border-white/20 rounded-xl px-3 py-2 text-xs text-white font-bold focus:outline-none focus:border-[#FACC15]",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "Delivery Scooter / Motorbike",
													children: "Delivery Scooter / Motorbike"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "Delivery Car / Hatchback",
													children: "Delivery Car / Hatchback"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "Delivery Bakkie / Van",
													children: "Delivery Bakkie / Van"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "Delivery Bicycle",
													children: "Delivery Bicycle"
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[10px] text-gray-400 mt-1",
											children: "Used exclusively for delivering customer orders from stores, kitchens, and bars."
										})
									] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block text-xs font-bold text-blue-300 mb-1",
										children: "Vehicle License Plate *"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										required: true,
										value: licensePlate,
										onChange: (e) => setLicensePlate(e.target.value),
										placeholder: "e.g. DH 84 LP GP",
										className: "w-full bg-[#181818] border border-white/20 rounded-xl px-3 py-2 text-xs text-white font-bold uppercase focus:outline-none focus:border-[#FACC15]"
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block text-xs font-bold text-blue-300 mb-1",
										children: "Courier Driver's License Number *"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										required: true,
										value: driverLicenseNumber,
										onChange: (e) => setDriverLicenseNumber(e.target.value),
										placeholder: "e.g. 9501015800088A",
										className: "w-full bg-[#181818] border border-white/20 rounded-xl px-3 py-2 text-xs text-white font-bold uppercase focus:outline-none focus:border-[#FACC15]"
									})] })
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "submit",
								disabled: isSubmitting || isGoogleLoading || !isFormComplete,
								className: `w-full py-3.5 font-black text-xs rounded-2xl shadow-xl transition flex items-center justify-center gap-2 mt-4 ${!isFormComplete ? "bg-zinc-800 text-gray-500 border border-zinc-700 cursor-not-allowed opacity-60" : "bg-[#FACC15] hover:bg-yellow-400 active:scale-[0.99] text-black cursor-pointer disabled:opacity-50"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isSubmitting ? "Creating Account..." : !isFormComplete ? "Complete All Fields to Register" : selectedRole === "Customer" ? "Register & Start Shopping" : "Submit Application for Approval" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "w-4 h-4 stroke-[3]" })]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3 pt-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "flex-1 h-px bg-white/10" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[10px] uppercase font-black tracking-widest text-gray-500",
								children: "OR"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "flex-1 h-px bg-white/10" })
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "bg-black p-1 rounded-2xl border border-white/10",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								"aria-disabled": selectedRole !== "Customer",
								onClick: handleGoogleSignUp,
								className: selectedRole === "Customer" ? "w-full py-3.5 px-4 bg-[#FACC15] hover:bg-yellow-400 active:scale-[0.99] text-black font-black text-xs rounded-xl shadow-xl transition cursor-pointer flex items-center justify-center gap-2.5" : "w-full py-3.5 px-4 bg-white/10 text-gray-400 font-black text-xs rounded-xl border border-white/10 opacity-55 cursor-not-allowed flex items-center justify-center gap-2.5 transition",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "w-5 h-5 rounded-full bg-white flex items-center justify-center shrink-0 shadow-sm",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
										className: "w-3.5 h-3.5",
										viewBox: "0 0 24 24",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
												fill: "#4285F4",
												d: "M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
												fill: "#34A853",
												d: "M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
												fill: "#FBBC05",
												d: "M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
												fill: "#EA4335",
												d: "M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
											})
										]
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isGoogleLoading ? "Signing in with Google..." : selectedRole === "Customer" ? "Continue with Google as Customer" : selectedRole ? "Google Sign-In is for Customers only" : "Select a role to continue with Google" })]
							})
						}), selectedRole && selectedRole !== "Customer" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-[10px] text-center text-gray-400",
							children: [ROLE_DISPLAY_NAMES[selectedRole], " accounts must register via the form above so admin can review your details."]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "pt-2 text-center",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => navigateTo("/"),
							className: "text-xs text-gray-400 hover:text-white transition cursor-pointer underline font-medium",
							children: "Continue browsing Discovery as Guest"
						})
					})
				]
			})
		]
	});
};
export { RegisterPage, RegisterPage as default };
