import { r as __toESM } from "./rolldown-runtime-SbdDWaPq-v12.js";
import { At as Copy, Bt as CircleCheck, M as Save, P as RefreshCw, T as ShieldCheck, _t as Globe, m as TriangleAlert, ot as Link, qt as Check, rt as Lock, sn as ArrowLeft, un as require_react, ut as KeyRound } from "./vendor-icons-O6RP-fHD-v12.js";
import { At as DEFAULT_SUPABASE_FUNCTIONS_ORIGIN, Ft as safeApiFetch, It as setCachedBackendUrl, Mt as getActiveBackendOrigin, Nn as supabase, Nt as isSafeHttpsPaymentUrl, Pt as isValidPublicBackendUrl, cn as db, jt as buildSupabaseFunctionHeaders, kn as setDoc, mn as getDoc, n as useApp, pn as getAdminSessionToken, un as doc } from "./index-B7GAm4hK-v12.js";
import { t as require_jsx_runtime } from "./vendor-react-BIa8ob-y-v12.js";
// src/pages/AdminPayAtSettingsPage.tsx
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var isPayAtGoUrl = (url) => {
	const clean = url.trim().toLowerCase();
	return clean.includes("payat.io/qr") || clean.includes("go.payat.co.za");
};
var DEFAULT_SUPABASE_WEBHOOK_URL = "https://oezdxdrzlthjjsxpcrrc.supabase.co/functions/v1/super-responder";
var AdminPayAtSettingsPage = () => {
	const { navigateTo } = useApp();
	const [merchantId, setMerchantId] = (0, import_react.useState)("951424");
	const [terminalId, setTerminalId] = (0, import_react.useState)("TERM-001");
	const [apiUrl, setApiUrl] = (0, import_react.useState)("");
	const [tokenUrl, setTokenUrl] = (0, import_react.useState)("");
	const [scope, setScope] = (0, import_react.useState)("");
	const [webhookUrlInput, setWebhookUrlInput] = (0, import_react.useState)(DEFAULT_SUPABASE_WEBHOOK_URL);
	const [backendUrl, setBackendUrl] = (0, import_react.useState)("");
	const [mode, setMode] = (0, import_react.useState)("live");
	const [loading, setLoading] = (0, import_react.useState)(false);
	const [saving, setSaving] = (0, import_react.useState)(false);
	const [testingBackend, setTestingBackend] = (0, import_react.useState)(false);
	const [testingNetworks, setTestingNetworks] = (0, import_react.useState)(false);
	const [testingCheckout, setTestingCheckout] = (0, import_react.useState)(false);
	const [testCheckoutLink, setTestCheckoutLink] = (0, import_react.useState)(null);
	const [networks, setNetworks] = (0, import_react.useState)(null);
	const [diagnostics, setDiagnostics] = (0, import_react.useState)(null);
	const [copiedKey, setCopiedKey] = (0, import_react.useState)(null);
	const [successMsg, setSuccessMsg] = (0, import_react.useState)(null);
	const [errorMsg, setErrorMsg] = (0, import_react.useState)(null);
	const getAuthHeaders = async () => {
		try {
			const { data } = await supabase.auth.getSession();
			const token = data?.session?.access_token;
			if (token) return { Authorization: `Bearer ${token}` };
		} catch {}
		const adminToken = getAdminSessionToken();
		if (adminToken) return { Authorization: `Bearer ${adminToken}` };
		return {};
	};
	const loadDiagnostics = async (targetMode) => {
		try {
			const headers = await getAuthHeaders();
			const res = await safeApiFetch(`/api/payat/diagnostics?mode=${targetMode}`, { headers });
			const data = await res.json().catch(() => null);
			if (res.ok && data?.success) setDiagnostics(data);
			else if (data?.error) setDiagnostics({
				environment: targetMode === "sandbox" ? "staging" : "production",
				baseUrl: targetMode === "sandbox" ? "https://e-api.staging-payat-labs.io" : "https://e-api.payat-labs.io",
				oauthOk: false,
				oauthErrorCode: `HTTP_${res.status}`,
				oauthError: String(data.error)
			});
		} catch {}
	};
	(0, import_react.useEffect)(() => {
		let active = true;
		const loadSettings = async () => {
			setLoading(true);
			try {
				const snap = await getDoc(doc(db, "app_settings", "payat_public"));
				const legacySnap = !snap.exists() ? await getDoc(doc(db, "admin_config", "payat")) : null;
				if (!active) return;
				let resolvedMode = "live";
				const data = snap.exists() ? snap.data() : legacySnap?.exists() ? legacySnap.data() : null;
				if (data) {
					const rawMerchant = String(data?.merchantId || "").trim();
					const loadedMerchant = !rawMerchant || rawMerchant === "11700_951424" ? "951424" : rawMerchant;
					const rawTerm = String(data?.terminalId || "TERM-001").trim();
					const loadedTerm = !rawTerm || rawTerm === loadedMerchant || rawTerm === "11700_951424" || rawTerm === "951424" ? "TERM-001" : rawTerm;
					setMerchantId(loadedMerchant);
					setTerminalId(loadedTerm);
					const loadedApiUrl = String(data?.apiUrl || "").trim();
					setApiUrl(isPayAtGoUrl(loadedApiUrl) ? "" : loadedApiUrl);
					const loadedTokenUrl = String(data?.tokenUrl || "").trim();
					setTokenUrl(isPayAtGoUrl(loadedTokenUrl) ? "" : loadedTokenUrl);
					setScope(String(data?.scope || "").trim());
					const loadedWebhookUrl = String(data?.webhookUrl || "").trim();
					setWebhookUrlInput(loadedWebhookUrl || DEFAULT_SUPABASE_WEBHOOK_URL);
					const loadedBackendUrl = String(data?.backendUrl || "").trim();
					setBackendUrl(loadedBackendUrl);
					if (loadedBackendUrl) setCachedBackendUrl(loadedBackendUrl);
					resolvedMode = data?.mode === "sandbox" ? "sandbox" : "live";
					setMode(resolvedMode);
				}
				await loadDiagnostics(resolvedMode);
			} catch (err) {
				if (!active) return;
				setDiagnostics({
					environment: mode === "sandbox" ? "staging" : "production",
					baseUrl: mode === "sandbox" ? "https://e-api.staging-payat-labs.io" : "https://e-api.payat-labs.io",
					oauthOk: false,
					oauthErrorCode: "LOAD_ERROR",
					oauthError: err?.message || "Could not load Pay@ diagnostics from server."
				});
			} finally {
				if (active) setLoading(false);
			}
		};
		loadSettings();
		return () => {
			active = false;
		};
	}, []);
	const handleModeSwitch = (nextMode) => {
		setMode(nextMode);
		setNetworks(null);
		setTestCheckoutLink(null);
		setErrorMsg(null);
		setSuccessMsg(null);
		loadDiagnostics(nextMode);
	};
	const handleCopy = (label, value) => {
		navigator.clipboard?.writeText(value);
		setCopiedKey(label);
		setTimeout(() => setCopiedKey(null), 2e3);
	};
	const handleSave = async (e) => {
		e.preventDefault();
		setSaving(true);
		setSuccessMsg(null);
		setErrorMsg(null);
		const trimmedApiUrl = apiUrl.trim().replace(/\/+$/, "");
		if (trimmedApiUrl && isPayAtGoUrl(trimmedApiUrl)) {
			setSaving(false);
			setErrorMsg("Pay@Go URLs (payat.io/qr) are not supported. Leave blank to use Pay@ E-Pay official servers.");
			return;
		}
		const trimmedTokenUrl = tokenUrl.trim().replace(/\/+$/, "");
		if (trimmedTokenUrl && (!/^https:\/\/.+/i.test(trimmedTokenUrl) || isPayAtGoUrl(trimmedTokenUrl))) {
			setSaving(false);
			setErrorMsg("Token url must start with https:// (or leave blank to use <Base url>/oauth/v1/token).");
			return;
		}
		const trimmedScope = scope.trim();
		const trimmedWebhookUrl = (webhookUrlInput.trim() || DEFAULT_SUPABASE_WEBHOOK_URL).replace(/\/+$/, "");
		if (trimmedWebhookUrl && !/^https:\/\/.+/i.test(trimmedWebhookUrl)) {
			setSaving(false);
			setErrorMsg("Webhook url must start with https://.");
			return;
		}
		const trimmedBackendUrl = backendUrl.trim().replace(/\/+$/, "");
		if (trimmedBackendUrl && !isValidPublicBackendUrl(trimmedBackendUrl)) {
			setSaving(false);
			setErrorMsg("Public Backend Server URL must start with https:// and cannot be localhost.");
			return;
		}
		try {
			const rawMerchant = merchantId.trim();
			const cleanMerchantId = !rawMerchant || rawMerchant === "11700_951424" ? "951424" : rawMerchant;
			const rawTerminal = terminalId.trim();
			const cleanTerminalId = !rawTerminal || rawTerminal === cleanMerchantId || rawTerminal === "11700_951424" || rawTerminal === "951424" ? "TERM-001" : rawTerminal;
			await setDoc(doc(db, "app_settings", "payat_public"), {
				merchantId: cleanMerchantId,
				terminalId: cleanTerminalId,
				apiUrl: trimmedApiUrl,
				tokenUrl: trimmedTokenUrl,
				scope: trimmedScope,
				webhookUrl: trimmedWebhookUrl,
				encoding: "hex",
				backendUrl: trimmedBackendUrl,
				checkoutUrl: "",
				mode,
				updatedAt: (/* @__PURE__ */ new Date()).toISOString()
			}, { merge: true });
			setApiUrl(trimmedApiUrl);
			setTokenUrl(trimmedTokenUrl);
			setScope(trimmedScope);
			setWebhookUrlInput(trimmedWebhookUrl);
			setBackendUrl(trimmedBackendUrl);
			setCachedBackendUrl(trimmedBackendUrl);
			setTerminalId(cleanTerminalId);
			setSuccessMsg("Pay@ Gateway settings saved successfully!");
			await loadDiagnostics(mode);
			setTimeout(() => setSuccessMsg(null), 3e3);
		} catch (err) {
			setErrorMsg(err?.message || "Failed to save Pay@ Gateway settings.");
		} finally {
			setSaving(false);
		}
	};
	const handleTestBackendHealth = async () => {
		setTestingBackend(true);
		setErrorMsg(null);
		setSuccessMsg(null);
		try {
			const candidate = backendUrl.trim().replace(/\/+$/, "") || getActiveBackendOrigin();
			if (!isValidPublicBackendUrl(candidate)) {
				setErrorMsg("Enter a valid public HTTPS backend URL (without localhost or embedded credentials).");
				return;
			}
			const targetHealthUrl = `${candidate}/api/health`;
			const res = await fetch(targetHealthUrl, {
				method: "GET",
				headers: buildSupabaseFunctionHeaders(targetHealthUrl)
			});
			const text = await res.text().catch(() => "");
			let json = null;
			try {
				json = text ? JSON.parse(text) : null;
			} catch {}
			if (!res.ok || !json?.ok) {
				if (res.status === 404 && candidate.includes("supabase.co/functions/v1/")) setErrorMsg(`Supabase Edge Function (${candidate}) returned 404 — run "supabase functions deploy payat-api" in your project folder first.`);
				else if (text.trim().startsWith("<!")) setErrorMsg(`Backend URL (${candidate}) returned HTML/login redirect instead of JSON API. Use the Supabase Edge Function URL (${DEFAULT_SUPABASE_FUNCTIONS_ORIGIN}) and deploy payat-api.`);
				else setErrorMsg(`Backend check returned HTTP ${res.status} from ${candidate}`);
				return;
			}
			setCachedBackendUrl(candidate);
			setSuccessMsg(`Backend reachable! (${candidate}${json?.hasFixieProxy ? " • Fixie Static IP active" : ""})`);
		} catch (err) {
			setErrorMsg(err?.message || "Could not reach the Backend URL.");
		} finally {
			setTestingBackend(false);
		}
	};
	const handleTestNetworks = async () => {
		setTestingNetworks(true);
		setErrorMsg(null);
		setSuccessMsg(null);
		try {
			await loadDiagnostics(mode);
			const headers = await getAuthHeaders();
			const res = await safeApiFetch(`/api/payat/networks?mode=${mode}`, { headers });
			const data = await res.json().catch(() => ({}));
			if (!res.ok || !data?.success) {
				setNetworks(null);
				setErrorMsg(data?.error || "Could not connect to Pay@ E-Pay API.");
				return;
			}
			const list = Array.isArray(data.networks) ? data.networks.map((n) => String(n?.name || "")).filter(Boolean) : [];
			setNetworks(list);
			setSuccessMsg(`Connected to Pay@ E-Pay (${mode === "sandbox" ? "Staging" : "Production"})! ${list.length} network(s) enabled.`);
		} catch (err) {
			setErrorMsg(err?.message || "Failed to test Pay@ E-Pay connection.");
		} finally {
			setTestingNetworks(false);
		}
	};
	const handleTestCreatePaymentLink = async () => {
		setTestingCheckout(true);
		setErrorMsg(null);
		setSuccessMsg(null);
		setTestCheckoutLink(null);
		try {
			const authHeaders = await getAuthHeaders();
			const res = await safeApiFetch("/api/payat/create-checkout", {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
					...authHeaders
				},
				body: JSON.stringify({
					amountInRands: 10,
					orderNumber: `UBTEST${Date.now().toString(36).toUpperCase()}`,
					description: "Admin Diagnostic Test Ticket (R10)",
					customerName: "Admin Test",
					customerPhone: "+27821234567",
					merchantId: merchantId.trim() || void 0,
					terminalId: terminalId.trim() || "TERM-001",
					mode
				})
			});
			const data = await res.json().catch(() => ({}));
			if (!res.ok || !data?.success || !isSafeHttpsPaymentUrl(data?.paymentUrl)) {
				setErrorMsg(data?.error || "Could not create test Pay@ payment link.");
				return;
			}
			setTestCheckoutLink(String(data.paymentUrl));
			setSuccessMsg(`Live test link created on Pay@ E-Pay (${data.environment})! Ref: ${data.merchantReference}`);
		} catch (err) {
			setErrorMsg(err?.message || "Failed to create test payment link.");
		} finally {
			setTestingCheckout(false);
		}
	};
	const activeEndpointDisplay = apiUrl.trim() || (mode === "sandbox" ? "https://e-api.staging-payat-labs.io" : "https://e-api.payat-labs.io");
	const activeTokenUrlDisplay = tokenUrl.trim() || `${activeEndpointDisplay.replace(/\/+$/, "")}/oauth/v1/token`;
	const activeScopeDisplay = scope.trim() || (mode === "sandbox" ? "fd7e009f-52a7-48d2-832a-19d5a8992fc1" : "60443fdb-2321-4eca-bd14-674887ca2f38");
	const webhookUrl = webhookUrlInput.trim() || DEFAULT_SUPABASE_WEBHOOK_URL;
	const ipDisplay = [diagnostics?.outboundIps?.ipv4, diagnostics?.outboundIps?.ipv6].filter(Boolean).join(" / ");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-[#0A0A0A] text-white p-4 pb-24 max-w-2xl mx-auto",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center justify-between mb-6 pt-2",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => navigateTo("/profile"),
					className: "px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-4 h-4 text-[#FACC15]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Back to Profile" })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "text-center",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "text-base font-black text-[#FACC15]",
						children: "Pay@ E-Pay Settings"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[10px] text-gray-400",
						children: "OpenAPI 3.1.0 • Card, Capitec Pay, EFT & QR"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "w-20" })
			]
		}), loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "text-center py-12 text-gray-400 text-xs",
			children: "Loading Pay@ E-Pay settings..."
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			onSubmit: handleSave,
			className: "space-y-5",
			children: [
				successMsg && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-3 bg-emerald-500/20 border border-emerald-500/40 rounded-xl text-emerald-300 text-xs font-bold flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 shrink-0 text-emerald-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: successMsg })]
				}),
				errorMsg && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "p-3 bg-red-950/80 border border-red-500/40 rounded-xl text-red-200 text-xs font-bold leading-relaxed",
					children: errorMsg
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-[#161616] border border-white/10 rounded-2xl p-4 space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "block text-xs font-bold text-gray-300 uppercase tracking-wider",
							children: "Pay@ E-Pay Environment"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => handleModeSwitch("sandbox"),
								className: `py-2.5 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer border ${mode === "sandbox" ? "bg-amber-500/20 text-amber-300 border-amber-500/50" : "bg-black/40 text-gray-400 border-white/10 hover:border-white/20"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Globe, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Staging / Sandbox" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => handleModeSwitch("live"),
								className: `py-2.5 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer border ${mode === "live" ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/50" : "bg-black/40 text-gray-400 border-white/10 hover:border-white/20"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Live Production" })]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-[10px] text-gray-400",
							children: ["Active E-Pay Server: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
								className: "text-[#FACC15]",
								children: activeEndpointDisplay
							})]
						})
					]
				}),
				diagnostics && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: `border rounded-2xl p-4 space-y-3 text-xs ${diagnostics.oauthOk ? "bg-emerald-500/10 border-emerald-500/30" : "bg-amber-500/10 border-amber-500/40"}`,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex items-center justify-between gap-2",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-black uppercase tracking-wider text-[11px] flex items-center gap-1.5",
								children: diagnostics.oauthOk ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 text-emerald-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-emerald-300",
									children: [
										"OAuth Connected (",
										diagnostics.environment,
										")"
									]
								})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "w-4 h-4 text-amber-300" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-amber-200",
									children: diagnostics.oauthErrorCode === "OAUTH_IP_NOT_WHITELISTED" ? "Production IP Not Whitelisted Yet" : "OAuth Action Needed"
								})] })
							})
						}),
						!diagnostics.oauthOk && diagnostics.oauthError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] text-amber-100/90 leading-relaxed",
							children: diagnostics.oauthError
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-black/50 border border-white/10 rounded-xl p-3 space-y-2 text-[11px]",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-gray-400",
										children: "Server Outbound IP:"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-1.5 min-w-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
											className: "text-[#FACC15] font-mono truncate max-w-[180px]",
											children: ipDisplay || "Detecting..."
										}), ipDisplay && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => handleCopy("ip", ipDisplay),
											className: "px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer shrink-0",
											children: [copiedKey === "ip" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-3 h-3 text-emerald-400" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "w-3 h-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: copiedKey === "ip" ? "Copied" : "Copy" })]
										})]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-gray-400",
										children: "Webhook:"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-1.5 min-w-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
											className: "text-emerald-300 font-mono truncate max-w-[180px]",
											children: webhookUrl
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => handleCopy("webhook", webhookUrl),
											className: "px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer shrink-0",
											children: [copiedKey === "webhook" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-3 h-3 text-emerald-400" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "w-3 h-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: copiedKey === "webhook" ? "Copied" : "Copy" })]
										})]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-gray-400",
										children: "Encoding:"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("code", {
										className: "text-emerald-300 font-mono font-bold",
										children: [diagnostics.encoding || "hex", " (HMAC-SHA256)"]
									})]
								}),
								diagnostics.tokenUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-gray-400",
										children: "Token URL:"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
										className: "text-gray-300 font-mono truncate max-w-[210px]",
										children: diagnostics.tokenUrl
									})]
								}),
								diagnostics.scope && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-gray-400",
										children: "Scope:"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
										className: "text-gray-300 font-mono truncate max-w-[210px]",
										children: diagnostics.scope
									})]
								}),
								diagnostics.envStatus && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "pt-1.5 border-t border-white/10 flex flex-wrap gap-1.5 text-[10px]",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: `px-2 py-0.5 rounded font-mono ${diagnostics.envStatus.hasMerchantId ? "bg-emerald-500/20 text-emerald-300" : "bg-red-500/20 text-red-300"}`,
											children: ["Merchant ID: ", diagnostics.envStatus.hasMerchantId ? diagnostics.envStatus.merchantId : "Missing"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: `px-2 py-0.5 rounded font-mono ${diagnostics.envStatus.hasClientId ? "bg-emerald-500/20 text-emerald-300" : "bg-amber-500/20 text-amber-300"}`,
											children: [
												"Client ID:",
												" ",
												diagnostics.envStatus.hasClientId ? diagnostics.envStatus.effectiveClientId || "Set" : "Missing"
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: `px-2 py-0.5 rounded font-mono ${!diagnostics.envStatus.hasSecret ? "bg-red-500/20 text-red-300" : diagnostics.envStatus.secretSource?.includes("fallback") ? "bg-amber-500/20 text-amber-300" : "bg-emerald-500/20 text-emerald-300"}`,
											children: [
												"Client secret:",
												" ",
												!diagnostics.envStatus.hasSecret ? "Missing" : diagnostics.envStatus.secretSource?.includes("fallback") ? `Fallback (${diagnostics.envStatus.secretSource.replace(" (fallback)", "")}${diagnostics.envStatus.secretLength ? `, ${diagnostics.envStatus.secretLength} chars` : ""})` : `Set (${diagnostics.envStatus.secretSource || "PAYAT_CLIENT_SECRET"}${diagnostics.envStatus.secretLength ? `, ${diagnostics.envStatus.secretLength} chars` : ""})`
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: `px-2 py-0.5 rounded font-mono ${diagnostics.envStatus.hasWebhookSecret ? "bg-emerald-500/20 text-emerald-300" : "bg-amber-500/20 text-amber-300"}`,
											children: ["HMAC signing secret: ", diagnostics.envStatus.hasWebhookSecret ? "Set" : "Missing"]
										}),
										mode === "live" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: `px-2 py-0.5 rounded font-mono ${diagnostics.envStatus.hasFixieProxy ? "bg-emerald-500/20 text-emerald-300" : "bg-amber-500/20 text-amber-300"}`,
											children: ["Fixie Static IP: ", diagnostics.envStatus.hasFixieProxy ? "Set" : "Missing"]
										})
									]
								})
							]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-[#161616] border border-white/10 rounded-2xl p-4 space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 text-xs font-black text-[#FACC15] uppercase tracking-wider",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeyRound, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Pay@ Gateway Details" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block text-xs font-bold text-gray-300 mb-1",
								children: "Base url"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "url",
									placeholder: mode === "sandbox" ? "https://e-api.staging-payat-labs.io" : "https://e-api.payat-labs.io",
									value: apiUrl,
									onChange: (e) => setApiUrl(e.target.value),
									className: "w-full bg-black/60 border border-white/15 focus:border-[#FACC15] rounded-xl pl-3 pr-10 py-2.5 text-xs text-white outline-none font-mono"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, { className: "absolute right-3 top-3 w-4 h-4 text-gray-400 pointer-events-none" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-[10px] text-gray-400 mt-1",
								children: ["Active: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
									className: "text-[#FACC15]",
									children: activeEndpointDisplay
								})]
							})
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block text-xs font-bold text-gray-300 mb-1",
								children: "Token url"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "url",
								placeholder: `${activeEndpointDisplay.replace(/\/+$/, "")}/oauth/v1/token`,
								value: tokenUrl,
								onChange: (e) => setTokenUrl(e.target.value),
								className: "w-full bg-black/60 border border-white/15 focus:border-[#FACC15] rounded-xl px-3 py-2.5 text-xs text-white outline-none font-mono"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-[10px] text-gray-400 mt-1",
								children: ["Active: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
									className: "text-[#FACC15] break-all",
									children: activeTokenUrlDisplay
								})]
							})
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block text-xs font-bold text-gray-300 mb-1",
								children: "Scope"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								placeholder: activeScopeDisplay,
								value: scope,
								onChange: (e) => setScope(e.target.value),
								className: "w-full bg-black/60 border border-white/15 focus:border-[#FACC15] rounded-xl px-3 py-2.5 text-xs text-white outline-none font-mono"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-[10px] text-gray-400 mt-1",
								children: ["Active: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
									className: "text-[#FACC15] break-all",
									children: activeScopeDisplay
								})]
							})
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-1 md:grid-cols-2 gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block text-xs font-bold text-gray-300 mb-1",
								children: "Merchant ID"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								required: true,
								placeholder: "951424",
								value: merchantId,
								onChange: (e) => setMerchantId(e.target.value),
								className: "w-full bg-black/60 border border-white/15 focus:border-[#FACC15] rounded-xl px-3 py-2.5 text-xs text-white outline-none font-mono"
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block text-xs font-bold text-gray-300 mb-1",
								children: "Terminal ID (Optional)"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								placeholder: "TERM-001",
								value: terminalId,
								onChange: (e) => setTerminalId(e.target.value),
								className: "w-full bg-black/60 border border-white/15 focus:border-[#FACC15] rounded-xl px-3 py-2.5 text-xs text-white outline-none font-mono"
							})] })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between mb-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block text-xs font-bold text-gray-300",
								children: "Webhook"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => handleCopy("webhook-input", webhookUrl),
								className: "px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer",
								children: [copiedKey === "webhook-input" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-3 h-3 text-emerald-400" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "w-3 h-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: copiedKey === "webhook-input" ? "Copied" : "Copy Webhook" })]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "url",
							placeholder: DEFAULT_SUPABASE_WEBHOOK_URL,
							value: webhookUrlInput,
							onChange: (e) => setWebhookUrlInput(e.target.value),
							className: "w-full bg-black/60 border border-white/15 focus:border-[#FACC15] rounded-xl px-3 py-2.5 text-xs text-emerald-300 outline-none font-mono"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between bg-black/50 border border-white/10 rounded-xl px-3 py-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs font-bold text-gray-300",
								children: "Encoding"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "px-2.5 py-0.5 rounded-md bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-mono text-xs font-bold",
								children: "hex (HMAC-SHA256)"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-3.5 rounded-xl bg-black/60 border border-amber-500/30 space-y-2.5 text-[11px] text-gray-300",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2 font-bold text-[#FACC15]",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "w-4 h-4 text-emerald-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Private Pay@ Secrets (Paste in Server & Supabase Secrets)" })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-gray-400 leading-relaxed",
									children: "For security, private secrets are never stored in this screen. Paste these 3 values from Pay@ Team into your **Secrets** using these exact names:"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1.5 font-mono text-[10px]",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between gap-2 bg-white/5 px-2.5 py-1.5 rounded-lg",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-gray-300",
												children: "Client ID →"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-1.5",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
													className: "text-[#FACC15] font-bold",
													children: "PAYAT_CLIENT_ID"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => handleCopy("sec-client-id", "PAYAT_CLIENT_ID"),
													className: "px-1.5 py-0.5 rounded bg-white/10 hover:bg-white/20 text-[9px] cursor-pointer",
													children: copiedKey === "sec-client-id" ? "Copied" : "Copy"
												})]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between gap-2 bg-white/5 px-2.5 py-1.5 rounded-lg",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-gray-300",
												children: "Client secret →"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-1.5",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
													className: "text-[#FACC15] font-bold",
													children: "PAYAT_CLIENT_SECRET"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => handleCopy("sec-client-secret", "PAYAT_CLIENT_SECRET"),
													className: "px-1.5 py-0.5 rounded bg-white/10 hover:bg-white/20 text-[9px] cursor-pointer",
													children: copiedKey === "sec-client-secret" ? "Copied" : "Copy"
												})]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between gap-2 bg-white/5 px-2.5 py-1.5 rounded-lg",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-gray-300",
												children: "HMAC signing secret →"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-1.5",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
													className: "text-emerald-300 font-bold",
													children: "PAYAT_WEBHOOK_SECRET"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => handleCopy("sec-hmac", "PAYAT_WEBHOOK_SECRET"),
													className: "px-1.5 py-0.5 rounded bg-white/10 hover:bg-white/20 text-[9px] cursor-pointer",
													children: copiedKey === "sec-hmac" ? "Copied" : "Copy"
												})]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between gap-2 bg-white/5 px-2.5 py-1.5 rounded-lg",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-gray-300",
												children: "Fixie static proxy →"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-1.5",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
													className: "text-amber-300 font-bold",
													children: "FIXIE_PROXY_URL"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => handleCopy("sec-fixie", "FIXIE_PROXY_URL"),
													className: "px-1.5 py-0.5 rounded bg-white/10 hover:bg-white/20 text-[9px] cursor-pointer",
													children: copiedKey === "sec-fixie" ? "Copied" : "Copy"
												})]
											})]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-[10px] text-gray-400",
									children: [
										"Put ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
											className: "text-emerald-300",
											children: "PAYAT_WEBHOOK_SECRET"
										}),
										", ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
											className: "text-[#FACC15]",
											children: "PAYAT_CLIENT_ID"
										}),
										", ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
											className: "text-[#FACC15]",
											children: "PAYAT_CLIENT_SECRET"
										}),
										", ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
											className: "text-[#FACC15]",
											children: "PAYAT_MERCHANT_ID"
										}),
										", and ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
											className: "text-amber-300",
											children: "FIXIE_PROXY_URL"
										}),
										" in Supabase (Edge Functions → Secrets), then deploy ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
											className: "text-emerald-300",
											children: "payat-api"
										}),
										" so both Web and Native APK route via Supabase + Fixie Static IP without needing Google AI Studio."
									]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "pt-2 border-t border-white/10 space-y-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block text-xs font-bold text-gray-300",
										children: "Supabase / Public Payment Server URL (Web & Native APK)"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => {
											setBackendUrl(DEFAULT_SUPABASE_FUNCTIONS_ORIGIN);
											setCachedBackendUrl(DEFAULT_SUPABASE_FUNCTIONS_ORIGIN);
										},
										className: "px-2 py-0.5 rounded bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-[10px] font-bold text-emerald-300 cursor-pointer shrink-0",
										children: "Use Supabase Edge Function"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "url",
										placeholder: DEFAULT_SUPABASE_FUNCTIONS_ORIGIN,
										value: backendUrl,
										onChange: (e) => setBackendUrl(e.target.value),
										className: "flex-1 bg-black/60 border border-white/15 focus:border-[#FACC15] rounded-xl px-3 py-2.5 text-xs text-white outline-none font-mono"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										disabled: testingBackend,
										onClick: handleTestBackendHealth,
										className: "px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-bold text-[#FACC15] shrink-0 cursor-pointer disabled:opacity-50",
										children: testingBackend ? "Testing..." : "Test URL"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-[10px] text-gray-400",
									children: [
										"Leave blank or set to ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
											className: "text-emerald-300 break-all",
											children: DEFAULT_SUPABASE_FUNCTIONS_ORIGIN
										}),
										" to use Supabase Edge Functions with Fixie."
									]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "pt-1 space-y-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: testingNetworks,
									onClick: handleTestNetworks,
									className: "w-full min-h-[42px] bg-white/10 hover:bg-white/15 border border-white/15 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: `w-3.5 h-3.5 text-[#FACC15] ${testingNetworks ? "animate-spin" : ""}` }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: testingNetworks ? "Checking Pay@ E-Pay OAuth..." : "Test E-Pay Connection & Load Networks" })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: testingCheckout,
									onClick: handleTestCreatePaymentLink,
									className: "w-full min-h-[42px] bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-200 font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, { className: "w-3.5 h-3.5 text-emerald-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: testingCheckout ? "Creating Test Payment Link..." : "Test Create Payment Link (R10)" })]
								}),
								testCheckoutLink && isSafeHttpsPaymentUrl(testCheckoutLink) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-[11px] space-y-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-bold text-emerald-300",
										children: "Pay@ E-Pay Checkout Link Created:"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
										href: testCheckoutLink,
										target: "_blank",
										rel: "noopener noreferrer",
										className: "block font-mono text-[10px] text-[#FACC15] underline break-all",
										children: testCheckoutLink
									})]
								}),
								networks && networks.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-[11px] text-emerald-200",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-bold text-emerald-300 mb-1",
										children: "Configured Pay@ Networks:"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex flex-wrap gap-1.5",
										children: networks.map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "px-2 py-0.5 rounded-md bg-black/50 border border-emerald-500/30 font-mono text-[10px]",
											children: n
										}, n))
									})]
								})
							]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "submit",
					disabled: saving,
					className: "w-full min-h-[48px] bg-[#FACC15] hover:bg-yellow-400 text-black font-black text-sm rounded-xl flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50 shadow-lg shadow-yellow-400/20",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Save, { className: "w-4 h-4 stroke-[2.5]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: saving ? "Saving Settings..." : "Save Pay@ E-Pay Settings" })]
				})
			]
		})]
	});
};
export { AdminPayAtSettingsPage, AdminPayAtSettingsPage as default };
