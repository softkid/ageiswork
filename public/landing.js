// Sysnal Pulse marketing site: legacy app-link redirect + English/Korean switch.
// Loaded in <head> (CSP: script-src 'self', so no inline scripts).
(function () {
  // The app moved from / to /app/. Old bookmarks, notification links and sign-in redirects
  // (#home, #access_token=…, #error=…) still land here — forward them with their hash.
  var anchors = { "": 1, "#top": 1, "#features": 1, "#how": 1, "#rewards": 1, "#pricing": 1, "#faq": 1 };
  function toApp() {
    if (anchors[location.hash]) return false;
    location.replace("/app/" + location.search + location.hash);
    return true;
  }
  if (toApp()) return;
  // Logo splash (public/loader.css): once per browser session, hidden as soon as the page has loaded.
  try {
    if (!sessionStorage.getItem("sx-splash")) {
      sessionStorage.setItem("sx-splash", "1");
      document.documentElement.classList.add("sx-show");
      window.addEventListener("load", function () {
        setTimeout(function () { var el = document.getElementById("sxSplash"); if (el) el.classList.add("sx-done"); }, 900);
      });
    }
  } catch (e) {}
  window.addEventListener("hashchange", toApp);

  var KO = {
    "skip": "본문으로 이동",
    "nav.features": "기능", "nav.how": "사용 방법", "nav.rewards": "보상", "nav.pricing": "요금", "nav.faq": "자주 묻는 질문", "nav.signin": "로그인",
    "cta.trial": "무료로 시작하기", "cta.trial14": "14일 무료 체험 시작", "cta.how": "사용 방법 보기",
    "hero.eyebrow": "3~50명 팀을 위한 프로젝트 운영",
    "hero.title": "모든 프로젝트의 맥박을<br><em>한곳에서.</em>",
    "hero.lead": "Sysnal Pulse는 주간 현황, 업무, 회의, 승인, 기여 기반 보상을 하나의 워크스페이스로 모읍니다. PM은 프로젝트 전체를, 팀원은 오늘 내 일을 한눈에 봅니다.",
    "hero.fine": "카드 등록 없이 시작 · 데스크톱과 모바일 모두 지원",
    "mock.nav1": "내 업무", "mock.nav2": "주간 현황", "mock.nav3": "로드맵", "mock.nav4": "승인", "mock.nav5": "보상",
    "mock.week": "이번 주", "mock.title": "아틀라스 출시 · 스프린트 6", "mock.ontrack": "순항 중",
    "mock.s1": "완료", "mock.s2": "진행 중", "mock.s3": "지연",
    "mock.t1": "요금 페이지 문구 검토", "mock.t2": "결제 웹훅 QA", "mock.t3": "11월 투자자 업데이트",
    "mock.done": "완료", "mock.today": "오늘", "mock.review": "검토 중",
    "mock.pushTitle": "지출 승인 요청", "mock.pushBody": "디자인 라이선스 · 32만 원",
    "mock.push2Title": "미나님이 칭찬 카드를 보냈어요", "mock.push2Body": "“출시 데모 살려줘서 고마워요!”",
    "mock.share": "내 기여 지분",
    "pillars.kicker": "하나의 워크스페이스, 세 가지 관점",
    "pillars.title": "PM과 팀, 그리고 그 사이의 문화를 위해 만들었습니다.",
    "p1.title": "PM을 위해", "p1.body": "모든 업무 흐름과 마일스톤, 결정을 한눈에. 팀이 이미 남기는 기록으로 주간 현황이 저절로 만들어집니다.",
    "p1.l1": "변경 이력이 남는 로드맵과 마일스톤", "p1.l2": "결정과 지출 승인", "p1.l3": "런웨이, 목표, 투자자 업데이트",
    "p2.title": "팀원을 위해", "p2.body": "앱을 열면 오늘 나에게 중요한 것만 보입니다. 내 업무, 나를 기다리는 요청, 내일 마감까지.",
    "p2.l1": "한 손으로 쓰기 좋은 ‘내 업무’ 홈", "p2.l2": "배정과 승인 푸시 알림", "p2.l3": "설치형 앱, 오프라인에서도 열람",
    "p3.title": "팀 문화를 위해", "p3.body": "좋은 일은 그때그때 알아주고, 보상은 목소리 크기가 아닌 실제 기여로 공정하게 나눕니다.",
    "p3.l1": "칭찬 카드와 자동 배지", "p3.l2": "기여 지분과 예상 지급액", "p3.l3": "혜택, 보너스 구간, 베스팅",
    "features.kicker": "기능",
    "features.title": "작은 팀에 필요한 모든 것을, 다섯 개 도구를 엮지 않고.",
    "f1.t": "주간 현황", "f1.b": "완료·진행·지연 업무를 주 단위로 실시간 확인하고, 주간 보고는 한 번에.",
    "f2.t": "업무와 데일리 스탠드업", "f2.b": "업무를 배정하고 동료에게 협업을 요청하고, 스탠드업은 짧게 글로.",
    "f3.t": "로드맵과 마일스톤", "f3.b": "프로젝트를 처음부터 끝까지 계획하고, 일정 변경은 누가 왜 했는지까지 기록.",
    "f4.t": "회의와 결정", "f4.b": "회의록이 실행 항목이 되고, 결정은 알맞은 승인자를 기다립니다.",
    "f5.t": "지출과 증빙", "f5.b": "구매 요청, 승인, 증빙 검수를 한 흐름으로 — 세무 대리인에게 넘기기 쉽게.",
    "f6.t": "런웨이와 목표", "f6.b": "자금 런웨이와 팀 목표를 실제 업무 옆에서 추적합니다.",
    "f7.t": "투자자 업데이트", "f7.b": "만료되는 링크로 읽기 전용 업데이트 페이지를 공유 — 덱을 다시 만들 필요 없이.",
    "f8.t": "AI 어시스트", "f8.b": "팀의 기록으로 요약과 주간 노트 초안을 몇 초 만에.",
    "f9.t": "우리 팀에 맞는 화면", "f9.b": "관리 콘솔과 팀원 화면의 디자인 템플릿을 고르거나, 팀원이 직접 고르게 할 수 있어요.",
    "how.kicker": "사용 방법", "how.title": "다음 스탠드업 전에 바로 시작하세요.",
    "s1.t": "워크스페이스 만들기", "s1.b": "가입하고 프로젝트 이름을 정한 뒤, 팀 유형에 맞는 시작 프리셋을 고르세요.",
    "s2.t": "팀 초대", "s2.b": "팀원은 이메일이나 Google로 가입하고, 누가 들어오고 무엇을 볼지는 관리자가 승인합니다.",
    "s3.t": "한 주 운영", "s3.b": "업무를 기록하고 요청을 승인하면, 주간 현황이 알아서 업데이트됩니다.",
    "s4.t": "성과 보상", "s4.b": "라운드를 마감하고 기여 지분을 확정한 뒤, 그 뒤의 사람들을 축하하세요.",
    "rw.kicker": "공정한 보상, 기본 탑재", "rw.title": "기여를 모두가 신뢰할 수 있는 숫자로.",
    "rw.lead": "Pulse는 팀이 실제로 기록한 업무로 기여도를 계산합니다. 관리자는 사유를 남기고 지분을 조정할 수 있고, 확정된 라운드는 기록으로 고정됩니다.",
    "rw.l1": "매출 연동 보너스 풀과 80 / 100 / 120% 구간", "rw.l2": "확정 라운드에 연동된 지분 베스팅", "rw.l3": "칭찬과 배지로 쌓는 혜택 포인트", "rw.l4": "팀원은 팀 합계만, 개인 금액은 관리자만",
    "rc.title": "4분기 기여 라운드", "rc.status": "확정", "rc.t1": "목표 80%", "rc.t2": "목표 100%", "rc.t3": "목표 120%", "rc.foot": "달성률별 보너스 풀 비율",
    "trust.kicker": "보안과 신뢰", "trust.title": "팀의 데이터를 신중하게 다룹니다.",
    "tr1.t": "글로벌 엣지 네트워크", "tr1.b": "Cloudflare 네트워크에서 실행되어 어디서든 빠르고, 모든 연결은 HTTPS로 보호됩니다.",
    "tr2.t": "역할 기반 권한", "tr2.b": "관리자와 팀원이 보는 화면이 다르고, 민감한 보상 정보는 팀원 화면에 나가지 않습니다.",
    "tr3.t": "변경 이력", "tr3.b": "기록마다 작성자와 수정자가 남고, 마일스톤 일정은 변경 이력을 보관합니다.",
    "tr4.t": "언제든 내보내기", "tr4.b": "워크스페이스 전체를 언제든 내보낼 수 있고, 비밀번호는 솔트와 해시로만 보관합니다.",
    "pr.kicker": "요금", "pr.title": "팀원 수 기준의 단순한 요금. 14일은 무료로.",
    "pr.sub": "체험 기간에는 모든 기능을 쓸 수 있어요. 준비되면 플랜을 고르세요 — 미국 달러 기준, 연간 또는 월간 결제.",
    "pl.unit": "/ 팀원 / 월",
    "pl1.for": "이제 막 체계를 잡는 작은 팀", "pl1.bill": "연간 결제 · 월간 결제 시 $8",
    "pl1.l1": "업무, 스탠드업, 주간 현황", "pl1.l2": "로드맵, 회의, 결정", "pl1.l3": "모바일 앱과 푸시 알림", "pl1.l4": "칭찬 카드와 배지",
    "pl2.badge": "가장 많이 선택", "pl2.for": "예산을 관리하며 달리는 스타트업", "pl2.bill": "연간 결제 · 월간 결제 시 $15",
    "pl2.l1": "Team의 모든 기능", "pl2.l2": "지출 승인과 증빙", "pl2.l3": "런웨이, 목표, 투자자 업데이트", "pl2.l4": "AI 어시스트",
    "pl3.for": "성과를 함께 나누는 팀", "pl3.bill": "연간 결제 · 월간 결제 시 $22",
    "pl3.l1": "Growth의 모든 기능", "pl3.l2": "기여 보상과 지급액", "pl3.l3": "혜택, 보너스 구간, 베스팅", "pl3.l4": "맞춤 템플릿과 우선 지원",
    "pr.fine": "결제는 판매 대행사(Merchant of Record)인 Polar가 안전하게 처리하며, 전 세계 부가세와 판매세도 대신 처리합니다.",
    "faq.kicker": "자주 묻는 질문", "faq.title": "궁금한 점을 모았어요.",
    "q1.q": "체험 기간이 끝나면 어떻게 되나요?", "q1.a": "아무것도 삭제되지 않아요. 플랜을 고를 때까지 워크스페이스가 읽기 전용이 되고, 언제든 전체를 내보낼 수 있어요.",
    "q2.q": "팀원 수는 어떻게 세나요?", "q2.a": "워크스페이스에 승인된 사람만 셉니다. 승인 대기 중인 가입자와 투자자 업데이트 링크를 보는 사람은 무료예요.",
    "q3.q": "팀원끼리 서로의 보상을 볼 수 있나요?", "q3.a": "아니요. 팀원은 팀 합계와 자기 정보만 봅니다. 개인별 지분과 지급액은 관리자만 볼 수 있어요.",
    "q4.q": "휴대폰에서도 쓸 수 있나요?", "q4.a": "네. iOS, Android, 데스크톱에 설치할 수 있는 웹 앱이고, 푸시 알림과 오프라인 열람을 지원해요.",
    "q5.q": "어떤 언어를 지원하나요?", "q5.a": "사이트와 앱 모두 영어와 한국어를 지원해요. 나 탭에서 언제든 바꿀 수 있고, 선택한 언어가 그대로 이어져요.",
    "q6.q": "플랜 변경이나 해지도 되나요?", "q6.a": "네, 워크스페이스 설정에서 언제든지요. 변경 금액은 자동으로 일할 계산됩니다.",
    "q7.q": "팀원이 자기 작업을 가져갈 수 있나요?", "q7.a": "네. 팀원마다 '내 기록'이 있어 자신이 맡은 태스크·결정·스크럼·칭찬을 PDF, Markdown, HTML, CSV로 내보낼 수 있고, 기록마다 참조 번호와 해시를 보여 주는 검증 링크도 만들 수 있어요. 예산과 투자자 자료는 넣지 않아요.",
    "q8.q": "프로젝트가 끝나면 어떻게 되나요?", "q8.a": "소유자가 프로젝트를 끝내면 워크스페이스는 90일 동안 읽기 전용 보관 모드가 되어 모두 내보낼 수 있어요. Archive 요금제(워크스페이스당 월 $5 또는 연 $48)로 계속 보관할 수도 있고, 언제든 다시 열 수 있어요.",
    "end.title": "팀에 맥박을 더하세요.", "end.lead": "몇 분이면 워크스페이스가 준비돼요. 14일 무료, 카드 등록 없이.",
    "foot.made": "출시하는 팀을 위해 만들었습니다."
  };

  var KEY = "pulse.lang";
  function stored() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }
  function pick() {
    var q = new URLSearchParams(location.search).get("lang");
    if (q === "en" || q === "ko") return q;
    var s = stored();
    if (s === "en" || s === "ko") return s;
    var langs = navigator.languages || [navigator.language || "en"];
    return String(langs[0] || "en").toLowerCase().indexOf("ko") === 0 ? "ko" : "en";
  }

  var EN = null; // original English, captured from the page on first switch
  function apply(lang) {
    var nodes = document.querySelectorAll("[data-i18n], [data-i18n-html]");
    if (!EN) {
      EN = {};
      nodes.forEach(function (n) {
        var html = n.hasAttribute("data-i18n-html");
        var k = n.getAttribute(html ? "data-i18n-html" : "data-i18n");
        if (!(k in EN)) EN[k] = html ? n.innerHTML : n.textContent;
      });
    }
    var dict = lang === "ko" ? KO : EN;
    nodes.forEach(function (n) {
      var html = n.hasAttribute("data-i18n-html");
      var k = n.getAttribute(html ? "data-i18n-html" : "data-i18n");
      var v = dict[k] != null ? dict[k] : EN[k];
      if (html) n.innerHTML = v; else n.textContent = v;
    });
    document.documentElement.lang = lang;
    document.title = lang === "ko" ? "Sysnal Pulse — 작은 팀을 위한 프로젝트 운영 OS" : "Sysnal Pulse — The operating system for small teams";
    var t = document.getElementById("langToggle");
    if (t) {
      t.textContent = lang === "ko" ? "English" : "한국어";
      t.setAttribute("aria-label", lang === "ko" ? "View in English" : "한국어로 보기");
      t.setAttribute("lang", lang === "ko" ? "en" : "ko");
    }
    current = lang;
  }

  var current = "en";
  document.addEventListener("DOMContentLoaded", function () {
    var y = document.getElementById("year");
    if (y) y.textContent = String(new Date().getFullYear());
    var lang = pick();
    if (lang !== "en") apply(lang);
    document.getElementById("langToggle").addEventListener("click", function () {
      var next = current === "ko" ? "en" : "ko";
      apply(next);
      try { localStorage.setItem(KEY, next); } catch (e) {}
    });
  });
})();
