import { r as __toESM } from "./rolldown-runtime-SbdDWaPq-v12.js";
import { Xt as Calendar, un as require_react } from "./vendor-icons-O6RP-fHD-v12.js";
import { F as parseEventDate } from "./index-B7GAm4hK-v12.js";
import { t as require_jsx_runtime } from "./vendor-react-BIa8ob-y-v12.js";
// src/components/DatePickerInput.tsx
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var SHORT_MONTHS = [
	"Jan",
	"Feb",
	"Mar",
	"Apr",
	"May",
	"Jun",
	"Jul",
	"Aug",
	"Sep",
	"Oct",
	"Nov",
	"Dec"
];
var DatePickerInput = ({ value, onChange, includeTime = true, label, placeholder = "Tap to select date from calendar", className = "", required = false, hasError = false, disabled = false }) => {
	const nativePickerRef = (0, import_react.useRef)(null);
	const formatNativeToDisplay = (rawString) => {
		if (!rawString) return "";
		const parsed = parseEventDate(rawString);
		const dateObj = parsed instanceof Date ? parsed : new Date(rawString);
		if (isNaN(dateObj.getTime())) return rawString;
		const day = String(dateObj.getDate()).padStart(2, "0");
		const month = SHORT_MONTHS[dateObj.getMonth()];
		const year = dateObj.getFullYear();
		if (includeTime) return `${day} ${month} ${year}, ${String(dateObj.getHours()).padStart(2, "0")}:${String(dateObj.getMinutes()).padStart(2, "0")}`;
		return `${day} ${month} ${year}`;
	};
	const getNativeInputValue = () => {
		if (!value) return "";
		const parsed = parseEventDate(value);
		const dateObj = parsed instanceof Date ? parsed : new Date(value);
		if (isNaN(dateObj.getTime())) return "";
		const pad = (num) => String(num).padStart(2, "0");
		const y = dateObj.getFullYear();
		const m = pad(dateObj.getMonth() + 1);
		const d = pad(dateObj.getDate());
		if (includeTime) return `${y}-${m}-${d}T${pad(dateObj.getHours())}:${pad(dateObj.getMinutes())}`;
		return `${y}-${m}-${d}`;
	};
	const triggerNativePicker = () => {
		if (disabled) return;
		const el = nativePickerRef.current;
		if (el) try {
			if ("showPicker" in el && typeof el.showPicker === "function") el.showPicker();
			else {
				el.focus();
				el.click();
			}
		} catch (err) {
			el.focus();
			el.click();
		}
	};
	const handleNativeInputChange = (e) => {
		const rawValue = e.target.value;
		if (rawValue) onChange(formatNativeToDisplay(rawValue));
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `relative ${className}`,
		children: [
			label && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "block text-gray-300 font-semibold mb-1 text-xs flex items-center justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
					label,
					" ",
					required && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-[#FACC15]",
						children: "*"
					})
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-[10px] text-gray-500 font-normal",
					children: "Pick from calendar"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				onClick: triggerNativePicker,
				className: `w-full bg-[#121212] text-white px-3 py-2.5 rounded-xl border flex items-center justify-between cursor-pointer transition select-none ${disabled ? "opacity-50 cursor-not-allowed border-white/5" : hasError ? "border-red-500 focus:border-red-400 text-red-200" : "border-white/10 hover:border-[#FACC15]"}`,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: `text-xs font-bold truncate ${value ? "text-white font-mono" : "text-gray-500"}`,
					children: value || placeholder
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: (e) => {
						e.stopPropagation();
						triggerNativePicker();
					},
					disabled,
					className: "p-1 hover:bg-white/10 rounded-lg text-[#FACC15] transition cursor-pointer shrink-0 ml-2",
					title: "Click to open calendar",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, { className: "w-4 h-4 stroke-[2.5]" })
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				ref: nativePickerRef,
				type: includeTime ? "datetime-local" : "date",
				value: getNativeInputValue(),
				onChange: handleNativeInputChange,
				required,
				disabled,
				className: "sr-only opacity-0 absolute inset-0 w-full h-full pointer-events-none",
				tabIndex: -1
			})
		]
	});
};
export { DatePickerInput as t };
