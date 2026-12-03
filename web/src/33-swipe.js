// V3 · swipe on home cards (docs/PRD-v3.md F1 "스와이프 또는 버튼 한 번").
// A row marked .swipe holds buttons tagged data-swipe="right" / "left". Dragging the row past the
// threshold clicks that button, so a swipe never does anything a visible button cannot (§7 접근성).
// Touch and pen only; a vertical move hands the gesture back to page scroll (touch-action: pan-y).
// Files in web/src share one scope (joined in name order by scripts/build-web.mjs).

var swipeState = null;
var swipeSuppressUntil = 0;
var swipeTarget = (row, dir) => row.querySelector(`[data-swipe="${dir}"]:not([disabled])`);

function swipeHint(row) {
  let hint = $("swipeHint");
  if (!hint) {
    hint = document.createElement("div");
    hint.id = "swipeHint";
    hint.className = "swipe-hint";
    hint.setAttribute("aria-hidden", "true");
    document.body.append(hint);
  }
  const box = row.getBoundingClientRect();
  Object.assign(hint.style, { left: `${box.left + scrollX}px`, top: `${box.top + scrollY}px`, width: `${box.width}px`, height: `${box.height}px` });
  hint.hidden = false;
  return hint;
}
function swipeEnd(commit) {
  const s = swipeState;
  swipeState = null;
  if (!s) return;
  const hint = $("swipeHint");
  if (hint) hint.hidden = true;
  s.row.classList.remove("swiping");
  s.row.style.transform = "";
  if (!s.moving) return;
  swipeSuppressUntil = Date.now() + 400; // the pointerup also fires a click on whatever is under the finger
  const dir = s.dx > 0 ? "right" : "left";
  const target = commit ? swipeTarget(s.row, dir) : null;
  if (target) {
    try { navigator.vibrate?.(10); } catch {}
    setTimeout(() => target.click(), 0);
  }
}

document.addEventListener("pointerdown", (event) => {
  if (event.pointerType === "mouse" || !event.isPrimary || state.offline || saving) return;
  const row = event.target.closest(".swipe");
  if (!row || event.target.closest("input, select, textarea, a")) return;
  swipeState = { row, id: event.pointerId, x: event.clientX, y: event.clientY, dx: 0, moving: false, armed: false };
}, { passive: true });

document.addEventListener("pointermove", (event) => {
  const s = swipeState;
  if (!s || event.pointerId !== s.id) return;
  const dx = event.clientX - s.x;
  const dy = event.clientY - s.y;
  if (!s.moving) {
    if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) return swipeEnd(false);
    if (Math.abs(dx) < 12) return;
    s.moving = true;
    s.row.classList.add("swiping");
    s.hint = swipeHint(s.row);
  }
  const dir = dx > 0 ? "right" : "left";
  const target = swipeTarget(s.row, dir);
  // No action that way: let the row give a little, then stop.
  const width = s.row.offsetWidth;
  s.dx = target ? Math.max(-width * 0.6, Math.min(width * 0.6, dx)) : Math.sign(dx) * Math.min(Math.abs(dx), 24);
  s.threshold = Math.min(110, width * 0.32);
  const armed = Boolean(target) && Math.abs(s.dx) >= s.threshold;
  if (armed && !s.armed) {
    try { navigator.vibrate?.(5); } catch {}
  }
  s.armed = armed;
  s.row.style.transform = `translateX(${s.dx}px)`;
  s.hint.dataset.dir = dir;
  s.hint.classList.toggle("armed", armed);
  s.hint.textContent = target ? target.textContent.trim() : "";
}, { passive: true });

document.addEventListener("pointerup", (event) => {
  if (swipeState && event.pointerId === swipeState.id) swipeEnd(swipeState.armed);
});
document.addEventListener("pointercancel", (event) => {
  if (swipeState && event.pointerId === swipeState.id) swipeEnd(false);
});
document.addEventListener("click", (event) => {
  if (Date.now() < swipeSuppressUntil && event.isTrusted) {
    swipeSuppressUntil = 0;
    event.preventDefault();
    event.stopImmediatePropagation();
  }
}, true);
