/* =========================================================
   우리 집 결로 위험도 테스트 (2026-12-11)
   모든 계산은 브라우저 안에서만 처리한다.
   ========================================================= */
(function () {
  "use strict";

  var SITE = "https://hanpicklab.github.io/condensation-check.html";
  var TEST_NAME = "condensation";

  /* ---------- 5문항 ----------
     각 답에 0~3점을 붙이고 다섯 문항을 더하면 0~15점이 된다.
     점수는 의학적 진단이 아니라, 같은 조건의 집에서 겨울에 결로와
     곰팡이가 생길 가능성을 보수적으로 잡은 값이다. */
  var QUESTIONS = [
    {
      q: "아침에 창문은 어때요?",
      note: "커튼을 열었을 때 유리와 창틀 상태를 떠올려 보세요.",
      rows: "창문 결로",
      fix: "아침에 유리와 창틀 홈의 물기를 마른 천으로 닦아 주세요.",
      options: [
        { t: "없어요", v: 0 },
        { t: "가장자리만 살짝 흐려요", v: 1 },
        { t: "유리 전체에 물방울이 맺혀요", v: 2 },
        { t: "흘러내려서 창틀에 고여 있어요", v: 3 }
      ]
    },
    {
      q: "벽지나 천장에 얼룩이나 냄새가 있어요?",
      note: "옷장 뒤와 창틀 위처럼 눈에 덜 띄는 곳도 함께 생각해 주세요.",
      rows: "벽지와 냄새",
      fix: "검은 점이 보이는 곳은 닦기 전에 환기부터 하세요.",
      options: [
        { t: "없어요", v: 0 },
        { t: "구석에 살짝 얼룩이 있어요", v: 1 },
        { t: "검은 점이 보여요", v: 2 },
        { t: "곰팡이 냄새가 나요", v: 3 }
      ]
    },
    {
      q: "하루에 환기는 몇 번 해요?",
      note: "추운 날 기준으로, 환기만 따로 생각해 주세요.",
      rows: "환기 부족",
      fix: "창을 하루 세 번, 10분씩 짧게 열어 공기를 바꿔 주세요.",
      options: [
        { t: "3번 이상 해요", v: 0 },
        { t: "1번에서 2번 해요", v: 1 },
        { t: "거의 안 해요", v: 2 },
        { t: "춥다고 열지 않아요", v: 3 }
      ]
    },
    {
      q: "실내 빨래나 가습기는 어때요?",
      note: "겨울에 빨래를 어디서 말리는지와 가습기 사용 시간을 함께 봐 주세요.",
      rows: "빨래와 가습",
      fix: "빨래를 널 때 그 방 창을 10분 열어 두세요.",
      options: [
        { t: "습도계가 있고 40~60%를 유지해요", v: 0 },
        { t: "감으로만 해요", v: 1 },
        { t: "실내에서 빨래를 말려요", v: 2 },
        { t: "가습기를 종일 켜 둬요", v: 3 }
      ]
    },
    {
      q: "난방이랑 외풍은 어때요?",
      note: "설정 온도와 창문 틈으로 바람이 들어오는지를 함께 봐 주세요.",
      rows: "난방과 외풍",
      fix: "창문 틈에 문풍지를 붙여 바람부터 막으세요.",
      options: [
        { t: "21~22도에 문풍지도 있어요", v: 0 },
        { t: "24도 이상으로 세게 틀어요", v: 1 },
        { t: "창문 틈으로 바람이 들어와요", v: 2 },
        { t: "단열이 안 돼서 벽이 차가워요", v: 3 }
      ]
    }
  ];

  /* ---------- 6유형 ---------- */
  var TYPES = {
    dry: {
      emoji: "🌤️",
      name: "양호 건조형",
      tagline: "겨울에도 뽀송하게 관리하는 집",
      c1: "#0f3b42",
      c2: "#2f8f92",
      read:
        "다섯 문항을 더해도 점수가 2점 이하로 나왔어요. 창문도 벽지도 지금은 깨끗하고, 환기와 습도 관리가 자리를 잡았다는 뜻입니다. 이 상태를 지키는 데 필요한 건 노력이 아니라 확인이에요. 습도가 40퍼센트 아래로 내려가면 오히려 너무 건조해서 목이 칼칼해지고, 감기 바이러스가 오래 살아남습니다. 아래로 떨어지는 날만 가습을 조금 보태 주세요.",
      fixes: [
        "습도를 하루 한 번만 확인하고 40~60퍼센트를 유지하세요.",
        "환기는 지금처럼 10분씩 짧게 세 번 나눠서 하세요.",
        "1월 말에 한 번 다시 테스트해서 점수가 올라가는지 보세요."
      ],
      item: {
        emoji: "🌡️",
        name: "습도계",
        why: "지금 양호할 때 습도계 하나면 겨울 내내 안심이에요.",
        price: "1만~2만 원대",
        check: [
          "습도계는 바닥에서 1미터 높이에 두세요. 바닥에 두면 실제보다 낮게 나옵니다.",
          "온도와 습도가 함께 보이는 제품을 고르세요. 습도만 보이면 환기를 할지 가습을 할지 헷갈립니다.",
          "건전지는 한 달에 한 번 갈아 주세요. 숫자가 멈춘 걸 모르면 없느니만 못합니다."
        ]
      },
      calc: { href: "/rent-check.html", label: "전월세 집 상태 점검하기" }
    },
    window: {
      emoji: "💧",
      name: "창문 결로 초기형",
      tagline: "아침마다 유리에 물방울이 맺히는 집",
      c1: "#12294d",
      c2: "#3f74c4",
      read:
        "가장 점수가 높은 문항이 창문이었어요. 실내 공기는 따뜻하고 습한데 유리는 바깥 냉기에 닿아 차갑습니다. 그 공기가 유리에 닿는 순간 이슬점 아래로 떨어지면서 물방울이 맺혀요. 지금은 닦으면 사라지는 단계지만, 물이 창틀 홈에 고이면 그 자리에서 곰팡이가 시작됩니다. 창문은 집 안에서 결로가 가장 먼저 보이는 곳이라 여기서 잡으면 벽지까지 번지는 일을 줄일 수 있어요.",
      fixes: [
        "아침에 물기를 닦고 창틀 홈까지 마른 천으로 마무리하세요.",
        "환기는 커튼을 걷고 10분씩 하루 두세 번 하세요.",
        "창가 화분과 빨래를 치우고 커튼이 유리에 닿지 않게 하세요."
      ],
      item: {
        emoji: "🧊",
        name: "결로방지 단열 시트",
        why: "창문에 붙이는 것만으로 물방울부터 줄어요. 내일 오면 이번 주말에 붙이면 돼요.",
        price: "1만~2만 원대",
        check: [
          "유리에 물을 살짝 뿌린 뒤 붙이면 기포 없이 잘 붙습니다.",
          "창틀 홈까지 덮지 마세요. 물이 빠져나갈 길을 막으면 오히려 곰팡이가 생깁니다.",
          "붙이기 전에 창틀을 닦고 완전히 말리세요. 먼지가 있으면 한 달도 안 가 들뜹니다."
        ]
      },
      calc: { href: "/leak-check.html", label: "겨울 난방비 새는 곳 확인하기" }
    },
    air: {
      emoji: "🪟",
      name: "환기 부족형",
      tagline: "추워서 창을 닫아 두는 시간이 긴 집",
      c1: "#332a17",
      c2: "#94742f",
      read:
        "가장 점수가 높은 문항이 환기였어요. 겨울에는 창을 닫아 두는 시간이 길어지는데, 사람이 숨을 쉬고 요리를 하고 빨래를 말리는 동안 물은 계속 공기 중으로 나옵니다. 문을 닫아 둔 방은 몇 시간이면 습도가 60퍼센트를 넘고, 그 공기가 차가운 유리와 벽에 닿으면서 결로가 시작돼요. 난방을 올릴수록 공기가 더 많은 물을 머금을 수 있어서 상황은 오히려 나빠집니다.",
      fixes: [
        "창을 하루 세 번, 10분씩 활짝 열어 공기를 한 번에 바꾸세요.",
        "아침, 요리한 뒤, 자기 전으로 환기 시간을 정해 두세요.",
        "문을 닫아 둔 방은 하루 한 번 문을 열어 공기를 통하게 하세요."
      ],
      item: {
        emoji: "🧂",
        name: "대용량 제습제",
        why: "환기 안 되는 집은 제습제부터. 창문 열기 전에 습기부터 잡아요.",
        price: "1만 원대",
        check: [
          "옷장과 창틀 아래처럼 공기가 멈춘 곳에 두세요.",
          "물이 고이면 바로 갈아 주세요. 한 겨울에 몇 개가 드는지 미리 세어 두면 편합니다.",
          "아이와 반려동물 손이 닿는 곳에는 두지 마세요."
        ]
      },
      calc: {
        href: "/condensation-check.html",
        hash: "#guide-vent",
        label: "겨울 환기 시간 정하는 법 보기"
      }
    },
    laundry: {
      emoji: "🧺",
      name: "습기 과다형",
      tagline: "빨래와 가습기로 집 안 습도가 높은 집",
      c1: "#14352c",
      c2: "#3f8a68",
      read:
        "가장 점수가 높은 문항이 실내 빨래와 가습기였어요. 젖은 빨래 한 바구니에는 물이 2리터에서 3리터쯤 들어 있고, 그 물이 모두 공기 중으로 풀려나갑니다. 가습기를 종일 켜 두면 여기에 물이 더해져서, 겨울인데도 방 안 습도가 60퍼센트를 넘기 쉬워요. 바깥이 건조하다고 집 안까지 건조한 건 아닙니다. 이 유형은 더하는 물을 줄이는 일부터 시작하면 됩니다.",
      fixes: [
        "빨래를 널 때 그 방 창을 10분 열고 선풍기로 공기를 움직이세요.",
        "가습기는 습도계를 보면서 40~60퍼센트일 때만 켜세요.",
        "빨래는 겹치지 않게 넓게 펴고 아침과 저녁으로 나눠 널어 주세요."
      ],
      item: {
        emoji: "💨",
        name: "미니 제습기",
        why: "빨래 말리고 가습기 켜는 집은 이거 하나면 달라져요. 소음 적은 걸로 골랐어요.",
        price: "2만~3만 원대",
        check: [
          "하루 제습량과 물통 용량을 보세요. 아주 작은 제품은 빨래방에는 힘이 부칩니다.",
          "소음이 30데시벨대인지 확인하세요. 잘 때도 켜 두기 쉽습니다.",
          "자동 꺼짐이 있는 제품을 고르세요. 빨래를 말리는 동안 켜 두고 잊기 쉽습니다."
        ]
      },
      calc: {
        href: "/condensation-check.html",
        hash: "#guide-laundry",
        label: "실내 건조 습기 줄이는 순서 보기"
      }
    },
    mold: {
      emoji: "🦠",
      name: "곰팡이 위험형",
      tagline: "벽지와 창틀에 검은 점이 생긴 집",
      c1: "#33202f",
      c2: "#8c3f5a",
      read:
        "가장 점수가 높은 문항이 벽지와 냄새였어요. 곰팡이는 습도 60퍼센트가 넘는 곳에서 가장 빨리 자라고, 한 번 자리를 잡으면 겨울이 지나도 없어지지 않습니다. 검은 점이 보인다는 건 이미 표면에서 자라고 있다는 뜻이고, 냄새까지 난다면 벽지 안쪽이나 실리콘 뒤까지 번졌을 수 있어요. 닦는 것만으로는 다시 올라옵니다. 습도를 함께 낮춰야 같은 자리에 다시 생기지 않습니다.",
      fixes: [
        "닦기 전에 창을 열고 장갑과 마스크부터 챙기세요.",
        "제거제로 닦은 뒤 물기를 완전히 말리세요.",
        "닦은 자리에 제습제를 두고 일주일에 한 번 다시 생기는지 보세요."
      ],
      item: {
        emoji: "🧴",
        name: "곰팡이 제거제 + 제습제 세트",
        why: "검은 점 보이면 제거제부터 닦고, 제습제까지 해야 다시 안 생겨요.",
        price: "1만~2만 원대",
        check: [
          "젤 타입은 줄눈에, 뿌리는 타입은 넓은 벽에 맞습니다.",
          "벽지에는 뿌리지 마세요. 얼룩이 남습니다.",
          "창을 열고 장갑을 끼세요. 밀폐된 욕실에서 오래 맡으면 머리가 아픕니다."
        ]
      },
      calc: {
        href: "/condensation-check.html",
        hash: "#guide-mold",
        label: "곰팡이 생긴 뒤 처리 순서 보기"
      }
    },
    heat: {
      emoji: "🧱",
      name: "난방 단열 취약형",
      tagline: "벽이 차갑고 창문 틈으로 바람이 들어오는 집",
      c1: "#23303f",
      c2: "#5c7896",
      read:
        "가장 점수가 높은 문항이 난방과 외풍이었어요. 단열이 약한 집은 난방을 세게 틀어도 벽과 유리 표면 온도가 낮습니다. 그 차가운 표면에 실내 공기가 닿으면 그 자리부터 결로가 생겨요. 창문 틈으로 바람이 들어오면 난방을 더 올리게 되고, 올린 난방은 다시 결로를 키웁니다. 순서를 바꿔서 외풍부터 막으면 이 고리가 끊깁니다.",
      fixes: [
        "창문 틈에 문풍지를 붙여 바람부터 막으세요.",
        "난방은 21~22도에 맞추고 외출 모드와 타이머를 쓰세요.",
        "라디에이터와 벽 사이를 띄워 열이 벽에 갇히지 않게 하세요."
      ],
      item: {
        emoji: "🚪",
        name: "문풍지 + 단열 시트 세트",
        why: "외풍 막는 게 난방비보다 먼저예요. 문풍지 붙이면 체감 1도부터 달라져요.",
        price: "1만~2만 원대",
        check: [
          "문풍지는 창틀을 닦고 붙이세요. 먼지가 있으면 한 달도 안 가 떨어집니다.",
          "틈이 큰 곳은 문풍지보다 실리콘 보수제가 맞습니다.",
          "단열 시트는 유리 안쪽에 붙이고 창틀 홈은 덮지 마세요."
        ]
      },
      calc: {
        href: "/condensation-check.html",
        hash: "#guide-heat",
        label: "난방과 환기 순서 보기"
      }
    }
  };

  /* 문항 순서대로 유형을 배정한다. 동점이면 Q1 쪽이 이긴다. */
  var QTYPE = ["window", "mold", "air", "laundry", "heat"];

  /* ---------- 상태 ---------- */
  var state = { idx: 0, answers: [], result: null, canvas: null, locked: false };
  var $ = function (id) { return document.getElementById(id); };

  /* ---------- 유입 측정: UTM 보존 + GA4 ---------- */
  var ATTR_KEY = "hp_condensation_attr_v1";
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
    var p = { test_name: TEST_NAME };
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
    if (!url) return url;
    var hash = "";
    var cut = url.indexOf("#");
    if (cut >= 0) {
      hash = url.slice(cut);
      url = url.slice(0, cut);
    }
    if (attr.utm_campaign && !/utm_campaign=/.test(url)) {
      url += (url.indexOf("?") === -1 ? "?" : "&") + "utm_campaign=" + encodeURIComponent(attr.utm_campaign);
    }
    return url + hash;
  }

  /* ---------- 겨울 꿀템 링크 슬롯 ----------
     쿠팡 파트너스 단축링크가 준비되면 enabled 를 true 로 바꾸고
     links 에 유형키별 주소를 넣으면 버튼이 상품 링크로 바뀌고
     아래 대가성 고지가 함께 노출된다.
     지금은 링크가 없으므로 버튼을 누르면 고르는 법이 펼쳐진다. */
  var CONDENSATION_CONFIG = {
    enabled: false,
    links: {},
    disclosure:
      "이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다."
  };

  /* ---------- 표기 ---------- */
  function gradeOf(total) {
    if (total <= 2) return { grade: "양호", tier: "지금 습관이면 겨울도 뽀송해요" };
    if (total <= 5) return { grade: "초기", tier: "겨울 중반에 물방울이 생기기 시작해요" };
    if (total <= 8) return { grade: "주의", tier: "곰팡이가 자리 잡기 전에 손봐야 해요" };
    if (total <= 11) return { grade: "위험", tier: "지금 환기와 제습이 필요해요" };
    return { grade: "긴급", tier: "하루라도 빨리 원인부터 잡아야 해요" };
  }

  function levelText(v) {
    if (v >= 3) return "심해요";
    if (v >= 2) return "자주 그래요";
    if (v >= 1) return "가끔 그래요";
    return "괜찮아요";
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
      note.textContent = "친구는 '" + TYPES[from].name + "' " + TYPES[from].emoji + " 유형이래요. 5문항이면 우리 집도 나와요.";
      note.hidden = false;
      track("share_landing", { from_type: from });
    }

    $("startBtn").addEventListener("click", function () {
      state.idx = 0;
      state.answers = [];
      state.canvas = null;
      track("test_start", { page: "condensation-check" });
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
    var per = [];

    state.answers.forEach(function (ai, qi) {
      var opt = QUESTIONS[qi].options[ai];
      per[qi] = opt ? opt.v : 0;
    });

    var total = 0;
    per.forEach(function (v) { total += v; });

    /* 유형: 2점 이하는 양호형, 그 밖에는 가장 높은 문항이 유형을 정한다.
       동점이면 앞 문항이 이긴다. */
    var key = "dry";
    if (total > 2) {
      var topIdx = 0;
      for (var i = 1; i < per.length; i += 1) {
        if (per[i] > per[topIdx]) topIdx = i;
      }
      key = QTYPE[topIdx];
    }

    var g = gradeOf(total);

    state.result = {
      key: key,
      type: TYPES[key],
      per: per,
      total: total,
      grade: g.grade,
      tier: g.tier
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
    $("rhMeta").textContent = "겨울 결로 위험도 테스트";
    $("rhName").textContent = t.name;
    $("rhTag").textContent = t.tagline;

    $("scoreNum").textContent = r.total;
    $("scoreBar").style.width = Math.max(3, (r.total / 15) * 100) + "%";
    $("scoreTier").textContent = r.grade + ", " + r.tier;

    /* 항목별 내역 */
    var list = $("rFactorList");
    list.innerHTML = "";
    QUESTIONS.forEach(function (q, i) {
      var v = r.per[i];
      var row = document.createElement("div");
      row.className = "factor-row" + (v === 0 ? " is-clean" : "");
      row.innerHTML =
        '<div class="fr-top"><span class="fr-name">' + q.rows + "</span>" +
        '<span class="fr-level' + (v === 0 ? " is-zero" : "") + '">' + levelText(v) + " " + v + "/3</span></div>" +
        '<div class="fr-track"><span></span></div>' +
        '<p class="fr-fix">' + (v === 0 ? "지금처럼만 유지하면 됩니다." : q.fix) + "</p>";
      list.appendChild(row);
      var bar = row.querySelector(".fr-track span");
      window.setTimeout(function () { bar.style.width = (v / 3 * 100) + "%"; }, 80);
    });

    var max = Math.max.apply(null, r.per);
    var sum = $("dampSum");
    if (r.total > max) {
      sum.innerHTML = "가장 큰 항목 한 곳만 잡아도 점수는 <b>" + (r.total - max) + "점</b>까지 내려갑니다";
      sum.hidden = false;
    } else {
      sum.hidden = true;
    }

    /* 꿀템 */
    $("rxMeta").textContent = "겨울 꿀템 | " + t.name;
    $("rxTitle").textContent = t.read;
    $("rxItemName").innerHTML = '<span class="rx-emoji" aria-hidden="true">' + t.item.emoji + "</span>" + t.item.name;
    $("rxItemWhy").textContent = t.item.why;
    $("rxItemPrice").textContent = "예상 가격 " + t.item.price;

    var checkList = $("rxCheckList");
    checkList.innerHTML = "";
    t.item.check.forEach(function (c) {
      var li = document.createElement("li");
      li.textContent = c;
      checkList.appendChild(li);
    });

    var calc = $("rxCalc");
    calc.setAttribute("href", withCampaign(t.calc.href + "?utm_source=condensation&utm_medium=rx&utm_content=" + r.key) + (t.calc.hash || ""));
    calc.innerHTML = t.calc.label + ' <span aria-hidden="true">→</span>';

    var cta = $("rxCta");
    var link = CONDENSATION_CONFIG.enabled && CONDENSATION_CONFIG.links[r.key] ? CONDENSATION_CONFIG.links[r.key] : "";
    if (link) cta.setAttribute("data-href", link);
    else cta.removeAttribute("data-href");
    cta.textContent = "이 꿀템 고르는 법 보기 →";
    cta.setAttribute("aria-expanded", "false");
    $("rxCheck").hidden = true;

    var disc = $("rxDisclosure");
    if (CONDENSATION_CONFIG.enabled) {
      disc.textContent = CONDENSATION_CONFIG.disclosure;
      disc.hidden = false;
    } else {
      disc.textContent = "";
      disc.hidden = true;
    }

    /* 이번 주에 할 일 */
    var todo = $("rTodo");
    todo.innerHTML = "";
    t.fixes.forEach(function (f) {
      var li = document.createElement("li");
      li.textContent = f;
      todo.appendChild(li);
    });

    document.title = "우리 집 결로 위험도 " + r.total + "점 | " + t.name;
    track("test_complete", {
      result_type: r.key,
      result_name: t.name,
      damp_score: r.total,
      grade: r.grade
    });
    state.canvas = null;
  }

  /* ---------- 공유 ---------- */
  function shareUrl() { return SITE + "?from=" + state.result.key; }

  function shareText() {
    var t = state.result.type;
    return "우리 집 결로 위험도는 " + state.result.total + "점이에요. 단계는 '" + state.result.grade +
      "', 유형은 '" + t.name + "' " + t.emoji +
      "\n너희 집은 곰팡이 걱정 없는지 10초면 나와요 👇";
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

    ctx.fillStyle = "rgba(255,255,255,.82)";
    ctx.font = "600 30px " + FONT;
    ctx.fillText("겨울 결로 위험도 테스트", pad, 116);
    ctx.textAlign = "right";
    ctx.fillStyle = "rgba(255,255,255,.62)";
    ctx.fillText("5문항 10초", W - pad, 116);
    ctx.textAlign = "left";

    ctx.font = "92px " + EMOJI_FONT;
    ctx.fillText(t.emoji, pad - 4, 252);

    ctx.fillStyle = "rgba(255,255,255,.84)";
    ctx.font = "600 32px " + FONT;
    ctx.fillText("단계 " + r.grade + " | " + r.tier, pad, 314);

    ctx.fillStyle = "#ffffff";
    ctx.font = "800 68px " + FONT;
    var nameLines = wrapLines(ctx, t.name, W - pad * 2);
    var y = 402;
    nameLines.forEach(function (line) {
      ctx.fillText(line, pad, y);
      y += 82;
    });

    var panelY = y + 4;
    ctx.fillStyle = "rgba(255,255,255,.15)";
    roundRect(ctx, pad, panelY, W - pad * 2, 180, 30);
    ctx.fill();

    ctx.fillStyle = "rgba(255,255,255,.82)";
    ctx.font = "700 30px " + FONT;
    ctx.fillText("결로 위험도", pad + 38, panelY + 54);

    ctx.fillStyle = "#ffffff";
    ctx.font = "800 82px " + FONT;
    ctx.fillText(String(r.total), pad + 38, panelY + 138);
    var numW = ctx.measureText(String(r.total)).width;
    ctx.font = "700 38px " + FONT;
    ctx.fillStyle = "rgba(255,255,255,.8)";
    ctx.fillText("/ 15", pad + 38 + numW + 14, panelY + 138);

    var barY = panelY + 156;
    ctx.fillStyle = "rgba(255,255,255,.22)";
    roundRect(ctx, pad + 38, barY, W - pad * 2 - 76, 8, 4);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.9)";
    roundRect(ctx, pad + 38, barY, Math.max(8, (W - pad * 2 - 76) * Math.min(15, r.total) / 15), 8, 4);
    ctx.fill();

    ctx.fillStyle = "rgba(255,255,255,.9)";
    ctx.font = "500 31px " + FONT;
    var tagLines = wrapLines(ctx, t.tagline, W - pad * 2).slice(0, 2);
    var ty = panelY + 240;
    tagLines.forEach(function (line) {
      ctx.fillText(line, pad, ty);
      ty += 44;
    });

    var ry = ty + 34;
    ctx.fillStyle = "rgba(255,255,255,.7)";
    ctx.font = "700 28px " + FONT;
    ctx.fillText("문항별 점수", pad, ry);
    ry += 50;

    var rows = [];
    QUESTIONS.forEach(function (q, i) {
      if (r.per[i] > 0) rows.push({ name: q.rows, v: r.per[i], i: i });
    });
    rows.sort(function (a, b) { return (b.v - a.v) || (a.i - b.i); });
    rows = rows.slice(0, 3);

    if (!rows.length) {
      ctx.fillStyle = "rgba(255,255,255,.95)";
      ctx.font = "600 30px " + FONT;
      ctx.fillText("결로 걱정이 거의 없는 상태입니다. 지금처럼 관리하세요.", pad, ry);
      ry += 44;
    }
    rows.forEach(function (row) {
      if (ry > H - 340) return;
      ctx.fillStyle = "rgba(255,255,255,.92)";
      ctx.font = "600 31px " + FONT;
      ctx.fillText(row.name, pad, ry);
      ctx.textAlign = "right";
      ctx.font = "700 31px " + FONT;
      ctx.fillText(levelText(row.v) + " " + row.v + "/3", W - pad, ry);
      ctx.textAlign = "left";
      ry += 46;
    });

    if (ry <= H - 300) {
      ctx.fillStyle = "rgba(255,255,255,.68)";
      ctx.font = "700 26px " + FONT;
      ctx.fillText("이번 주에 할 일", pad, ry + 22);
      ctx.fillStyle = "rgba(255,255,255,.92)";
      ctx.font = "600 28px " + FONT;
      var one = wrapLines(ctx, t.fixes[0], W - pad * 2).slice(0, 2);
      var oy = ry + 60;
      one.forEach(function (line) {
        ctx.fillText(line, pad, oy);
        oy += 34;
      });
    }

    ctx.fillStyle = "rgba(255,255,255,.72)";
    ctx.font = "700 28px " + FONT;
    ctx.fillText("내 유형 겨울 꿀템", pad, H - 258);
    ctx.fillStyle = "#ffffff";
    ctx.font = "700 36px " + FONT;
    ctx.fillText(t.item.emoji + " " + t.item.name, pad, H - 206);

    ctx.fillStyle = "rgba(255,255,255,.76)";
    ctx.font = "500 27px " + FONT;
    ctx.fillText("결과는 답변으로 계산한 참고용 점수입니다", pad, H - 148);

    ctx.fillStyle = "rgba(255,255,255,.72)";
    ctx.font = "600 27px " + FONT;
    ctx.fillText("hanpicklab.github.io/condensation-check.html", pad, H - 66);
    ctx.textAlign = "right";
    ctx.fillStyle = "rgba(255,255,255,.6)";
    ctx.fillText("무료, 회원가입 없이", W - pad, H - 66);
    ctx.textAlign = "left";

    return cv;
  }

  function fileName() {
    return "겨울-결로-" + state.result.type.name.replace(/\s+/g, "-") + ".png";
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
      damp_score: state.result.total,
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
        var data = { title: "겨울 결로 위험도 테스트", text: text, url: url };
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
      document.title = "우리 집 결로 위험도 테스트 | 10초면 곰팡이 전에 알 수 있어요";
      track("test_retake", { page: "condensation-check" });
    });

    $("rxCta").addEventListener("click", function () {
      var key = state.result ? state.result.key : "";
      var item = state.result ? state.result.type.item.name : "";
      var href = this.getAttribute("data-href");
      if (href) {
        track("item_click", { slot: "rx_buy", result_type: key, item: item });
        track("coupang_click", { slot: "rx_buy", result_type: key, item: item });
        window.open(href, "_blank", "noopener");
        return;
      }
      var box = $("rxCheck");
      var open = box.hidden;
      box.hidden = !open;
      this.setAttribute("aria-expanded", open ? "true" : "false");
      this.textContent = open ? "고르는 법 접기" : "이 꿀템 고르는 법 보기 →";
      if (open) {
        track("item_click", { slot: "rx_check", result_type: key, item: item });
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
