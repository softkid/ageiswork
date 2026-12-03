// V6 기록 (docs/PRD-v6.md F6): one timeline of what the team wrote down — meeting notes, decisions,
// weekly summaries, issues and collaboration checks — with search and kind chips. Tasks live in 작업.
// Check-ins, My record and the archive keep their screens next to it under 기록.
// Files in web/src share one scope (joined in name order by scripts/build-web.mjs).

var timelineKinds = [["", "전체"], ["회의록", "회의록"], ["주요 결정", "결정"], ["주간 요약", "주간 요약"], ["미해결 이슈", "이슈"], ["협업 확인", "협업 확인"]];

// V4.5 · 기록 통합 검색: two or more letters search everything on the server — tasks, notes, decisions,
// check-ins, comments and my reflections — not only the timeline that is loaded.
var search = { q: "", type: "", results: null, more: false, loading: false, error: "" };
var searchTypes = [["", "전체"], ["records", "업무·기록"], ["checkins", "체크인"], ["comments", "댓글"], ["reflections", "내 회고"]];
async function runSearch(q, type = search.type) {
  q = String(q || "").replace(/\s+/g, " ").trim();
  if (q.length < 2) { search = { ...search, q, results: null, error: "" }; return render(); }
  search = { ...search, q, type, loading: true, error: "" };
  render();
  try {
    const out = await rpc("gs_search", { input: { q, type } });
    if (search.q !== q || search.type !== type) return;
    search = { ...search, results: out.results || [], more: Boolean(out.more), loading: false };
  } catch (error) {
    search = { ...search, results: [], loading: false, error: error.message };
  }
  render();
}
function searchMark(text, q) {
  const s = String(text || "");
  const at = s.toLocaleLowerCase().indexOf(q.toLocaleLowerCase());
  return at < 0 ? esc(s) : `${esc(s.slice(0, at))}<mark>${esc(s.slice(at, at + q.length))}</mark>${esc(s.slice(at + q.length))}`;
}
function searchResults() {
  const q = search.q;
  const typeBar = searchTypes.map(([id, label]) => `<button type="button" class="chip-toggle" data-search-type="${esc(id)}" aria-pressed="${id === search.type}">${esc(label)}</button>`).join("");
  const kindLabel = (r) => r.type === "comment" ? "댓글" : r.type === "checkin" ? (r.kind === "오전 스크럼" ? "오전 체크인" : "오후 체크인") : timelineKinds.find(([id]) => id === r.kind)?.[1] || r.kind;
  const open = (r) => r.type === "checkin" ? `data-go="daily"` : r.type === "reflection" ? `data-go="myrecord"` : `data-view-source="${esc(r.recordId)}"`;
  const row = (r) => {
    const title = r.type === "checkin" ? `${nameOf(r.person)} · ${dateLabel(r.date)}` : r.title;
    const sub = r.type === "comment" ? `${nameOf(r.person)}: ` : "";
    return `<li class="tl-item"><span class="op-tag">${esc(kindLabel(r))}</span><div class="tl-main"><button type="button" class="line-title" ${open(r)} data-raw>${searchMark(title, q)}</button>${r.snippet ? `<p class="meta" data-raw>${esc(sub)}${searchMark(r.snippet, q)}</p>` : ""}</div><span class="meta">${esc(r.type === "reflection" ? r.date : dateLabel(String(r.date).slice(0, 10)))}</span></li>`;
  };
  let body;
  if (search.loading && !search.results) body = loader("찾는 중이에요.");
  else if (search.error) body = `<p class="empty">${esc(search.error)}</p>`;
  else if (!search.results?.length) body = `<p class="empty">찾는 기록이 없어요.</p>`;
  else body = `<p class="meta">${search.more ? "앞의 60건을 보여 드려요. 더 자세히 적어 보세요." : `${search.results.length}건을 찾았어요.`}</p><ul class="line-list tl-list">${search.results.map(row).join("")}</ul>`;
  return `<div class="work-bar search-types">${typeBar}</div>${body}`;
}

function timelineView() {
  if (!state.project && state.data.partial) return loader("기록을 불러오는 중이에요.");
  const typed = String(state.filters.q || "").trim();
  if (typed.length >= 2 && search.q !== typed.replace(/\s+/g, " ") && !search.loading) setTimeout(() => runSearch(typed), 0);
  const kind = state.filters.kind || "";
  const q = String(state.filters.q || "").trim().toLocaleLowerCase();
  const allowed = new Set(timelineKinds.map(([id]) => id).filter(Boolean));
  const seen = new Set();
  const records = [...state.project?.records || [], ...state.data.items || []]
    .filter((r) => !r.deletedAt && allowed.has(r.kind) && !seen.has(r.id) && seen.add(r.id))
    .filter((r) => !kind || r.kind === kind)
    .filter((r) => !q || [r.title, r.note, r.evidence, r.nextAction].filter(Boolean).join("\n").toLocaleLowerCase().includes(q))
    .sort((a, b) => recordDate(b).localeCompare(recordDate(a)) || (b.createdAt || "").localeCompare(a.createdAt || ""));
  const shown = records.slice(0, state.filters.more === "timeline" ? 400 : 80);
  const days = [...new Set(shown.map(recordDate))];
  const dayLabel = (d) => new Intl.DateTimeFormat(LOCALE, { timeZone: "Asia/Seoul", month: "long", day: "numeric", weekday: "short" }).format(new Date(d + "T12:00:00+09:00"));
  const row = (r) => {
    const snippet = String(r.note || r.evidence || "").replace(/\s+/g, " ").slice(0, 140);
    return `<li class="tl-item"><span class="op-tag">${esc(timelineKinds.find(([id]) => id === r.kind)?.[1] || r.kind)}</span><div class="tl-main"><button type="button" class="line-title" data-view-source="${esc(r.id)}">${esc(r.title)}</button>${snippet ? `<p class="meta" data-raw>${esc(snippet)}</p>` : ""}</div><span class="avatar" title="${esc(nameOf(r.person || r.createdBy))}" data-raw>${esc(initials(r.person || r.createdBy))}</span></li>`;
  };
  const chips = `<div class="work-bar"><form class="tl-search" role="search" data-timeline-search><input type="search" name="q" value="${esc(state.filters.q || "")}" placeholder="모든 기록 검색 · 업무, 회의록, 체크인, 댓글" aria-label="모든 기록 검색"></form>${typed.length >= 2 ? "" : timelineKinds.map(([id, label]) => `<button type="button" class="chip-toggle" data-timeline-kind="${esc(id)}" aria-pressed="${id === kind}">${esc(label)}</button>`).join("")}<span class="spacer"></span>${state.offline ? "" : button("회의록 쓰기", 'data-go="sources"', "small ghost") + button("새 결정", `data-add="주요 결정"`, "small primary", "plus")}</div>`;
  const body = days.length ? days.map((d) => `<section class="line-group"><h3>${esc(dayLabel(d))}</h3><ul class="line-list tl-list">${shown.filter((r) => recordDate(r) === d).map(row).join("")}</ul></section>`).join("")
    : `<p class="empty">${esc(q ? "찾는 기록이 없어요." : "아직 남긴 기록이 없어요. 회의록이나 결정을 남기면 여기에 시간순으로 모여요.")}</p>`;
  const more = records.length > shown.length ? button(`${records.length - shown.length}건 더 보기`, 'data-timeline-more="1"', "small ghost") : "";
  if (typed.length >= 2) return `<div class="work timeline">${chips}${searchResults()}</div>`;
  return `<div class="work timeline">${chips}${body}${more}</div>`;
}

document.addEventListener("click", (event) => {
  const type = event.target.closest("[data-search-type]");
  if (type) { search.results = null; return runSearch(search.q, type.dataset.searchType); }
  const el = event.target.closest("[data-timeline-kind],[data-timeline-more]");
  if (!el) return;
  if (el.dataset.timelineMore) state.filters.more = "timeline";
  else state.filters.kind = el.dataset.timelineKind;
  render();
});
document.addEventListener("submit", (event) => {
  if (!event.target.matches?.("[data-timeline-search]")) return;
  event.preventDefault();
  state.filters.q = event.target.elements.q.value;
  search.results = null;
  if (state.filters.q.trim().length >= 2) runSearch(state.filters.q); else render();
  setTimeout(() => { const box = document.querySelector("[data-timeline-search] input"); if (box) { box.focus(); box.setSelectionRange(box.value.length, box.value.length); } }, 0);
});
document.addEventListener("input", (event) => {
  if (!event.target.closest?.("[data-timeline-search]") || event.target.value) return;
  state.filters.q = "";   // the search field's clear (×) button
  render();
});
