// V3.1 · investor update share links (docs/PRD-v3.md F9). A manager publishes an edited update as a
// read-only page at /share/<token> that needs no login and expires. The page shows exactly the text
// that was published (stored with the link); only the token's SHA-256 is kept, so a database
// export cannot be turned back into working links.
import { all, first, run, nowIso, uuid, text, int, fail, notFound } from '../lib.js';
import { requireManager } from '../context.js';

const enc = new TextEncoder();
const b64url = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const sha256 = async (s) => b64url(await crypto.subtle.digest('SHA-256', enc.encode(s)));
export const MAX_DAYS = 90;

const linkJson = (row, now = nowIso()) => ({
  id: row.id, kind: row.kind, title: row.title, body: row.body, created_by: row.created_by, created_at: row.created_at,
  expires_at: row.expires_at, revoked_at: row.revoked_at, views: row.views, last_viewed_at: row.last_viewed_at,
  status: row.revoked_at ? 'revoked' : row.expires_at <= now ? 'expired' : 'active'
});

// input.action: list | create { title, body, days } | revoke { id }
export async function gs_share_links(ctx, { input = {} }) {
  requireManager(ctx);
  const db = ctx.db;
  if (input.action === 'list') return (await all(db, 'SELECT * FROM share_links ORDER BY created_at DESC LIMIT 50')).map((r) => linkJson(r));
  if (input.action === 'create') {
    const title = text(input.title, 160, { required: true, label: '제목' });
    const body = text(input.body, 20000, { required: true, label: '본문' });
    const days = int(input.days ?? 14, { min: 1, max: MAX_DAYS, label: '공개 기간(일)' });
    const token = b64url(crypto.getRandomValues(new Uint8Array(24)));
    const now = new Date();
    const row = {
      id: uuid(), token_hash: await sha256(token), kind: 'investor_update', title, body, created_by: ctx.me,
      created_at: now.toISOString(), expires_at: new Date(now.getTime() + days * 864e5).toISOString(), revoked_at: null, views: 0, last_viewed_at: null,
      lang: ctx.lang === 'en' ? 'en' : 'ko'
    };
    await run(db, 'INSERT INTO share_links (id, token_hash, kind, title, body, created_by, created_at, expires_at, lang) VALUES (?,?,?,?,?,?,?,?,?)',
      row.id, row.token_hash, row.kind, row.title, row.body, row.created_by, row.created_at, row.expires_at, row.lang);
    // The token is returned once; it cannot be looked up again.
    return { ...linkJson(row), path: `${ctx.env.SHARE_PREFIX || '/share/'}${token}` };
  }
  if (input.action === 'revoke') {
    const row = await first(db, 'SELECT * FROM share_links WHERE id = ?', input.id);
    if (!row) notFound('공유 링크를 찾을 수 없어요.');
    if (!row.revoked_at) await run(db, 'UPDATE share_links SET revoked_at = ? WHERE id = ?', nowIso(), row.id);
    return linkJson(await first(db, 'SELECT * FROM share_links WHERE id = ?', row.id));
  }
  fail('지원하지 않는 작업이에요.', '22023');
}

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// Plain text → HTML: "## " headings, "- " list items, blank lines between paragraphs. Nothing else.
export function renderBody(body) {
  const out = [];
  let list = false;
  const close = () => { if (list) { out.push('</ul>'); list = false; } };
  for (const raw of String(body).split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) { close(); continue; }
    if (/^#{1,3}\s+/.test(line)) { close(); out.push(`<h2>${esc(line.replace(/^#{1,3}\s+/, ''))}</h2>`); continue; }
    if (/^[-•*]\s+/.test(line)) { if (!list) { out.push('<ul>'); list = true; } out.push(`<li>${esc(line.replace(/^[-•*]\s+/, ''))}</li>`); continue; }
    close();
    out.push(`<p>${esc(line)}</p>`);
  }
  close();
  return out.join('\n');
}

export const PAGE_HEADERS = {
  'content-type': 'text/html; charset=utf-8',
  'cache-control': 'no-store',
  'x-robots-tag': 'noindex, nofollow',
  'referrer-policy': 'no-referrer',
  'x-content-type-options': 'nosniff',
  'x-frame-options': 'DENY',
  'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'"
};
export const STYLE = `body{margin:0;background:#191719;color:#EAE5DF;font:16px/1.65 "Apple SD Gothic Neo","Malgun Gothic",system-ui,sans-serif}
main{max-width:720px;margin:0 auto;padding:40px 20px 64px}.kicker{color:#B4A8AD;font-size:.85rem;margin:0}
h1{font-size:1.7rem;line-height:1.3;margin:6px 0 24px}h2{font-size:1.05rem;margin:28px 0 8px;color:#C58A91}
ul{padding-left:20px;margin:0 0 12px}li{margin:4px 0}p{margin:0 0 12px}footer{margin-top:40px;color:#B4A8AD;font-size:.8rem;border-top:1px solid #3D363C;padding-top:12px}
@media (prefers-color-scheme: light){body{background:#FAF8F6;color:#221E22}.kicker,footer{color:#6B5F65}h2{color:#7B3339}}`;
const page = (title, inner, status = 200, lang = 'ko') => new Response(`<!doctype html><html lang="${lang === 'en' ? 'en' : 'ko'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>${esc(title)}</title><style>${STYLE}</style></head><body><main>${inner}</main></body></html>`, { status, headers: PAGE_HEADERS });

// GET /share/<token>. The page chrome follows the language the update was published in; a link
// that cannot be opened says so in both languages (its language is unknown).
const SHARE_WORDS = {
  ko: { shared: (d) => `${d} 공유`, footer: (d) => `읽기 전용 공유 페이지예요. ${d}까지 열 수 있어요.`, date: (iso) => iso.slice(0, 10).replaceAll('-', '.') },
  en: { shared: (d) => `Shared ${d}`, footer: (d) => `Read-only page, open until ${d}.`, date: (iso) => new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'Asia/Seoul' }) }
};
export async function handleShare(request, env, token) {
  if (request.method !== 'GET' && request.method !== 'HEAD') return page('Not supported · 지원하지 않는 요청', '<h1>Not supported.</h1><p>지원하지 않는 요청이에요.</p>', 405);
  const gone = page('Link unavailable · 열 수 없는 링크', '<h1>This link is no longer available</h1><p>It has expired or sharing was stopped. Ask the sender for a new link.</p><p>링크가 만료되었거나 공유가 중지되었어요. 보낸 분께 새 링크를 요청해 주세요.</p>', 404);
  if (!/^[A-Za-z0-9_-]{20,64}$/.test(token)) return gone;
  const row = await first(env.DB, 'SELECT * FROM share_links WHERE token_hash = ?', await sha256(token));
  const now = nowIso();
  if (!row || row.revoked_at || row.expires_at <= now) return gone;
  if (request.method === 'GET') await run(env.DB, 'UPDATE share_links SET views = views + 1, last_viewed_at = ? WHERE id = ?', now, row.id);
  const ws = await first(env.DB, 'SELECT brand FROM workspace WHERE id = ?', 'main');
  const lang = row.lang === 'en' ? 'en' : 'ko';
  const W = SHARE_WORDS[lang];
  return page(row.title, `<p class="kicker">${esc(ws?.brand || '')} · ${esc(W.shared(W.date(row.created_at)))}</p><h1>${esc(row.title)}</h1>${renderBody(row.body)}
    <footer>${esc(W.footer(W.date(row.expires_at)))}</footer>`, 200, lang);
}
