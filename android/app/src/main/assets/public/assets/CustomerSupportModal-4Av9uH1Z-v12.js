import { r as __toESM } from "./rolldown-runtime-SbdDWaPq-v12.js";
import { B as Phone, Ht as CircleAlert, Rt as CircleQuestionMark, Tt as ExternalLink, Y as Mic, Yt as Camera, Z as MessageCircle, b as Square, ft as Image, ht as Headphones, k as Send, n as X, un as require_react, v as Ticket } from "./vendor-icons-O6RP-fHD-v12.js";
import { $ as ensureCameraPermission, C as doesUserPersonallyOwnTicket, D as isLegacyTestTicket, Ot as isTicketWaitingPayment, h as fileToBase64, n as useApp, nt as ensureMicrophonePermission, rt as ensurePhotosPermission } from "./index-B7GAm4hK-v12.js";
import { t as require_jsx_runtime } from "./vendor-react-BIa8ob-y-v12.js";
// src/components/modals/CustomerSupportModal.tsx
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var CustomerSupportModal = () => {
	const { currentUser, tickets, activeCustomerChat, sendCustomerSupportMessage, markChatAsReadByCustomer, isSupportModalOpen, setIsSupportModalOpen, setSelectedTicket, setActiveModal, navigateTo } = useApp();
	const [messageInput, setMessageInput] = (0, import_react.useState)("");
	const [selectedProofImage, setSelectedProofImage] = (0, import_react.useState)(null);
	const [selectedTicketForProof, setSelectedTicketForProof] = (0, import_react.useState)(null);
	const [showTicketSelector, setShowTicketSelector] = (0, import_react.useState)(false);
	const [isSending, setIsSending] = (0, import_react.useState)(false);
	const [fullScreenImage, setFullScreenImage] = (0, import_react.useState)(null);
	const [uploadError, setUploadError] = (0, import_react.useState)(null);
	const [selectedAudioUrl, setSelectedAudioUrl] = (0, import_react.useState)(null);
	const [isRecordingAudio, setIsRecordingAudio] = (0, import_react.useState)(false);
	const messagesEndRef = (0, import_react.useRef)(null);
	const galleryInputRef = (0, import_react.useRef)(null);
	const cameraInputRef = (0, import_react.useRef)(null);
	const mediaRecorderRef = (0, import_react.useRef)(null);
	const mediaStreamRef = (0, import_react.useRef)(null);
	const audioChunksRef = (0, import_react.useRef)([]);
	const waitingTickets = tickets.filter((t) => {
		if (isLegacyTestTicket(t)) return false;
		return (!currentUser?.id || currentUser.id === "guest_user" ? t.userId === "guest_user" || t.user_id === "guest_user" : doesUserPersonallyOwnTicket(t, currentUser)) && isTicketWaitingPayment(t);
	});
	const chatMessages = activeCustomerChat?.messages || [];
	(0, import_react.useEffect)(() => {
		if (isSupportModalOpen) {
			messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
			if (activeCustomerChat?.id) markChatAsReadByCustomer(activeCustomerChat.id);
		}
	}, [isSupportModalOpen, chatMessages.length]);
	if (!isSupportModalOpen) return null;
	const handleClose = () => {
		setIsSupportModalOpen(false);
	};
	const handleImageSelect = async (e) => {
		setUploadError(null);
		const file = e.target.files?.[0];
		if (!file) return;
		try {
			const base64 = await fileToBase64(file, {
				maxWidth: 1080,
				maxHeight: 1080,
				quality: .82,
				maxBytes: 389120
			});
			setSelectedProofImage(base64);
		} catch (err) {
			setUploadError(err?.message || "Could not process photo. Please choose a smaller image.");
		} finally {
			if (galleryInputRef.current) galleryInputRef.current.value = "";
			if (cameraInputRef.current) cameraInputRef.current.value = "";
		}
	};
	const handleQuickButtonClick = (type) => {
		setUploadError(null);
		switch (type) {
			case "TICKET_NOT_APPROVED":
				setMessageInput("My ticket was not approved but I have paid via PayShap. Here is my proof:");
				setShowTicketSelector(true);
				if (waitingTickets.length > 0 && !selectedTicketForProof) setSelectedTicketForProof(waitingTickets[0]);
				break;
			case "TICKET_PROBLEM":
				setMessageInput("Hi, I have an issue with my ticket: ");
				setShowTicketSelector(waitingTickets.length > 0);
				break;
			case "PAYMENT_PROBLEM":
				setMessageInput("Hi, I made a PayShap payment but it is not reflecting: ");
				break;
			case "TOPUP_PROBLEM":
				setMessageInput("Hi, my wallet top-up with PayShap is not showing in my balance: ");
				break;
			case "OTHER": setMessageInput("Hi Universal Band team, I need assistance with: ");
		}
	};
	const stopVoiceRecordingCleanup = () => {
		try {
			if (mediaStreamRef.current) {
				mediaStreamRef.current.getTracks().forEach((track) => track.stop());
				mediaStreamRef.current = null;
			}
		} catch {}
		mediaRecorderRef.current = null;
		setIsRecordingAudio(false);
	};
	(0, import_react.useEffect)(() => {
		if (!isSupportModalOpen) stopVoiceRecordingCleanup();
	}, [isSupportModalOpen]);
	const handleOpenGallery = async () => {
		setUploadError(null);
		if (!(await ensurePhotosPermission()).granted) return;
		galleryInputRef.current?.click();
	};
	const handleOpenCamera = async () => {
		setUploadError(null);
		if (!(await ensureCameraPermission()).granted) return;
		cameraInputRef.current?.click();
	};
	const handleToggleVoiceRecord = async () => {
		setUploadError(null);
		if (isRecordingAudio && mediaRecorderRef.current) {
			try {
				mediaRecorderRef.current.stop();
			} catch {
				stopVoiceRecordingCleanup();
			}
			return;
		}
		if (!(await ensureMicrophonePermission()).granted) return;
		if (typeof navigator === "undefined" || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === "undefined") {
			setUploadError("Audio recording is not supported on this device.");
			return;
		}
		try {
			const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
			mediaStreamRef.current = stream;
			audioChunksRef.current = [];
			const recorder = new MediaRecorder(stream);
			mediaRecorderRef.current = recorder;
			recorder.ondataavailable = (event) => {
				if (event.data && event.data.size > 0) audioChunksRef.current.push(event.data);
			};
			recorder.onstop = () => {
				const mimeType = recorder.mimeType || "audio/webm";
				const blob = new Blob(audioChunksRef.current, { type: mimeType });
				stopVoiceRecordingCleanup();
				if (blob.size > 0 && blob.size < 460800) {
					const reader = new FileReader();
					reader.onloadend = () => {
						if (typeof reader.result === "string") setSelectedAudioUrl(reader.result);
					};
					reader.readAsDataURL(blob);
				} else if (blob.size >= 460800) setUploadError("Voice note too long (keep under 30 seconds).");
			};
			recorder.start();
			setIsRecordingAudio(true);
		} catch {
			stopVoiceRecordingCleanup();
			setUploadError("Microphone permission denied or unavailable.");
		}
	};
	const handleSendMessage = async (e) => {
		if (e) e.preventDefault();
		const text = messageInput.trim();
		if (!text && !selectedProofImage && !selectedAudioUrl) return;
		setIsSending(true);
		setUploadError(null);
		let ticketAttachment = void 0;
		if (selectedTicketForProof) ticketAttachment = {
			ticketId: selectedTicketForProof.id,
			ticketBandCode: selectedTicketForProof.bandCode || selectedTicketForProof.ticketId,
			eventName: selectedTicketForProof.eventTitle || selectedTicketForProof.eventName || "Event",
			ticketTier: selectedTicketForProof.ticketTier || selectedTicketForProof.tierName || "General",
			price: selectedTicketForProof.price || "",
			payshapReference: selectedTicketForProof.payshapReference || "",
			purchaseDate: selectedTicketForProof.purchaseDate || selectedTicketForProof.createdAt || "",
			customerName: selectedTicketForProof.customerName || selectedTicketForProof.attendeeName || currentUser.fullName || currentUser.name,
			customerPhone: selectedTicketForProof.customerPhone || selectedTicketForProof.attendeePhone || currentUser.phone,
			status: selectedTicketForProof.paymentStatus || "WAITING FOR PAYMENT"
		};
		try {
			await sendCustomerSupportMessage({
				text: text || (selectedProofImage ? "Attached payment screenshot / receipt for verification." : selectedAudioUrl ? "Sent a voice note." : ""),
				imageUrl: selectedProofImage || void 0,
				audioUrl: selectedAudioUrl || void 0,
				ticketAttachment
			});
			setMessageInput("");
			setSelectedProofImage(null);
			setSelectedAudioUrl(null);
			setSelectedTicketForProof(null);
			setShowTicketSelector(false);
		} catch {
			setUploadError("Failed to send message. Please check connection and try again.");
		} finally {
			setIsSending(false);
		}
	};
	const formatMessageTime = (isoString) => {
		if (!isoString) return "";
		try {
			return new Date(isoString).toLocaleTimeString([], {
				hour: "2-digit",
				minute: "2-digit"
			});
		} catch {
			return "";
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 animate-in fade-in duration-200",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bg-[#121214] border border-white/10 rounded-3xl w-full max-w-lg h-[92vh] max-h-[820px] flex flex-col shadow-2xl overflow-hidden relative",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-[#18181B] px-4 py-3.5 border-b border-white/10 flex items-center justify-between shrink-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3 min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "w-11 h-11 rounded-full bg-emerald-600/30 border border-emerald-500/50 flex items-center justify-center text-emerald-400",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Headphones, { className: "w-5 h-5 stroke-[2.3]" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "absolute bottom-0 right-0 w-3.5 h-3.5 bg-emerald-500 border-2 border-[#18181B] rounded-full" })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "text-sm font-black text-white truncate",
									children: "Universal Band Support"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[10px] bg-emerald-500/20 text-emerald-300 font-bold px-2 py-0.5 rounded-full border border-emerald-500/30",
									children: "Live"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-[11px] text-gray-400 truncate flex items-center gap-1.5 mt-0.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping inline-block" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Admin will reply soon · Typically replies in minutes" })]
							})]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: handleClose,
						className: "w-9 h-9 rounded-full bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white flex items-center justify-center transition cursor-pointer",
						"aria-label": "Close Support Chat",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-5 h-5" })
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-[#151518] px-4 py-2.5 border-b border-white/10 flex items-center gap-2.5 shrink-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
						href: "https://wa.me/27763046653?text=Hi%20Universal%20Band%20Support,%20I%20need%20assistance.",
						target: "_blank",
						rel: "noopener noreferrer",
						className: "flex-1 py-2 px-3 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/50 text-emerald-300 font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer shadow-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageCircle, { className: "w-4 h-4 text-emerald-400 shrink-0" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Chat on WhatsApp" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "w-3 h-3 opacity-70 shrink-0" })
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
						href: "tel:0763046653",
						className: "flex-1 py-2 px-3 rounded-xl bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/50 text-blue-300 font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer shadow-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Phone, { className: "w-4 h-4 text-blue-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Call Support (076 304 6653)" })]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-[#131316] px-3.5 py-2 border-b border-white/5 shrink-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-[11px] font-bold text-gray-400 mb-1.5 flex items-center gap-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleQuestionMark, { className: "w-3.5 h-3.5 text-amber-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Common Questions (tap to ask):" })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex flex-wrap gap-1.5",
						children: [
							"How do I top up?",
							"How do I get my ticket?",
							"My payment is not showing"
						].map((faq) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => {
								setMessageInput(faq);
							},
							className: "px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-gray-300 hover:text-white text-[11px] font-medium transition cursor-pointer",
							children: faq
						}, faq))
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "bg-[#151518] px-3 py-2 border-b border-white/5 overflow-x-auto no-scrollbar shrink-0",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 min-w-max",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => handleQuickButtonClick("TICKET_NOT_APPROVED"),
								className: "px-3 py-1.5 rounded-full bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "w-3.5 h-3.5 text-amber-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "My Ticket Was Not Approved But I Paid" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => handleQuickButtonClick("TICKET_PROBLEM"),
								className: "px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-gray-300 text-xs font-semibold transition cursor-pointer",
								children: "Ticket Problem"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => handleQuickButtonClick("PAYMENT_PROBLEM"),
								className: "px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-gray-300 text-xs font-semibold transition cursor-pointer",
								children: "Payment Problem"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => handleQuickButtonClick("TOPUP_PROBLEM"),
								className: "px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-gray-300 text-xs font-semibold transition cursor-pointer",
								children: "Top-Up Problem"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => handleQuickButtonClick("OTHER"),
								className: "px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-gray-300 text-xs font-semibold transition cursor-pointer",
								children: "Other"
							})
						]
					})
				}),
				showTicketSelector && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-[#1C1C20] p-3 border-b border-white/10 text-xs shrink-0 space-y-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "font-bold text-[#FACC15] flex items-center gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ticket, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Select Pending Ticket with Issue:" })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setShowTicketSelector(false),
							className: "text-[11px] text-gray-400 hover:text-white",
							children: "Hide"
						})]
					}), waitingTickets.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] text-gray-400 italic",
						children: "You have no tickets currently marked WAITING FOR PAYMENT. If you bought under another name/phone, describe it in your message."
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-y-1.5 max-h-36 overflow-y-auto pr-1",
						children: waitingTickets.map((t) => {
							const isSelected = selectedTicketForProof?.id === t.id;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								onClick: () => setSelectedTicketForProof(isSelected ? null : t),
								className: `p-2.5 rounded-xl border text-left cursor-pointer transition flex items-center justify-between ${isSelected ? "bg-amber-950/60 border-amber-500/70 text-white" : "bg-black/40 border-white/10 text-gray-300 hover:border-white/20"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0 pr-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "font-black text-xs text-white truncate",
										children: [
											t.eventTitle || t.eventName,
											" · ",
											t.ticketTier || "General"
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-[11px] text-gray-400 truncate mt-0.5",
										children: [
											"Ref: ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-mono text-[#FACC15]",
												children: t.payshapReference || t.bandCode
											}),
											" · ",
											t.price
										]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "shrink-0 text-right",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40",
										children: "Waiting Payment"
									})
								})]
							}, t.id);
						})
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex-1 overflow-y-auto p-4 space-y-3 bg-[#0B0B0D]",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-center my-2",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "inline-block bg-white/5 border border-white/10 px-3 py-1 rounded-full text-[11px] text-gray-400 font-medium",
								children: "🔒 End-to-end admin encrypted support session"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-start gap-2.5 max-w-[85%]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "w-7 h-7 rounded-full bg-emerald-600/30 border border-emerald-500/40 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Headphones, { className: "w-3.5 h-3.5" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-[#1C1C20] border border-white/10 text-white text-xs rounded-2xl rounded-tl-sm p-3 shadow-md space-y-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-bold text-emerald-400 text-[11px]",
										children: "Universal Band Support"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "leading-relaxed",
										children: "Welcome to Universal Band Customer Support! How can we assist you with your tickets, PayShap payments, or wallet top-up today?"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-[10px] text-gray-400 leading-relaxed pt-1",
										children: [
											"💡 ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-amber-300 font-semibold",
												children: "Did you pay but your ticket still shows WAITING FOR PAYMENT?"
											}),
											" Tap the quick button above and attach a screenshot of your bank SMS or receipt. Admin will verify and activate your QR code manually!"
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[10px] text-gray-500 text-right",
										children: "Instant auto-reply"
									})
								]
							})]
						}),
						chatMessages.map((msg) => {
							const isCustomer = msg.senderRole === "customer";
							return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: `flex flex-col ${isCustomer ? "items-end" : "items-start"} my-1.5`,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: `max-w-[85%] p-3 rounded-2xl shadow-md space-y-2 ${isCustomer ? "bg-emerald-700 text-white rounded-tr-xs" : "bg-[#1E1E24] border border-white/10 text-white rounded-tl-xs"}`,
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between text-[10px] font-bold opacity-80 gap-3",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isCustomer ? "You" : "Admin (Universal Band)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: formatMessageTime(msg.timestamp) })]
										}),
										msg.ticketAttachment && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "bg-black/60 rounded-xl p-2.5 border border-white/15 space-y-1 text-xs",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center justify-between",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-[10px] font-mono text-[#FACC15] font-bold",
														children: msg.ticketAttachment.ticketBandCode || msg.ticketAttachment.ticketId
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: `text-[9px] font-black px-1.5 py-0.2 rounded-full uppercase ${msg.ticketAttachment.status === "PAID" ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40" : "bg-amber-500/20 text-amber-300 border border-amber-500/40"}`,
														children: msg.ticketAttachment.status
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "font-bold text-white leading-snug",
													children: [
														msg.ticketAttachment.eventName,
														" · ",
														msg.ticketAttachment.ticketTier
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "text-[11px] text-gray-300 flex items-center justify-between",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Price: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
														className: "text-white",
														children: msg.ticketAttachment.price
													})] }), msg.ticketAttachment.payshapReference && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "font-mono text-[10px] text-gray-400",
														children: ["Ref: ", msg.ticketAttachment.payshapReference]
													})]
												})
											]
										}),
										msg.imageUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "rounded-xl overflow-hidden border border-white/20 bg-black/40",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
												src: msg.imageUrl,
												alt: "Proof of Payment",
												className: "max-h-56 w-full object-cover cursor-pointer hover:opacity-95 transition",
												onClick: () => setFullScreenImage(msg.imageUrl || null)
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "p-1.5 bg-black/60 text-[10px] text-gray-300 flex items-center justify-between",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "📷 Proof of payment attached" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-emerald-400 font-bold hover:underline cursor-pointer",
													children: "Tap to view full"
												})]
											})]
										}),
										msg.audioUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "rounded-xl overflow-hidden border border-white/20 bg-black/40 p-2",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("audio", {
												controls: true,
												src: msg.audioUrl,
												className: "w-full h-8"
											})
										}),
										msg.text && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs leading-relaxed break-words whitespace-pre-wrap",
											children: msg.text
										}),
										!isCustomer && (msg.text?.includes("Admin approved your ticket") || msg.ticketAttachment && msg.ticketAttachment.status === "PAID") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => {
												const linkedTicket = msg.ticketAttachment ? tickets.find((t) => t.id === msg.ticketAttachment?.ticketId || t.ticketId === msg.ticketAttachment?.ticketId) : void 0;
												setIsSupportModalOpen(false);
												if (linkedTicket) {
													setSelectedTicket(linkedTicket);
													setActiveModal("ticket-detail");
												} else navigateTo("/tickets");
											},
											className: "mt-1.5 w-full py-2 px-3 rounded-xl bg-[#FACC15] hover:bg-yellow-400 text-black font-black text-[11px] flex items-center justify-center gap-1.5 cursor-pointer transition shadow",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ticket, { className: "w-3.5 h-3.5 stroke-[2.5]" }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "View Ticket & QR Code" }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "w-3 h-3" })
											]
										})
									]
								})
							}, msg.id);
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { ref: messagesEndRef })
					]
				}),
				(selectedProofImage || selectedAudioUrl || selectedTicketForProof) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-[#18181C] p-2.5 border-t border-white/10 shrink-0 space-y-1.5 text-xs",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between text-[11px] font-bold text-gray-300",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Attached to next message:" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => {
								setSelectedProofImage(null);
								setSelectedAudioUrl(null);
								setSelectedTicketForProof(null);
							},
							className: "text-red-400 hover:text-red-300 font-medium text-[10px]",
							children: "Clear all"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5",
						children: [
							selectedTicketForProof && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-amber-950/60 border border-amber-500/50 rounded-xl px-2.5 py-1.5 text-white flex items-center gap-2 shrink-0",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ticket, { className: "w-3.5 h-3.5 text-amber-400 shrink-0" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-[11px] leading-tight max-w-[140px] truncate",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-bold",
											children: selectedTicketForProof.eventTitle
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-gray-400 block",
											children: selectedTicketForProof.price
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setSelectedTicketForProof(null),
										className: "w-4 h-4 rounded-full bg-white/10 hover:bg-white/20 text-gray-300 flex items-center justify-center",
										children: "×"
									})
								]
							}),
							selectedProofImage && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative shrink-0 group",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: selectedProofImage,
									alt: "Proof Preview",
									className: "w-12 h-12 rounded-lg object-cover border border-emerald-500/60"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setSelectedProofImage(null),
									className: "absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-600 text-white flex items-center justify-center text-[10px] font-bold",
									children: "×"
								})]
							}),
							selectedAudioUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 bg-black/50 border border-emerald-500/50 rounded-xl px-2 py-1 shrink-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("audio", {
									controls: true,
									src: selectedAudioUrl,
									className: "h-7 w-40"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setSelectedAudioUrl(null),
									className: "w-5 h-5 rounded-full bg-red-600 text-white flex items-center justify-center text-[10px] font-bold shrink-0",
									children: "×"
								})]
							})
						]
					})]
				}),
				uploadError && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-rose-950/80 border-t border-rose-500/40 px-3 py-1.5 text-[11px] text-rose-300 flex items-center justify-between shrink-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: uploadError }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setUploadError(null),
						className: "text-white text-xs font-bold px-1",
						children: "×"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: handleSendMessage,
					className: "bg-[#18181B] p-2.5 border-t border-white/10 flex items-center gap-1.5 shrink-0",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							ref: galleryInputRef,
							type: "file",
							accept: "image/*",
							className: "hidden",
							onChange: handleImageSelect
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							ref: cameraInputRef,
							type: "file",
							accept: "image/*",
							capture: "environment",
							className: "hidden",
							onChange: handleImageSelect
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: handleOpenGallery,
							title: "Pick screenshot or receipt from Gallery",
							"aria-label": "Pick screenshot from Gallery",
							className: `w-9 h-9 rounded-full flex items-center justify-center transition shrink-0 cursor-pointer ${selectedProofImage ? "bg-emerald-600 text-white" : "bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white"}`,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Image, { className: "w-4 h-4 stroke-[2]" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: handleOpenCamera,
							title: "Take photo of payment receipt with Camera",
							"aria-label": "Take photo with Camera",
							className: `w-9 h-9 rounded-full flex items-center justify-center transition shrink-0 cursor-pointer ${selectedProofImage ? "bg-emerald-600 text-white" : "bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white"}`,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, { className: "w-4 h-4 stroke-[2]" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: handleToggleVoiceRecord,
							title: isRecordingAudio ? "Stop recording voice note" : "Record voice note",
							"aria-label": isRecordingAudio ? "Stop recording voice note" : "Record voice note",
							className: `w-9 h-9 rounded-full flex items-center justify-center transition shrink-0 cursor-pointer ${isRecordingAudio ? "bg-rose-600 text-white animate-pulse" : selectedAudioUrl ? "bg-emerald-600 text-white" : "bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white"}`,
							children: isRecordingAudio ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Square, { className: "w-3.5 h-3.5 fill-white" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mic, { className: "w-4 h-4 stroke-[2]" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "text",
							value: messageInput,
							onChange: (e) => setMessageInput(e.target.value),
							placeholder: isRecordingAudio ? "Recording audio..." : "Type your message to support...",
							disabled: isSending || isRecordingAudio,
							className: "flex-1 bg-black/50 border border-white/10 rounded-full px-4 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500/70"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "submit",
							disabled: isSending || isRecordingAudio || !messageInput.trim() && !selectedProofImage && !selectedAudioUrl,
							"aria-label": "Send Message",
							className: "w-10 h-10 rounded-full bg-emerald-600 hover:bg-emerald-500 active:scale-95 disabled:opacity-40 disabled:hover:bg-emerald-600 text-white flex items-center justify-center shrink-0 transition cursor-pointer shadow-md",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "w-4 h-4 stroke-[2.3] ml-0.5" })
						})
					]
				})
			]
		}), fullScreenImage && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "fixed inset-0 z-60 bg-black/95 flex flex-col items-center justify-center p-4 animate-in fade-in",
			onClick: () => setFullScreenImage(null),
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setFullScreenImage(null),
					className: "absolute top-4 right-4 w-10 h-10 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white/20 transition cursor-pointer",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-6 h-6" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: fullScreenImage,
					alt: "Payment Proof Fullscreen",
					className: "max-h-[85vh] max-w-[95vw] object-contain rounded-xl shadow-2xl",
					onClick: (e) => e.stopPropagation()
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-xs text-gray-400 mt-3",
					children: "Proof of Payment Preview"
				})
			]
		})]
	});
};
export { CustomerSupportModal, CustomerSupportModal as default };
