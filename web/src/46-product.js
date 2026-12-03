// v4 · product stages and AI market feedback (docs/PRD-v4.md F4–F6). Everyone sees the product
// and its feedback; managers edit, ask the AI, and decide each recommendation: accept (→ task) or
// "keep our direction" (closed: the AI does not raise it again).
// Files in web/src share one scope (joined in name order by scripts/build-web.mjs).

var productData = null;
var stageNames = { mvp: "MVP", beta: "BETA", product: "PRODUCT" };
var stageDesc = { mvp: "핵심 가설 하나를 가장 싸게 검증", beta: "실제 사용자 반응·유지율·지불 의사 확인", product: "성장·수익·확장" };
var verdictInfo = { go: ["이 방향으로 계속", "good"], adjust: ["방향은 맞고 조정 필요", "wait"], rethink: ["근본 가정을 다시 검토", "late"] };
var priorityNames = { high: "높음", medium: "보통", low: "낮음" };

async function loadProducts(force = false) {
  if (productData && !productData.error && !force) return;
  try {
    productData = await rpc("gs_product", { input: { action: "board" } });
  } catch (error) {
    productData = { error: error.message };
  }
  if (state.screen === "product") render();
}

var stageRail = (stage) => `<ol class="stage-rail" aria-label="단계">${Object.entries(stageNames).map(([id, name]) => `<li class="${id === stage ? "on" : Object.keys(stageNames).indexOf(id) < Object.keys(stageNames).indexOf(stage) ? "done" : ""}"><strong>${name}</strong><small>${esc(stageDesc[id])}</small></li>`).join("")}</ol>`;
var bullets = (list) => list?.length ? `<ul>${list.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : '<p class="meta">없음</p>';

function feedbackCard(f, manage, latest) {
  const [verdict, tone] = verdictInfo[f.verdict] || verdictInfo.adjust;
  const recs = (f.recommendations || []).map((r, i) => {
    const d = f.decisions?.[i];
    const state2 = d?.state === "accepted" ? badge("수용 · 태스크로 만듦", "good") : d?.state === "closed" ? badge("우리 방향 유지 · 다시 언급 안 함", "draft") : "";
    const actions = manage && latest && !d ? `<div class="sugg-actions">${button("수용 → 태스크로", `data-product="accept" data-fb="${esc(f.id)}" data-index="${i}"`, "small")}${button("우리 방향 유지", `data-product="close" data-fb="${esc(f.id)}" data-index="${i}"`, "small ghost")}</div>`
      : manage && d ? `<div class="sugg-actions">${button("결정 되돌리기", `data-product="undo" data-fb="${esc(f.id)}" data-index="${i}"`, "small ghost")}</div>` : "";
    return `<li class="product-rec ${d ? "decided" : ""}"><div><strong>${esc(r.topic)}</strong> ${badge(`우선순위 ${priorityNames[r.priority] || "보통"}`, r.priority === "high" ? "late" : "")} ${state2}</div><p>${esc(r.detail)}</p>${actions}</li>`;
  }).join("");
  return `<article class="product-feedback ${latest ? "" : "older"}">
    <header><span class="chip ${tone}">${esc(verdict)}</span><span class="meta">${esc(stageNames[f.stage])} 단계에서 · ${esc(timeOf(f.created_at))} · ${esc(nameOf(f.created_by))} 요청 · ${esc(f.model)}</span></header>
    <p class="product-summary">${esc(f.summary)}</p>
    <div class="product-cols"><section><h3>시장 흐름</h3>${bullets(f.market)}</section><section><h3>강점</h3>${bullets(f.strengths)}</section><section><h3>리스크</h3>${bullets(f.risks)}</section></div>
    <h3>추천 실행</h3><ul class="product-recs">${recs || '<li class="meta">추천이 없어요.</li>'}</ul>
    ${f.next_stage?.length ? `<h3>다음 단계로 넘어갈 기준</h3>${bullets(f.next_stage)}` : ""}</article>`;
}

function productCard(p, manage) {
  const [latest, ...older] = p.feedback || [];
  const head = `<header class="product-head"><div><p class="section-code">${esc(stageNames[p.stage])}</p><h2 data-raw>${esc(p.title)}</h2>${p.url ? `<a href="${esc(p.url)}" target="_blank" rel="noopener noreferrer" class="meta">${esc(p.url)}</a>` : ""}</div>
    ${manage ? `<div class="row">${button(latest ? "새 피드백 받기" : "AI 시장 피드백 받기", `data-product="feedback" data-id="${esc(p.id)}"`, "small primary")}${button("수정", `data-product="edit" data-id="${esc(p.id)}"`, "small ghost")}</div>` : ""}</header>`;
  const facts = `<dl class="product-facts">${p.summary ? `<div><dt>제품</dt><dd data-raw>${esc(p.summary)}</dd></div>` : ""}${p.target ? `<div><dt>목표 고객·시장</dt><dd data-raw>${esc(p.target)}</dd></div>` : ""}${p.direction ? `<div><dt>우리 방향</dt><dd data-raw>${esc(p.direction)}</dd></div>` : ""}</dl>`;
  return `<section class="home-card product-card">${head}${stageRail(p.stage)}${facts}
    ${latest ? feedbackCard(latest, manage, true) : `<p class="meta">${manage ? "제품 설명과 목표 고객, 알고 있는 시장 정보를 적고 AI 시장 피드백을 받아 보세요." : "아직 받은 피드백이 없어요."}</p>`}
    ${older.length ? `<details class="product-older"><summary>지난 피드백 ${older.length}건</summary>${older.map((f) => feedbackCard(f, manage, false)).join("")}</details>` : ""}</section>`;
}

function productView() {
  if (!productData) {
    loadProducts();
    return `<div class="loading">제품 정보를 불러오는 중이에요.</div>`;
  }
  if (productData.error) return panel("제품 정보를 불러오지 못했어요", empty(productData.error));
  const manage = productData.can_manage;
  const aiNote = planAllows("ai") ? "" : `<p class="meta">AI 시장 피드백은 Growth 요금제부터 쓸 수 있어요.</p>`;
  const closed = productData.closed.length ? `<section class="home-card"><header><h2>팀이 결정을 마친 주제</h2><span class="meta">AI가 다시 언급하지 않아요</span></header><ul class="approval-list">${productData.closed.map((t) => `<li class="approval-row"><div class="approval-main"><strong>${esc(t.topic)}</strong><span class="meta">${esc(t.reason || "이유 없음")} · ${esc(nameOf(t.created_by))} · ${esc(timeOf(t.created_at))}</span></div>${manage ? `<div class="approval-actions">${button("다시 열기", `data-product="reopen" data-id="${esc(t.id)}"`, "small ghost")}</div>` : ""}</li>`).join("")}</ul></section>` : "";
  return hero("제품·시장 피드백", "팀의 결과물을 MVP · BETA · PRODUCT 단계로 기록하고, AI가 시장 관점에서 피드백해요. 피드백은 팀 모두에게 공유돼요.", false, "오늘 " + dateLabel(today())) +
    `${aiNote}${manage ? `<div class="row product-add">${button("＋ 제품 등록", 'data-product="new"', "primary")}</div>` : ""}` +
    (productData.products.length ? productData.products.map((p) => productCard(p, manage)).join("") : panel("아직 등록한 제품이 없어요", empty(manage ? "만들고 있는 제품을 등록하면 단계별로 피드백을 받을 수 있어요." : "PM이 제품을 등록하면 여기에서 볼 수 있어요."))) + closed;
}

function editProduct(p = {}) {
  modal(p.id ? "제품 수정" : "제품 등록",
    field("제품 이름 *", input("title", p.title || "", 'required maxlength="120"')) +
    field("단계", select("stage", Object.entries(stageNames).map(([id, name]) => ({ id, name: `${name} · ${stageDesc[id]}` })), p.stage || "mvp")) +
    field("제품 설명 · 핵심 기능", area("summary", p.summary || "", 3000), true) +
    field("목표 고객·시장", area("target", p.target || "", 600), true) +
    field("우리 방향 · 팀이 정한 전략", area("direction", p.direction || "", 1000), true) +
    field("시장 메모 · 경쟁사, 숫자, 기사 요약 (AI가 우선 근거로 써요)", area("market_notes", p.market_notes || "", 4000), true) +
    field("링크 · 데모, 스토어, 빌드", input("url", p.url || "", 'type="url" maxlength="1500" placeholder="https://"'), true),
    async (values) => {
      await rpc("gs_product", { input: { action: "save", id: p.id, version: p.version, ...values } });
      await loadProducts(true);
      return {};
    }, p.id ? "저장" : "등록");
}

document.addEventListener("click", async (event) => {
  const control = event.target.closest("[data-product]");
  if (!control || !productData) return;
  const act = control.dataset.product;
  const product = productData.products?.find((p) => p.id === control.dataset.id);
  const fb = control.dataset.fb && productData.products.flatMap((p) => p.feedback).find((f) => f.id === control.dataset.fb);
  if (act === "new") return editProduct();
  if (act === "edit") return editProduct(product);
  if (act === "close") {
    const rec = fb.recommendations[control.dataset.index];
    return modal("우리 방향 유지", `<p class="wide">'${esc(rec.topic)}' 추천은 따르지 않고 지금 방향을 유지해요. 이후 AI 피드백에서 이 주제는 다시 언급되지 않아요. 결정은 팀 결정 기록에도 남아요.</p>` + field("이유 · 팀이 보는 근거", area("reason", "", 500), true),
      async (values) => {
        await rpc("gs_product", { input: { action: "decide", feedback_id: fb.id, index: Number(control.dataset.index), state: "closed", reason: values.reason } });
        await api("/api/records", { kind: "주요 결정", title: `방향 유지: ${rec.topic}`.slice(0, 160), note: `AI 추천: ${rec.detail}\n\n팀 결정 이유: ${values.reason || "-"}`, week: state.week, date: today(), status: "확정", priority: "미지정", person: state.data.viewer.id, part: "", coowners: [], collabPeople: [], collabParts: [], relatedTasks: [], version: 0 }).catch(() => {});
        await loadProducts(true);
        return {};
      }, "다시 언급 안 함");
  }
  control.disabled = true;
  try {
    if (act === "feedback") {
      control.textContent = "AI가 분석 중이에요…";
      await rpc("gs_product", { input: { action: "feedback", id: product.id } });
      flash("피드백을 받았어요. 팀 모두에게 공유됐어요.");
    }
    if (act === "accept") {
      const rec = fb.recommendations[control.dataset.index];
      await api("/api/records", { ...quickInput({ title: rec.topic, person: "", part: "", due: "" }), note: rec.detail });
      await rpc("gs_product", { input: { action: "decide", feedback_id: fb.id, index: Number(control.dataset.index), state: "accepted" } });
      flash(`'${rec.topic}' 태스크를 만들었어요. 담당자를 정해 주세요.`);
    }
    if (act === "undo") await rpc("gs_product", { input: { action: "decide", feedback_id: fb.id, index: Number(control.dataset.index), state: "open" } });
    if (act === "reopen") await rpc("gs_product", { input: { action: "reopen_topic", id: control.dataset.id } });
    await loadProducts(true);
  } catch (error) {
    flash(error.message);
    control.disabled = false;
  }
});
