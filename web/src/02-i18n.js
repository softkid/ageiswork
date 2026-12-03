// ── i18n: English UI (docs/PRD-pulse.md P4) ──
// The app is written in Korean. In English mode every Korean text node / attribute the app renders
// is looked up in EN (web/src/02-i18n-en.js, generated from i18n/en.json by scripts/i18n-build.mjs):
// first exactly, then against the keys with {0}… slots (compiled to regexes), then piece by piece
// around " · ". User-typed content is left alone (form fields, [data-raw] and record bodies).
var LANG_KEY = "pulse.lang";
var LANG = (() => {
  const q = new URLSearchParams(location.search).get("lang");
  if (q === "en" || q === "ko") {
    try { localStorage.setItem(LANG_KEY, q); } catch {}
    return q;
  }
  try {
    const s = localStorage.getItem(LANG_KEY);
    if (s === "en" || s === "ko") return s;
  } catch {}
  const langs = navigator.languages?.length ? navigator.languages : [navigator.language || "en"];
  return String(langs[0] || "en").toLowerCase().startsWith("ko") ? "ko" : "en";
})();
var isEn = () => LANG === "en";
var LOCALE = LANG === "en" ? "en-US" : "ko-KR";
function setLang(lang) {
  if (lang !== "en" && lang !== "ko") return;
  try { localStorage.setItem(LANG_KEY, lang); } catch {}
  const url = new URL(location.href);
  url.searchParams.delete("lang");
  if (url.toString() === location.href) location.reload(); // same URL (maybe with a #hash): replace() would not reload
  else location.replace(url.toString());
}
document.documentElement.lang = LANG;

var HANGUL_RE = /[가-힣]/;
// "3건", "12,000원", "2차" … rendered as one text node.
var I18N_UNITS = {
  원: (n) => `₩${n}`, 건: (n) => n, 개: (n) => n, 명: (n) => `${n} ${n === "1" ? "person" : "people"}`,
  일: (n) => `${n} ${n === "1" ? "day" : "days"}`, 시간: (n) => `${n}h`, 분: (n) => `${n}m`, 주: (n) => n.includes(".") ? `week of ${n}` : `${n} ${n === "1" ? "week" : "weeks"}`,
  개월: (n) => `${n} ${n === "1" ? "month" : "months"}`, 장: (n) => `×${n}`, 석: (n) => `${n} ${n === "1" ? "seat" : "seats"}`,
  회: (n) => `${n}×`, 차: (n) => `Round ${n}`, 번째: (n) => `#${n}`, 일째: (n) => `day ${n}`
};
var i18nPatterns = null;
function compilePatterns() {
  const out = [];
  for (const [key, value] of Object.entries(EN)) {
    if (!key.includes("{")) continue;
    const pieces = key.split(/\{(\d+)\}/);
    let source = "^";
    const order = [];
    let fixed = "";
    for (let i = 0; i < pieces.length; i++) {
      if (i % 2) { source += "(.*?)"; order.push(Number(pieces[i])); }
      else { source += pieces[i].replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); fixed += pieces[i]; }
    }
    if (!order.length) continue;
    const solid = fixed.replace(/\s/g, "");
    if (!solid) continue; // "{0} {1}" alone would match anything
    out.push({ re: new RegExp(source + "$", "s"), order, value, hint: pieces.filter((_, i) => i % 2 === 0).flatMap((x) => x.trim().split(/\s+/)).sort((a, b) => b.length - a.length)[0] || "", tight: solid.length < 2, weight: solid.length });
  }
  return out.sort((a, b) => b.weight - a.weight);
}
// Names people typed (members, parts, the workspace) may sit inside a translated sentence as-is.
function i18nKnownName(text) {
  const d = typeof state === "object" ? state?.data : null;
  if (!d) return false;
  const t2 = text.replace(/님$/, "");
  return (d.people || []).some((p) => p.name === t2) || (d.parts || []).some((p) => (p.name ?? p) === t2) || d.settings?.brand === t2 || d.settings?.title === t2;
}
// Translate one trimmed string; returns null when unknown.
function tr(text, depth = 0) {
  if (!text || !HANGUL_RE.test(text)) return text;
  const norm = text.replace(/\s+/g, " ");
  if (Object.prototype.hasOwnProperty.call(EN, norm)) return EN[norm];
  if (depth > 3) return null;
  const edge = /^([·:—\-–,]?\s*)(.*?)(\s*[·:—\-–,]?)$/.exec(norm);
  if (edge && (edge[1] || edge[3]) && edge[2]) {
    const inner = tr(edge[2], depth + 1);
    if (inner != null) return edge[1] + inner + edge[3];
  }
  const unit = /^([-+−]?[\d,./]+)\s*(원|건|개|명|일|시간|분|주|개월|장|석|회|차|번째|일째)$/.exec(norm);
  if (unit) return I18N_UNITS[unit[2]](unit[1]);
  // "완료 3", "기록 2026.12.03": a label and a number
  const counted = /^(.+?)\s+([-+]?[\d][\d,./%:]*)$/.exec(norm);
  if (counted && HANGUL_RE.test(counted[1])) {
    const label = tr(counted[1], depth + 1);
    if (label != null && !HANGUL_RE.test(label)) return `${label} ${counted[2]}`;
  }
  // "A · B · C" where every piece is known reads better piece by piece than as one big slot.
  if (norm.includes(" · ")) {
    const pieces = norm.split(" · ").map((x) => tr(x.trim(), depth + 1) ?? x);
    if (pieces.every((x) => !HANGUL_RE.test(x))) return pieces.join(" · ");
  }
  i18nPatterns ||= compilePatterns();
  for (const p of i18nPatterns) {
    if (p.hint && !norm.includes(p.hint)) continue;
    const m = p.re.exec(norm);
    if (!m) continue;
    const args = m.slice(1);
    if (p.tight && args.some((a) => /\s/.test(a))) continue;
    const out = p.value.replace(/\{(\d+)\}/g, (_, n) => {
      const a = args[p.order.indexOf(Number(n))] ?? "";
      const core = a.trim();
      const done = tr(core, depth + 1);
      return done == null ? a : a.replace(core, done);
    });
    if (!HANGUL_RE.test(out)) return out; // half-translated text reads worse than Korean: try the next key
  }
  if (i18nKnownName(norm)) return null;
  for (const p of i18nPatterns) {
    // Second pass: allow Korean only inside a slot (a name or other user text).
    if (p.hint && !norm.includes(p.hint)) continue;
    const m = p.re.exec(norm);
    if (!m || (p.tight && m.slice(1).some((a) => /\s/.test(a)))) continue;
    const args = m.slice(1).map((a) => {
      if (!HANGUL_RE.test(a)) return a;
      const d = tr(a.trim(), depth + 1);
      return d != null && !HANGUL_RE.test(d) ? d : i18nKnownName(a.trim()) ? a : null;
    });
    if (args.includes(null)) continue;
    return p.value.replace(/\{(\d+)\}/g, (_, n) => args[p.order.indexOf(Number(n))] ?? "");
  }
  for (const sep of [" · ", " — ", " / ", ": ", ", "]) {
    if (!norm.includes(sep)) continue;
    const parts = norm.split(sep);
    const done = parts.map((part) => tr(part.trim(), depth + 1));
    if (done.some((d, i) => d !== parts[i].trim() && d != null)) return done.map((d, i) => d ?? parts[i]).join(sep);
  }
  return null;
}
// Translate keeping the surrounding whitespace; unknown text comes back unchanged.
var t = (text) => {
  if (!isEn() || text == null) return text;
  const s = String(text);
  const core = s.trim();
  const done = tr(core);
  return done == null || done === core ? s : s.slice(0, s.indexOf(core)) + done + s.slice(s.indexOf(core) + core.length);
};

var I18N_ATTRS = ["placeholder", "title", "aria-label", "alt"];
var I18N_SKIP = "textarea, [contenteditable], [data-raw], .work-title, .record-note, .approval-note, .work-note, .md, .slide-text, script, style";
var I18N_SLOT = /\uE000(\d+)\uE001/g;
var i18nPending = null; // parents whose text failed as separate nodes, tried as one sentence
function translateNode(node) {
  const value = node.nodeValue;
  const parent = node.parentElement;
  if (!value || !parent) return;
  if (!HANGUL_RE.test(value)) {
    // A translated piece next to an untranslated one: let the sentence pass see both.
    if (i18nOriginal.has(node) && parent.childElementCount && HANGUL_RE.test(parent.textContent)) queueMixed(parent);
    return;
  }
  if (parent.closest(I18N_SKIP)) return;
  const done = t(value);
  if (done !== value) { i18nOriginal.set(node, value); node.nodeValue = done; }
  else if (parent.childElementCount) queueMixed(parent);
}
var i18nOriginal = new WeakMap();
function queueMixed(parent) {
  if (parent.childNodes.length > 12) return;
  if (!i18nPending) { i18nPending = new Set(); queueMicrotask(flushMixed); }
  i18nPending.add(parent);
}
// "가용액 <strong>₩1,000</strong> · 이월됩니다" → one key "가용액 {0} · 이월됩니다" → English with the
// same elements moved into their slots.
function flushMixed() {
  const list = i18nPending;
  i18nPending = null;
  for (const el of list) {
    if (!el.isConnected || !HANGUL_RE.test(el.textContent)) continue;
    const kids = [...el.childNodes];
    const elements = [];
    let text = "";
    for (const k of kids) {
      if (k.nodeType === 3) text += i18nOriginal.get(k) ?? k.nodeValue;
      else if (k.nodeType === 1) { text += `\uE000${elements.length}\uE001`; elements.push(k); }
    }
    const core = text.replace(/\s+/g, " ").trim();
    const done = tr(core);
    if (done == null || done === core || HANGUL_RE.test(done.replace(I18N_SLOT, ""))) continue;
    const frag = document.createDocumentFragment();
    let last = 0;
    for (const m of done.matchAll(I18N_SLOT)) {
      if (m.index > last) frag.append(document.createTextNode(done.slice(last, m.index)));
      if (elements[m[1]]) frag.append(elements[m[1]]);
      last = m.index + m[0].length;
    }
    if (last < done.length) frag.append(document.createTextNode(done.slice(last)));
    for (const k of kids) if (k.nodeType !== 1 && k.parentNode === el) k.remove();
    el.append(frag);
  }
}
function translateAttrs(el) {
  if (el.closest?.("[data-raw]")) return;
  for (const attr of I18N_ATTRS) {
    const value = el.getAttribute(attr);
    if (value && HANGUL_RE.test(value)) {
      const done = t(value);
      if (done !== value) el.setAttribute(attr, done);
    }
  }
  if (el.tagName === "INPUT" && /^(button|submit|reset)$/i.test(el.type) && HANGUL_RE.test(el.value)) el.value = t(el.value);
}
function translateTree(root) {
  if (!isEn() || !root) return;
  if (root.nodeType === 3) return translateNode(root);
  if (root.nodeType !== 1) return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) translateNode(node);
  translateAttrs(root);
  for (const el of root.querySelectorAll("[placeholder],[title],[aria-label],[alt],input[type=button],input[type=submit]")) translateAttrs(el);
}
if (isEn()) {
  new MutationObserver((records) => {
    for (const r of records) {
      if (r.type === "childList") for (const node of r.addedNodes) translateTree(node);
      else if (r.type === "characterData") translateNode(r.target);
      else if (r.type === "attributes") translateAttrs(r.target);
    }
  }).observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: I18N_ATTRS });
  const run = () => translateTree(document.documentElement);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run);
  else queueMicrotask(run);
  for (const name of ["confirm", "alert", "prompt"]) {
    const original = window[name].bind(window);
    window[name] = (message, ...rest) => original(t(message), ...rest);
  }
}

// Language switch markup (Me tab, sign-in screen).
var langSwitch = () => `<div class="lang-switch" role="group" aria-label="Language"><button type="button" data-set-lang="en" aria-pressed="${LANG === "en"}">English</button><button type="button" data-set-lang="ko" aria-pressed="${LANG === "ko"}">한국어</button></div>`;
document.addEventListener("click", (event) => {
  const lang = event.target.closest?.("[data-set-lang]")?.dataset.setLang;
  if (lang && lang !== LANG) setLang(lang);
});
