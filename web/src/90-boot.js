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
      if (event === "SIGNED_OUT") clearHomeCache();
      signedIn = null;
      state.offline = false;
      state.data = null;
      state.request++;
      state.loading = false;
      resetProjectSession();
      finance.reset();
      workspaceTools.reset();
      state.recognition = null;
      state.badges = [];
      rewardsData = rewardsDraft = teamReward = perksData = retroData = pushState = null;
      pushSynced = false;
      if ($("editor").open) $("editor").close();
      platform = null;
      $("platformView").hidden = true;
      // Landing page CTAs link to /app/#signup (Start free trial).
      showAuth(location.hash === "#signup" && event !== "SIGNED_OUT" ? "signup" : "login");
      return;
    }
    if (!recovering() && signedIn !== session.user.id) {
      signedIn = session.user.id;
      state.data = null;
      resetProjectSession();
      finance.reset();
      workspaceTools.reset();
      state.recognition = null;
      state.badges = [];
      rewardsData = rewardsDraft = teamReward = perksData = retroData = pushState = null;
      pushSynced = false;
      startWorkspace();
    }
  }, 0);
});
setInterval(() => {
  if (signedIn && !document.hidden) updateToday();
  if (signedIn && safeToSync()) refresh();
}, 2e4);
// Installable app (PWA) + offline notice (docs/PRD-v3.md F2).
if ("serviceWorker" in navigator && location.protocol === "https:") {
  window.addEventListener("load", () => navigator.serviceWorker.register("/sw.js").catch(() => {
  }));
}
window.addEventListener("offline", () => {
  flash("오프라인 상태예요. 연결되면 다시 불러올게요.");
  if (state.data && homeScreen()) {
    state.offline = true;
    render();
  }
});
window.addEventListener("online", () => {
  flash("다시 연결됐어요.");
  if (signedIn && safeToSync()) refresh();
});
