// V6 appearance (docs/PRD-v6.md F7): one design, per person — light, dark or follow the device,
// plus an accent colour. Replaces the V3.3 team templates (the workspace.theme columns stay unused).
// The choice lives in this browser; public/theme-boot.js applies it before the first paint.
// Files in web/src share one scope (joined in name order by scripts/build-web.mjs).

Object.assign(iconPaths, { design: "M10 3a7 7 0 1 0 0 14c1 0 1.5-.7 1.5-1.4 0-.9-.8-1.2-.8-2 0-.7.6-1.1 1.3-1.1H14a3 3 0 0 0 3-3C17 6 14 3 10 3Z M6.5 10h.01 M8.5 6.5h.01 M12 6.5h.01" });

var appearances = [["system", "기기 설정 따르기"], ["light", "밝게"], ["dark", "어둡게"]];
// id → [name, light, dark]
var accents = {
  indigo: ["인디고", "#5B5BD6", "#8B8BF5"],
  blue: ["블루", "#2563EB", "#6EA2F5"],
  green: ["그린", "#16794C", "#4CC38A"],
  orange: ["오렌지", "#C2410C", "#F28C4E"],
  rose: ["로즈", "#BE3455", "#F2789A"],
  graphite: ["그래파이트", "#3F3F46", "#C9C9CF"]
};
var appearance = () => (appearances.some(([id]) => id === getPref("appearance", "")) ? getPref("appearance", "") : "system");
var accentId = () => (accents[getPref("accent", "")] ? getPref("accent", "") : "indigo");
var darkQuery = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
var resolvedMode = () => appearance() === "system" ? (darkQuery?.matches ? "dark" : "light") : appearance();

function applyTheme() {
  const root = document.documentElement;
  const mode = resolvedMode();
  if (root.dataset.theme !== mode) root.dataset.theme = mode;
  if (root.dataset.accent !== accentId()) root.dataset.accent = accentId();
  const meta = document.querySelector('meta[name="theme-color"]');
  const bg = mode === "dark" ? "#0E0E10" : "#F7F7F5";
  if (meta && meta.content !== bg) meta.content = bg;
}
darkQuery?.addEventListener?.("change", () => appearance() === "system" && applyTheme());
applyTheme();

function setAppearance(mode, accent) {
  if (mode) setPref("appearance", mode);
  if (accent) setPref("accent", accent);
  applyTheme();
  if (state.data) render();
}

// 설정 › 화면 (everyone) and the short version on 내 정보.
function appearancePicker() {
  const mode = appearance();
  const accent = accentId();
  return `<div class="appearance" role="radiogroup" aria-label="화면 밝기">${appearances.map(([id, label]) => `<label class="appearance-card ${id}"><input type="radio" name="appearance" value="${id}" ${mode === id ? "checked" : ""} data-appearance><span class="appearance-mock" aria-hidden="true"><i></i><i></i><i></i></span>${esc(label)}</label>`).join("")}</div>
    <p class="field-label">강조 색</p><div class="accents" role="radiogroup" aria-label="강조 색">${Object.entries(accents).map(([id, [name, light, dark]]) => `<label class="accent-dot" title="${esc(name)}"><input type="radio" name="accent" value="${id}" ${accent === id ? "checked" : ""} data-accent-pick><span style="--dot:${resolvedMode() === "dark" ? dark : light}"></span><span class="sr-only">${esc(name)}</span></label>`).join("")}</div>`;
}
function designView() {
  return `<section class="page-head"><h1>화면</h1><p class="meta">이 기기에서 내 화면에만 적용돼요.</p></section><section class="home-card">${appearancePicker()}</section>`;
}
function myThemeSection() {
  return `<section class="home-card"><header><h2>화면</h2></header>${appearancePicker()}</section>`;
}
document.addEventListener("change", (event) => {
  if (event.target.matches?.("[data-appearance]")) setAppearance(event.target.value);
  if (event.target.matches?.("[data-accent-pick]")) setAppearance("", event.target.value);
});
