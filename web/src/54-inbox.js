// V6 받은함 (docs/PRD-v6.md F5): everything that asks something of me, in one place.
// Tabs 전체 · 승인 · 요청 · 멘션 · 업데이트. Each row carries its action (확정/반려, 열기); clicking a row
// opens the record in the side panel next to the list (web/src/53-work.js), so the list stays visible.
// 승인 (decisions + expenses + sign-ups) keeps its own screen inside 받은함 because expenses need the
// full ledger; the tab bar is the same on both.
// Files in web/src share one scope (joined in name order by scripts/build-web.mjs).

var inboxTabs = [["all", "전체"], ["approvals", "승인"], ["requests", "요청"], ["mentions", "멘션"], ["updates", "업데이트"]];
var inboxType = { assign: "updates", edit: "updates", collab: "requests", dri: "requests", decision: "approvals", mention: "mentions", comment: "updates" };
// V4.4: comments that mention me or sit on my records (gs_comments inbox), loaded once a minute at most.
var commentInbox = { at: 0, list: [], loading: false };
async function loadCommentInbox() {
  if (commentInbox.loading || Date.now() - commentInbox.at < 60e3 || state.offline || !state.data?.viewer) return;
  commentInbox.loading = true;
  try {
    commentInbox.list = (await rpc("gs_comments", { input: { action: "inbox" } })).comments || [];
    commentInbox.at = Date.now();
    if (["inbox", "home"].includes(state.screen)) render(); else renderNav();
  } catch {
    commentInbox.at = Date.now();
  } finally {
    commentInbox.loading = false;
  }
}

function inboxItems() {
  if (!state.data?.viewer) return [];
  const me = state.data.viewer.id;
  const since = new Date(Date.now() - 14 * 864e5).toISOString();
  const records = [...state.project?.tasks || [], ...state.project?.records || []].filter((item) => !item.deletedAt);
  const name = String(state.data.viewer.name || "").trim();
  const mention = name.length >= 2 ? new RegExp("@" + name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?![\\p{L}\\p{N}])", "u") : null;
  const out = [];
  for (const item of records) {
    const mine = assigned(item, me);
    if (mine && item.createdBy !== me && item.createdAt >= since) out.push({ item, at: item.createdAt, type: "assign", why: `${nameOf(item.createdBy)}님이 나에게 배정했어요` });
    else if (mine && item.updatedBy !== me && item.updatedAt >= since && item.updatedAt !== item.createdAt) out.push({ item, at: item.updatedAt, type: "edit", why: `${nameOf(item.updatedBy)}님이 수정했어요` });
    if ((item.collabPeople || []).includes(me) && unclosed(item) && item.updatedAt >= since && item.updatedBy !== me) out.push({ item, at: item.updatedAt, type: "collab", why: `${nameOf(item.createdBy)}님이 확인을 요청했어요` });
    if (item.kind === "주요 결정" && item.status === "미확정" && item.createdBy !== me && (isManager() || leadsPart(item.part))) out.push({ item, at: item.createdAt, type: "decision", why: isManager() ? "확정을 기다리는 결정이에요" : "내가 리드인 파트의 결정이 확정을 기다려요" });
    if (item.dri === me && !assigned(item, me) && item.createdBy !== me && item.createdAt >= since) out.push({ item, at: item.createdAt, type: "dri", why: `${nameOf(item.createdBy)}님이 나를 최종 책임자(DRI)로 정했어요` });
    if (mention && item.updatedBy !== me && item.updatedAt >= since && mention.test([item.title, item.note, item.evidence, item.nextAction].filter(Boolean).join("\n"))) out.push({ item, at: item.updatedAt, type: "mention", why: `${nameOf(item.updatedBy || item.createdBy)}님이 나를 언급했어요` });
  }
  for (const c of commentInbox.list) {
    const item = lookupRecord(c.recordId) || { id: c.recordId, title: c.recordTitle, kind: c.recordKind, status: "" };
    out.push({ item, at: c.createdAt, type: c.mentioned ? "mention" : "comment", key: c.id, why: c.mentioned ? `${nameOf(c.author)}님이 댓글에서 나를 언급했어요` : `${nameOf(c.author)}님의 댓글`, quote: c.body });
  }
  const seen = new Set();
  return out.filter((entry) => !seen.has(entry.key || entry.item.id + entry.type) && seen.add(entry.key || entry.item.id + entry.type)).sort((a, b) => b.at.localeCompare(a.at)).slice(0, 60);
}

function inboxTabBar(active) {
  const items = inboxItems();
  const count = (tab) => tab === "all" ? 0 : tab === "approvals" ? (screenAllowed("approvals") && state.project ? approvalsCount() : 0) : items.filter((e) => inboxType[e.type] === tab).length;
  return `<nav class="work-views inbox-tabs" aria-label="받은함">${inboxTabs.filter(([id]) => id !== "approvals" || screenAllowed("approvals")).map(([id, label]) => {
    const go = id === "approvals" ? "approvals" : "inbox";
    const n = count(id);
    return `<a href="#${go}" data-go="${go}" ${id === "approvals" ? "" : `data-inbox-tab="${id}"`} ${id === active ? 'aria-current="page"' : ""}>${esc(label)}${n ? `<b class="tab-count">${n}</b>` : ""}</a>`;
  }).join("")}</nav>`;
}

function inboxView() {
  const tab = inboxTabs.some(([id]) => id === state.filters.tab) ? state.filters.tab : "all";
  const all = inboxItems();
  const items = tab === "all" ? all : all.filter((e) => inboxType[e.type] === tab);
  const lastSeen = getPref("inboxSeen", "");
  if (all[0]) setPref("inboxSeen", all[0].at);
  queueMicrotask(() => { renderTabbar(); renderNav(); });
  loadCommentInbox();
  const action = (entry) => {
    const id = esc(entry.item.id);
    if (entry.type === "decision") return button("확정", `data-decide="${id}" data-to="확정"`, "small primary") + button("반려", `data-decide="${id}" data-to="반려"`, "small ghost");
    return button("열기", `data-view-source="${id}"`, "small ghost");
  };
  const row = (entry) => `<li class="inbox-item${entry.at > lastSeen ? " unread" : ""}">
    <div class="inbox-why"><span>${esc(entry.why)}</span><time datetime="${esc(entry.at)}" title="${esc(timeOf(entry.at))}">${esc(relativeTime(entry.at))}</time></div>
    <div class="inbox-line">${statusMark(entry.item)}<button type="button" class="line-title" data-view-source="${esc(entry.item.id)}">${esc(entry.item.title)}</button><span class="inbox-act">${action(entry)}</span></div>${entry.quote ? `<p class="inbox-quote" data-raw>${mentionHtml(entry.quote.slice(0, 200))}</p>` : ""}</li>`;
  const emptyText = { all: "새로 온 것이 없어요. 누군가 업무를 배정하거나 확인을 요청하면 여기에 모여요.", requests: "나에게 온 확인 요청이 없어요.", mentions: "최근 2주 동안 나를 언급한 기록이 없어요.", updates: "내 업무에 생긴 변화가 없어요." };
  return offlineBanner() + `<div class="work inbox">${inboxTabBar(tab)}${items.length ? `<ul class="inbox-items">${items.map(row).join("")}</ul>` : `<p class="empty">${esc(emptyText[tab] || emptyText.all)}</p>`}</div>`;
}

document.addEventListener("click", (event) => {
  const el = event.target.closest("[data-inbox-tab]");
  if (!el) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  if (state.screen !== "inbox") go("inbox", { tab: el.dataset.inboxTab });
  else { state.filters.tab = el.dataset.inboxTab; render(); }
}, true);
