// Apply the last used UI template before first paint (avoids a flash of the default template).
// The app re-applies the team's template once it loads (web/src/40-themes.js).
try {
  var t = localStorage.getItem("aw.themeApplied");
  if (t && /^[a-z]+$/.test(t)) document.documentElement.dataset.theme = t;
} catch (e) {}
