/* ============================================================
   theme.js —— 主题色系统
   预设主题切换 data-theme；自定义强调色直接写 CSS 变量。
   注意：SOC 检测终端有独立配色，不受此处影响（见 style.css §SOC）。
   ============================================================ */

const PRESETS = {
  blue: { accent: "#5b8def", hover: "#74a0f4", rgb: [91, 141, 239] },
  teal: { accent: "#18b6a4", hover: "#32c8b5", rgb: [24, 182, 164] },
  warm: { accent: "#e38345", hover: "#ee985f", rgb: [227, 131, 69] },
  rose: { accent: "#b34665", hover: "#c85677", rgb: [179, 70, 101] },
};

let THEME = localStorage.getItem("theme") || "blue";
let CUSTOM = JSON.parse(localStorage.getItem("customAccent") || "null");

function hex(n) {
  return n.toString(16).padStart(2, "0");
}
function rgbToHex(r, g, b) {
  return `#${hex(r)}${hex(g)}${hex(b)}`;
}
/** 轻微提亮，用作 hover 色 */
function lighten(r, g, b, amt = 18) {
  const c = (v) => Math.min(255, v + amt);
  return rgbToHex(c(r), c(g), c(b));
}

/** 应用预设主题 */
function setTheme(name) {
  THEME = name;
  CUSTOM = null;
  localStorage.setItem("theme", name);
  localStorage.removeItem("customAccent");
  document.documentElement.setAttribute("data-theme", name);
  // 清除自定义内联变量，交还给 data-theme 的规则
  const s = document.documentElement.style;
  s.removeProperty("--color-accent");
  s.removeProperty("--color-accent-hover");
  s.removeProperty("--color-accent-rgb");
  s.removeProperty("--accent-contrast");
  if (typeof render === "function") render();
}

/** accent 之上的文字色：亮色 accent 配深字，深色 accent 配白字 */
function accentContrast(r, g, b) {
  const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  return lum > 0.62 ? "#111827" : "#ffffff";
}

/** 应用自定义 RGB 强调色 */
function setCustomAccent(r, g, b) {
  CUSTOM = { r, g, b };
  localStorage.setItem("customAccent", JSON.stringify(CUSTOM));
  const s = document.documentElement.style;
  s.setProperty("--color-accent", rgbToHex(r, g, b));
  s.setProperty("--color-accent-hover", lighten(r, g, b));
  s.setProperty("--color-accent-rgb", `${r}, ${g}, ${b}`);
  s.setProperty("--accent-contrast", accentContrast(r, g, b));
}

/** 当前强调色的 RGB 三元组（供滑条初始化） */
function currentAccentRGB() {
  if (CUSTOM) return [CUSTOM.r, CUSTOM.g, CUSTOM.b];
  return PRESETS[THEME] ? PRESETS[THEME].rgb : PRESETS.blue.rgb;
}

/* 启动时恢复偏好 */
(function initTheme() {
  document.documentElement.setAttribute("data-theme", THEME);
  if (CUSTOM) setCustomAccent(CUSTOM.r, CUSTOM.g, CUSTOM.b);
})();
