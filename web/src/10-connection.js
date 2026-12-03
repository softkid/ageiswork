// Supabase-compatible client, sign-in screens
// Source restored from the V2 bundle. Files in web/src share one scope (joined in name order by scripts/build-web.mjs).

var config = define_PUBLIC_CONFIG_default;
// Selected Sysnal Pulse workspace (43-platform.js); sent with every API call.
var currentWorkspace = "";
var workspaceFetch = (url, init = {}) => {
  const headers = new Headers(init.headers);
  headers.set("x-pulse-lang", LANG); // AI writes in this language (src/rpc/ai.js)
  if (currentWorkspace) headers.set("x-workspace", currentWorkspace);
  return fetch(url, { ...init, headers });
};
var client = createClient(config.fixture ? location.origin : config.url, config.key, {
  auth: { detectSessionInUrl: true, persistSession: true, autoRefreshToken: true, flowType: "implicit" },
  global: { fetch: workspaceFetch }
});
var auth = client.auth;
var receiptStorage = client.storage.from("gs-finance-receipts");
var redirect = () => new URL(location.pathname, location.origin).href;
async function rpc(name, args = {}) {
  const { data, error } = await client.rpc(name, args);
  if (error) {
    const failure = new Error(error.message || "연결을 확인해 주세요.");
    failure.code = error.code;
    throw failure;
  }
  return data;
}
var recovery = false;
var authMode = "";
var authProviders = { google: false };
// Error returned by the Google sign-in redirect (#error_description=...), shown once on the login card.
var oauthError = (() => {
  try {
    const params = new URLSearchParams(location.hash.slice(1));
    const message = params.get("error_description");
    if (message) history.replaceState(null, "", location.pathname + location.search);
    return message || "";
  } catch {
    return "";
  }
})();
var takeOauthError = () => {
  const message = oauthError;
  oauthError = "";
  return message;
};
fetch("/auth/v1/settings", { cache: "no-store" }).then((response) => response.ok ? response.json() : null).then((settings) => {
  const google = Boolean(settings?.external?.google);
  if (google === authProviders.google) return;
  authProviders.google = google;
  const view = document.getElementById("authView");
  if (!view.hidden && (authMode === "login" || authMode === "signup")) showAuth(authMode, document.getElementById("authNotice")?.textContent || "");
}).catch(() => {
});
function showAuth(mode = "login", notice = "") {
  const v = document.getElementById("authView");
  document.getElementById("boot").hidden = true;
  v.hidden = false;
  document.getElementById("workspace").hidden = true;
  document.getElementById("platformView").hidden = true;
  recovery = mode === "change";
  const titles = { login: "팀원 로그인", signup: "팀원 가입", reset: "비밀번호 재설정", change: "새 비밀번호 설정", pending: "팀원 승인 대기" };
  const info = { login: "활성화된 팀원 계정으로 접속하세요.", signup: "가입 확인 이메일을 열어 주세요. 팀 관리자가 승인하면 접속할 수 있어요.", reset: "가입한 주소로 재설정 링크를 보냅니다.", change: "새 비밀번호를 입력해 주세요.", pending: "팀 관리자에게 계정 승인 여부를 확인해 주세요." };
  const email = '<label>이메일<input name="email" type="email" required maxlength="254" autocomplete="email"></label>';
  const password = '<label>비밀번호<input name="password" type="password" required minlength="12" maxlength="128" autocomplete="' + (mode === "login" ? "current-password" : "new-password") + '"></label>';
  const primaryLabel = { login: "로그인", signup: "가입 이메일 보내기", reset: "재설정 이메일 보내기", change: "비밀번호 저장" };
  v.innerHTML = '<div class="auth-card panel"><span class="logo-mark auth-logo" aria-hidden="true"></span><p class="section-code">SYSNAL PULSE</p><h1>' + titles[mode] + '</h1><p class="meta">' + info[mode] + "</p>" + (mode === "pending" ? '<div class="row"><button type="button" data-auth="retry">승인 다시 확인</button><button type="button" data-auth="logout">로그아웃</button></div>' : '<form id="authForm">' + (mode === "change" ? "" : email) + (mode === "reset" ? "" : password) + (mode === "signup" || mode === "change" ? '<p class="meta">12자 이상 입력해 주세요.</p>' : "") + '<button class="primary">' + primaryLabel[mode] + '</button></form><div class="row auth-links">' + (mode === "login" ? '<button class="small ghost" data-auth="signup">이메일로 가입</button><button class="small ghost" data-auth="reset">비밀번호 재설정</button>' : '<button class="small ghost" data-auth="login">로그인 화면</button>') + "</div>") + (config.fixture && mode === "login" ? '<div class="row"><button data-demo="owner">로컬 소유자</button><button data-demo="member">로컬 팀원</button><button data-demo="viewer">로컬 다른 팀원</button><button data-demo="outsider">로컬 미승인</button></div>' : "") + '<p id="authNotice" role="status" class="meta"></p></div>';
  v.querySelector(".auth-card")?.insertAdjacentHTML("beforeend", `<div class="auth-lang" data-raw>${langSwitch()}</div>`);
  document.getElementById("authNotice").textContent = notice || (mode === "login" ? takeOauthError() : "");
  authMode = mode;
  if (authProviders.google && (mode === "login" || mode === "signup")) {
    const card = v.querySelector(".auth-card");
    const form2 = document.getElementById("authForm");
    const links = v.querySelector(".auth-links");
    const google = document.createElement("div");
    google.className = "auth-google";
    google.innerHTML = '<button type="button" class="google-button" data-auth="google"><svg viewBox="0 0 18 18" width="18" height="18" aria-hidden="true"><path fill="#4285F4" d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.92c1.7-1.57 2.68-3.88 2.68-6.62z"/><path fill="#34A853" d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.92-2.26c-.8.54-1.84.86-3.04.86-2.34 0-4.32-1.58-5.03-3.7H.96v2.33A9 9 0 0 0 9 18z"/><path fill="#FBBC05" d="M3.97 10.72a5.4 5.4 0 0 1 0-3.44V4.95H.96a9 9 0 0 0 0 8.1l3.01-2.33z"/><path fill="#EA4335" d="M9 3.58c1.32 0 2.5.45 3.44 1.35l2.58-2.58A9 9 0 0 0 .96 4.95l3.01 2.33C4.68 5.16 6.66 3.58 9 3.58z"/></svg><span>Google로 계속하기</span></button><p class="meta">처음이라면 Google 계정으로 바로 가입돼요. 초대받은 이메일이면 팀에 자동으로 연결돼요.</p>';
    card.insertBefore(google, form2);
    const fallback = document.createElement("details");
    fallback.className = "auth-email";
    fallback.innerHTML = `<summary>${mode === "signup" ? "이메일로 가입" : "이메일로 로그인"}</summary>`;
    card.insertBefore(fallback, form2);
    fallback.append(form2, links);
  }
  v.onclick = async (event) => {
    const control = event.target.closest("button");
    if (config.fixture && control?.dataset.demo) {
      const result = await fetch("/auth/v1/fixture", { method: "POST", body: JSON.stringify({ role: control.dataset.demo }) });
      await auth.setSession(await result.json());
      return;
    }
    const next = control?.dataset.auth;
    if (!next) return;
    if (next === "google") {
      control.disabled = true;
      const { error } = await auth.signInWithOAuth({ provider: "google", options: { redirectTo: redirect() } });
      if (error) {
        control.disabled = false;
        document.getElementById("authNotice").textContent = error.message;
      }
      return;
    }
    if (next === "retry") return location.reload();
    if (next === "logout" || recovery && next === "login") await auth.signOut({ scope: "local" });
    showAuth(next === "logout" ? "login" : next);
  };
  const form = document.getElementById("authForm");
  if (form) form.onsubmit = async (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    const btn = form.querySelector("button");
    const noticeEl = document.getElementById("authNotice");
    btn.disabled = true;
    try {
      const emailAddress = data.email?.trim().toLowerCase();
      const passwordValue = data.password;
      const result = mode === "login" ? await auth.signInWithPassword({ email: emailAddress, password: passwordValue }) : mode === "signup" ? await auth.signUp({ email: emailAddress, password: passwordValue, options: { emailRedirectTo: redirect() } }) : mode === "reset" ? await auth.resetPasswordForEmail(emailAddress, { redirectTo: redirect() }) : await auth.updateUser({ password: passwordValue });
      if (result.error) throw result.error;
      if (mode === "change") {
        await auth.signOut({ scope: "local" });
        showAuth("login", "비밀번호를 변경했어요. 다시 로그인해 주세요.");
      } else if (mode === "signup" && !result.data?.session) {
        noticeEl.textContent = "이메일에서 가입 확인 링크를 열어 주세요.";
      } else if (mode === "reset") {
        noticeEl.textContent = "가입한 주소의 메일함에서 재설정 링크를 확인해 주세요.";
      }
    } catch (error) {
      noticeEl.textContent = error.message || "입력과 연결 상태를 확인한 뒤 다시 시도해 주세요.";
    } finally {
      btn.disabled = false;
    }
  };
}
var recovering = () => recovery;
