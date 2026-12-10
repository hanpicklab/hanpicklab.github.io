/* =========================================================
   내 집 고정비 누수 진단 테스트 (2026-12-11)
   모든 계산은 브라우저 안에서만 처리한다.
   ========================================================= */
(function () {
  "use strict";

  var SITE = "https://hanpicklab.github.io/leak-check.html";

  /* ---------- 누수 항목 5가지 ----------
     각 문항의 선택지에 '1년 기준으로 줄일 수 있는 몫'을 원 단위로 넣었다.
     금액은 통계 평균이 아니라, 같은 조건의 가구가 실제로 요금제와 구독, 습관을
     바꿨을 때 줄어드는 폭을 보수적으로 잡은 추정값이다. */
  var CATS = {
    phone: {
      name: "휴대폰 요금",
      fix: "지난달 명세서에서 부가 서비스와 끝난 할부금을 먼저 확인하세요."
    },
    sub: {
      name: "구독 서비스",
      fix: "카드 명세서에서 정기결제만 표시해 보면 목록이 바로 나옵니다."
    },
    food: {
      name: "배달과 커피",
      fix: "배달 앱을 홈 화면에서 지우고 주말에만 다시 설치해 보세요."
    },
    energy: {
      name: "전기와 난방",
      fix: "안 쓰는 가전의 플러그를 뽑고 난방을 1도 낮춰 보세요."
    },
    rental: {
      name: "정수기와 렌탈",
      fix: "약정 종료일을 확인하고 반납 시점을 달력에 적어 두세요."
    }
  };
  var CAT_ORDER = ["phone", "sub", "food", "energy", "rental"];

  /* ---------- 5문항 ---------- */
  var QUESTIONS = [
    {
      q: "휴대폰 요금, 한 달에 얼마 나와요?",
      note: "요금제와 부가 서비스를 합친 금액이에요.",
      options: [
        { t: "3만 원 이하", c: "phone", v: 0 },
        { t: "4만~6만 원", c: "phone", v: 120000 },
        { t: "7만~9만 원", c: "phone", v: 360000 },
        { t: "10만 원 이상", c: "phone", v: 720000 }
      ]
    },
    {
      q: "결제만 되고 안 쓰는 구독이 있나요?",
      note: "영상, 음악, 클라우드, 유료 앱까지 모두 포함해요.",
      options: [
        { t: "없어요. 결제하는 것만 쓰고 있어요", c: "sub", v: 0 },
        { t: "한두 개는 결제만 되고 있어요", c: "sub", v: 180000 },
        { t: "세 개 이상인 것 같아요", c: "sub", v: 420000 },
        { t: "세어 본 적이 없어요", c: "sub", v: 300000, blind: true }
      ]
    },
    {
      q: "배달과 커피, 한 달에 얼마 쓰세요?",
      note: "배달 앱 주문과 카페에서 사 마시는 커피를 합친 금액이에요.",
      options: [
        { t: "3만 원 이하", c: "food", v: 0 },
        { t: "5만 원 안팎", c: "food", v: 240000 },
        { t: "10만 원 안팎", c: "food", v: 600000 },
        { t: "15만 원 이상", c: "food", v: 960000 }
      ]
    },
    {
      q: "대기전력과 난방, 어느 쪽에 가까워요?",
      note: "겨울 전기와 가스 요금이 얼마나 오르는지 떠올려 보세요.",
      options: [
        { t: "안 쓸 때는 코드를 뽑고 난방은 21도 아래로 둬요", c: "energy", v: 0 },
        { t: "멀티탭은 꽂아 두고 난방은 23도 이상으로 올려요", c: "energy", v: 180000 },
        { t: "겨울에 전기와 가스 요금이 확 오르는 편이에요", c: "energy", v: 120000 },
        { t: "멀티탭도 난방도 신경 써 본 적이 없어요", c: "energy", v: 180000, blind: true }
      ]
    },
    {
      q: "정수기나 렌탈 쓰는 게 있나요?",
      note: "정수기, 공기청정기, 비데, 매트리스처럼 매달 나가는 결제예요.",
      options: [
        { t: "없어요", c: "rental", v: 0 },
        { t: "한 대 있어요", c: "rental", v: 300000 },
        { t: "두 대 이상이에요", c: "rental", v: 600000 },
        { t: "약정이 끝났는지 기억이 안 나요", c: "rental", v: 450000, blind: true }
      ]
    }
  ];

  /* ---------- 6유형 ---------- */
  var TYPES = {
    dry: {
      emoji: "🛡️",
      name: "꼼꼼 방수형",
      tagline: "새는 곳을 이미 대부분 막아 둔 사람",
      c1: "#12332c",
      c2: "#2f7a5f",
      read:
        "다섯 항목을 모두 확인했을 때 예상 누수가 이 정도였어요. 새는 돈이 거의 없다는 뜻이라 지금 크게 바꿀 것은 없습니다. 다만 한 번 맞춰 둔 절약은 3년쯤 지나면 다시 새기 시작하니, 반기마다 한 번만 확인해 두세요.",
      fixes: [
        "휴대폰 요금제와 인터넷 약정 만료일을 달력에 적어 두세요. 만료 뒤에는 같은 요금이 더 비싸집니다.",
        "구독은 지금 쓰는 것만 남기고, 새 결제가 생기면 그날 다른 하나를 해지하세요.",
        "겨울이 시작되기 전에 멀티탭과 난방 온도를 한 번만 점검해 두세요."
      ],
      item: {
        emoji: "🔌",
        name: "콘센트형 전력량 측정기",
        why:
          "어디서 전기가 새는지 숫자로 보여 줘요. 지금 잘 막고 있는 사람에게는 이 정도 지출이 가장 남는 씀씀이입니다.",
        price: "2만~3만 원대",
        cta:
          "지금은 사 둘 게 없어요. 반년에 한 번, 이걸로 늘어난 곳만 확인하면 새는 곳이 생겨도 바로 잡혀요.",
        check: [
          "측정기는 대기전력이 큰 기기부터 꽂아 보세요. TV와 셋톱박스, 게임기 순서면 충분합니다.",
          "일주일에 한 번만 확인해도 됩니다. 매일 보면 금방 귀찮아집니다.",
          "숫자가 큰 기기를 찾았으면 멀티탭 하나에 모아 두고 스위치로 끄세요."
        ]
      },
      calc: { href: "/yearend.html", label: "올해 돌려받을 세금 확인하기" }
    },
    phone: {
      emoji: "📱",
      name: "통신비 과금형",
      tagline: "쓰는 습관은 그대로인데 요금제만 오래된 사람",
      c1: "#16243d",
      c2: "#2f5f9e",
      read:
        "휴대폰 요금에서 이만큼이 새고 있어요. 이 유형은 쓰는 습관보다 요금제 구조가 문제인 경우가 많습니다. 약정이 끝난 뒤에도 같은 요금제를 유지하거나, 쓰지 않는 부가 서비스가 붙어 있는 식이에요.",
      fixes: [
        "지난달 요금 명세서에서 부가 서비스와 단말기 할부금이 끝났는지 확인하세요.",
        "데이터 사용량을 보고 한 단계 낮은 요금제로 바꿀 수 있는지 비교하세요.",
        "인터넷 결합할인과 카드 자동이체 할인이 빠져 있지 않은지 확인하세요."
      ],
      item: {
        emoji: "📶",
        name: "자급제 알뜰폰 유심",
        why:
          "지금 쓰는 기기는 그대로 두고 유심만 바꾸는 방법이에요. 같은 데이터에 월 요금이 절반 가까이 내려가는 경우가 많습니다.",
        price: "2만~3만 원대 (유심값과 첫 달 요금)",
        cta:
          "기기는 그대로, 유심만 갈아끼우면 요금만 내려가요. 약정과 위약금부터 확인해 보세요.",
        check: [
          "유심은 통신 3사가 아니라 알뜰폰 사업자에서 삽니다. 같은 망을 쓰면서 요금만 다릅니다.",
          "번호 이동 전에 남은 약정과 위약금을 확인하세요. 약정이 남아 있으면 오히려 손해입니다.",
          "데이터를 얼마나 쓰는지 한 달치만 보고 고르세요. 많이 쓰는 달 기준으로 고르면 매달 돈이 남습니다."
        ]
      },
      calc: { href: "/salary.html", label: "월 실수령액에서 고정비 비중 보기" }
    },
    sub: {
      emoji: "🔁",
      name: "구독 자동결제형",
      tagline: "결제는 조용히 나가는데 목록은 아무도 모르는 사람",
      c1: "#2b1b3a",
      c2: "#6a4a8f",
      read:
        "구독에서 이만큼이 새고 있어요. 결제는 매달 조용히 나가는데 해지 버튼은 앱마다 다른 자리에 숨어 있습니다. 한 번도 결제 목록을 만들어 본 적이 없다면 이 유형이 나오기 쉬워요.",
      fixes: [
        "카드 명세서에서 정기결제 항목만 형광펜으로 표시해 보세요. 생각보다 많습니다.",
        "구독 결제를 전용 카드 하나로 몰면 새는 항목이 한 화면에 모입니다.",
        "해지할 때는 다음 갱신일 하루 전에 알람을 걸어 두세요."
      ],
      item: {
        emoji: "🥤",
        name: "보온 텀블러",
        why:
          "정리한 구독료만큼만 써서 사는 물건이에요. 매일 들고 다니면 아낀 돈이 눈에 남습니다.",
        price: "2만~3만 원대",
        cta:
          "구독 정리는 카드지갑이 아니라 해지예요. 오늘 1개만 해지하고, 그 돈으로 텀블러 하나 장만해 보세요.",
        check: [
          "해지가 먼저예요. 안 쓰는 구독 하나를 정리한 다음, 그 금액만큼만 텀블러에 쓰세요.",
          "텀블러는 입구가 넓은 걸 고르세요. 씻기 번거로우면 며칠 만에 안 쓰게 됩니다.",
          "갱신일이 가까운 구독부터 하나만 해지하세요. 한 번에 다 정리하면 금방 지칩니다."
        ]
      },
      calc: { href: "/loan.html", label: "카드 할부와 자동결제 이자 확인하기" }
    },
    food: {
      emoji: "☕",
      name: "소액 다발형",
      tagline: "한 번에 큰돈은 안 쓰는데 통장은 늘 비어 있는 사람",
      c1: "#3a2410",
      c2: "#a9702e",
      read:
        "배달과 커피에서 이만큼이 새고 있어요. 한 번에 큰돈이 아니라 매일 만 원 안팎으로 나가서 기억에 잘 남지 않습니다. 이 유형은 의지보다 환경을 바꾸는 편이 훨씬 빠릅니다.",
      fixes: [
        "배달 앱은 홈 화면에서 지우고 주말에만 다시 설치하세요.",
        "커피는 주 5회 중 2회만 텀블러로 바꿔도 한 달에 2만 원 이상 차이가 납니다.",
        "배달을 시키는 날과 직접 만드는 날을 요일로 정해 두세요."
      ],
      item: {
        emoji: "🥤",
        name: "보온 텀블러와 원두",
        why:
          "집에서 내려 가방에 넣어 가면 사 마시는 커피가 하루 한 잔씩 줄어듭니다. 컵 하나 값이 한 달이면 다 돌아옵니다.",
        price: "2만~3만 원대",
        cta:
          "카페 한 잔 값으로 시작하는 텀블러. 일주일만 바꿔도 한 달 커피값이 보여요.",
        check: [
          "텀블러는 입구가 넓은 걸 고르세요. 씻기 번거로우면 며칠 만에 안 쓰게 됩니다.",
          "원두는 소포장으로 사세요. 큰 봉투는 향이 날아가면서 결국 남깁니다.",
          "전날 밤에 미리 내려 두면 아침에 사 마실 이유가 사라집니다."
        ]
      },
      calc: { href: "/salary.html", label: "월 실수령액에서 식비 비중 보기" }
    },
    energy: {
      emoji: "🌡️",
      name: "고정지출 에너지형",
      tagline: "전기와 가스, 렌탈료가 매달 같은 자리에서 빠져나가는 사람",
      c1: "#0f2d33",
      c2: "#2b7f85",
      read:
        "전기와 난방, 렌탈 같은 고정지출에서 이만큼이 새고 있어요. 이 항목은 한 번 오르면 내리기 어렵고 겨울 석 달에 몰려서 나옵니다. 대기전력과 난방 온도, 그리고 약정이 끝난 렌탈이 핵심이에요.",
      fixes: [
        "안 쓰는 가전의 플러그를 뽑거나 멀티탭 스위치로 한 번에 끄세요.",
        "난방은 21도에 맞추고 외출 모드와 타이머를 쓰세요.",
        "정수기와 공기청정기 렌탈은 약정 종료일을 확인하고 반납 시점을 정하세요."
      ],
      item: {
        emoji: "🔌",
        name: "대기전력 차단 스마트플러그",
        why:
          "TV와 셋톱박스처럼 대기전력이 큰 기기를 한 번에 끌 수 있어요. 앱으로 끄면 안 끄는 일이 없습니다.",
        price: "2만~3만 원대",
        cta:
          "대기전력, 이 플러그 하나면 오늘부터 보여요. 내일 도착하면 이번 달 고지서부터 달라져요.",
        check: [
          "플러그는 한 개보다 두 개가 낫습니다. TV 주변과 책상 주변을 따로 묶으면 관리가 쉽습니다.",
          "와이파이 방식은 공유기와 거리가 중요해요. 벽을 두 개 넘으면 연결이 끊깁니다.",
          "전력 측정 기능이 있는 제품을 고르면 어느 기기가 많이 쓰는지 바로 보입니다."
        ]
      },
      calc: { href: "/yearend.html", label: "연말정산에서 월세와 의료비 공제 확인" }
    },
    mixed: {
      emoji: "🌊",
      name: "곳곳이 새는 종합형",
      tagline: "한 곳을 막아도 다른 곳에서 계속 새는 사람",
      c1: "#33202a",
      c2: "#8c3f5a",
      read:
        "다섯 항목 중 세 곳 이상에서 이만큼이 새고 있어요. 한 곳을 막아도 다른 곳이 계속 새는 상태라 순서를 정하는 게 중요합니다. 가장 큰 항목부터 하나씩, 한 달에 하나씩 처리하세요.",
      fixes: [
        "가장 큰 항목 하나만 이번 주에 처리하고 나머지는 다음 달로 미루세요.",
        "자동결제 목록을 한 장에 적어 냉장고에 붙이세요.",
        "3개월 뒤 같은 테스트를 다시 해서 줄어든 금액을 확인하세요."
      ],
      item: {
        emoji: "🔌",
        name: "콘센트형 전력량 측정기",
        why:
          "여러 곳이 같이 새고 있을 때는 어디가 제일 큰지부터 알아야 해요. 꽂아서 재 보면 다음 달에 어디부터 손댈지 순서가 정해집니다.",
        price: "2만~3만 원대",
        cta:
          "꽂는 순간 새는 곳이 보여요. 어디부터 손대야 할지 숫자로 정해줘요.",
        check: [
          "가장 오래 켜 두는 기기부터 재 보세요. 냉장고, 셋톱박스, 공유기 순서면 대부분 나옵니다.",
          "일주일 치만 모아도 충분해요. 하루 이틀로는 냉장고처럼 주기적으로 도는 기기를 놓칩니다.",
          "큰 곳을 하나 정했으면 다음 달에는 그 한 곳만 바꿔 보세요. 여러 개를 같이 건드리면 뭐가 효과였는지 모릅니다."
        ]
      },
      calc: { href: "/yearend.html", label: "연말정산으로 겨울 고정비 되돌려받기" }
    }
  };

  /* ---------- 상태 ---------- */
  var state = { idx: 0, answers: [], result: null, canvas: null, locked: false };
  var $ = function (id) { return document.getElementById(id); };

  /* ---------- 유입 측정: UTM 보존 + GA4 ---------- */
  var ATTR_KEY = "hp_leak_attr_v1";
  var ATTR_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content"];

  var attr = (function () {
    var out = { utm_source: "", utm_medium: "", utm_campaign: "", utm_content: "", landing: "", referrer: "" };
    var saved = null;
    try { saved = JSON.parse(sessionStorage.getItem(ATTR_KEY) || "null"); } catch (e) { saved = null; }

    var incoming = {};
    try {
      var q = new URLSearchParams(window.location.search);
      ATTR_KEYS.forEach(function (k) {
        var v = q.get(k);
        if (v) incoming[k] = String(v).slice(0, 80);
      });
    } catch (e) {}

    var refHost = "";
    try {
      if (document.referrer) refHost = new URL(document.referrer).hostname;
    } catch (e) {}

    if (Object.keys(incoming).length) {
      out = {
        utm_source: incoming.utm_source || (saved && saved.utm_source) || "",
        utm_medium: incoming.utm_medium || (saved && saved.utm_medium) || "",
        utm_campaign: incoming.utm_campaign || (saved && saved.utm_campaign) || "",
        utm_content: incoming.utm_content || (saved && saved.utm_content) || "",
        landing: (saved && saved.landing) || window.location.pathname,
        referrer: refHost || (saved && saved.referrer) || ""
      };
      try { sessionStorage.setItem(ATTR_KEY, JSON.stringify(out)); } catch (e) {}
    } else if (saved) {
      out = saved;
    } else {
      out.landing = window.location.pathname;
      out.referrer = refHost;
      try { sessionStorage.setItem(ATTR_KEY, JSON.stringify(out)); } catch (e) {}
    }
    return out;
  })();

  function attrParams() {
    var p = {};
    if (attr.utm_source) p.utm_source = attr.utm_source;
    if (attr.utm_medium) p.utm_medium = attr.utm_medium;
    if (attr.utm_campaign) p.utm_campaign = attr.utm_campaign;
    if (attr.utm_content) p.utm_content = attr.utm_content;
    if (attr.landing) p.landing_page = attr.landing;
    if (attr.referrer) p.referrer_host = attr.referrer;
    return p;
  }

  function track(name, params) {
    var p = attrParams();
    if (params) {
      for (var k in params) {
        if (Object.prototype.hasOwnProperty.call(params, k)) p[k] = params[k];
      }
    }
    if (typeof window.gtag === "function") window.gtag("event", name, p);
  }

  function withCampaign(url) {
    if (!url || !attr.utm_campaign) return url;
    if (/utm_campaign=/.test(url)) return url;
    return url + (url.indexOf("?") === -1 ? "?" : "&") + "utm_campaign=" + encodeURIComponent(attr.utm_campaign);
  }

  /* ---------- 처방템 링크 슬롯 ----------
     쿠팡 파트너스 단축링크가 준비되면 enabled 를 true 로 바꾸고
     links 에 유형키별 주소를 넣으면 버튼이 상품 링크로 바뀌고
     아래 대가성 고지가 함께 노출된다.
     지금은 링크가 없으므로 버튼을 누르면 고르는 법이 펼쳐진다. */
  var LEAK_CONFIG = {
    enabled: false,
    links: {},
    disclosure:
      "이 페이지의 상품 링크는 쿠팡 파트너스 활동의 일환으로, 구매가 이뤄질 경우 일정액의 수수료를 받습니다. 상품 가격과 배송 조건은 판매처에서 확인해 주세요."
  };

  /* ---------- 금액 표기 ---------- */
  function wonText(n) {
    n = Math.round(n);
    if (n <= 0) return "0원";
    var man = Math.floor(n / 10000);
    var rest = n % 10000;
    var out = "";
    if (man) out += man.toLocaleString("ko-KR") + "만";
    if (rest) out += (man ? " " : "") + rest.toLocaleString("ko-KR");
    return out + "원";
  }

  /* ---------- 화면 전환 ---------- */
  function show(name) {
    ["intro", "quiz", "loading", "result"].forEach(function (k) {
      $("screen-" + k).hidden = (k !== name);
    });
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  /* ---------- 인트로 ---------- */
  function initIntro() {
    var from = "";
    try { from = new URLSearchParams(window.location.search).get("from") || ""; } catch (e) {}
    if (from && TYPES[from]) {
      var note = $("fromNote");
      note.textContent = "친구는 '" + TYPES[from].name + "' " + TYPES[from].emoji + " 유형이래요. 5문항이면 내 집도 나와요.";
      note.hidden = false;
      track("share_landing", { from_type: from });
    }

    $("startBtn").addEventListener("click", function () {
      state.idx = 0;
      state.answers = [];
      state.canvas = null;
      track("test_start", { page: "leak-check" });
      show("quiz");
      renderQuestion();
    });
  }

  /* ---------- 퀴즈 ---------- */
  function renderQuestion() {
    var q = QUESTIONS[state.idx];
    $("qCount").textContent = (state.idx + 1) + " / " + QUESTIONS.length;
    $("qKicker").textContent = "Q" + (state.idx + 1);
    $("qText").textContent = q.q;
    $("qNote").textContent = q.note || "";
    $("qBar").style.width = ((state.idx) / QUESTIONS.length * 100) + "%";

    var box = $("qOptions");
    box.innerHTML = "";
    var letters = ["A", "B", "C", "D"];
    q.options.forEach(function (opt, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "q-opt";
      if (state.answers[state.idx] === i) b.classList.add("is-sel");
      b.innerHTML = '<span class="badge">' + letters[i] + "</span><span>" + opt.t + "</span>";
      b.addEventListener("click", function () { pick(i, b); });
      box.appendChild(b);
    });

    $("qBack").style.visibility = state.idx === 0 ? "hidden" : "visible";
  }

  function pick(index, btn) {
    if (state.locked) return;
    state.locked = true;
    state.answers[state.idx] = index;
    Array.prototype.forEach.call($("qOptions").children, function (el) {
      el.classList.remove("is-sel");
    });
    btn.classList.add("is-sel");
    $("qBar").style.width = ((state.idx + 1) / QUESTIONS.length * 100) + "%";
    track("test_answer", { step: state.idx + 1, question: QUESTIONS[state.idx].q });

    window.setTimeout(function () {
      state.locked = false;
      if (state.idx < QUESTIONS.length - 1) {
        state.idx += 1;
        renderQuestion();
      } else {
        finish();
      }
    }, 190);
  }

  function initQuizControls() {
    $("qBack").addEventListener("click", function () {
      if (state.idx > 0) {
        state.idx -= 1;
        renderQuestion();
      }
    });
  }

  /* ---------- 결과 계산 ---------- */
  function finish() {
    show("loading");
    var perCat = { phone: 0, sub: 0, food: 0, energy: 0, rental: 0 };
    var blind = 0;

    state.answers.forEach(function (ai, qi) {
      var opt = QUESTIONS[qi].options[ai];
      if (!opt) return;
      perCat[opt.c] += opt.v;
      if (opt.blind) blind += 1;
    });

    var total = 0;
    CAT_ORDER.forEach(function (k) { total += perCat[k]; });

    /* 유형: 20만 원 미만은 방수형, 큰 항목이 셋 이상이면 종합형,
       아니면 가장 큰 항목이 유형을 정한다. */
    var key = "dry";
    if (total >= 200000) {
      var sorted = CAT_ORDER.slice().sort(function (a, b) { return perCat[b] - perCat[a]; });
      var big = CAT_ORDER.filter(function (k) { return perCat[k] >= 200000; });
      if (big.length >= 3) {
        key = "mixed";
      } else if (perCat[sorted[0]] - perCat[sorted[1]] < 10000 && perCat[sorted[1]] >= 100000) {
        key = "mixed";
      } else {
        var top = sorted[0];
        key = (top === "rental") ? "energy" : top;
      }
    }

    /* 등급 */
    var grade, tier;
    if (total < 200000) { grade = "A"; tier = "새는 곳이 거의 없어요"; }
    else if (total < 600000) { grade = "B"; tier = "조금씩 새고 있어요"; }
    else if (total < 1200000) { grade = "C"; tier = "한 해면 목돈이 되는 금액이에요"; }
    else { grade = "D"; tier = "새는 곳이 여러 군데예요"; }

    state.result = {
      key: key,
      type: TYPES[key],
      perCat: perCat,
      total: total,
      grade: grade,
      tier: tier,
      blind: blind,
      remain: total
    };

    window.setTimeout(function () {
      show("result");
      renderResult();
    }, 1000);
  }

  function renderResult() {
    var r = state.result;
    var t = r.type;
    var hero = $("resultHero");
    hero.style.background = "linear-gradient(140deg, " + t.c1 + " 0%, " + t.c2 + " 100%)";

    $("rhEmoji").textContent = t.emoji;
    $("rhMeta").textContent = "고정비 누수 진단 | 1년 기준";
    $("rhName").textContent = t.name;
    $("rhTag").textContent = t.tagline;

    $("laNum").innerHTML = r.total > 0 ? "<small>연</small>" + wonText(r.total) : "0원";
    $("laTier").textContent = "등급 " + r.grade + " | " + r.tier;

    /* 항목별 내역 */
    var list = $("rLeakList");
    list.innerHTML = "";
    var max = 1;
    CAT_ORDER.forEach(function (k) { if (r.perCat[k] > max) max = r.perCat[k]; });

    CAT_ORDER.forEach(function (k) {
      var v = r.perCat[k];
      var row = document.createElement("div");
      row.className = "leak-row" + (v === 0 ? " is-clean" : "");
      row.innerHTML =
        '<div class="lr-top"><span class="lr-name">' + CATS[k].name + "</span>" +
        '<span class="lr-amount' + (v === 0 ? " is-zero" : "") + '">' + (v === 0 ? "안 새고 있어요" : wonText(v)) + "</span></div>" +
        '<div class="lr-track"><span></span></div>' +
        '<p class="lr-fix">' + (v === 0 ? "지금처럼만 유지하면 됩니다." : CATS[k].fix) + "</p>";
      list.appendChild(row);
      var bar = row.querySelector(".lr-track span");
      window.setTimeout(function () { bar.style.width = (v / max * 100) + "%"; }, 80);
    });

    $("leakSum").innerHTML = "이 중 절반만 막아도 <b>" + wonText(Math.round(r.total * 0.6 / 10000) * 10000) + "</b>이 남습니다";
    $("leakSum").hidden = r.total === 0;

    /* 처방전 */
    $("rxMeta").textContent = "고정비 누수 처방전 | " + t.name;
    $("rxTitle").textContent = t.read;
    $("rxItemName").innerHTML = '<span class="rx-emoji" aria-hidden="true">' + t.item.emoji + "</span>" + t.item.name;
    $("rxItemWhy").textContent = t.item.why;
    $("rxItemCta").textContent = t.item.cta || "";
    $("rxItemCta").hidden = !t.item.cta;
    $("rxItemPrice").textContent = "예상 가격 " + t.item.price;

    var checkList = $("rxCheckList");
    checkList.innerHTML = "";
    t.item.check.forEach(function (c) {
      var li = document.createElement("li");
      li.textContent = c;
      checkList.appendChild(li);
    });

    var calc = $("rxCalc");
    calc.setAttribute("href", withCampaign(t.calc.href + "?utm_source=leak&utm_medium=rx&utm_content=" + r.key));
    calc.innerHTML = t.calc.label + ' <span aria-hidden="true">→</span>';

    var cta = $("rxCta");
    var link = LEAK_CONFIG.enabled && LEAK_CONFIG.links[r.key] ? LEAK_CONFIG.links[r.key] : "";
    if (link) cta.setAttribute("data-href", link);
    else cta.removeAttribute("data-href");
    cta.textContent = "내 유형 처방템 고르는 법 보기 →";
    cta.setAttribute("aria-expanded", "false");
    $("rxCheck").hidden = true;

    var disc = $("rxDisclosure");
    if (LEAK_CONFIG.enabled) {
      disc.textContent = LEAK_CONFIG.disclosure;
      disc.hidden = false;
    } else {
      disc.textContent = "";
      disc.hidden = true;
    }

    /* 이번 달 할 일 */
    var todo = $("rTodo");
    todo.innerHTML = "";
    t.fixes.forEach(function (f) {
      var li = document.createElement("li");
      li.textContent = f;
      todo.appendChild(li);
    });

    var blindNote = $("rBlindNote");
    if (r.blind > 0) {
      blindNote.textContent = "세어 본 적 없다고 답한 항목이 " + r.blind + "개 있어요. 이번 주에 한 번만 확인하면 실제 금액이 더 정확해집니다.";
      blindNote.hidden = false;
    } else {
      blindNote.hidden = true;
    }

    document.title = r.total > 0
      ? "우리 집 고정비는 연 " + wonText(r.total) + " 누수 | " + t.name
      : "우리 집 고정비, 새는 돈이 거의 없어요 | " + t.name;
    track("test_complete", {
      result_type: r.key,
      result_name: t.name,
      leak_total: r.total,
      grade: r.grade
    });
    state.canvas = null;
  }

  /* ---------- 공유 ---------- */
  function shareUrl() { return SITE + "?from=" + state.result.key; }

  function shareText() {
    var t = state.result.type;
    var head = state.result.total > 0
      ? "우리 집 고정비, 1년에 " + wonText(state.result.total) + " 새고 있다고 나왔어요."
      : "우리 집 고정비, 1년에 새는 돈이 거의 없다고 나왔어요.";
    return head + "\n유형은 '" + t.name + "' " + t.emoji + "\n너희 집은 얼마나 새는지 10초면 나와요 👇";
  }

  function copyText(text, btn, original) {
    var done = function () {
      if (!btn) return;
      btn.textContent = "복사했어요 ✓";
      window.setTimeout(function () { btn.textContent = original; }, 1700);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, fallback);
    } else {
      fallback();
    }
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "-1000px";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); } catch (e) {}
      document.body.removeChild(ta);
      done();
    }
  }

  /* ---------- 결과 카드 ---------- */
  var FONT = '"Pretendard Variable", Pretendard, "Apple SD Gothic Neo", "Malgun Gothic", "Noto Sans KR", sans-serif';
  var EMOJI_FONT = '"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", ' + FONT;

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function wrapLines(ctx, text, maxW) {
    var words = String(text).split(" ");
    var lines = [];
    var line = "";
    words.forEach(function (w) {
      var test = line ? line + " " + w : w;
      if (ctx.measureText(test).width > maxW && line) {
        lines.push(line);
        line = w;
      } else {
        line = test;
      }
    });
    if (line) lines.push(line);
    return lines;
  }

  function buildCard() {
    var r = state.result;
    var t = r.type;
    var W = 1080, H = 1350;
    var cv = document.createElement("canvas");
    cv.width = W;
    cv.height = H;
    var ctx = cv.getContext("2d");

    var g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, t.c1);
    g.addColorStop(1, t.c2);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    ctx.globalAlpha = 0.1;
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.arc(W - 40, 100, 250, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(40, H - 30, 220, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;

    var pad = 80;
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";

    /* 상단 */
    ctx.fillStyle = "rgba(255,255,255,.82)";
    ctx.font = "600 30px " + FONT;
    ctx.fillText("고정비 누수 진단", pad, 116);
    ctx.textAlign = "right";
    ctx.fillStyle = "rgba(255,255,255,.62)";
    ctx.fillText("1년 기준", W - pad, 116);
    ctx.textAlign = "left";

    /* 이모지와 등급 */
    ctx.font = "92px " + EMOJI_FONT;
    ctx.fillText(t.emoji, pad - 4, 252);

    ctx.fillStyle = "rgba(255,255,255,.84)";
    ctx.font = "600 32px " + FONT;
    ctx.fillText("등급 " + r.grade + " | " + r.tier, pad, 314);

    /* 유형명 */
    ctx.fillStyle = "#ffffff";
    ctx.font = "800 68px " + FONT;
    var nameLines = wrapLines(ctx, t.name, W - pad * 2);
    var y = 402;
    nameLines.forEach(function (line) {
      ctx.fillText(line, pad, y);
      y += 82;
    });

    /* 누수 금액 패널 */
    var panelY = y + 4;
    ctx.fillStyle = "rgba(255,255,255,.15)";
    roundRect(ctx, pad, panelY, W - pad * 2, 186, 30);
    ctx.fill();

    ctx.fillStyle = "rgba(255,255,255,.82)";
    ctx.font = "700 30px " + FONT;
    ctx.fillText("1년에 새는 돈", pad + 38, panelY + 56);

    ctx.fillStyle = "#ffffff";
    ctx.font = "800 80px " + FONT;
    ctx.fillText(wonText(r.total), pad + 38, panelY + 140);

    /* 한 줄 설명 */
    ctx.fillStyle = "rgba(255,255,255,.9)";
    ctx.font = "500 31px " + FONT;
    var tagLines = wrapLines(ctx, t.tagline, W - pad * 2).slice(0, 2);
    var ty = panelY + 248;
    tagLines.forEach(function (line) {
      ctx.fillText(line, pad, ty);
      ty += 44;
    });

    /* 항목별 상위 3개 */
    var ry = ty + 30;
    ctx.fillStyle = "rgba(255,255,255,.7)";
    ctx.font = "700 28px " + FONT;
    ctx.fillText("어디서 새고 있나", pad, ry);
    ry += 50;

    var rows = CAT_ORDER.slice()
      .filter(function (k) { return r.perCat[k] > 0; })
      .sort(function (a, b) { return r.perCat[b] - r.perCat[a]; })
      .slice(0, 3);
    var rowsLimit = H - 372;
    var rowGap = rows.length >= 3 ? 38 : 44;

    if (!rows.length) {
      ctx.fillStyle = "rgba(255,255,255,.95)";
      ctx.font = "600 30px " + FONT;
      ctx.fillText("새는 곳이 거의 없습니다. 지금처럼만 관리하세요.", pad, ry);
      ry += 44;
    }
    rows.forEach(function (k) {
      if (ry > rowsLimit) return;
      ctx.fillStyle = "rgba(255,255,255,.92)";
      ctx.font = "600 31px " + FONT;
      ctx.fillText(CATS[k].name, pad, ry);
      ctx.textAlign = "right";
      ctx.font = "800 31px " + FONT;
      ctx.fillText(wonText(r.perCat[k]), W - pad, ry);
      ctx.textAlign = "left";
      ry += rowGap;
    });

    /* 절반만 막아도 */
    if (r.total > 0 && ry <= rowsLimit + 10) {
      ctx.fillStyle = "rgba(255,255,255,.8)";
      ctx.font = "600 30px " + FONT;
      ctx.fillText("이 중 절반만 막으면 연 " + wonText(Math.round(r.total * 0.6 / 10000) * 10000), pad, ry + 18);
    }

    /* 처방템 */
    ctx.fillStyle = "rgba(255,255,255,.72)";
    ctx.font = "700 28px " + FONT;
    ctx.fillText("내 유형 처방템", pad, H - 300);
    ctx.fillStyle = "#ffffff";
    ctx.font = "700 36px " + FONT;
    ctx.fillText(t.item.emoji + " " + t.item.name, pad, H - 250);

    /* 처방템 한 줄 안내 (화면 CTA와 같은 문구) */
    if (t.item.cta) {
      ctx.fillStyle = "rgba(255,255,255,.86)";
      ctx.font = "500 25px " + FONT;
      var ctaLines = wrapLines(ctx, t.item.cta, W - pad * 2).slice(0, 2);
      var cy = H - 212;
      ctaLines.forEach(function (line) {
        ctx.fillText(line, pad, cy);
        cy += 32;
      });
    }

    ctx.fillStyle = "rgba(255,255,255,.76)";
    ctx.font = "500 27px " + FONT;
    ctx.fillText("5문항 10초 | 결과는 답변으로 계산한 추정치입니다", pad, H - 122);

    /* 푸터 */
    ctx.fillStyle = "rgba(255,255,255,.72)";
    ctx.font = "600 27px " + FONT;
    ctx.fillText("hanpicklab.github.io/leak-check.html", pad, H - 66);
    ctx.textAlign = "right";
    ctx.fillStyle = "rgba(255,255,255,.6)";
    ctx.fillText("무료, 회원가입 없이", W - pad, H - 66);
    ctx.textAlign = "left";

    return cv;
  }

  function fileName() {
    return "고정비-누수-" + state.result.type.name.replace(/\s+/g, "-") + ".png";
  }

  function isIOS() {
    return /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  }

  function saveCard() {
    if (!state.result) return;
    if (!state.canvas) state.canvas = buildCard();
    track("result_share", {
      method: "save_png",
      result_type: state.result.key,
      leak_total: state.result.total,
      platform: isIOS() ? "ios" : "other"
    });

    if (isIOS()) {
      $("cardPreview").src = state.canvas.toDataURL("image/png");
      $("cardModalHint").innerHTML = "이미지를 1~2초 길게 눌러 <strong>'사진에 추가'</strong>를 선택하면 저장됩니다.";
      $("cardModal").hidden = false;
      return;
    }

    if (!state.canvas.toBlob) {
      downloadUrl(state.canvas.toDataURL("image/png"), fileName());
      return;
    }
    state.canvas.toBlob(function (blob) {
      var url = URL.createObjectURL(blob);
      downloadUrl(url, fileName());
      window.setTimeout(function () { URL.revokeObjectURL(url); }, 2500);
    }, "image/png");
  }

  function downloadUrl(url, name) {
    var a = document.createElement("a");
    a.href = url;
    a.download = name;
    a.rel = "noopener";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  function shareCard() {
    if (!state.result) return;
    var text = shareText();
    var url = shareUrl();
    if (!state.canvas) state.canvas = buildCard();

    var doShare = function (files) {
      if (navigator.share && (!files || (navigator.canShare && navigator.canShare({ files: files })))) {
        var data = { title: "고정비 누수 진단 테스트", text: text, url: url };
        if (files) data.files = files;
        navigator.share(data).then(function () {
          track("result_share", { method: files ? "native_file" : "native_link", result_type: state.result.key });
        }).catch(function () {});
        return true;
      }
      return false;
    };

    if (state.canvas.toBlob) {
      state.canvas.toBlob(function (blob) {
        var file = null;
        try { file = new File([blob], fileName(), { type: "image/png" }); } catch (e) { file = null; }
        if (file && doShare([file])) return;
        if (doShare(null)) return;
        copyText(text + "\n" + url, $("shareBtn"), "📤 카톡이나 스토리로 공유");
        track("result_share", { method: "copy_link", result_type: state.result.key });
      }, "image/png");
    } else if (!doShare(null)) {
      copyText(text + "\n" + url, $("shareBtn"), "📤 카톡이나 스토리로 공유");
    }
  }

  /* ---------- 결과 화면 버튼 ---------- */
  function initResultButtons() {
    $("saveBtn").addEventListener("click", saveCard);
    $("shareBtn").addEventListener("click", shareCard);
    $("copyBtn").addEventListener("click", function () {
      copyText(shareText() + "\n" + shareUrl(), $("copyBtn"), "🔗 링크 복사");
      track("result_share", { method: "copy_link", result_type: state.result ? state.result.key : "" });
    });

    $("cardCloseBtn").addEventListener("click", function () { $("cardModal").hidden = true; });
    $("cardModal").addEventListener("click", function (e) {
      if (e.target === $("cardModal")) $("cardModal").hidden = true;
    });
    $("cardShareBtn").addEventListener("click", function () {
      $("cardModal").hidden = true;
      shareCard();
    });

    $("retakeBtn").addEventListener("click", function () {
      state.idx = 0;
      state.answers = [];
      state.canvas = null;
      state.result = null;
      show("intro");
      document.title = "내 집 고정비 누수 진단 테스트 | 5문항 10초, 1년에 새는 돈 계산";
      track("test_retake", { page: "leak-check" });
    });

    $("rxCta").addEventListener("click", function () {
      var key = state.result ? state.result.key : "";
      var href = this.getAttribute("data-href");
      if (href) {
        track("item_click", { slot: "rx_buy", result_type: key, item: state.result ? state.result.type.item.name : "" });
        window.open(href, "_blank", "noopener");
        return;
      }
      var box = $("rxCheck");
      var open = box.hidden;
      box.hidden = !open;
      this.setAttribute("aria-expanded", open ? "true" : "false");
      this.textContent = open ? "고르는 법 접기" : "내 유형 처방템 고르는 법 보기 →";
      if (open) {
        track("item_click", { slot: "rx_check", result_type: key, item: state.result ? state.result.type.item.name : "" });
      }
    });

    $("rxCalc").addEventListener("click", function () {
      track("item_click", { slot: "rx_calc", result_type: state.result ? state.result.key : "" });
    });
  }

  function init() {
    initIntro();
    initQuizControls();
    initResultButtons();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
