// Session lifecycle and boot
// Source restored from the V2 bundle. Files in web/src share one scope (joined in name order by scripts/build-web.mjs).

function resetProjectSession() {
  state.project = null;
  state.projectError = "";
  expandedTasks.clear();
  projectUI.reset();
  state.scrumData = null;
  state.scrumError = "";
  scrumUI.reset();
}
$("pickWeek").addEventListener("click", () => {
  const input2 = $("week");
  try {
    if (typeof input2.showPicker === "function") {
      input2.showPicker();
      return;
    }
  } catch {
  }
  input2.classList.add("week-input-open");
  input2.focus();
});
$("week").addEventListener("blur", (event) => event.target.classList.remove("week-input-open"));
$("editor").addEventListener("close", () => {
  if (!saving && state.data && !$("editor").open) render();
});
var safeToSync = () => !document.hidden && !$("editor").open && !state.loading && state.data && !document.activeElement?.closest("#view input,#view textarea,#view select");
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) updateToday();
  if (safeToSync()) refresh();
});
state.screen = readHash();
var signedIn = null;
auth.onAuthStateChange((event, session) => {
  setTimeout(() => {
    if (event === "PASSWORD_RECOVERY") {
      signedIn = null;
      showAuth("change");
      return;
    }
    if (!session) {
      signedIn = null;
      state.data = null;
      state.request++;
      state.loading = false;
      resetProjectSession();
      finance.reset();
      workspaceTools.reset();
      if ($("editor").open) $("editor").close();
      showAuth();
      return;
    }
    if (!recovering() && signedIn !== session.user.id) {
      signedIn = session.user.id;
      state.data = null;
      resetProjectSession();
      finance.reset();
      workspaceTools.reset();
      refresh(true);
    }
  }, 0);
});
setInterval(() => {
  if (signedIn && !document.hidden) updateToday();
  if (signedIn && safeToSync()) refresh();
}, 2e4);
