// V3.3 · UI templates (docs/PRD-v3.md F16). A template is a set of design tokens (public/style.css,
// [data-theme] blocks): colours, status tones, radius, heading font. The manager picks one for the
// admin console and one for member pages (or "same as the console"), and decides whether members
// may pick their own on the 나 tab. Members' own choice is kept per person in this browser.
// Files in web/src share one scope (joined in name order by scripts/build-web.mjs).

// id → [name, description, swatch colours: bg, rail, accent, text]
var themes = {
  business: ["비즈니스 라이트", "밝고 깔끔한 기본형. 데모와 외부 공유에 잘 맞아요.", ["#F5F6F8", "#FFFFFF", "#2350D6", "#151A22"]],
  slate: ["슬레이트 다크", "차분한 다크. 정보가 많은 관리 화면을 오래 볼 때 편해요.", ["#0F1217", "#0B0D11", "#79A2FF", "#E7EAEF"]],
  fresh: ["프레시", "밝고 둥근 카드. 스타트업·소규모 팀에 친근한 느낌이에요.", ["#F3F8F6", "#FFFFFF", "#0B7A5D", "#102820"]],
  paper: ["페이퍼", "따뜻한 종이 톤과 명조 제목. 기획·콘텐츠 팀에 어울려요.", ["#F7F3EC", "#FBF8F3", "#9A3B1C", "#231C14"]],
  rose: ["로즈 다크", "기존 디자인. 진한 로즈 포인트의 다크 톤이에요.", ["#191719", "#171012", "#C58A91", "#EAE5DF"]],
  contrast: ["고대비", "검정 바탕과 노란 포인트. 저시력·발표 화면처럼 잘 보여야 할 때 써요.", ["#000000", "#000000", "#FFD60A", "#FFFFFF"]]
};
var DEFAULT_THEME = "business";
var themePreview = null; // { theme, member_theme, personal } while the manager is trying templates
Object.assign(iconPaths, { design: "M10 3a7 7 0 1 0 0 14c1 0 1.5-.7 1.5-1.4 0-.9-.8-1.2-.8-2 0-.7.6-1.1 1.3-1.1H14a3 3 0 0 0 3-3C17 6 14 3 10 3Z M6.5 10h.01 M8.5 6.5h.01 M12 6.5h.01" });

var themeName = (id) => themes[id]?.[0] || themes[DEFAULT_THEME][0];
var myThemeKey = () => `theme.${state.data?.viewer?.id || ""}`;
var personalThemeAllowed = () => Boolean(state.data?.settings?.theme_personal) || isManager();
var myTheme = () => {
  const id = getPref(myThemeKey(), "");
  return themes[id] ? id : "";
};
// Which template the team set for this shell (console vs member pages).
function teamTheme(settings, member) {
  const base = themes[settings?.theme] ? settings.theme : DEFAULT_THEME;
  return member && themes[settings?.member_theme] ? settings.member_theme : base;
}
function currentTheme() {
  const s = state.data?.settings;
  if (!s) return themes[getPref("themeApplied", "")] ? getPref("themeApplied", "") : DEFAULT_THEME;
  const member = shellMode() === "member";
  if (themePreview) return teamTheme(themePreview, member);
  const mine = personalThemeAllowed() ? myTheme() : "";
  return mine || teamTheme(s, member);
}
function applyTheme(id = currentTheme()) {
  const root = document.documentElement;
  if (root.dataset.theme !== id) root.dataset.theme = id;
  const meta = document.querySelector('meta[name="theme-color"]');
  const bg = themes[id]?.[2][1];
  if (meta && bg && meta.content !== bg) meta.content = bg;
  if (!themePreview) setPref("themeApplied", id);
}
applyTheme();

var themeDots = (id) => `<span class="theme-dots" aria-hidden="true">${themes[id][2].slice(0, 3).map((c) => `<i style="background:${c}"></i>`).join("")}</span>`;
var themeMock = (id) => `<div class="theme-mock" data-theme="${id}" aria-hidden="true"><div class="m-rail"><i class="on"></i><i></i><i></i><i></i></div><div class="m-main"><span class="m-title">이번 주 현황</span><div class="m-card"><span>로그인 API</span><b class="m-chip">완료</b></div><div class="m-card"><span>결제 연동</span><b class="m-chip late">지연</b></div><span class="m-btn">＋ 태스크</span></div></div>`;
function themeCards(name, selected, { same = false } = {}) {
  const sameCard = same ? `<label class="theme-card"><input type="radio" name="${name}" value="" ${selected === "" ? "checked" : ""} data-theme-pick="${name}"><div class="theme-same">관리자 화면과<br>같은 템플릿</div><strong>관리자 화면과 같게</strong><span class="meta">한 가지 템플릿으로 통일해요.</span></label>` : "";
  return `<div class="theme-grid" role="radiogroup">${sameCard}${Object.entries(themes).map(([id, [title, desc]]) => `<label class="theme-card"><input type="radio" name="${name}" value="${id}" ${selected === id ? "checked" : ""} data-theme-pick="${name}">${themeMock(id)}<strong>${themeDots(id)}${esc(title)}</strong><span class="meta">${id === DEFAULT_THEME ? "기본 · " : ""}${esc(desc)}</span></label>`).join("")}</div>`;
}

// ── 관리 › 디자인 템플릿 ──
function designView() {
  if (!isManager()) return hero("디자인 템플릿", "관리자만 바꿀 수 있어요.") + empty("관리자에게 요청해 주세요.");
  const s = state.data.settings;
  const v = themePreview || { theme: s.theme, member_theme: s.member_theme || "", personal: s.theme_personal };
  const changed = v.theme !== s.theme || v.member_theme !== (s.member_theme || "") || v.personal !== s.theme_personal;
  const mine = myTheme();
  const bar = changed ? `<div class="theme-preview-bar" role="status"><p><strong>미리보기 중이에요.</strong> 저장해야 팀 전체에 적용돼요.</p><div class="row">${button("저장", 'data-theme-act="save"', "small primary")}${button("되돌리기", 'data-theme-act="reset"', "small ghost")}</div></div>` : "";
  return hero("디자인 템플릿", "팀 화면의 색, 모양, 글꼴을 템플릿으로 골라요. 템플릿을 누르면 바로 미리볼 수 있어요.", false, "현재 " + themeName(s.theme)) + bar +
    `<section class="home-card"><header><h2>관리자 화면</h2><span class="meta">펄스·보드·승인함 등 관리자 모드</span></header>${themeCards("theme", v.theme)}</section>` +
    `<section class="home-card"><header><h2>팀원 화면</h2><span class="meta">홈·등록·알림·나 탭</span></header><p class="meta">팀원이 매일 쓰는 화면이에요. 관리자 화면과 다르게 정할 수도 있어요. 관리자가 "내 업무 모드"로 바꿔도 이 템플릿이 보여요.</p>${themeCards("member_theme", v.member_theme, { same: true })}
      <label class="inline-check"><input type="checkbox" data-theme-personal ${v.personal ? "checked" : ""}> 팀원이 나 탭에서 자기 화면의 템플릿을 따로 고를 수 있게 하기</label>
      <p class="meta">끄면 모든 팀원이 팀 템플릿을 그대로 써요.</p></section>` +
    `<section class="home-card"><header><h2>내 화면</h2></header><p class="meta">${mine ? `지금 내 화면은 개인 설정 "${esc(themeName(mine))}"로 보여요. 팀 템플릿을 확인하려면 개인 설정을 해제하세요.` : "개인 설정 없이 팀 템플릿을 그대로 보고 있어요."}</p>${themeChoices()}</section>` +
    (changed ? "" : `<div class="row">${button("저장", 'data-theme-act="save"', "primary")}</div>`);
}

// ── 나 탭: 내 화면 템플릿 ──
function themeChoices() {
  const s = state.data.settings;
  const mine = myTheme();
  const team = teamTheme(s, shellMode() === "member");
  const option = (id, label, dots) => `<label class="theme-choice"><input type="radio" name="my_theme" value="${id}" ${mine === id ? "checked" : ""} data-my-theme>${dots}${esc(label)}</label>`;
  return `<div class="theme-choices" role="radiogroup" aria-label="내 화면 템플릿">${option("", `팀 기본 (${themeName(team)})`, themeDots(team))}${Object.keys(themes).map((id) => option(id, themeName(id), themeDots(id))).join("")}</div>`;
}
function myThemeSection() {
  if (!personalThemeAllowed()) return "";
  return `<section class="home-card"><header><h2>화면 템플릿</h2></header><p class="meta">이 기기에서 내 화면에만 적용돼요. 팀원에게는 영향이 없어요.</p>${themeChoices()}</section>`;
}

async function saveTheme() {
  const s = state.data.settings;
  const v = themePreview || { theme: s.theme, member_theme: s.member_theme || "", personal: s.theme_personal };
  if (saving) return;
  saving = true;
  try {
    const saved = await rpc("gs_save_theme", { input: { version: s.version, theme: v.theme, member_theme: v.member_theme, personal: v.personal } });
    Object.assign(state.data.settings, saved);
    themePreview = null;
    flash(`템플릿을 저장했어요. 관리자 화면: ${themeName(saved.theme)}, 팀원 화면: ${saved.member_theme ? themeName(saved.member_theme) : "같게"}.`);
  } catch (error) {
    flash(error.message);
  } finally {
    saving = false;
    render();
  }
}
document.addEventListener("change", (event) => {
  const pick = event.target.closest?.("[data-theme-pick],[data-theme-personal]");
  if (pick && state.data) {
    const s = state.data.settings;
    themePreview = themePreview || { theme: s.theme, member_theme: s.member_theme || "", personal: s.theme_personal };
    if (pick.dataset.themePick) themePreview[pick.dataset.themePick] = pick.value;
    else themePreview.personal = pick.checked;
    // Show the member template while picking it, the console template otherwise.
    if (pick.dataset.themePick === "member_theme") applyTheme(teamTheme(themePreview, true));
    render();
    if (pick.dataset.themePick === "member_theme") applyTheme(teamTheme(themePreview, true));
    return;
  }
  const mine = event.target.closest?.("[data-my-theme]");
  if (mine) {
    setPref(myThemeKey(), mine.value);
    render();
    flash(mine.value ? `내 화면을 "${themeName(mine.value)}"로 바꿨어요.` : "팀 기본 템플릿으로 돌아갔어요.");
  }
});
document.addEventListener("click", (event) => {
  const act = event.target.closest?.("[data-theme-act]")?.dataset.themeAct;
  if (act === "save") saveTheme();
  if (act === "reset") { themePreview = null; render(); }
});
