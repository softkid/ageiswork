import { first, run, denied, nowIso, parse } from './lib.js';

export const memberJson = (m) => m && ({
  id: m.id,
  name: m.name,
  email: m.email || '',
  position: m.position || '',
  access_role: m.access_role,
  active: Boolean(m.active),
  operations: parse(m.operations, []),
  lead_parts: parse(m.lead_parts, []),
  development: parse(m.development, []),
  version: m.version
});

// Resolve the signed-in user's member row. Unlinked or inactive users get 42501,
// which the frontend renders as the "승인 대기" screen.
export async function loadContext(env, user) {
  if (!user) denied('로그인이 필요해요.');
  const db = env.DB;
  let member = await first(db, 'SELECT * FROM members WHERE auth_user_id = ?', user.id);
  if (!member && user.email_confirmed_at) {
    // A manager may pre-register a slot with this e-mail and mark it active.
    const slot = await first(db, 'SELECT * FROM members WHERE auth_user_id IS NULL AND active = 1 AND email = ?', user.email);
    if (slot) {
      await run(db, 'UPDATE members SET auth_user_id = ?, updated_at = ? WHERE id = ? AND auth_user_id IS NULL', user.id, nowIso(), slot.id);
      await run(env.PLATFORM_DB || db, "UPDATE auth_users SET signup_status = 'active' WHERE id = ?", user.id);
      member = { ...slot, auth_user_id: user.id };
    }
  }
  if (!member || !member.active) denied('팀 관리자의 승인이 필요해요.');
  const manager = member.access_role === 'owner' || member.access_role === 'admin';
  // F5: a lead is a member with lead parts (checked against live parts).
  const leadParts = parse(member.lead_parts, []);
  const live = leadParts.length ? new Set((await db.prepare('SELECT id FROM parts WHERE active = 1').all()).results.map((p) => p.id)) : new Set();
  const lead = leadParts.filter((id) => live.has(id));
  return { env, db, user, member, me: member.id, role: member.access_role, manager, owner: member.access_role === 'owner', leadParts: lead };
}

// Lead of the part the record belongs to (PRD-v3 F5).
export const leadsPart = (ctx, part) => Boolean(part) && (ctx.leadParts || []).includes(part);

export const requireManager = (ctx) => { if (!ctx.manager) denied('관리자만 처리할 수 있어요.'); };
