// Apply the person's appearance (light / dark / device) and accent before first paint, so the page
// does not flash in the wrong colours. The app keeps them in sync afterwards (web/src/40-themes.js).
try {
  var mode = localStorage.getItem("aw.appearance") || "system";
  if (mode === "system") mode = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  if (mode === "light" || mode === "dark") document.documentElement.dataset.theme = mode;
  var accent = localStorage.getItem("aw.accent");
  if (accent && /^[a-z]+$/.test(accent)) document.documentElement.dataset.accent = accent;
} catch (e) {}
