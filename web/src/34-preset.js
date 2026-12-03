// V3.1 · team-type presets (docs/PRD-v3.md F6). A preset changes wording, the default parts,
// the milestone template and which modules are on; the data model is the same for every team.
// Files in web/src share one scope (joined in name order by scripts/build-web.mjs).

var presets = {
  startup: {
    name: "스타트업",
    desc: "스쿼드별 목표, 런웨이, 투자자 업데이트",
    part: "스쿼드",
    partEn: "Squad",
    parts: ["코어 프로덕트", "결제·온보딩", "그로스", "운영"],
    // [title, months from today]
    milestones: [["MVP", 1], ["PMF 검증", 3], ["투자 유치", 6], ["그로스", 9]],
    modules: { goals: true, runway: true, investor: true }
  },
  game: {
    name: "게임·콘텐츠",
    desc: "파트별 진행, 알파 → 베타 → 출시, 예산·회계",
    part: "파트",
    partEn: "Part",
    parts: ["기획", "레벨", "프로그래밍", "사운드", "UI", "애니", "아트", "운영"],
    milestones: [["알파 빌드", 2], ["베타", 4], ["출시", 6]],
    modules: {}
  },
  general: {
    name: "일반",
    desc: "파트와 마일스톤을 직접 정해요",
    part: "파트",
    partEn: "Part",
    parts: ["기획", "디자인", "개발", "운영"],
    milestones: [["", 0]],
    modules: {}
  }
};
var currentPreset = () => presets[state.data?.settings?.preset] ? state.data.settings.preset : "game";
var hasModule = (name) => Boolean(presets[currentPreset()].modules[name]);
var partWord = () => presets[currentPreset()].part;
var monthsFromToday = (months) => {
  const d = new Date(`${today()}T12:00:00Z`);
  d.setUTCMonth(d.getUTCMonth() + months);
  return d.toISOString().slice(0, 10);
};

// ── wording ──
// Startup teams call parts "스쿼드". Both words end in a vowel, so Korean particles (를·는·가·와)
// stay correct with a plain swap. Applied to rendered text, never to what people type: form
// fields and record titles/notes (marked data-raw) are left alone.
var TERM_ATTRS = ["aria-label", "placeholder", "title"];
function applyTerms(root) {
  if (partWord() === "파트" || !root) return;
  if (root.nodeType === 3) return swapText(root);
  if (root.nodeType !== 1 || skipTerms(root)) return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) swapText(node);
  for (const el of [root, ...root.querySelectorAll("[aria-label],[placeholder],[title]")]) {
    if (skipTerms(el)) continue;
    for (const attr of TERM_ATTRS) {
      const value = el.getAttribute?.(attr);
      if (value?.includes("파트")) el.setAttribute(attr, value.replaceAll("파트", partWord()));
    }
  }
}
var skipTerms = (el) => Boolean(el.closest?.("textarea, input, select, [contenteditable], [data-raw], .work-title, .approval-note, .record-note"));
function swapText(node) {
  if (isEn()) {
    // English UI: "Part" → "Squad" on text the translator already turned into English.
    const word = presets[currentPreset()].partEn;
    if (!/\bparts?\b/i.test(node.nodeValue) || skipTerms(node.parentElement)) return;
    node.nodeValue = node.nodeValue.replace(/\bpart(s?)\b/gi, (w, s2) => (w[0] === "P" ? word : word.toLowerCase()) + s2);
    return;
  }
  if (!node.nodeValue.includes("파트") || skipTerms(node.parentElement)) return;
  node.nodeValue = node.nodeValue.replaceAll("파트", partWord());
}
new MutationObserver((records) => {
  if (partWord() === "파트") return;
  for (const record of records) for (const node of record.addedNodes) applyTerms(node);
}).observe(document.documentElement, { childList: true, subtree: true });

// ── setup wizard: "어떤 팀인가요?" ──
function presetChooser(selected) {
  return `<div class="preset-cards" role="radiogroup" aria-label="팀 유형">${Object.entries(presets).map(([id, p]) => `<label class="preset-card"><input type="radio" name="preset" value="${id}" ${id === selected ? "checked" : ""} data-setup-preset="${id}"><strong>${esc(p.name)}</strong><span class="meta">${esc(p.desc)}</span></label>`).join("")}</div>`;
}
function setupMilestoneRow(title = "", due = "") {
  return `<div class="setup-member setup-milestone" role="group" aria-label="마일스톤"><input name="ms_title" maxlength="160" placeholder="마일스톤 이름" aria-label="마일스톤 이름" value="${esc(title)}"><input name="ms_due" type="date" aria-label="마감일" value="${esc(due)}"></div>`;
}
var setupMilestoneRows = (id) => presets[id].milestones.map(([title, months]) => setupMilestoneRow(title, title ? monthsFromToday(months) : "")).join("");
// Picking a team type refills parts and milestones (still editable) and renames the parts step.
function choosePreset(id) {
  const p = presets[id];
  if (!p) return;
  const parts = $("setupParts");
  if (parts) parts.value = p.parts.join("\n");
  const rows = $("setupMilestones");
  if (rows) rows.innerHTML = setupMilestoneRows(id);
  for (const el of document.querySelectorAll("[data-part-word]")) el.textContent = isEn() ? t(el.dataset.partWord).replace(/\bpart(s?)\b/gi, (w, s2) => (w[0] === "P" ? p.partEn : p.partEn.toLowerCase()) + s2) : el.dataset.partWord.replaceAll("파트", p.part);
  for (const chip of document.querySelectorAll("[data-setup-template]")) chip.setAttribute("aria-pressed", "false");
}
document.addEventListener("change", (event) => {
  const id = event.target.dataset?.setupPreset;
  if (id) choosePreset(id);
});
