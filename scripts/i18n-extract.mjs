// Collect the Korean UI text of the app (docs/PRD-pulse.md P4) so it can be translated.
//
//   node scripts/i18n-extract.mjs            write i18n/keys.json (every key, with where it is used)
//   node scripts/i18n-extract.mjs --missing  list keys that i18n/en.json does not translate yet
//
// A key is what ends up as ONE text node (or one attribute) in the page: the text between HTML
// tags inside a string / template literal, with each ${…} replaced by {0}, {1}, … in order.
// Sources: web/src/*.js (the UI), src/**/*.js (server messages the UI shows) and the app shell.
import { readFileSync, readdirSync, writeFileSync, existsSync, statSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const HANGUL = /[가-힣]/;
const SKIP = new Set(['15-fflate.vendor.js', '02-i18n.js', '02-i18n-en.js']);

// ── A small JS lexer: string and template literals (templates as [text, expr, text, …]), skipping
// comments and regex literals.
export function literals(src) {
  const out = [];
  let i = 0;
  const n = src.length;
  let last = ''; // last significant char, to tell a regex from a division
  const readString = (q) => {
    let s = '';
    i++;
    while (i < n && src[i] !== q) {
      if (src[i] === '\\') { s += src[i] + src[i + 1]; i += 2; continue; }
      if (src[i] === '\n') break;
      s += src[i++];
    }
    i++;
    return s;
  };
  const readTemplate = () => {
    const parts = [''];
    i++;
    while (i < n && src[i] !== '`') {
      if (src[i] === '\\') { parts[parts.length - 1] += src[i] + src[i + 1]; i += 2; continue; }
      if (src[i] === '$' && src[i + 1] === '{') {
        i += 2;
        const start = i;
        code(1);
        parts.push({ expr: src.slice(start, i - 1) });
        parts.push('');
        continue;
      }
      parts[parts.length - 1] += src[i++];
    }
    i++;
    return parts;
  };
  const readRegex = () => {
    i++;
    let cls = false;
    while (i < n) {
      const c = src[i];
      if (c === '\\') { i += 2; continue; }
      if (c === '[') cls = true;
      else if (c === ']') cls = false;
      else if (c === '/' && !cls) break;
      else if (c === '\n') break;
      i++;
    }
    i++;
    while (/[a-z]/i.test(src[i] || '')) i++;
  };
  // Parse code until the matching "}" when depth > 0 (inside ${ }), or to the end.
  function code(depth = 0) {
    let braces = 0;
    while (i < n) {
      const c = src[i];
      if (c === '/' && src[i + 1] === '/') { while (i < n && src[i] !== '\n') i++; continue; }
      if (c === '/' && src[i + 1] === '*') { const e = src.indexOf('*/', i + 2); i = e < 0 ? n : e + 2; continue; }
      if (c === '"' || c === "'") { out.push({ kind: 'string', value: readString(c) }); last = 'a'; continue; }
      if (c === '`') { out.push({ kind: 'template', parts: readTemplate() }); last = 'a'; continue; }
      if (c === '/') {
        if (!last || '(,=:[!&|?{};+-*%<>~^'.includes(last) || /\breturn$|\btypeof$/.test(src.slice(Math.max(0, i - 8), i).trimEnd())) { readRegex(); last = 'a'; continue; }
      }
      if (c === '{') braces++;
      if (c === '}') {
        if (depth && braces === 0) { i++; return; }
        braces--;
      }
      if (!/\s/.test(c)) last = c;
      i++;
    }
  }
  code(0);
  return out;
}

const unescape = (s) => s.replace(/\\n/g, '\n').replace(/\\(["'`\\])/g, '$1').replace(/\\u\{([0-9a-f]+)\}/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/\\u([0-9a-f]{4})/gi, (_, h) => String.fromCharCode(parseInt(h, 16))).replace(/\\x([0-9a-f]{2})/gi, (_, h) => String.fromCharCode(parseInt(h, 16)));
const ATTRS = /\b(placeholder|title|aria-label|alt|data-part-word)="([^"]*)"/g;
const MARK = '\u0000';

// One literal → keys. Expressions become {0}, {1}, … numbered per key.
export function keysOf(lit) {
  const parts = lit.kind === 'string' ? [lit.value] : lit.parts;
  let joined = '';
  for (const p of parts) joined += typeof p === 'string' ? unescape(p) : MARK;
  const keys = [];
  const number = (text) => {
    let k = 0;
    return text.replace(new RegExp(MARK, 'g'), () => `{${k++}}`);
  };
  const push = (text) => {
    const t = number(text).replace(/\s+/g, ' ').trim();
    if (HANGUL.test(t)) keys.push(t);
  };
  for (const m of joined.matchAll(ATTRS)) push(m[2]);
  for (let run of joined.split(/<[^<>]*>/)) {
    // A literal can start or end inside a tag ('<label>비밀번호<input name="password" …="'): cut those bits.
    run = run.replace(/<[a-zA-Z/][^<>]*$/, '').replace(/^[^<>"]*"(?:\s+[\w-]+(?:="[^"]*"|=\u0000)?)*\s*\/?>|^\u0000(?:\s+[\w-]+(?:="[^"]*"|=\u0000)?)*"?\s*\/?>/, '');
    // A piece of a tag (`data-to="완료" aria-label="…"` passed to a helper): only its visible attributes.
    if (/^\s*(?:[\w-]+(?:="[^"]*")?\s+)*[\w-]+=["\u0000]/.test(run)) { for (const m of run.matchAll(ATTRS)) push(m[2]); continue; }
    if (/\\[sd]|\(\?[:=!]/.test(run)) continue; // a regex source, not text
    push(run);
  }
  return keys;
}

function walk(dir) {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

export function extract() {
  const keys = new Map();
  const add = (key, file) => {
    const e = keys.get(key) || { files: new Set() };
    e.files.add(file);
    keys.set(key, e);
  };
  const files = [
    ...readdirSync(join(root, 'web/src')).filter((f) => f.endsWith('.js') && !SKIP.has(f)).map((f) => join(root, 'web/src', f)),
    ...walk(join(root, 'src')).filter((f) => f.endsWith('.js'))
  ];
  for (const file of files) {
    const rel = relative(root, file);
    for (const lit of literals(readFileSync(file, 'utf8'))) for (const k of keysOf(lit)) add(k, rel);
  }
  // App shell: text between tags and the same attributes.
  const shell = readFileSync(join(root, 'public/app/index.html'), 'utf8').replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<!--[\s\S]*?-->/g, '');
  for (const k of keysOf({ kind: 'string', value: shell })) add(k, 'public/app/index.html');
  return new Map([...keys].sort(([a], [b]) => a.localeCompare(b)));
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const keys = extract();
  if (process.argv.includes('--check')) {
    // CI: every UI string has English, and web/src/02-i18n-en.js is built from i18n/en.json.
    const { uiKey } = await import('./i18n-filter.mjs');
    const en = JSON.parse(readFileSync(join(root, 'i18n/en.json'), 'utf8'));
    const missing = [...keys].filter(([k, v]) => !(k in en) && uiKey(k, [...v.files]));
    const built = readFileSync(join(root, 'web/src/02-i18n-en.js'), 'utf8');
    const sorted = Object.fromEntries(Object.entries(en).sort(([a], [b]) => a.localeCompare(b)));
    if (!built.includes('var EN = ' + JSON.stringify(sorted) + ';')) { console.error('web/src/02-i18n-en.js is out of date. Run `npm run i18n`.'); process.exit(1); }
    if (missing.length) { console.error(`${missing.length} UI strings have no English in i18n/en.json:\n` + missing.map(([k]) => '  ' + k).join('\n')); process.exit(1); }
    console.log(`✓ English for all ${keys.size} UI strings (${Object.keys(en).length} entries).`);
  } else if (process.argv.includes('--missing')) {
    const en = existsSync(join(root, 'i18n/en.json')) ? JSON.parse(readFileSync(join(root, 'i18n/en.json'), 'utf8')) : {};
    const missing = [...keys.keys()].filter((k) => !(k in en));
    console.log(JSON.stringify(missing, null, 1));
    console.error(`${missing.length} of ${keys.size} keys untranslated.`);
  } else {
    const out = Object.fromEntries([...keys].map(([k, v]) => [k, [...v.files].sort()]));
    writeFileSync(join(root, 'i18n/keys.json'), JSON.stringify(out, null, 1) + '\n');
    console.log(`✓ ${keys.size} keys → i18n/keys.json`);
  }
}
