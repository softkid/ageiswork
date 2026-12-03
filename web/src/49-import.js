// v4 F9 · import from other tools (docs/PRD-v4.md F9). Managers.
// Files are decoded here (CSV / TSV, Excel .xlsx, Notion / other .zip exports, JSON, Markdown) and
// only their rows go to the server, which recognises the tool, rebuilds the items in Pulse's shape
// and proposes a mapping; connectors read a tool's API on the server with a one-time token.
// Nothing is ever written back to the source tool.
// Files in web/src share one scope (joined in name order by scripts/build-web.mjs).

var importState = { files: [], names: [], result: null, mapping: null, busy: "", progress: null, done: null, history: null, source: "", error: "", ai: false };
Object.assign(iconPaths, { import: "M10 3v9 M6 8l4 4 4-4 M4 13v3h12v-3" });
var IMPORT_MAX_BYTES = 30 * 1024 * 1024;
var IMPORT_STATUSES = ["미확정", "확정", "진행 중", "완료", "지연", "보류", "취소"];
var IMPORT_TYPES = { task: "태스크", decision: "주요 결정", issue: "미해결 이슈", milestone: "마일스톤으로", skip: "가져오지 않기" };
var IMPORT_FIELDS = { title: "제목", status: "상태", assignee: "담당", email: "담당 이메일", due: "마감일", start: "시작일", priority: "우선순위", group: "파트(분류)", labels: "라벨", description: "설명", milestone: "마일스톤", type: "유형", id: "ID" };
// Tools: how to export a file, and whether a read-only connection is offered.
var IMPORT_SOURCES = [
  ["jira", "Jira", "이슈 검색(필터) → 내보내기 → CSV(모든 필드). 또는 아래 연결로 프로젝트를 바로 읽어요.", ["site", "email", "token", "project"]],
  ["trello", "Trello", "보드 메뉴 → 인쇄, 내보내기, 공유 → JSON으로 내보내기. 또는 API 키·토큰으로 연결해요.", ["board", "key", "token"]],
  ["asana", "Asana", "프로젝트 이름 옆 ▾ → 내보내기/인쇄 → CSV. 또는 개인 액세스 토큰으로 연결해요.", ["project", "token"]],
  ["linear", "Linear", "Settings → Import / Export → Export CSV. 또는 API 키로 연결해요.", ["token", "team"]],
  ["github", "GitHub", "저장소 주소만 넣으면 이슈를 읽어요(비공개 저장소는 읽기 토큰). gh issue list --json 결과 파일도 돼요.", ["repo", "token"]],
  ["notion", "Notion", "데이터베이스 ··· → 내보내기 → Markdown & CSV(하위 페이지 포함) → zip 그대로 올려요. 또는 통합 토큰으로 연결해요.", ["database", "token"]],
  ["clickup", "ClickUp", "목록 ··· → 내보내기 → CSV.", []],
  ["monday", "monday.com", "보드 ··· → 보드 내보내기 → Excel(.xlsx). 그룹은 파트로 바꿀 수 있어요.", []],
  ["table", "Excel · Google Sheets · CSV", "제목 열이 있는 표면 어떤 것이든 돼요. 열 이름(제목·담당·상태·마감 등)을 알아서 맞추고, 직접 고칠 수 있어요.", []],
  ["markdown", "회의록 · 문서 (.md)", "'- [ ] 할 일 @담당' 줄은 태스크로, '결정: …' 줄은 주요 결정으로 만들어요.", []]
];
var IMPORT_FIELD_LABELS = {
  site: ["Jira 사이트", "회사이름.atlassian.net"], email: ["Atlassian 계정 이메일", "you@company.com"], token: ["토큰 · API 키", ""],
  project: ["프로젝트 (키 · 주소 · ID)", ""], board: ["보드 주소", "https://trello.com/b/…"], key: ["Trello API 키", ""],
  team: ["팀 키 · 선택", "ENG"], repo: ["저장소", "owner/name 또는 https://github.com/owner/name"], database: ["데이터베이스 주소", "https://www.notion.so/…"]
};

// ── Decoding files in the browser ──
function parseCsv(text) {
  text = text.replace(/^﻿/, "");
  const firstLine = text.slice(0, text.indexOf("\n") >>> 0 || text.length);
  const delimiter = [",", "\t", ";"].map((d) => [d, firstLine.split(d).length]).sort((a, b) => b[1] - a[1])[0][0];
  const rows = [];
  let row = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"' && cell === "") quoted = true;
    else if (c === delimiter) { row.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(cell); rows.push(row); row = []; cell = "";
    } else cell += c;
  }
  if (cell !== "" || row.length) { row.push(cell); rows.push(row); }
  return rows;
}
// Minimal ZIP reader (stored / deflate entries) using the browser's DecompressionStream.
async function unzipEntries(buffer) {
  const view = new DataView(buffer);
  let eocd = -1;
  for (let i = buffer.byteLength - 22; i >= Math.max(0, buffer.byteLength - 65557); i--) if (view.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
  if (eocd < 0) throw new Error("ZIP 파일을 읽지 못했어요.");
  const count = view.getUint16(eocd + 10, true);
  let p = view.getUint32(eocd + 16, true);
  const out = [];
  const decoder = new TextDecoder();
  for (let n = 0; n < count; n++) {
    if (view.getUint32(p, true) !== 0x02014b50) break;
    const method = view.getUint16(p + 10, true);
    const size = view.getUint32(p + 20, true);
    const nameLen = view.getUint16(p + 28, true), extraLen = view.getUint16(p + 30, true), commentLen = view.getUint16(p + 32, true);
    const local = view.getUint32(p + 42, true);
    const name = decoder.decode(new Uint8Array(buffer, p + 46, nameLen));
    p += 46 + nameLen + extraLen + commentLen;
    if (name.endsWith("/")) continue;
    const start = local + 30 + view.getUint16(local + 26, true) + view.getUint16(local + 28, true);
    out.push({ name, read: async () => {
      const raw = new Uint8Array(buffer, start, size);
      if (method === 0) return raw.slice().buffer;
      if (method !== 8) throw new Error("지원하지 않는 압축 방식이에요.");
      return new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer();
    } });
  }
  return out;
}
var xmlDoc = (text) => new DOMParser().parseFromString(text, "application/xml");
// First worksheet of an .xlsx as rows (shared strings, inline strings, numbers; dates stay Excel serials).
async function xlsxRows(buffer) {
  const entries = await unzipEntries(buffer);
  const get = async (name) => { const e = entries.find((x) => x.name === name); return e ? new TextDecoder().decode(await e.read()) : ""; };
  const shared = [...xmlDoc(await get("xl/sharedStrings.xml")).getElementsByTagName("si")].map((si) => [...si.getElementsByTagName("t")].map((t) => t.textContent).join(""));
  let sheet = "xl/worksheets/sheet1.xml";
  const workbook = xmlDoc(await get("xl/workbook.xml"));
  const firstSheet = workbook.getElementsByTagName("sheet")[0];
  const rid = firstSheet?.getAttribute("r:id") || firstSheet?.getAttributeNS("http://schemas.openxmlformats.org/officeDocument/2006/relationships", "id");
  if (rid) {
    const rel = [...xmlDoc(await get("xl/_rels/workbook.xml.rels")).getElementsByTagName("Relationship")].find((r) => r.getAttribute("Id") === rid);
    if (rel) sheet = "xl/" + rel.getAttribute("Target").replace(/^\/?xl\//, "").replace(/^\//, "");
  }
  const doc = xmlDoc(await get(sheet));
  const col = (ref) => [...ref.replace(/\d+/g, "")].reduce((n, ch) => n * 26 + ch.charCodeAt(0) - 64, 0) - 1;
  return [...doc.getElementsByTagName("row")].map((r) => {
    const row = [];
    for (const c of r.getElementsByTagName("c")) {
      const t = c.getAttribute("t");
      const v = c.getElementsByTagName("v")[0]?.textContent ?? "";
      const value = t === "s" ? shared[Number(v)] ?? "" : t === "inlineStr" ? [...c.getElementsByTagName("t")].map((x) => x.textContent).join("") : t === "b" ? (v === "1" ? "TRUE" : "FALSE") : t === "str" ? v : v === "" ? "" : Number(v);
      row[col(c.getAttribute("r") || "A")] = value;
    }
    return Array.from(row, (x) => x ?? "");
  });
}
async function decodeImportFile(name, buffer, depth = 0) {
  const lower = name.toLowerCase();
  const text = () => new TextDecoder().decode(buffer);
  if (/\.(csv|tsv)$/.test(lower)) return [{ name, kind: "table", rows: parseCsv(text()) }];
  if (/\.xlsx$/.test(lower)) return [{ name, kind: "table", rows: await xlsxRows(buffer) }];
  if (/\.json$/.test(lower)) {
    let data = JSON.parse(text().replace(/^﻿/, ""));
    // Trello exports carry every action; only comments are used.
    if (data && Array.isArray(data.cards) && Array.isArray(data.actions)) data = { ...data, actions: data.actions.filter((a) => a.type === "commentCard") };
    return [{ name, kind: "json", data }];
  }
  if (/\.(md|markdown|txt)$/.test(lower)) return [{ name, kind: "text", text: text() }];
  if (/\.zip$/.test(lower) && depth < 2) {
    const out = [];
    for (const entry of await unzipEntries(buffer)) {
      if (/(^|\/)(__MACOSX|\.)/.test(entry.name) || !/\.(csv|tsv|xlsx|json|md|markdown|zip)$/i.test(entry.name)) continue;
      out.push(...await decodeImportFile(entry.name, await entry.read(), depth + 1));
    }
    return out;
  }
  if (/\.xls$/.test(lower)) throw new Error("예전 Excel(.xls)은 .xlsx나 .csv로 다시 저장해 주세요.");
  throw new Error(`${name}: 지원하지 않는 파일이에요 (CSV, XLSX, JSON, ZIP, MD).`);
}

// ── Screen ──
async function loadImports(force = false) {
  if (importState.history && !force) return;
  try {
    importState.history = (await rpc("gs_import", { input: { action: "list" } })).imports;
  } catch (error) {
    importState.history = [];
    importState.error = error.message;
  }
  if (state.screen === "import") render();
}
var importSourceName = (id) => IMPORT_SOURCES.find(([s]) => s === id)?.[1] || ({ mixed: "여러 파일", table: "표" }[id] || id);

function importView() {
  if (!isManager()) return panel("가져오기", empty("관리자만 다른 도구의 데이터를 가져올 수 있어요."));
  if (!importState.history) loadImports();
  const s = importState;
  const body = s.done ? importDoneView() : s.result ? importReviewView() : importStartView();
  return hero("다른 도구에서 가져오기", "Jira · Trello · Asana · Linear · GitHub · Notion · 엑셀 등에서 업무를 옮겨 와 Pulse에 맞게 다시 만들어요. 원래 도구는 읽기만 해서 그쪽 데이터는 바뀌지 않아요.", false, "IMPORT")
    + (s.error ? `<p class="import-error" role="alert">${esc(s.error)}</p>` : "") + body + importHistoryView();
}

function importStartView() {
  const s = importState;
  const busy = s.busy ? `<div class="import-busy" role="status"><span class="spinner" aria-hidden="true"></span>${esc(s.busy)}</div>` : "";
  const aiToggle = aiOn() && planAllows("ai") ? `<label class="import-ai"><input type="checkbox" id="importAi" ${s.ai ? "checked" : ""}> AI로 열과 상태를 맞추기 (알 수 없는 표·상태 이름일 때)</label>` : "";
  const tiles = IMPORT_SOURCES.map(([id, name, how, fields]) => `<details class="import-source" ${s.source === id ? "open" : ""} data-import-source="${id}">
      <summary><span class="opp-mono" aria-hidden="true">${esc(monogram(name))}</span><strong>${esc(name)}</strong>${fields.length ? badge("연결 가능", "active") : ""}</summary>
      <p class="meta">${esc(how)}</p>
      ${fields.length ? `<form class="import-connect" data-import-connect="${id}">
        ${fields.map((f) => `<label>${esc(IMPORT_FIELD_LABELS[f][0])}<input name="${f}" ${f === "token" || f === "key" ? 'type="password" autocomplete="off"' : 'autocomplete="off"'} placeholder="${esc(IMPORT_FIELD_LABELS[f][1])}" ${f === "team" || (id === "github" && f === "token") ? "" : "required"}></label>`).join("")}
        ${id === "jira" ? `<label class="wide">JQL · 선택<input name="jql" autocomplete="off" placeholder='project = ABC AND created >= -180d'></label>` : ""}
        <p class="meta wide">읽기 권한만 있는 토큰이면 충분해요. 토큰은 이번 요청에만 쓰고 저장하지 않아요.</p>
        <div class="wide">${button("연결해서 읽기", 'type="submit"', "small primary")}</div>
      </form>` : ""}
    </details>`).join("");
  return `<section class="panel import-drop" id="importDrop">
      <div class="section-title"><h2>1. 파일 올리기</h2></div>
      <label class="import-dropzone"><input type="file" id="importFile" multiple accept=".csv,.tsv,.xlsx,.json,.zip,.md,.markdown,.txt">
        <strong>내보낸 파일을 여기에 끌어다 놓거나 눌러서 고르세요</strong>
        <span class="meta">CSV · Excel(.xlsx) · JSON · ZIP(Notion 등) · Markdown — 어떤 도구에서 왔는지 자동으로 알아봐요. 파일은 브라우저에서 읽고, 표 내용만 보내요.</span>
      </label>${aiToggle}${busy}
    </section>
    <section class="panel"><div class="section-title"><h2>2. 또는 도구별 안내 · 바로 연결</h2></div><div class="import-sources">${tiles}</div></section>`;
}

var impSelect = (attrs, list, value) => `<select ${attrs}>${list.map(([v, label]) => `<option value="${esc(v)}" ${v === value ? "selected" : ""}>${esc(label)}</option>`).join("")}</select>`;
function importReviewView() {
  const { result: r, mapping: m } = importState;
  const items = importItems();
  const ex = r.existing;
  const fresh = items.filter((x) => !x.already);
  const counts = importCounts(fresh);
  const rows = (obj, render) => Object.entries(obj).sort((a, b) => (b[1].count || 0) - (a[1].count || 0)).map(render).join("");
  const statusRows = rows(m.statuses, ([raw, v]) => `<tr><td data-raw>${esc(raw || "—")}${v.ai ? " " + badge("AI", "active") : ""}</td><td class="num">${v.count}</td><td>${impSelect(`data-imp-status="${esc(raw)}" aria-label="${esc(raw || "상태 없음")} → Pulse 상태"`, IMPORT_STATUSES.map((x) => [x, x]), v.to)}</td></tr>`);
  const groupRows = rows(m.groups, ([name, g]) => `<tr><td data-raw>${esc(name)}</td><td class="num">${g.count}</td><td>${impSelect(`data-imp-group="${esc(name)}" aria-label="${esc(name)} → 파트"`, [["create", "새 파트로 만들기"], ...ex.parts.map((p) => ["part:" + p.id, p.name]), ["none", "파트 없음 (메모에 남김)"]], g.action === "existing" ? "part:" + g.part : g.action)}</td></tr>`);
  const peopleRows = rows(m.people, ([key, p]) => `<tr><td data-raw>${esc(p.name || p.email)}${p.email && p.email !== p.name ? `<span class="meta"> ${esc(p.email)}</span>` : ""}</td><td class="num">${p.count}</td><td>${impSelect(`data-imp-person="${esc(key)}" aria-label="${esc(p.name || p.email)} → 팀원"`, [...ex.people.map((x) => ["member:" + x.id, x.name]), ...p.email ? [["invite", "팀원으로 초대 (" + p.email + ")"]] : [], ["none", "담당 없음 (이름은 메모에 남김)"]], p.action === "match" ? "member:" + p.member : p.action)}</td></tr>`);
  const msRows = rows(m.milestones, ([name, ms]) => `<tr><td data-raw>${esc(name)}${ms.epic ? " " + badge("에픽", "draft") : ""}</td><td class="num">${ms.count}</td><td class="import-ms">${impSelect(`data-imp-ms="${esc(name)}" aria-label="${esc(name)} → 마일스톤"`, [["create", "새 마일스톤으로 만들기"], ...ex.milestones.map((x) => ["ms:" + x.id, x.title]), ["none", "만들지 않기 (메모에 남김)"]], ms.action === "existing" ? "ms:" + ms.milestone : ms.action)}${ms.action === "create" ? `<input type="date" data-imp-ms-due="${esc(name)}" value="${esc(ms.due || "")}" aria-label="${esc(name)} 마감일" required>` : ""}</td></tr>`);
  const typeRows = Object.keys(m.types).length > 1 || !m.types.task ? rows(m.types, ([t, v]) => `<tr><td>${esc(IMPORT_TYPES[t] || t)}</td><td class="num">${v.count}</td><td>${impSelect(`data-imp-type="${esc(t)}" aria-label="${esc(IMPORT_TYPES[t] || t)} → 기록 유형"`, Object.entries(IMPORT_TYPES).filter(([k]) => k !== "milestone" || t === "milestone"), v.to)}</td></tr>`) : "";
  const table = (title, head, body, hint = "") => body ? `<section class="panel import-map"><div class="section-title"><h2>${esc(title)}</h2></div>${hint ? `<p class="meta">${esc(hint)}</p>` : ""}<table><thead><tr><th>${esc(head)}</th><th class="num">건수</th><th>Pulse에서</th></tr></thead><tbody>${body}</tbody></table></section>` : "";
  const columns = ["table", "notion", "monday"].includes(r.source) && r.header?.length ? `<section class="panel import-map"><div class="section-title"><h2>열 맞추기</h2></div><p class="meta">표의 열이 무엇인지 자동으로 골랐어요. 틀렸다면 바꾸면 다시 읽어요.</p><div class="import-columns">${Object.entries(IMPORT_FIELDS).map(([field, label]) => `<label>${esc(label)}${impSelect(`data-imp-column="${field}"`, [["", "—"], ...r.header.filter(Boolean).map((h) => [h, h])], r.columns?.[field] || "")}</label>`).join("")}</div></section>` : "";
  const sample = fresh.slice(0, 12).map((x) => {
    const pv = importPreview(x);
    return `<li><strong data-raw>${esc(x.title)}</strong><span class="meta">${[badge(pv.kind === "태스크" ? pv.status : `${pv.kind} · ${pv.status}`, badgeStyles[pv.status] || ""), pv.part && esc(pv.part), pv.person && esc(pv.person), pv.due && esc(dateLabel(pv.due)), pv.milestone && "◆ " + esc(pv.milestone)].filter(Boolean).join(" · ")}</span></li>`;
  }).join("");
  const opt = (key, label) => `<label><input type="checkbox" data-imp-option="${key}" ${m.options[key] !== false && (key !== "canceled" || m.options.canceled) ? "checked" : ""}> ${esc(label)}</label>`;
  const warnings = (r.warnings || []).map((w) => w.startsWith("truncated:") ? `한 번에 ${r.max_items}건까지 가져와요 (${w.split(":")[1]}건 중). 나머지는 나눠서 올려 주세요.` : w.startsWith("skipped:") ? `제목이 없거나 중복된 ${w.split(":")[1]}행은 건너뛰어요.` : w.startsWith("unknown:") ? `${w.slice(8)}: 알아보지 못한 파일이라 건너뛰었어요.` : "").filter(Boolean);
  return `<section class="panel import-summary">
      <div class="section-title"><h2>${esc(r.source_name)}${r.label ? ` · <span data-raw>${esc(r.label)}</span>` : ""}</h2>${panelActions(button("처음으로", 'data-import="reset"', "small ghost"))}</div>
      <p class="import-counts"><strong>${fresh.length}</strong>건 가져올 수 있어요${r.already ? ` · 이미 가져온 ${r.already}건은 건너뛰어요` : ""}${r.ai ? ` · AI(${esc(r.ai.model)})가 열 ${Object.keys(r.ai.columns).length}개, 상태 ${r.ai.statuses}개를 맞췄어요` : ""}</p>
      <p class="meta">${[counts.task && `태스크 ${counts.task}`, counts.decision && `주요 결정 ${counts.decision}`, counts.issue && `미해결 이슈 ${counts.issue}`, counts.skipped && `제외 ${counts.skipped}`].filter(Boolean).join(" · ")}</p>
      ${warnings.map((w) => `<p class="meta import-warn">${esc(w)}</p>`).join("")}
      <div class="import-options">${opt("done", "완료된 업무도 가져오기")}${opt("canceled", "취소된 업무도 가져오기")}${opt("comments", "댓글을 메모에 붙이기")}</div>
    </section>
    ${columns}
    <div class="import-grid">
      ${table("상태", "원래 상태", statusRows, "원래 도구의 상태를 Pulse 상태로 바꿔요.")}
      ${table("파트", "원래 분류", groupRows, "프로젝트·컴포넌트·목록·그룹을 파트로 만들거나 기존 파트에 넣어요.")}
      ${table("사람", "원래 담당", peopleRows, "이메일·이름이 같은 팀원과 자동으로 연결했어요.")}
      ${table("마일스톤", "스프린트·버전·에픽", msRows, "마감일이 있어야 마일스톤으로 만들 수 있어요.")}
      ${table("기록 유형", "원래 유형", typeRows)}
    </div>
    <section class="panel"><div class="section-title"><h2>미리 보기</h2></div><ul class="import-preview">${sample || "<li>" + esc("가져올 새 항목이 없어요.") + "</li>"}</ul>${fresh.length > 12 ? `<p class="meta">외 ${fresh.length - 12}건</p>` : ""}</section>
    <div class="import-go">${importState.busy ? `<div class="import-busy" role="status"><span class="spinner" aria-hidden="true"></span>${esc(importState.busy)}${importState.progress ? ` <progress max="${importState.progress.total}" value="${importState.progress.done}"></progress>` : ""}</div>` : button(`${fresh.length - counts.skipped}건 가져오기`, `data-import="commit" ${fresh.length - counts.skipped > 0 ? "" : "disabled"}`, "primary")}<p class="meta">가져온 뒤에도 '되돌리기'로 이번에 만든 기록을 지울 수 있어요 (그 뒤에 고친 기록은 남겨요).</p></div>`;
}

function importDoneView() {
  const d = importState.done;
  return `<section class="panel import-done"><div class="section-title"><h2>가져오기 완료</h2></div>
    <p class="import-counts"><strong>${d.created}</strong>건을 만들었어요${d.already ? ` · 이미 있던 ${d.already}건 건너뜀` : ""}${d.skipped ? ` · 제외 ${d.skipped}건` : ""}${d.failed.length ? ` · 실패 ${d.failed.length}건` : ""}</p>
    ${d.failed.length ? `<details><summary>실패한 항목</summary><ul>${d.failed.slice(0, 50).map((f) => `<li><span data-raw>${esc(f.title)}</span> — ${esc(f.reason)}</li>`).join("")}</ul></details>` : ""}
    <div class="row">${button("주간 현황에서 보기", 'data-go="summary"', "small primary")}${button("내 업무 보기", 'data-go="mine"', "small")}${button("다른 파일 가져오기", 'data-import="reset"', "small ghost")}${button("이번 가져오기 되돌리기", `data-import="undo" data-id="${esc(d.id)}"`, "small ghost")}</div></section>`;
}

function importHistoryView() {
  const list = importState.history || [];
  if (!list.length) return "";
  return panel("가져오기 기록", `<ul class="import-history">${list.map((h) => {
    const s = h.summary || {};
    const made = [s.record && `기록 ${s.record}`, s.part && `파트 ${s.part}`, s.milestone && `마일스톤 ${s.milestone}`, s.member && `팀원 ${s.member}`].filter(Boolean).join(" · ");
    return `<li><div><strong>${esc(importSourceName(h.source))}</strong>${h.label ? ` <span class="meta" data-raw>${esc(h.label)}</span>` : ""}<span class="meta"> · ${esc(timeOf(h.created_at))} · ${esc(nameOf(h.created_by))}${made ? " · " + esc(made) : ""}</span>${h.status === "undone" ? " " + badge(`되돌림${s.undo?.kept ? ` · 고친 ${Object.values(s.undo.kept).reduce((a, b) => a + b, 0)}건은 남김` : ""}`, "draft") : ""}</div>${h.status === "done" ? button("되돌리기", `data-import="undo" data-id="${esc(h.id)}"`, "small ghost") : ""}</li>`;
  }).join("")}</ul>`);
}

// ── Mapping helpers (same rules the server applies; the preview is only a preview) ──
var importItems = () => importState.result?.items || [];
function importPreview(x) {
  const m = importState.mapping;
  const ex = importState.result.existing;
  const typeTo = m.types[x.type]?.to ?? x.type;
  const kind = { task: "태스크", decision: "주요 결정", issue: "미해결 이슈" }[typeTo] || "태스크";
  const raw = x.status || (x.done ? "done" : "");
  const status = m.statuses[raw]?.to || "미확정";
  const g = x.group && m.groups[x.group];
  const part = g ? g.action === "existing" ? ex.parts.find((p) => p.id === g.part)?.name : g.action === "create" ? x.group : "" : "";
  const p0 = x.assignees[0];
  const pm = p0 && m.people[(p0.email || p0.name).trim().toLocaleLowerCase()];
  const person = pm ? pm.action === "match" ? ex.people.find((p) => p.id === pm.member)?.name : pm.action === "invite" ? p0.name || p0.email : "" : "";
  const msName = x.milestone || x.parent;
  const ms = msName && m.milestones[msName];
  const milestone = ms ? ms.action === "existing" ? ex.milestones.find((y) => y.id === ms.milestone)?.title : ms.action === "create" ? msName : "" : "";
  return { kind, typeTo, status, part, person, milestone, due: x.due };
}
function importCounts(items) {
  const c = { task: 0, decision: 0, issue: 0, skipped: 0 };
  const m = importState.mapping;
  for (const x of items) {
    const pv = importPreview(x);
    if (pv.typeTo === "skip" || pv.typeTo === "milestone" || (pv.status === "완료" && m.options.done === false) || (pv.status === "취소" && !m.options.canceled)) c.skipped++;
    else c[pv.typeTo] = (c[pv.typeTo] || 0) + 1;
  }
  return c;
}

// ── Actions ──
async function importAnalyze(payload) {
  importState.error = "";
  importState.busy = payload.connect ? "연결해서 읽는 중이에요…" : "파일을 분석하는 중이에요…";
  render();
  try {
    const result = await rpc("gs_import", { input: { action: "analyze", ai: importState.ai, ...payload } });
    importState.result = result;
    importState.mapping = result.mapping;
  } catch (error) {
    importState.error = error.message;
  }
  importState.busy = "";
  render();
}
async function importFiles(fileList) {
  const files = [...fileList];
  if (!files.length) return;
  importState.error = "";
  importState.busy = "파일을 읽는 중이에요…";
  render();
  try {
    const decoded = [];
    for (const f of files) {
      if (f.size > IMPORT_MAX_BYTES) throw new Error(`${f.name}: 30MB 이하 파일만 올릴 수 있어요.`);
      decoded.push(...await decodeImportFile(f.name, await f.arrayBuffer()));
    }
    if (!decoded.length) throw new Error("가져올 수 있는 파일이 없어요.");
    importState.files = decoded;
    importState.names = files.map((f) => f.name);
    await importAnalyze({ files: decoded });
  } catch (error) {
    importState.busy = "";
    importState.error = error.message;
    render();
  }
}
async function importCommit() {
  const s = importState;
  const items = s.result.items.filter((x) => !x.already);
  const total = { created: 0, skipped: 0, already: 0, failed: [] };
  s.progress = { done: 0, total: items.length };
  s.busy = "가져오는 중이에요…";
  render();
  try {
    for (let i = 0; i < items.length; i += 200) {
      const r = await rpc("gs_import", { input: { action: "commit", id: s.result.id, mapping: s.mapping, items: items.slice(i, i + 200) } });
      total.created += r.created;
      total.skipped += r.skipped;
      total.already += r.already;
      total.failed.push(...r.failed);
      s.progress.done = Math.min(items.length, i + 200);
      render();
    }
    await rpc("gs_import", { input: { action: "finish", id: s.result.id, result: { skipped: total.skipped, already: total.already + (s.result.already || 0), failed: total.failed.length } } });
    s.done = { id: s.result.id, ...total, already: total.already + (s.result.already || 0) };
    s.result = null;
    flash(`${total.created}건을 가져왔어요.`);
    loadImports(true);
    refresh(false, true);
  } catch (error) {
    s.error = error.message;
  }
  s.busy = "";
  s.progress = null;
  render();
}
async function importUndo(id) {
  if (!confirm("이번 가져오기로 만든 기록·파트·마일스톤을 지울까요? 가져온 뒤에 고친 기록과 사용 중인 파트·마일스톤은 남겨요.")) return;
  try {
    const job = await rpc("gs_import", { input: { action: "undo", id } });
    const u = job.summary?.undo || { removed: {}, kept: {} };
    flash(`되돌렸어요 · 기록 ${u.removed.record || 0}건 삭제${u.kept.record ? ` · 고친 ${u.kept.record}건은 남김` : ""}`);
    if (importState.done?.id === id) importState.done = null;
    await loadImports(true);
    refresh(false, true);
  } catch (error) {
    flash(error.message);
  }
}

document.addEventListener("change", (event) => {
  const el = event.target;
  if (state.screen !== "import") return;
  if (el.id === "importFile") return importFiles(el.files);
  if (el.id === "importAi") { importState.ai = el.checked; return; }
  const m = importState.mapping;
  if (!m) return;
  const d = el.dataset;
  if (d.impStatus !== undefined) m.statuses[d.impStatus].to = el.value;
  else if (d.impGroup !== undefined) Object.assign(m.groups[d.impGroup], el.value.startsWith("part:") ? { action: "existing", part: el.value.slice(5) } : { action: el.value });
  else if (d.impPerson !== undefined) Object.assign(m.people[d.impPerson], el.value.startsWith("member:") ? { action: "match", member: el.value.slice(7) } : { action: el.value });
  else if (d.impMs !== undefined) Object.assign(m.milestones[d.impMs], el.value.startsWith("ms:") ? { action: "existing", milestone: el.value.slice(3) } : { action: el.value });
  else if (d.impMsDue !== undefined) { m.milestones[d.impMsDue].due = el.value; return; }
  else if (d.impType !== undefined) m.types[d.impType].to = el.value;
  else if (d.impOption !== undefined) m.options[d.impOption] = el.checked;
  else if (d.impColumn !== undefined) {
    const columns = { ...importState.result.columns, [d.impColumn]: el.value };
    if (!el.value) delete columns[d.impColumn];
    return importAnalyze({ files: importState.files, columns });
  } else return;
  render();
});
document.addEventListener("click", (event) => {
  const control = event.target.closest("[data-import]");
  if (!control || state.screen !== "import") return;
  const action = control.dataset.import;
  if (action === "reset") { Object.assign(importState, { files: [], result: null, mapping: null, done: null, error: "", source: "" }); render(); }
  else if (action === "commit") {
    const missing = Object.entries(importState.mapping.milestones).find(([, ms]) => ms.action === "create" && !ms.due);
    if (missing) return flash(`'${missing[0]}' 마일스톤의 마감일을 넣거나 '만들지 않기'를 골라 주세요.`);
    importCommit();
  } else if (action === "undo") importUndo(control.dataset.id);
});
document.addEventListener("toggle", (event) => {
  const id = event.target.dataset?.importSource;
  if (id && event.target.open) importState.source = id;
}, true);
document.addEventListener("submit", (event) => {
  const form = event.target.closest("[data-import-connect]");
  if (!form) return;
  event.preventDefault();
  const connect = { source: form.dataset.importConnect, ...Object.fromEntries(new FormData(form)) };
  importState.files = [];
  importAnalyze({ connect });
});
// Drag and drop onto the drop zone.
document.addEventListener("dragover", (event) => {
  const zone = event.target.closest?.(".import-dropzone");
  if (!zone) return;
  event.preventDefault();
  zone.classList.add("over");
});
document.addEventListener("dragleave", (event) => event.target.closest?.(".import-dropzone")?.classList.remove("over"));
document.addEventListener("drop", (event) => {
  const zone = event.target.closest?.(".import-dropzone");
  if (!zone) return;
  event.preventDefault();
  zone.classList.remove("over");
  importFiles(event.dataTransfer.files);
});
