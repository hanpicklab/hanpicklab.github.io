/* 가전 고장 10초 진단기 — /repair/ 허브 전용 (2026-12-13)
   기기 → 증상 → 사용 연수 3단계. 실지불 중간값과 신품 가격을 연간 비용으로 비교해 판정합니다. */
(function () {
  "use strict";

  var root = document.getElementById("repair-diag");
  if (!root) return;

  var FONT = '"Pretendard Variable", Pretendard, -apple-system, "Apple SD Gothic Neo", "Malgun Gothic", "Noto Sans KR", sans-serif';
  var EMOJI_FONT = '"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
  var PAGE = "index.html";

  /* ---------------- 데이터 (실지불 DB·각 증상 페이지 기준) ---------------- */
  var DEV = {
    washer: {
      name: "세탁기", icon: "🧺", price: 799000, life: 12,
      product: "삼성 드럼 세탁기 21kg 그랑데 WF21T6000KW-GJ",
      url: "https://link.coupang.com/a/jnY1dgC94C",
      symptoms: [
        {
          k: "pcb", label: "전원이 안 켜짐", sub: "메인보드·전원부",
          median: 140000, min: 42500, max: 240000, n: 8, free: 1, page: "/repair/washer-pcb.html",
          tip: "표시창이 안 켜질 때 바로 기판을 갈면 14만원입니다. 누전차단기·콘센트·전원 코드를 먼저 확인하고, 기사에게 기판인지 확인하는 순서를 물어보세요."
        },
        {
          k: "drive", label: "돌다 멈추거나 소음·진동", sub: "모터·베어링·클러치",
          median: 129500, min: 68000, max: 250000, n: 5, page: "/repair/washer-drive.html",
          warranty: { years: 10, label: "모터 10년 무상" },
          tip: "모터는 LG DD모터(2008년 8월 이후 생산)·삼성 디지털 인버터 모터가 10년 무상입니다. 베어링·댐퍼·클러치는 소모품이라 무상이 아닙니다."
        },
        {
          k: "elec", label: "에러코드가 뜸", sub: "전자부품·홀센서",
          median: 112750, min: 42500, max: 240000, n: 11, free: 1, page: "/repair/washer-electronics.html",
          tip: "LE·UE 코드가 떠도 기판부터 갈 필요는 없습니다. 홀센서만 바꾸면 8만원대, 기판까지 가면 20만원대입니다."
        },
        {
          k: "all", label: "증상을 모르겠음", sub: "세탁기 전체 평균",
          median: 96000, min: 42500, max: 250000, n: 18, free: 1, page: "/repair/washer.html",
          tip: "전원·배수·탈수 중 어디서 멈추는지만 기사에게 알려 주세요. 방문 전에 진단 항목을 좁힐 수 있습니다."
        }
      ]
    },
    fridge: {
      name: "냉장고", icon: "❄️", price: 1134900, life: 12,
      product: "삼성전자 852L 2도어 양문형 냉장고 RS84DG5002M9",
      url: "https://link.coupang.com/a/jnY6YHAi7w",
      symptoms: [
        {
          k: "comp", label: "냉장·냉동이 안 됨", sub: "컴프레셔·냉각 불량",
          median: 224000, min: 224000, max: 390000, n: 7, free: 6, page: "/repair/fridge-compressor.html",
          warranty: { years: 10, label: "컴프레셔 10년 무상" },
          tip: "컴프레셔는 10년 무상인 모델이 많습니다. 이 증상 신고 7건 중 6건이 0원이었습니다. 유상 견적을 받았어도 제조일을 먼저 확인하세요."
        },
        {
          k: "fan", label: "팬 소리·소음이 커짐", sub: "팬모터",
          median: 103500, min: 79000, max: 168000, n: 6, page: "/repair/fridge-fan.html",
          tip: "부품값보다 기술료·출장비 비중이 큰 항목입니다. 방문 전에 팬모터 교체인지, 성에 제거로 끝나는지 물어보세요."
        },
        {
          k: "all", label: "증상을 모르겠음", sub: "냉장고 전체 평균",
          median: 111000, min: 57000, max: 390000, n: 20, free: 6, page: "/repair/fridge.html",
          tip: "온도가 안 내려가면 문 열림·성에·통풍구부터 확인하세요. 컴프레셔 문제면 무상 여부가 금액을 가릅니다."
        }
      ]
    },
    aircon: {
      name: "에어컨", icon: "🌬️", price: 650000, life: 10,
      product: "삼성 무풍 AI 1등급 벽걸이 인버터 7평 AR60F07D11WS",
      url: "https://link.coupang.com/a/jnY72v9AL6",
      symptoms: [
        {
          k: "ref", label: "바람이 약하고 안 시원함", sub: "냉매 충전·가스 누설",
          median: 143000, min: 69500, max: 350000, n: 8, page: "/repair/ac-refrigerant.html",
          tip: "충전만 하고 누설 부위를 찾지 않으면 다음 여름에 또 샙니다. 가스 압력 측정과 누설 점검을 함께 요청하세요."
        },
        {
          k: "out", label: "실외기가 안 돌거나 소리", sub: "실외기 PCB·콘덴서",
          median: 199000, min: 71000, max: 700000, n: 7, page: "/repair/ac-outdoor.html",
          tip: "부품 품질보증이 남은 사례에서는 18만원대 부품값이 0원이 되고 공임만 냈습니다. 구매일과 제품 보증 2년을 확인하세요."
        },
        {
          k: "all", label: "증상을 모르겠음", sub: "에어컨 전체 평균",
          median: 144000, min: 50000, max: 700000, n: 21, page: "/repair/ac.html",
          tip: "출장비와 진단비가 따로인지 먼저 확인하세요. 이 DB의 에어컨 21건은 0원 결제 사례가 없습니다."
        }
      ]
    },
    dryer: {
      name: "건조기", icon: "🌀", price: 695080, life: 10,
      product: "삼성 인버터 건조기 9kg DV90T5540BV",
      url: "https://link.coupang.com/a/jnY80QwbkG",
      symptoms: [
        {
          k: "roller", label: "돌릴 때 덜그럭 소리", sub: "롤러·벨트",
          median: 70000, min: 61500, max: 99000, n: 8, free: 1, page: "/repair/dryer-roller.html",
          tip: "이 DB에서 금액 폭이 가장 좁은 수리입니다. 10만원 안쪽이면 쓰던 기기를 고치는 쪽이 대체로 낫습니다."
        },
        {
          k: "drain", label: "물이 안 빠지거나 물고임", sub: "배수펌프",
          median: 101500, min: 76500, max: 174600, n: 5, page: "/repair/dryer-drainpump.html",
          tip: "열교환기(콘덴서) 세척으로 끝나는 경우와 배수펌프 교체를 헷갈리기 쉽습니다. 견적서에 부품명을 적어 달라고 하세요."
        },
        {
          k: "board", label: "전원·표시창이 안 됨", sub: "메인보드",
          median: 210000, min: 150000, max: 416600, n: 5, page: "/repair/dryer-mainboard.html",
          tip: "같은 부품이 15만원에서 41만원까지 갈립니다. 40만원대 견적이 나오면 교체와 비교해 보세요."
        },
        {
          k: "all", label: "증상을 모르겠음", sub: "건조기 전체 평균",
          median: 96500, min: 39000, max: 416600, n: 22, free: 2, page: "/repair/dryer.html",
          tip: "롤러·배수펌프는 10만원 안팎, 메인보드는 20만원 이상으로 갈립니다. 소리인지 물인지 전원인지부터 확인하세요."
        }
      ]
    },
    dishwasher: {
      name: "식기세척기", icon: "🍽️", price: 704730, life: 10,
      product: "LG 디오스 오브제컬렉션 빌트인 식기세척기 12인용 DUE1BGLE",
      url: "https://link.coupang.com/a/jnZaf1M5Dw",
      symptoms: [
        {
          k: "pump", label: "물이 안 빠지거나 모터 소리", sub: "모터·펌프",
          median: 200000, min: 110000, max: 250000, n: 6, free: 2, page: "/repair/dishwasher-pump.html",
          warranty: { years: 3, label: "핵심부품 3년 무상" },
          tip: "모터·펌프는 핵심부품 3년 무상 대상인 경우가 있습니다. 빌트인은 탈거·재설치 공임이 따로 붙습니다."
        },
        {
          k: "pcb", label: "표시창·버튼이 안 됨", sub: "메인보드·표시부",
          median: 130000, min: 52000, max: 135000, n: 5, free: 1, page: "/repair/dishwasher-pcb.html",
          warranty: { years: 3, label: "핵심부품 3년 무상" },
          tip: "표시부 고장은 5만원대부터입니다. 핵심부품 3년 무상이 남았으면 0원이 된 사례도 있습니다."
        },
        {
          k: "all", label: "증상을 모르겠음", sub: "식기세척기 전체 평균",
          median: 129000, min: 36000, max: 250000, n: 19, free: 3, page: "/repair/dishwasher.html",
          tip: "물고임·표시창·건조 불량 중 무엇인지에 따라 금액이 두 배 넘게 벌어집니다."
        }
      ]
    }
  };

  var DEV_ORDER = ["washer", "fridge", "aircon", "dryer", "dishwasher"];
  var AGES = [
    { k: "new", label: "3년 이하", years: 2 },
    { k: "mid", label: "4~6년", years: 5 },
    { k: "old", label: "7~9년", years: 8 },
    { k: "end", label: "10년 이상", years: 12 }
  ];
  var VERDICT = {
    repair: { icon: "🔧", label: "수리 추천", cls: "v-repair", color: "#0b5c40" },
    warranty: { icon: "⚖️", label: "무상 보증 먼저 확인", cls: "v-warranty", color: "#7a4a05" },
    replace: { icon: "🛒", label: "교체 추천", cls: "v-replace", color: "#a33a12" }
  };
  var QUOTE_HINT = "비워 두면 이 증상의 실지불 중간값으로 계산합니다.";

  /* ---------------- DOM ---------------- */
  var step1 = document.getElementById("diagStep1");
  var step2 = document.getElementById("diagStep2");
  var step3 = document.getElementById("diagStep3");
  var devWrap = document.getElementById("diagDev");
  var symWrap = document.getElementById("diagSym");
  var ageWrap = document.getElementById("diagAge");
  var quoteInput = document.getElementById("diagQuote");
  var quoteHint = document.getElementById("diagQuoteHint");
  var changeBtn = document.getElementById("diagDevChange");
  var resultBox = document.getElementById("diagResult");
  var whatEl = document.getElementById("diagWhat");
  var verdictEl = document.getElementById("diagVerdict");
  var lineEl = document.getElementById("diagLine");
  var numsEl = document.getElementById("diagNums");
  var barsEl = document.getElementById("diagBars");
  var guideEl = document.getElementById("diagGuide");
  var cp = document.getElementById("hubCoupang");
  var copyBtn = document.getElementById("diagCopy");
  var saveBtn = document.getElementById("diagSave");
  var againBtn = document.getElementById("diagAgain");
  var modal = document.getElementById("diagCardModal");
  var modalImg = document.getElementById("diagCardPreview");
  var modalShare = document.getElementById("diagCardShare");
  var modalClose = document.getElementById("diagCardClose");

  var state = { dev: null, sym: null, age: null, quote: 0, canvas: null, result: null };

  /* ---------------- 유틸 ---------------- */
  function won(n) {
    if (!isFinite(n)) return "-";
    return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",") + "원";
  }
  function track(name, params) {
    if (typeof window.gtag === "function") {
      try { window.gtag("event", name, params || {}); } catch (e) {}
    }
  }
  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  /* ---------------- 렌더: 1 기기 ---------------- */
  DEV_ORDER.forEach(function (k) {
    var d = DEV[k];
    var b = document.createElement("button");
    b.type = "button";
    b.className = "diag-chip";
    b.setAttribute("data-dev", k);
    b.setAttribute("aria-pressed", "false");
    b.innerHTML = '<span class="dc-ico" aria-hidden="true">' + d.icon + '</span><span class="dc-name">' + esc(d.name) + "</span>";
    b.addEventListener("click", function () { selectDev(k); });
    devWrap.appendChild(b);
  });

  /* ---------------- 렌더: 2 증상 ---------------- */
  function renderSym() {
    var d = DEV[state.dev];
    symWrap.innerHTML = "";
    d.symptoms.forEach(function (s, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "diag-chip diag-chip-sym";
      b.setAttribute("aria-pressed", "false");
      b.setAttribute("data-sym", String(i));
      var price = s.min === s.max ? won(s.median) : (s.min === 0 ? won(s.median) : won(s.min) + "~" + won(s.max));
      b.innerHTML = '<span class="dc-main"><span class="dc-name">' + esc(s.label) + '</span><span class="dc-sub">' + esc(s.sub) + "</span></span>" +
        '<span class="dc-price">' + price + "</span>";
      b.addEventListener("click", function () { selectSym(i); });
      symWrap.appendChild(b);
    });
  }

  /* ---------------- 렌더: 3 사용 연수 ---------------- */
  function renderAge() {
    ageWrap.innerHTML = "";
    AGES.forEach(function (a) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "diag-chip";
      b.setAttribute("data-age", a.k);
      b.setAttribute("aria-pressed", "false");
      b.innerHTML = '<span class="dc-name">' + a.label + "</span>";
      b.addEventListener("click", function () { selectAge(a.k); });
      ageWrap.appendChild(b);
    });
  }

  function press(group, selector, activeEl) {
    Array.prototype.forEach.call(root.querySelectorAll(selector), function (el) {
      el.setAttribute("aria-pressed", el === activeEl ? "true" : "false");
    });
  }

  /* ---------------- 선택 ---------------- */
  function selectDev(k) {
    state.dev = k;
    state.sym = null;
    state.age = null;
    state.quote = 0;
    if (quoteInput) quoteInput.value = "";
    if (quoteHint) quoteHint.textContent = QUOTE_HINT;
    resultBox.hidden = true;
    state.result = null;
    state.canvas = null;
    press(devWrap, "#diagDev .diag-chip", devWrap.querySelector('[data-dev="' + k + '"]'));
    press(ageWrap, "#diagAge .diag-chip", null);
    renderSym();
    step2.hidden = false;
    step3.hidden = true;
    track("repair_diag_step", { step: 1, appliance: k });
  }

  function selectSym(i) {
    state.sym = i;
    press(symWrap, "#diagSym .diag-chip", symWrap.querySelector('[data-sym="' + i + '"]'));
    step3.hidden = false;
    if (state.age) {
      compute();
    } else {
      resultBox.hidden = true;
      state.result = null;
      state.canvas = null;
    }
    track("repair_diag_step", { step: 2, appliance: state.dev, symptom: DEV[state.dev].symptoms[i].k });
  }

  function selectAge(k) {
    var age = null;
    AGES.forEach(function (a) { if (a.k === k) age = a; });
    if (!age) return;
    state.age = age;
    press(ageWrap, "#diagAge .diag-chip", ageWrap.querySelector('[data-age="' + k + '"]'));
    compute();
    if (window.matchMedia && window.matchMedia("(max-width: 720px)").matches) {
      try { resultBox.scrollIntoView({ behavior: "smooth", block: "start" }); } catch (e) { resultBox.scrollIntoView(); }
    }
  }

  function resetAll() {
    state.dev = null;
    state.sym = null;
    state.age = null;
    state.quote = 0;
    state.result = null;
    state.canvas = null;
    if (quoteInput) quoteInput.value = "";
    if (quoteHint) quoteHint.textContent = QUOTE_HINT;
    press(devWrap, "#diagDev .diag-chip", null);
    press(ageWrap, "#diagAge .diag-chip", null);
    symWrap.innerHTML = "";
    step2.hidden = true;
    step3.hidden = true;
    resultBox.hidden = true;
    if (cp) cp.innerHTML = "";
    try { step1.scrollIntoView({ behavior: "smooth", block: "start" }); } catch (e) { step1.scrollIntoView(); }
  }

  /* ---------------- 계산·판정 ---------------- */
  function compute() {
    var d = DEV[state.dev];
    if (!d) return;
    var s = d.symptoms[state.sym];
    if (!s || !state.age) return;

    var life = d.life;
    var ageYears = state.age.years;
    var rawRemaining = life - ageYears;
    var remaining = Math.max(rawRemaining, 1);
    var quoted = state.quote > 0;
    var repair = quoted ? state.quote : s.median;
    var annualNew = d.price / life;
    var annualRepair = repair / remaining;
    var breakEven = remaining * annualNew;
    var warranty = !!(s.warranty && ageYears <= s.warranty.years);
    var overLife = rawRemaining <= 0;

    var verdict;
    if (warranty) verdict = "warranty";
    else if (overLife || annualRepair > annualNew) verdict = "replace";
    else verdict = "repair";

    var line;
    if (verdict === "warranty") {
      line = "부품 무상 보증이 남아 있을 수 있습니다. 유상 견적을 받았어도 제조일 확인이 먼저입니다. 무상이면 부품값이 빠지고 출장비·공임만 남습니다.";
    } else if (verdict === "replace") {
      line = overLife
        ? "기대 수명(" + life + "년)을 채운 기기입니다. 수리해도 연 " + won(annualRepair) + "으로 새 제품(연 " + won(annualNew) + ")보다 " + won(annualRepair - annualNew) + " 더 듭니다."
        : "수리해도 남는 기대 수명이 " + remaining + "년이라 연 " + won(annualRepair) + "입니다. 새 제품(연 " + won(annualNew) + ")보다 " + won(annualRepair - annualNew) + " 더 듭니다.";
    } else {
      line = "고치면 남은 " + remaining + "년을 연 " + won(annualRepair) + "으로 쓰는 셈입니다. 새 제품(연 " + won(annualNew) + ")보다 " + won(annualNew - annualRepair) + " 적습니다.";
    }

    var r = {
      dev: d, sym: s, age: state.age, quoted: quoted,
      price: d.price, life: life, remaining: remaining, overLife: overLife,
      repair: repair, annualRepair: annualRepair, annualNew: annualNew, breakEven: breakEven,
      verdict: verdict, vLabel: VERDICT[verdict].label, vIcon: VERDICT[verdict].icon,
      vColor: VERDICT[verdict].color, line: line
    };
    state.result = r;
    state.canvas = null;

    /* 결과 헤더 */
    whatEl.textContent = d.name + " · " + s.label + " · 사용 " + state.age.label;
    verdictEl.className = "dr-verdict " + VERDICT[verdict].cls;
    verdictEl.textContent = VERDICT[verdict].icon + " " + VERDICT[verdict].label;
    lineEl.textContent = line;

    /* 숫자 */
    var repairSub = quoted
      ? "직접 입력한 견적"
      : "실지불 중간값 · " + (s.min === s.max ? won(s.min) : won(s.min) + "~" + won(s.max));
    var rows = [
      { label: "예상 수리비", sub: repairSub, val: won(repair), key: true },
      { label: "신품 평균가", sub: d.product, val: won(d.price) },
      { label: "수리 시 연간 비용", sub: rawRemaining > 0 ? "남은 기대 수명 " + remaining + "년 기준" : "기대 수명(" + life + "년) 초과 · 1년 기준", val: won(annualRepair), key: true },
      { label: "교체 시 연간 비용", sub: "기대 수명 " + life + "년 기준", val: won(annualNew), key: true },
      { label: "손익분기 수리비 한도", sub: "이 금액을 넘으면 교체가 유리", val: won(breakEven) }
    ];
    numsEl.innerHTML = rows.map(function (row) {
      return '<div class="dn-row' + (row.key ? " is-key" : "") + '"><span class="dn-label">' + esc(row.label) +
        '<span class="dn-sub">' + esc(row.sub) + '</span></span><span class="dn-val">' + row.val + "</span></div>";
    }).join("");

    var maxAnnual = Math.max(annualRepair, annualNew, 1);
    barsEl.innerHTML =
      '<div class="dbar"><span class="dbar-l">수리</span><span class="dbar-t"><span class="dbar-fill" style="width:' +
      Math.max(3, Math.round(annualRepair / maxAnnual * 100)) + '%"></span></span><span class="dbar-v">' + won(annualRepair) + "</span></div>" +
      '<div class="dbar is-new"><span class="dbar-l">교체</span><span class="dbar-t"><span class="dbar-fill" style="width:' +
      Math.max(3, Math.round(annualNew / maxAnnual * 100)) + '%"></span></span><span class="dbar-v">' + won(annualNew) + "</span></div>";

    /* 맞춤 가이드 */
    var tips = [s.tip];
    if (verdict === "warranty") {
      tips.push("<b>" + s.warranty.label + "</b>이면 부품값 0원, 출장비와 공임만 냅니다. 접수 전에 제조일이 적힌 명판 사진을 준비하세요.");
    }
    if (s.free && verdict !== "warranty" && s.tip.indexOf("0원") === -1) {
      tips.push("이 증상 신고 " + s.n + "건 중 " + s.free + "건은 결제액이 0원이었습니다.");
    }
    if (!warranty && repair / d.price >= 0.5) {
      tips.push("수리비가 신품 가격의 " + Math.round(repair / d.price * 100) + "%입니다. 고장 이력이 잦은 기기라면 교체 쪽이 안전합니다.");
    }
    tips.push("2026년 출장비는 평일 낮 28,000원, 주말·야간 33,000원입니다. 6~8월 성수기는 5,000원 더 붙습니다. 견적서에 포함됐는지 확인하세요.");

    var links = '<a class="dg-link" href="' + s.page + '">이 증상 사례 ' + s.n + "건 보기</a>";
    if (warranty || s.free) links += '<a class="dg-link" href="/repair/free-repair.html">무상 0원 12건 확인법</a>';
    links += '<a class="dg-link" href="/repair/trip-fee.html">출장비 비교</a>';

    guideEl.innerHTML = "<ul>" + tips.map(function (t) { return "<li>" + t + "</li>"; }).join("") + "</ul>" +
      '<div class="dg-links">' + links + "</div>" +
      '<p class="dr-note">실지불 신고의 같은 증상 금액으로 계산한 추정입니다. 모델·연식·지역·방문 시점에 따라 달라지며, 적정가 판정이 아닙니다.</p>';

    /* 교체 추천일 때만 제휴 슬롯 노출 (기존 데이터 유지) */
    if (cp) {
      if (verdict === "replace") {
        cp.innerHTML = '<a class="coupang-item" href="' + d.url + '" target="_blank" rel="noopener sponsored" data-coupang="' + state.dev + '">' +
          '<span class="ci-body"><span class="ci-name">' + esc(d.product) + '</span><span class="ci-price">' + won(d.price) + "</span></span>" +
          '<span class="ci-go">최저가 보기</span></a><p class="aff-note" style="grid-column:1/-1">이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.</p>';
      } else {
        cp.innerHTML = "";
      }
    }

    resultBox.hidden = false;
    track("repair_diag_result", {
      page: PAGE,
      appliance: state.dev,
      symptom: s.k,
      age: state.age.k,
      quoted: quoted ? 1 : 0,
      repair_value: Math.round(repair),
      verdict: verdict
    });
  }

  /* ---------------- 결과 복사 ---------------- */
  function summaryText() {
    var r = state.result;
    if (!r) return "";
    return [
      "[가전 고장 10초 진단]",
      r.dev.name + " · " + r.sym.label + " · 사용 " + r.age.label,
      "판정: " + r.vLabel,
      "예상 수리비 " + won(r.repair) + (r.quoted ? " (받은 견적)" : " (실지불 중간값)"),
      "신품 평균가 " + won(r.price),
      "수리 시 연 " + won(r.annualRepair) + " vs 교체 시 연 " + won(r.annualNew),
      "손익분기 수리비 " + won(r.breakEven),
      "https://hanpicklab.github.io/repair/"
    ].join("\n");
  }

  function copyText(text, btn, original) {
    var done = function () {
      btn.textContent = "복사됨";
      setTimeout(function () { btn.textContent = original; }, 2000);
    };
    var fallback = function () {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); done(); } catch (e) {}
      document.body.removeChild(ta);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, fallback);
    } else {
      fallback();
    }
  }

  /* ---------------- 결과 카드 (Canvas) ---------------- */
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.arcTo(x + w, y, x + w, y + r, r);
    ctx.lineTo(x + w, y + h - r);
    ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
    ctx.lineTo(x + r, y + h);
    ctx.arcTo(x, y + h, x, y + h - r, r);
    ctx.lineTo(x, y + r);
    ctx.arcTo(x, y, x + r, y, r);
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
    var out = [];
    lines.forEach(function (l) {
      if (ctx.measureText(l).width <= maxW) { out.push(l); return; }
      var s = "";
      l.split("").forEach(function (ch) {
        if (ctx.measureText(s + ch).width > maxW && s) { out.push(s); s = ch; }
        else s += ch;
      });
      if (s) out.push(s);
    });
    return out;
  }

  function buildCard() {
    var r = state.result;
    if (!r) return null;
    var W = 1080, H = 1350;
    var cv = document.createElement("canvas");
    cv.width = W;
    cv.height = H;
    var ctx = cv.getContext("2d");
    if (!ctx) return null;

    ctx.fillStyle = "#fbf5ee";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#ff6a3d";
    ctx.fillRect(0, 0, W, 14);

    ctx.save();
    ctx.globalAlpha = 0.06;
    ctx.fillStyle = "#ff6a3d";
    ctx.beginPath(); ctx.arc(W - 40, 200, 260, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    var pad = 76;
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = "#7d7480";
    ctx.font = "700 30px " + FONT;
    ctx.fillText("가전 고장 10초 진단", pad, 108);
    ctx.textAlign = "right";
    ctx.fillStyle = "#a89e93";
    ctx.font = "600 26px " + FONT;
    ctx.fillText("실지불 신고 100건 기반", W - pad, 108);
    ctx.textAlign = "left";

    ctx.fillStyle = "#4b5566";
    ctx.font = "600 30px " + FONT;
    ctx.fillText(r.dev.name + " · " + r.sym.label, pad, 184);

    ctx.fillStyle = r.vColor;
    ctx.font = "92px " + EMOJI_FONT;
    ctx.fillText(r.vIcon, pad - 4, 292);
    var iconW = 108;
    ctx.font = "800 60px " + FONT;
    ctx.fillText(r.vLabel, pad + iconW, 286);

    ctx.fillStyle = "#3c434d";
    ctx.font = "500 30px " + FONT;
    var lines = wrapLines(ctx, r.line, W - pad * 2).slice(0, 2);
    var ly = 352;
    lines.forEach(function (l) { ctx.fillText(l, pad, ly); ly += 42; });

    var panelY = 470;
    var panelH = 600;
    ctx.fillStyle = "#ffffff";
    roundRect(ctx, pad, panelY, W - pad * 2, panelH, 28);
    ctx.fill();
    ctx.strokeStyle = "#eee0cf";
    ctx.lineWidth = 2;
    ctx.stroke();

    var rows = [
      ["예상 수리비" + (r.quoted ? " (받은 견적)" : " (실지불 중간값)"), won(r.repair)],
      ["신품 평균가", won(r.price)],
      ["수리 시 연간 비용 (" + (r.overLife ? "수명 초과" : r.remaining + "년") + ")", won(r.annualRepair)],
      ["교체 시 연간 비용 (" + r.life + "년)", won(r.annualNew)],
      ["손익분기 수리비 한도", won(r.breakEven)]
    ];
    var ry = panelY + 88;
    rows.forEach(function (row, i) {
      ctx.textAlign = "left";
      ctx.fillStyle = "#4b5566";
      ctx.font = "600 29px " + FONT;
      ctx.fillText(row[0], pad + 40, ry);
      ctx.textAlign = "right";
      ctx.fillStyle = "#182233";
      ctx.font = "800 33px " + FONT;
      ctx.fillText(row[1], W - pad - 40, ry);
      if (i < rows.length - 1) {
        ctx.strokeStyle = "#f4ece2";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(pad + 40, ry + 34);
        ctx.lineTo(W - pad - 40, ry + 34);
        ctx.stroke();
      }
      ry += 100;
    });

    ctx.textAlign = "left";
    ctx.fillStyle = "#7d7480";
    ctx.font = "500 27px " + FONT;
    var notes = wrapLines(ctx, (r.quoted ? "입력한 견적 금액으로 계산했습니다." : "수리비는 같은 증상 신고 금액의 중간값입니다.") + " 증상·연식·지역에 따라 달라집니다.", W - pad * 2).slice(0, 2);
    var ny = H - 172;
    notes.forEach(function (l) { ctx.fillText(l, pad, ny); ny += 36; });

    ctx.fillStyle = "#182233";
    ctx.font = "800 28px " + FONT;
    ctx.fillText("hanpicklab.github.io/repair/", pad, H - 84);
    ctx.textAlign = "right";
    ctx.fillStyle = "#a89e93";
    ctx.font = "600 26px " + FONT;
    ctx.fillText("무료 · 회원가입 없이", W - pad, H - 84);
    ctx.textAlign = "left";

    return cv;
  }

  function isIOS() {
    return /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  }

  function fileName() {
    var r = state.result;
    return "가전-진단-" + (r ? r.dev.name : "결과") + ".png";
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

  function saveCard() {
    if (!state.result) return;
    if (!state.canvas) state.canvas = buildCard();
    if (!state.canvas) return;
    track("repair_diag_share", { method: "save_png", appliance: state.dev, verdict: state.result.verdict });

    if (isIOS() && modal) {
      modalImg.src = state.canvas.toDataURL("image/png");
      modal.hidden = false;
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

  function shareCard() {
    if (!state.result) return;
    if (!state.canvas) state.canvas = buildCard();
    var text = summaryText();
    var url = "https://hanpicklab.github.io/repair/";
    var go = function (file) {
      if (navigator.share) {
        var data = { title: "가전 고장 10초 진단", text: text, url: url };
        if (file) data.files = [file];
        navigator.share(data).then(function () {
          track("repair_diag_share", { method: "native", appliance: state.dev, verdict: state.result.verdict });
        }).catch(function () {});
        return true;
      }
      return false;
    };
    if (state.canvas && state.canvas.toBlob) {
      state.canvas.toBlob(function (blob) {
        var file = null;
        try { file = new File([blob], fileName(), { type: "image/png" }); } catch (e) { file = null; }
        if (file && navigator.canShare && !navigator.canShare({ files: [file] })) file = null;
        if (go(file)) return;
        copyText(text, saveBtn, "결과 카드 저장");
      }, "image/png");
    } else if (!go(null)) {
      copyText(text, saveBtn, "결과 카드 저장");
    }
  }

  /* ---------------- 이벤트 ---------------- */
  renderAge();

  if (quoteInput) {
    quoteInput.addEventListener("input", function () {
      var digits = quoteInput.value.replace(/[^0-9]/g, "");
      state.quote = digits ? parseInt(digits, 10) : 0;
      quoteHint.textContent = state.quote > 0
        ? "입력한 견적 " + won(state.quote) + "으로 계산합니다."
        : QUOTE_HINT;
      if (state.age) {
        window.clearTimeout(quoteInput._t);
        quoteInput._t = window.setTimeout(compute, 350);
      }
    });
    quoteInput.addEventListener("focus", function () {
      quoteInput.value = quoteInput.value.replace(/[^0-9]/g, "");
    });
    quoteInput.addEventListener("blur", function () {
      if (state.quote > 0) quoteInput.value = state.quote.toLocaleString();
    });
  }

  if (changeBtn) changeBtn.addEventListener("click", resetAll);
  if (copyBtn) copyBtn.addEventListener("click", function () {
    if (!state.result) return;
    copyText(summaryText(), copyBtn, "결과 복사");
    track("repair_diag_share", { method: "copy", appliance: state.dev, verdict: state.result.verdict });
  });
  if (saveBtn) saveBtn.addEventListener("click", saveCard);
  if (againBtn) againBtn.addEventListener("click", resetAll);

  if (cp) {
    cp.addEventListener("click", function (e) {
      var a = e.target && e.target.closest ? e.target.closest("[data-coupang]") : null;
      if (a) track("repair_coupang_click", { page: PAGE, appliance: a.getAttribute("data-coupang") || state.dev });
    });
  }

  if (modal) {
    if (modalClose) modalClose.addEventListener("click", function () { modal.hidden = true; });
    modal.addEventListener("click", function (e) { if (e.target === modal) modal.hidden = true; });
    if (modalShare) modalShare.addEventListener("click", function () {
      modal.hidden = true;
      shareCard();
    });
  }
})();
