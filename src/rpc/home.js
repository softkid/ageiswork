// V3 member home in one round trip (docs/PRD-v3.md F1, §7 "홈은 RPC 한 번(gs_home)으로").
// Returns only what the 홈 · 등록 · 알림 · 나 tabs need, filtered in SQL instead of
// shipping every record (gs_snapshot + gs_project_snapshot + gs_scrum_snapshot).
import { all, first, parse, seoulDate, monday } from '../lib.js';
import { rowToItem, decorate, TASK, SOURCE_KINDS } from './records.js';
import { workspaceHeader, milestoneJson } from './workspace.js';
import { syncMine } from './suggestions.js';
import { syncBadges, recentAwards } from './recognition.js';

export const INBOX_DAYS = 14;

// "assigned to ?" / "collaborator ?" over the JSON body.
const ASSIGNED = `(json_extract(data, '$.person') = ?1 OR EXISTS (SELECT 1 FROM json_each(data, '$.coowners') WHERE value = ?1))`;
const COLLAB = `EXISTS (SELECT 1 FROM json_each(data, '$.collabPeople') WHERE value = ?1)`;
const STATUS = `json_extract(data, '$.status')`;

export async function gs_home(ctx) {
  const db = ctx.db;
  const me = ctx.me;
  const day = seoulDate();
  const since = new Date(Date.now() - INBOX_DAYS * 864e5).toISOString();
  const [header, openTasks, related, refs, milestones, entries, scrumSettings] = await Promise.all([
    workspaceHeader(ctx),
    // Every open task in the team: my 지금 할 일, duplicate check on quick add, "기존 태스크 연결".
    all(db, `SELECT * FROM records WHERE deleted_at IS NULL AND kind = ? AND ${STATUS} NOT IN ('완료', '취소') ORDER BY created_at`, TASK),
    // 알림 (recent activity on my work), 나에게 온 요청 (open collaboration asks, records I am DRI of), and decisions
    // waiting for me to confirm (managers: all; part leads: their parts), and open decisions tasks wait on (V4.4).
    all(db, `SELECT * FROM records WHERE deleted_at IS NULL AND (
        ((${ASSIGNED} OR ${COLLAB}) AND updated_at >= ?2)
        OR (${COLLAB} AND ${STATUS} NOT IN ('확정', '완료', '취소'))
        OR (?3 = 1 AND kind = '주요 결정' AND ${STATUS} = '미확정')
        OR (kind = '주요 결정' AND ${STATUS} = '미확정' AND json_extract(data, '$.part') IN (SELECT value FROM json_each(?4)))
        OR (json_extract(data, '$.dri') = ?1 AND ${STATUS} NOT IN ('확정', '완료', '취소'))
        OR (kind = '주요 결정' AND ${STATUS} NOT IN ('확정', '취소') AND id IN (
          SELECT j.value FROM records t, json_each(t.data, '$.blockedBy') j WHERE t.deleted_at IS NULL AND t.kind = '태스크'))
      ) ORDER BY created_at`, me, since, ctx.manager ? 1 : 0, JSON.stringify(ctx.leadParts || [])),
    // Lightweight pickers for the record editor (근거 기록 / 연결 태스크).
    all(db, `SELECT id, kind, week, json_extract(data, '$.title') AS title FROM records
      WHERE deleted_at IS NULL AND kind IN (${[TASK, ...SOURCE_KINDS].map(() => '?').join(',')}) ORDER BY created_at`, TASK, ...SOURCE_KINDS),
    all(db, 'SELECT * FROM milestones ORDER BY round_no'),
    all(db, 'SELECT * FROM scrum_entries WHERE day = ? AND member_id = ? ORDER BY phase', day, me),
    first(db, 'SELECT * FROM scrum_settings WHERE id = ?', 'main')
  ]);

  const rows = new Map();
  for (const row of [...openTasks, ...related]) rows.set(row.id, row);
  const items = [...rows.values()].map(rowToItem);
  const byId = await linkTargets(db, items);
  const decorated = decorate(items, byId);
  // AI 제안함 (F3): stalled-task suggestions are created / expired here for the viewer.
  const suggestions = await syncMine(ctx, decorated.filter((item) => item.kind === TASK && !['완료', '취소'].includes(item.status)));
  // Badges (V3.2 recognition): award what this week's records earn; never block the home on it.
  let badges = [];
  try {
    await syncBadges(ctx);
    badges = await recentAwards(ctx);
  } catch (error) {
    console.error('badges', String(error?.message || error));
  }

  return {
    ...header,
    home: {
      today: day,
      week: monday(day),
      inbox_since: since,
      generated_at: new Date().toISOString(),
      tasks: decorated.filter((item) => item.kind === TASK),
      records: decorated.filter((item) => item.kind !== TASK),
      milestones: milestones.map(milestoneJson),
      suggestions,
      badges,
      checkin: {
        records: entries.map((e) => ({
          id: e.id, day: e.day, member_id: e.member_id, phase: e.phase, status: e.status,
          content: parse(e.content, {}), version: e.version, updated_at: e.updated_at
        })),
        settings: scrumSettings ? {
          morning_start: scrumSettings.morning_start, morning_end: scrumSettings.morning_end,
          evening_start: scrumSettings.evening_start, evening_end: scrumSettings.evening_end
        } : {}
      }
    },
    refs: refs.filter((r) => r.kind !== TASK).map((r) => ({ id: r.id, week: r.week, kind: r.kind, title: r.title })),
    taskRefs: refs.filter((r) => r.kind === TASK).map((r) => ({ id: r.id, week: r.week, title: r.title }))
  };
}

// Titles of linked task / source summary (for decorate), fetched only for the ids in play.
async function linkTargets(db, items) {
  const wanted = [...new Set(items.flatMap((item) => [item.linkedTaskId, item.sourceSummaryId]).filter((id) => typeof id === 'string' && id))];
  const byId = new Map();
  for (let i = 0; i < wanted.length; i += 90) {
    const chunk = wanted.slice(i, i + 90);
    const rows = await all(db, `SELECT id, json_extract(data, '$.title') AS title, deleted_at FROM records WHERE id IN (${chunk.map(() => '?').join(',')})`, ...chunk);
    for (const row of rows) byId.set(row.id, { title: row.title, ...(row.deleted_at ? { deletedAt: row.deleted_at } : {}) });
  }
  return byId;
}
