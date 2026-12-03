// V3.2 · recognition (docs/PRD-v3.md F14): 칭찬 카드 (peer thank-you cards with a sticker, tied to a
// record when possible) and badges awarded by rules on what the team already records. No leaderboard:
// people are listed by name, and team badges celebrate shared results.
// Files in web/src share one scope (joined in name order by scripts/build-web.mjs).

var stickers = {
  thanks: ["💐", "고마워요"],
  helper: ["🤝", "든든한 도움"],
  collab: ["🧩", "협업 최고"],
  fast: ["⚡", "빠른 실행"],
  quality: ["🔍", "꼼꼼한 마무리"],
  idea: ["💡", "좋은 아이디어"],
  owner: ["🏁", "끝까지 책임"]
};
var badgeInfo = {
  first_done: ["🌱", "첫 완료", "처음으로 태스크를 완료했어요."],
  checkin_streak: ["📅", "체크인 꾸준왕", "한 주에 체크인을 8번 이상 제출했어요."],
  on_time: ["⏰", "약속 지킴이", "한 주에 마감이 있는 태스크 3건 이상을 마감 안에 끝냈어요."],
  fast_finisher: ["🚀", "빠른 마무리", "한 주에 등록 후 3일 안에(마감이 있으면 마감 안에) 끝낸 태스크가 3건 이상이에요."],
  collaborator: ["🧩", "협업 파트너", "한 주에 나에게 온 협업 요청 3건 이상을 마무리했어요."],
  unblocker: ["🔓", "막힘 해결사", "한 주에 맡은 미해결 이슈를 해결했어요."],
  decision_owner: ["🧭", "결정 책임자", "최종 책임자로서 주요 결정을 확정까지 이끌었어요."],
  kudos_star: ["🌟", "칭찬 스타", "한 달에 동료 칭찬 카드를 3장 이상 받았어요."],
  milestone_hero: ["🏆", "마일스톤 공헌", "달성한 마일스톤의 태스크를 완료했어요."],
  team_checkin: ["🙌", "다 함께 체크인", "한 주 동안 팀원 모두가 체크인을 4번 이상 했어요."],
  team_milestone: ["🎉", "마일스톤 달성", "팀이 마일스톤을 달성했어요."]
};
var TEAM_ID = "team";
var badgeChip = (id, count = 0, title = "") => {
  const [emoji, name, how] = badgeInfo[id] || ["🏅", id, ""];
  return `<span class="badge-chip" title="${esc(title || how)}"><span aria-hidden="true">${emoji}</span>${esc(name)}${count > 1 ? `<b>×${count}</b>` : ""}</span>`;
};
var periodLabel = (award) => /^\d{4}-\d{2}-\d{2}$/.test(award.period) ? `${dateLabel(award.period)} 주` : /^\d{4}-\d{2}$/.test(award.period) ? `${award.period.replace("-", ".")}월` : award.evidence?.title || "";

// ── data ──
var recognitionLoading = false;
async function loadRecognition(force = false) {
  if (recognitionLoading || (state.recognition && !force)) return;
  recognitionLoading = true;
  try {
    state.recognition = await rpc("gs_recognition", { input: { action: "board" } });
  } catch (error) {
    state.recognition = { kudos: [], awards: [], kudos_left_today: 0, error: error.message };
  } finally {
    recognitionLoading = false;
  }
  if (["kudos", "me", "pulse"].includes(state.screen)) render();
}
var awardsOf = (memberId) => (state.recognition?.awards || []).filter((a) => a.member_id === memberId);
function badgeShelf(awards) {
  const counts = new Map();
  for (const a of awards) counts.set(a.badge, (counts.get(a.badge) || 0) + 1);
  return [...counts.entries()].sort((a, b) => Object.keys(badgeInfo).indexOf(a[0]) - Object.keys(badgeInfo).indexOf(b[0])).map(([id, n]) => badgeChip(id, n)).join("");
}
function kudosItem(k) {
  const [emoji, label] = stickers[k.sticker] || ["💐", "칭찬"];
  const record = k.record_id ? lookupRecord(k.record_id) || find(state.data.taskRefs || [], k.record_id) || find(state.data.refs || [], k.record_id) : null;
  const canDelete = k.from === state.data.viewer.id || isManager();
  return `<li class="kudos-item"><span class="kudos-sticker" aria-hidden="true">${emoji}</span><div><p><strong>${esc(nameOf(k.from))}</strong> → <strong>${esc(nameOf(k.to))}</strong> · ${esc(label)}</p>
    <p class="kudos-message" data-raw>${esc(k.message)}</p><span class="meta">${esc(relativeTime(k.created_at))}${record ? " · " : ""}</span>${record ? button(record.title, `data-view-source="${esc(k.record_id)}"`, "small ghost sugg-evidence") : ""}
    ${canDelete ? `<button type="button" class="link-button" data-kudos-delete="${esc(k.id)}">지우기</button>` : ""}</div></li>`;
}

// ── 칭찬·배지 screen ──
function kudosView() {
  if (!state.recognition) {
    loadRecognition();
    return hero("칭찬·배지", "동료에게 고마움을 전하고, 함께 만든 성과를 기념해요.") + loader("불러오는 중이에요.");
  }
  const r = state.recognition;
  const team = awardsOf(TEAM_ID);
  const people = state.data.people.filter((p) => p.active).sort((a, b) => a.name.localeCompare(b.name, "ko"));
  const shelves = people.map((p) => {
    const shelf = badgeShelf(awardsOf(p.id));
    const received = r.kudos.filter((k) => k.to === p.id).length;
    return `<li class="shelf-row"><div><strong>${esc(p.name)}</strong><span class="meta">받은 칭찬 ${received}장</span></div><div class="badge-shelf">${shelf || '<span class="meta">아직 배지가 없어요</span>'}</div></li>`;
  }).join("");
  const guide = Object.entries(badgeInfo).map(([id, [, , how]]) => `<li>${badgeChip(id)}<span class="meta">${esc(how)}</span></li>`).join("");
  return hero("칭찬·배지", "동료에게 고마움을 전하고, 함께 만든 성과를 기념해요. 순위는 매기지 않아요.", false, "오늘 " + dateLabel(today())) +
    `<section class="home-card"><header><h2>칭찬 카드</h2>${button("칭찬 보내기", 'data-kudos-new="1"', "small primary")}</header>
      <p class="meta">무엇이 고마웠는지 구체적으로 적을수록 힘이 돼요. 하루 3장까지 보낼 수 있고, 오늘 ${r.kudos_left_today}장 남았어요.</p>
      ${r.kudos.length ? `<ul class="kudos-list">${r.kudos.slice(0, 20).map(kudosItem).join("")}</ul>` : '<p class="meta">첫 칭찬 카드를 보내 보세요.</p>'}</section>` +
    `<section class="home-card"><header><h2>팀 배지</h2></header>${team.length ? `<div class="badge-shelf">${team.map((a) => badgeChip(a.badge, 0, periodLabel(a))).join("")}</div>` : '<p class="meta">팀 모두가 한 주 동안 체크인하거나 마일스톤을 달성하면 팀 배지가 생겨요.</p>'}</section>` +
    `<section class="home-card"><header><h2>팀원 배지</h2><span class="meta">이름순</span></header><ul class="shelf-list">${shelves}</ul></section>` +
    `<details class="home-card badge-guide"><summary>배지는 어떻게 받나요?</summary><p class="meta">로그인 횟수나 기록 개수가 아니라, 약속을 지키고 함께 일한 결과로 받아요.</p><ul>${guide}</ul></details>` + retroSection();
}

// ── 나 탭: 내 배지와 받은 칭찬 ──
function myRecognitionSection() {
  if (!state.recognition) {
    loadRecognition();
    return `<section class="home-card"><header><h2>내 배지</h2></header><p class="meta">불러오는 중이에요.</p></section>`;
  }
  const me = state.data.viewer.id;
  const shelf = badgeShelf(awardsOf(me));
  const received = state.recognition.kudos.filter((k) => k.to === me);
  return `<section class="home-card"><header><h2>내 배지</h2>${button("칭찬·배지 보기", 'data-go="kudos"', "small ghost")}</header>
    <div class="badge-shelf">${shelf || '<span class="meta">태스크를 마감 안에 끝내거나 협업 요청을 마무리하면 배지가 생겨요.</span>'}</div>
    ${received.length ? `<h3 class="setup-sub">받은 칭찬 ${received.length}장</h3><ul class="kudos-list">${received.slice(0, 3).map(kudosItem).join("")}</ul>` : ""}
    ${myPointsLine()}<div class="row">${button("동료 칭찬하기", 'data-kudos-new="1"', "small")}</div></section>`;
}

// ── 홈: 새 배지 축하 카드 ──
var badgeSeenKey = () => `aw.badgeSeen.${state.data?.viewer?.id || ""}`;
function readSeen() {
  try { return localStorage.getItem(badgeSeenKey()) || ""; } catch { return ""; }
}
function badgeCelebration() {
  const awards = (state.badges || []).filter((a) => a.awarded_at > readSeen());
  if (!awards.length) return "";
  const mine = awards.filter((a) => a.member_id !== TEAM_ID);
  const team = awards.filter((a) => a.member_id === TEAM_ID);
  const line = (a) => `<li>${badgeChip(a.badge)}<span class="meta"><span>${esc(badgeInfo[a.badge]?.[2] || "")}</span> <span>${esc(periodLabel(a))}</span></span></li>`;
  return `<section class="home-card badge-new" role="status"><header><h2>${mine.length ? "새 배지를 받았어요" : "팀 배지가 생겼어요"}</h2></header><ul class="badge-new-list">${[...mine, ...team].slice(0, 4).map(line).join("")}</ul>
    <div class="row">${button("확인", `data-badge-seen="${esc(awards[0].awarded_at)}"`, "small primary")}${button("칭찬·배지 보기", 'data-go="kudos"', "small ghost")}</div></section>`;
}

// ── 펄스: 이번 주 칭찬 (회의에서 짚어 주기 좋게) ──
function recognitionPulse() {
  if (!state.recognition) {
    loadRecognition();
    return "";
  }
  const since = monday(today());
  const week = state.recognition.kudos.filter((k) => seoulDate(k.created_at) >= since);
  const badges = state.recognition.awards.filter((a) => a.member_id !== TEAM_ID && seoulDate(a.awarded_at) >= since);
  if (!week.length && !badges.length) return "";
  return `<section class="home-card"><header><h2>이번 주 칭찬</h2><span class="meta">칭찬 ${week.length}장 · 배지 ${badges.length}개</span></header>
    <p class="meta">주간 회의에서 소리 내어 짚어 주면 효과가 커요.</p>${week.length ? `<ul class="kudos-list">${week.slice(0, 3).map(kudosItem).join("")}</ul>` : ""}
    ${badges.length ? `<div class="badge-shelf">${badges.slice(0, 8).map((a) => `<span class="meta">${esc(nameOf(a.member_id))}</span>${badgeChip(a.badge)}`).join("")}</div>` : ""}
    <div class="row">${button("칭찬·배지 보기", 'data-go="kudos"', "small ghost")}</div></section>`;
}

// ── 칭찬 보내기 ──
function kudosCandidates(personId) {
  const pool = [...state.project?.tasks || [], ...state.project?.records || [], ...state.data.items || []];
  const seen = new Set();
  return pool.filter((item) => !item.deletedAt && !seen.has(item.id) && seen.add(item.id) && (assigned(item, personId) || item.dri === personId))
    .sort((a, b) => (b.updatedAt || "").localeCompare(a.updatedAt || "")).slice(0, 30).map((item) => ({ id: item.id, name: `${item.kind === task ? "" : item.kind + " · "}${item.title}` }));
}
function openKudos(toId = "") {
  const people = state.data.people.filter((p) => p.active && p.id !== state.data.viewer.id);
  const stickerChoice = Object.entries(stickers).map(([id, [emoji, label]], i) => `<label class="sticker-option"><input type="radio" name="sticker" value="${id}" ${i === 0 ? "checked" : ""}><span aria-hidden="true">${emoji}</span>${esc(label)}</label>`).join("");
  const recordField = (person) => {
    const list = person ? kudosCandidates(person) : [];
    return field("관련 기록 · 선택", select("record_id", list, "", list.length ? "선택 안 함" : "선택할 기록이 없어요"), true);
  };
  modal("칭찬 보내기",
    field("누구에게", select("to", people, toId, "팀원 선택"), true) +
    `<fieldset class="wide sticker-set"><legend>칭찬 스티커</legend>${stickerChoice}</fieldset>` +
    field("무엇이 고마웠나요?", area("message", "", 200), true) +
    `<div class="wide" id="kudosRecord">${recordField(toId)}</div><p class="meta wide">받는 사람과 팀 모두에게 보여요.</p>`,
    async (values) => {
      if (!values.to) throw Error("칭찬할 팀원을 골라 주세요.");
      const card = await rpc("gs_recognition", { input: { action: "kudos", to: values.to, sticker: values.sticker, message: values.message, record_id: values.record_id || null } });
      if (state.recognition) {
        state.recognition.kudos = [card, ...state.recognition.kudos];
        state.recognition.kudos_left_today = Math.max(0, state.recognition.kudos_left_today - 1);
      }
      flash(`${nameOf(values.to)}님에게 칭찬 카드를 보냈어요.`);
      return {};
    }, "보내기");
  $("fields").querySelector("[name=to]").addEventListener("change", (event) => {
    $("kudosRecord").innerHTML = recordField(event.target.value);
  });
}

document.addEventListener("click", async (event) => {
  const control = event.target.closest("[data-kudos-new],[data-kudos-delete],[data-badge-seen]");
  if (!control) return;
  const d = control.dataset;
  if (d.kudosNew) return openKudos(d.kudosTo || "");
  if (d.badgeSeen) {
    try { localStorage.setItem(badgeSeenKey(), d.badgeSeen); } catch {}
    return render();
  }
  if (d.kudosDelete) {
    if (!confirm("이 칭찬 카드를 지울까요?")) return;
    try {
      await rpc("gs_recognition", { input: { action: "kudos_delete", id: d.kudosDelete } });
      state.recognition.kudos = state.recognition.kudos.filter((k) => k.id !== d.kudosDelete);
      render();
    } catch (error) {
      flash(error.message);
    }
  }
});
