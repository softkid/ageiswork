// V3.5 · web push on this device (docs/PRD-v3.md F21). The 나 tab turns notifications on for this
// browser (subscribe → gs_push), sends a test, and chooses which kinds to get (all devices).
// The service worker (public/sw.js) shows notifications and focuses the app on tap.
// Files in web/src share one scope (joined in name order by scripts/build-web.mjs).

var pushKinds = {
  assign: ["업무 배정", "누군가 나에게 태스크를 맡기면"],
  collab: ["협업 요청", "나에게 협업 요청이 오면"],
  approval: ["승인 요청·결과", "확정할 결정, 지출·혜택 승인 요청과 그 결과"],
  due: ["마감 임박", "오늘·내일 마감인 업무를 아침 8시 40분쯤 한 번"],
  kudos: ["칭찬 카드", "칭찬 카드를 받으면"],
  product: ["제품 피드백", "제품에 대한 AI 시장 피드백이 도착하면"],
  reflection: ["마일스톤 회고", "내 태스크가 있는 마일스톤을 달성하면"],
  checkin: ["체크인 알림", "평일 팀 체크인 시간이 시작될 때, 아직 체크인하지 않았으면"]
};
var pushState = null; // gs_push status + { endpoint } of this browser
var pushLoading = false;
var pushSynced = false;
var pushSupported = () => "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
var iosNeedsInstall = () => /iPhone|iPad|iPod/.test(navigator.userAgent) && !(navigator.standalone || matchMedia("(display-mode: standalone)").matches);
var keyBytes = (b64) => Uint8Array.from(atob(b64.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - (b64.length % 4)) % 4)), (c) => c.charCodeAt(0));
async function currentSubscription() {
  if (!pushSupported()) return null;
  const reg = await navigator.serviceWorker.getRegistration();
  return reg ? reg.pushManager.getSubscription() : null;
}
async function loadPush(force = false) {
  if (pushLoading || (pushState && !force)) return;
  pushLoading = true;
  try {
    const status = await rpc("gs_push", { input: { action: "status" } });
    const sub = await currentSubscription().catch(() => null);
    const mine = sub && status.devices.some((d) => d.endpoint === sub.endpoint);
    pushState = { ...status, endpoint: mine ? sub.endpoint : null };
    // Keep the server copy fresh (keys can rotate; a device can change hands).
    if (sub && status.configured && !pushSynced) {
      pushSynced = true;
      await rpc("gs_push", { input: { action: "subscribe", ...sub.toJSON(), user_agent: navigator.userAgent.slice(0, 200) } }).then(() => { pushState.endpoint = sub.endpoint; }).catch(() => {});
    }
  } catch {
    pushState = { configured: false, devices: [], prefs: {} };
  } finally {
    pushLoading = false;
  }
  if (state.screen === "me") render();
}
function pushSection() {
  if (!pushState) {
    loadPush();
    return "";
  }
  const p = pushState;
  let body;
  if (!p.configured) body = '<p class="meta">관리자가 웹 푸시(VAPID 키)를 설정하면 켤 수 있어요.</p>';
  else if (iosNeedsInstall()) body = '<p class="meta">iPhone에서는 Safari 공유 메뉴의 "홈 화면에 추가"로 앱을 설치한 뒤, 설치한 앱에서 알림을 켤 수 있어요. (iOS 16.4 이상)</p>';
  else if (!pushSupported()) body = '<p class="meta">이 브라우저는 웹 푸시 알림을 지원하지 않아요.</p>';
  else if (Notification.permission === "denied") body = '<p class="meta">이 브라우저에서 알림이 차단돼 있어요. 브라우저의 사이트 설정에서 알림을 허용한 뒤 다시 시도해 주세요.</p>';
  else if (!p.endpoint) body = `<p class="meta">업무 배정, 협업 요청, 승인 요청, 마감 임박을 휴대폰 알림으로 받아요.</p><div class="row">${button("이 기기에서 알림 켜기", 'data-push="on"', "small primary")}</div>`;
  else body = `<p class="meta">이 기기에서 알림을 받고 있어요.${p.devices.length > 1 ? ` 알림을 켠 기기 ${p.devices.length}대.` : ""}</p><div class="row">${button("테스트 알림", 'data-push="test"', "small")}${button("이 기기 알림 끄기", 'data-push="off"', "small ghost")}</div>`;
  const kinds = p.configured && p.devices.length ? `<fieldset class="push-kinds"><legend>받을 알림 · 모든 기기에 적용</legend>${Object.entries(pushKinds).map(([id, [label, desc]]) => `<label class="inline-check"><input type="checkbox" data-push-kind="${id}" ${p.prefs[id] !== false ? "checked" : ""}> <span><strong>${esc(label)}</strong> <span class="meta">${esc(desc)}</span></span></label>`).join("")}</fieldset>` : "";
  // V4.5: one morning e-mail with what needs me today (only when this deployment can send mail).
  const mail = p.mail ? `<fieldset class="push-kinds"><legend>아침 메일</legend><label class="inline-check"><input type="checkbox" data-digest-mail ${p.digest_email ? "checked" : ""}> <span><strong>아침 메일로 받기</strong> <span class="meta">매일 아침 8시 40분쯤, 마감 임박 · 확인 요청 · 확정 대기 · 나를 언급한 댓글을 한 통으로 보내요. 보낼 것이 없으면 보내지 않아요.</span></span></label></fieldset>` : "";
  return `<section class="home-card"><header><h2>알림</h2></header>${body}${kinds}${mail}</section>`;
}
async function pushAction(act) {
  if (saving) return;
  saving = true;
  try {
    if (act === "on") {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") throw Error("알림을 허용해야 받을 수 있어요.");
      const reg = await navigator.serviceWorker.register("/sw.js");
      await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.getSubscription() || await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(pushState.public_key) });
      await rpc("gs_push", { input: { action: "subscribe", ...sub.toJSON(), user_agent: navigator.userAgent.slice(0, 200) } });
      flash("이 기기에서 알림을 켰어요.");
    } else if (act === "off") {
      const sub = await currentSubscription();
      if (sub) {
        await rpc("gs_push", { input: { action: "unsubscribe", endpoint: sub.endpoint } });
        await sub.unsubscribe().catch(() => {});
      }
      flash("이 기기의 알림을 껐어요.");
    } else if (act === "test") {
      const r = await rpc("gs_push", { input: { action: "test" } });
      flash(r.failed ? `알림 ${r.sent}건을 보냈고 ${r.failed}건은 실패했어요.` : "테스트 알림을 보냈어요. 잠시 후 도착해요.");
    }
  } catch (error) {
    flash(error.message || "알림 설정을 바꾸지 못했어요.");
  } finally {
    saving = false;
    await loadPush(true);
  }
}
document.addEventListener("click", (event) => {
  const act = event.target.closest("[data-push]")?.dataset.push;
  if (act) pushAction(act);
});
document.addEventListener("change", async (event) => {
  const box = event.target.closest?.("[data-digest-mail]");
  if (box && pushState) {
    try {
      pushState.digest_email = (await rpc("gs_push", { input: { action: "digest", on: box.checked } })).digest_email;
      flash(box.checked ? "내일 아침부터 메일로 보내 드릴게요." : "아침 메일을 껐어요.");
    } catch (error) {
      box.checked = !box.checked;
      flash(error.message);
    }
    return;
  }
  const kind = event.target.closest?.("[data-push-kind]");
  if (!kind || !pushState) return;
  const prefs = { ...pushState.prefs, [kind.dataset.pushKind]: kind.checked };
  try {
    pushState.prefs = (await rpc("gs_push", { input: { action: "prefs", prefs } })).prefs;
    flash(kind.checked ? `${pushKinds[kind.dataset.pushKind][0]} 알림을 켰어요.` : `${pushKinds[kind.dataset.pushKind][0]} 알림을 껐어요.`);
  } catch (error) {
    kind.checked = !kind.checked;
    flash(error.message);
  }
});
// A tapped notification asks an open window to move to its screen.
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.addEventListener("message", (event) => {
    if (event.data?.type === "navigate" && typeof event.data.hash === "string" && /^#[a-z]*$/.test(event.data.hash)) location.hash = event.data.hash;
  });
}

// v4 · pushes come in the language this device's app runs in. After the language changes (the
// app reloads), tell the server once for this browser's subscription.
var pushLangSynced = false;
async function syncPushLang() {
  if (pushLangSynced || !pushSupported() || !state.data || typeof Notification === "undefined" || Notification.permission !== "granted") return;
  pushLangSynced = true;
  try {
    const sub = await currentSubscription();
    if (!sub) return;
    const key = `${LANG}|${sub.endpoint}`;
    let last = "";
    try { last = localStorage.getItem("pulse.pushLang") || ""; } catch {}
    if (last === key) return;
    await rpc("gs_push", { input: { action: "lang", endpoint: sub.endpoint } });
    try { localStorage.setItem("pulse.pushLang", key); } catch {}
  } catch {}
}
