// Release banner + news / roadmap page
// changelog.json entries carry an `en` copy ({title, notes} / {title, desc}) for the English UI.
var localized = (entry) => isEn() && entry?.en ? { ...entry, ...entry.en } : entry;
// Source restored from the V2 bundle. Files in web/src share one scope (joined in name order by scripts/build-web.mjs).

// Keep APP_VERSION equal to package.json "version" and changelog.json releases[0] (npm run check:release).
var APP_VERSION = "3.21.0";
var releaseState = { data: null, loadedAt: 0, loading: false };
var latestRelease = () => releaseState.data?.releases?.[0];
function compareVersions(a, b) {
  const left = String(a).split(".").map(Number), right = String(b).split(".").map(Number);
  for (let i2 = 0; i2 < 3; i2++) if ((left[i2] || 0) !== (right[i2] || 0)) return (left[i2] || 0) - (right[i2] || 0);
  return 0;
}
async function loadChangelog(force = false) {
  if (releaseState.loading || !force && Date.now() - releaseState.loadedAt < 3e5) return;
  releaseState.loading = true;
  try {
    const response = await fetch("/changelog.json", { cache: "no-store" });
    if (!response.ok) return;
    const next = await response.json();
    const changed = JSON.stringify(next) !== JSON.stringify(releaseState.data);
    releaseState.data = next;
    releaseState.loadedAt = Date.now();
    if (changed) {
      renderReleaseBar();
      if (state.screen === "news" && state.data && !state.loading) render();
    }
  } catch {
  } finally {
    releaseState.loading = false;
  }
}
function renderReleaseBar() {
  const bar = $("releaseBar");
  $("appVersion").textContent = "v" + APP_VERSION;
  const latest = localized(latestRelease());
  if (!latest || !state.data?.settings?.setup_done) {
    bar.hidden = true;
    return;
  }
  if (compareVersions(latest.version, APP_VERSION) > 0) {
    bar.innerHTML = `<span class="release-tag">New v${esc(latest.version)}</span><span class="release-title">${esc(latest.title)} — 새 버전이 배포됐어요.</span>${button("새로고침", 'data-release="reload"', "small primary")}`;
    bar.hidden = false;
    return;
  }
  const seen = getPref("seenVersion", "");
  if (seen && compareVersions(seen, latest.version) >= 0) {
    bar.hidden = true;
    return;
  }
  bar.innerHTML = `<span class="release-tag">New v${esc(latest.version)}</span><button type="button" class="release-title release-link" data-release="open">${esc(latest.title)}</button><button type="button" class="ghost small release-close" data-release="dismiss" aria-label="업데이트 알림 닫기">\xD7</button>`;
  bar.hidden = false;
}
function markReleaseSeen() {
  const latest = localized(latestRelease());
  if (latest && compareVersions(latest.version, APP_VERSION) <= 0) setPref("seenVersion", latest.version);
}
function releaseAction(action) {
  if (action === "reload") return location.reload();
  markReleaseSeen();
  renderReleaseBar();
  if (action === "open") go("news");
}
function newsView() {
  const data = releaseState.data;
  const heading = `<section class="hero"><div class="section-code">NEWS · RELEASES · ROADMAP</div><h1>업데이트 소식</h1><p>무엇이 바뀌었고 다음에 무엇이 오는지 정리해 둡니다. 지금 사용 중인 버전은 v${esc(APP_VERSION)}이에요.</p></section>`;
  if (!data) {
    loadChangelog(true);
    return heading + loader("업데이트 소식을 불러오는 중이에요.");
  }
  markReleaseSeen();
  renderReleaseBar();
  const column = (key, label) => `<section class="roadmap-col ${key}"><h3>${label}</h3>${(data.roadmap?.[key] || []).map(localized).map((item) => `<article class="roadmap-item"><strong>${esc(item.title)}</strong><span class="meta">${esc(item.when || "")}</span>${item.desc ? `<p>${esc(item.desc)}</p>` : ""}</article>`).join("") || empty("아직 없어요.")}</section>`;
  const releases = (data.releases || []).map(localized).map((release, i2) => `<details class="release-item" ${i2 === 0 ? "open" : ""}><summary><span class="chip ${i2 === 0 ? "good" : ""}">v${esc(release.version)}</span><strong>${esc(release.title)}</strong><time datetime="${esc(release.date)}">${esc(release.date)}</time></summary><ul>${(release.notes || []).map((note) => `<li>${esc(note)}</li>`).join("")}</ul></details>`).join("");
  return heading + `<h2 class="news-heading">로드맵</h2><div class="roadmap">${column("building", "🔨 진행 중")}${column("planned", "🕘 예정")}${column("done", "✅ 완료")}</div><h2 class="news-heading">변경 이력</h2><div class="panel release-list">${releases || empty("아직 기록된 릴리스가 없어요.")}</div>`;
}
