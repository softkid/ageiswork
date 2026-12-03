// v4 F8 · global opportunity feed (docs/PRD-v4.md). Global first:
//   - live: Devpost's public hackathon listing (JSON, the one its own hackathon page loads),
//     synced daily by cron and on demand, cached in the platform D1 (`opportunities`).
//   - catalog: hand-picked global programs (hackathon hubs, accelerators, crowdfunding, startup
//     competitions) with their official pages; Korea-specific ones follow the global ones.
// None of these platforms accept submissions through a public API, so Pulse prepares the
// application and links to the official page; the team submits there and tracks the status here.
import { all, run, nowIso } from './lib.js';

const DEVPOST = 'https://devpost.com/api/hackathons';
const PAGES = 5;            // 9 per page on Devpost → up to ~45 open / upcoming hackathons
const UA = 'SysnalPulse/1.0 (+https://pulse.sysnal.com)';

// Hackathon hubs and programs. `region` 'global' first; 'kr' for Korea-specific ones.
export const CATALOG = [
  // Hackathon hubs
  { id: 'devpost', kind: 'hackathon', region: 'global', title: 'Devpost', url: 'https://devpost.com/hackathons', desc: 'The largest global hackathon hub: online and in-person hackathons, prizes from sponsors.', live: true },
  { id: 'mlh', kind: 'hackathon', region: 'global', title: 'Major League Hacking (MLH)', url: 'https://mlh.io', desc: 'Official student hackathon league: weekend hackathons worldwide, Global Hack Weeks, Fellowship.' },
  { id: 'ethglobal', kind: 'hackathon', region: 'global', title: 'ETHGlobal', url: 'https://ethglobal.com/events', desc: 'Web3 / Ethereum hackathons, online and in major cities.' },
  { id: 'devfolio', kind: 'hackathon', region: 'global', title: 'Devfolio', url: 'https://devfolio.co/hackathons', desc: 'Hackathons across India and online, many Web3 and AI tracks.' },
  { id: 'lablab', kind: 'hackathon', region: 'global', title: 'lablab.ai', url: 'https://lablab.ai/event', desc: 'Online AI hackathons with model providers; teams form on the platform.' },
  { id: 'kaggle', kind: 'competition', region: 'global', title: 'Kaggle Competitions', url: 'https://www.kaggle.com/competitions', desc: 'Data science and machine-learning competitions with prizes.' },
  { id: 'taikai', kind: 'hackathon', region: 'global', title: 'TAIKAI', url: 'https://taikai.network/hackathons', desc: 'Corporate and Web3 hackathons, mostly Europe and online.' },
  { id: 'hackerearth', kind: 'hackathon', region: 'global', title: 'HackerEarth Hackathons', url: 'https://www.hackerearth.com/challenges/hackathon/', desc: 'Corporate innovation hackathons and coding challenges.' },
  // Accelerators / early-stage investors
  { id: 'yc', kind: 'accelerator', region: 'global', title: 'Y Combinator', url: 'https://www.ycombinator.com/apply', desc: 'Batch accelerator with standard investment; apply online with a short video.' },
  { id: 'techstars', kind: 'accelerator', region: 'global', title: 'Techstars', url: 'https://www.techstars.com/accelerators', desc: 'Three-month accelerators by city and industry.' },
  { id: '500', kind: 'accelerator', region: 'global', title: '500 Global', url: 'https://500.co', desc: 'Early-stage venture fund and accelerator programs in many regions.' },
  { id: 'antler', kind: 'accelerator', region: 'global', title: 'Antler', url: 'https://www.antler.co', desc: 'Day-zero investor: residency programs to find co-founders and build.' },
  { id: 'ef', kind: 'accelerator', region: 'global', title: 'Entrepreneur First', url: 'https://www.joinef.com', desc: 'Pre-team, pre-idea talent investor.' },
  { id: 'plugandplay', kind: 'accelerator', region: 'global', title: 'Plug and Play', url: 'https://www.plugandplaytechcenter.com', desc: 'Industry accelerators connecting startups with corporates.' },
  { id: 'alchemist', kind: 'accelerator', region: 'global', title: 'Alchemist Accelerator', url: 'https://www.alchemistaccelerator.com', desc: 'Accelerator for enterprise / B2B startups.' },
  // Crowdfunding and launch
  { id: 'kickstarter', kind: 'crowdfunding', region: 'global', title: 'Kickstarter', url: 'https://www.kickstarter.com/start', desc: 'Reward crowdfunding for creative and hardware projects.' },
  { id: 'indiegogo', kind: 'crowdfunding', region: 'global', title: 'Indiegogo', url: 'https://www.indiegogo.com/start-a-campaign', desc: 'Reward crowdfunding and InDemand for tech products.' },
  { id: 'wefunder', kind: 'crowdfunding', region: 'global', title: 'Wefunder', url: 'https://wefunder.com/raise', desc: 'Equity crowdfunding (US Reg CF).' },
  { id: 'republic', kind: 'crowdfunding', region: 'global', title: 'Republic', url: 'https://republic.com/raise', desc: 'Equity crowdfunding and community rounds.' },
  { id: 'producthunt', kind: 'crowdfunding', region: 'global', title: 'Product Hunt launch', url: 'https://www.producthunt.com/launch', desc: 'Launch day for early adopters and press.' },
  // Startup competitions
  { id: 'startupbattlefield', kind: 'competition', region: 'global', title: 'TechCrunch Startup Battlefield', url: 'https://techcrunch.com/startup-battlefield/', desc: 'Pitch competition at TechCrunch Disrupt.' },
  { id: 'slush100', kind: 'competition', region: 'global', title: 'Slush 100', url: 'https://slush.org', desc: 'Pitch competition at Slush (Helsinki).' },
  { id: 'websummit', kind: 'competition', region: 'global', title: 'Web Summit PITCH', url: 'https://websummit.com', desc: 'Startup pitch competition at Web Summit events.' },
  { id: 'hultprize', kind: 'competition', region: 'global', title: 'Hult Prize', url: 'https://www.hultprize.org', desc: 'Student social-impact startup competition.' },
  { id: 'mitsolve', kind: 'competition', region: 'global', title: 'MIT Solve', url: 'https://solve.mit.edu', desc: 'Global challenges for tech-based social impact solutions.' },
  { id: 'startupworldcup', kind: 'competition', region: 'global', title: 'Startup World Cup', url: 'https://www.startupworldcup.io', desc: 'Regional pitch events leading to a global final.' },
  // Korea
  { id: 'kstartup', kind: 'competition', region: 'kr', title: 'K-Startup (창업지원사업)', url: 'https://www.k-startup.go.kr', desc: 'Government startup programs and competitions in Korea.' },
  { id: 'wadiz', kind: 'crowdfunding', region: 'kr', title: 'Wadiz', url: 'https://www.wadiz.kr', desc: 'Korean reward and equity crowdfunding.' },
  { id: 'tumblbug', kind: 'crowdfunding', region: 'kr', title: 'Tumblbug', url: 'https://tumblbug.com', desc: 'Korean creative-project crowdfunding.' }
];

const MONTHS = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
const ymd = (y, m, d) => `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
// "Nov 01 - Dec 15, 2026" | "Dec 01, 2026 - Jan 15, 2027" | "Nov 01 - 15, 2026" → { start, end }
export function parsePeriod(text) {
  const s = String(text || '').replace(/\s+/g, ' ').trim();
  const [left = '', right = ''] = s.split(/\s[-–]\s/);
  const r = right.match(/^(?:([A-Za-z]{3})[a-z]*\.?\s+)?(\d{1,2}),?\s+(\d{4})$/);
  const l = left.match(/^([A-Za-z]{3})[a-z]*\.?\s+(\d{1,2})(?:,?\s+(\d{4}))?$/);
  if (!r || !l) {
    const one = s.match(/^([A-Za-z]{3})[a-z]*\.?\s+(\d{1,2}),?\s+(\d{4})$/);
    if (!one || !MONTHS[one[1].toLowerCase()]) return { start: null, end: null };
    const day = ymd(one[3], MONTHS[one[1].toLowerCase()], one[2]);
    return { start: day, end: day };
  }
  const endMonth = MONTHS[(r[1] || l[1]).toLowerCase()];
  const startMonth = MONTHS[l[1].toLowerCase()];
  if (!endMonth || !startMonth) return { start: null, end: null };
  const endYear = Number(r[3]);
  const startYear = l[3] ? Number(l[3]) : startMonth > endMonth ? endYear - 1 : endYear;
  return { start: ymd(startYear, startMonth, l[2]), end: ymd(endYear, endMonth, r[2]) };
}

const strip = (html) => String(html || '').replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
const httpsUrl = (u) => { try { const x = new URL(String(u || ''), 'https://devpost.com'); return x.protocol === 'https:' ? x.href : ''; } catch { return ''; } };

// One Devpost listing item → opportunities row (or null when unusable).
export function fromDevpost(h, now = nowIso()) {
  if (!h || h.id == null || !h.title || !h.url) return null;
  const url = httpsUrl(h.url);
  if (!url) return null;
  const location = strip(h.displayed_location?.location ?? h.location ?? '');
  const { start, end } = parsePeriod(h.submission_period_dates);
  return {
    id: `devpost:${h.id}`,
    source: 'devpost',
    kind: 'hackathon',
    title: strip(h.title).slice(0, 200),
    url,
    organizer: strip(h.organization_name).slice(0, 120),
    location: location.slice(0, 120),
    online: /online/i.test(location) ? 1 : 0,
    starts_on: start,
    ends_on: end,
    period: strip(h.submission_period_dates).slice(0, 80),
    prize: strip(h.prize_amount).slice(0, 60),
    themes: JSON.stringify((Array.isArray(h.themes) ? h.themes : []).map((t) => strip(t?.name ?? t)).filter(Boolean).slice(0, 8)),
    image: httpsUrl(h.thumbnail_url).slice(0, 500),
    registrations: Math.max(0, Math.round(Number(h.registrations_count) || 0)),
    open_state: strip(h.open_state).slice(0, 20),
    invite_only: h.invite_only ? 1 : 0,
    fetched_at: now
  };
}

// Tests point this at a local mock (http://127.0.0.1 only); production uses Devpost.
const devpostBase = (env) => /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?\//.test(String(env.DEVPOST_API_URL || '') + '/') ? env.DEVPOST_API_URL : DEVPOST;

export async function syncDevpost(env) {
  const db = env.PLATFORM_DB || env.DB;
  const now = nowIso();
  const rows = [];
  try {
    for (let page = 1; page <= PAGES; page++) {
      const res = await fetch(`${devpostBase(env)}?status[]=upcoming&status[]=open&order_by=deadline&page=${page}`, {
        headers: { accept: 'application/json', 'user-agent': UA }, signal: AbortSignal.timeout(15000)
      });
      if (!res.ok) throw new Error(`devpost ${res.status}`);
      const data = await res.json();
      const list = Array.isArray(data?.hackathons) ? data.hackathons : [];
      rows.push(...list.map((h) => fromDevpost(h, now)).filter(Boolean));
      if (list.length === 0 || rows.length >= (Number(data?.meta?.total_count) || Infinity)) break;
    }
    if (!rows.length) throw new Error('devpost: no hackathons in the response');
    const cols = ['id', 'source', 'kind', 'title', 'url', 'organizer', 'location', 'online', 'starts_on', 'ends_on', 'period', 'prize', 'themes', 'image', 'registrations', 'open_state', 'invite_only', 'fetched_at'];
    const upsert = `INSERT INTO opportunities (${cols.join(',')}) VALUES (${cols.map(() => '?').join(',')})
      ON CONFLICT(id) DO UPDATE SET ${cols.slice(1).map((c) => `${c} = excluded.${c}`).join(', ')}`;
    await db.batch([
      ...rows.map((r) => db.prepare(upsert).bind(...cols.map((c) => r[c]))),
      // Listings that left the feed (closed / ended) are dropped.
      db.prepare(`DELETE FROM opportunities WHERE source = 'devpost' AND fetched_at <> ?`).bind(now),
      db.prepare(`INSERT INTO opportunity_sync (source, synced_at, ok, count, error) VALUES ('devpost', ?, 1, ?, '')
        ON CONFLICT(source) DO UPDATE SET synced_at = excluded.synced_at, ok = 1, count = excluded.count, error = ''`).bind(now, rows.length)
    ]);
    return { ok: true, count: rows.length };
  } catch (error) {
    console.error('opportunity-sync', String(error?.message || error));
    await run(db, `INSERT INTO opportunity_sync (source, synced_at, ok, count, error) VALUES ('devpost', ?, 0, 0, ?)
      ON CONFLICT(source) DO UPDATE SET synced_at = excluded.synced_at, ok = 0, error = excluded.error`, now, String(error?.message || error).slice(0, 300)).catch(() => {});
    return { ok: false, error: String(error?.message || error) };
  }
}

export async function syncOpportunities(env) {
  return { devpost: await syncDevpost(env) };
}

export async function liveOpportunities(env) {
  const db = env.PLATFORM_DB || env.DB;
  const [items, sync] = await Promise.all([
    all(db, 'SELECT * FROM opportunities ORDER BY ends_on IS NULL, ends_on').catch(() => []),
    all(db, 'SELECT * FROM opportunity_sync').catch(() => [])
  ]);
  return {
    items: items.map((r) => ({ ...r, online: Boolean(r.online), invite_only: Boolean(r.invite_only), themes: JSON.parse(r.themes || '[]') })),
    sync: Object.fromEntries(sync.map((s) => [s.source, { synced_at: s.synced_at, ok: Boolean(s.ok), count: s.count, error: s.error }]))
  };
}
