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
  var CARD_THEME = {
    repair: { bg: "#e9f7f0", line: "#bfe6d4", ink: "#0b5c40" },
    warranty: { bg: "#fff5dc", line: "#f0dca6", ink: "#7a4a05" },
    replace: { bg: "#fff0e9", line: "#ffd2bf", ink: "#a33a12" }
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
  var vsEl = document.getElementById("diagVs");
  var curveEl = document.getElementById("diagCurve");
  var breakEl = document.getElementById("diagBreak");
  var guideEl = document.getElementById("diagGuide");
  var cp = document.getElementById("hubCoupang");
  var copyBtn = document.getElementById("diagCopy");
  var saveBtn = document.getElementById("diagSave");
  var againBtn = document.getElementById("diagAgain");
  var modal = document.getElementById("diagCardModal");
  var modalImg = document.getElementById("diagCardPreview");
  var modalShare = document.getElementById("diagCardShare");
  var modalClose = document.getElementById("diagCardClose");

  var state = { dev: null, sym: null, age: null, quote: 0, canvas: null, result: null, gaugeDeg: null };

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
  function annualGap(r) {
    return Math.abs(r.annualRepair - r.annualNew);
  }
  function verdictTag(r) {
    if (r.verdict === "warranty") return "무상이면 수리비 0원 · 출장비·공임만";
    if (r.verdict === "repair") return "연 " + won(annualGap(r)) + " 아끼고 " + r.remaining + "년 더 사용";
    return "수리하면 연 " + won(annualGap(r)) + " 더 듭니다";
  }
  function winnerBadge(r) {
    if (r.verdict === "warranty") return { kind: "warn", text: "무상 보증 먼저 확인" };
    var gap = annualGap(r);
    var kind = r.verdict === "repair" ? "rep" : "new";
    if (gap < 5000) return { kind: kind, text: "거의 비슷 · 연 " + won(gap) + " 차이" };
    return { kind: kind, text: "WINNER · 연 " + won(gap) + " 절약" };
  }
  function deltaText(r) {
    if (r.verdict === "warranty") return "부품 무상이면 수리 비용 0원";
    var gap = annualGap(r);
    if (gap < 5000) return "거의 비슷 (연 " + won(gap) + " 차이)";
    return (r.verdict === "repair" ? "수리" : "교체") + " 쪽이 연 " + won(gap) + " 적음";
  }

  /* ---------------- 시각화 유틸 (SVG 게이지·누적 차트) ---------------- */
  var CURVE_YEARS = 5;
  var TRAVEL_FEE = 28000;

  function wonShort(n) {
    if (!isFinite(n) || n <= 0) return "0";
    if (n >= 10000) {
      var man = n / 10000;
      return (man >= 10 ? Math.round(man) : Math.round(man * 10) / 10) + "만";
    }
    if (n >= 1000) return Math.round(n / 1000) + "천";
    return String(Math.round(n));
  }

  /* 연 비용 비율(1/4~4)을 0~1 게이지 위치로. 0.5가 "거의 비슷" */
  function gaugeFrac(r) {
    if (r.verdict === "warranty") return 0.05;
    var a = r.annualNew > 0 ? r.effAnnual / r.annualNew : 4;
    if (!isFinite(a) || a <= 0) return 0.04;
    var f = 0.5 + 0.5 * (Math.log(a) / Math.log(4));
    return Math.max(0.04, Math.min(0.96, f));
  }

  /* 반원 호 경로: frac 0(왼쪽) ~ 1(오른쪽) */
  function arcD(cx, cy, rad, f0, f1) {
    var a0 = Math.PI * (1 - f0), a1 = Math.PI * (1 - f1);
    var x0 = cx + rad * Math.cos(a0), y0 = cy - rad * Math.sin(a0);
    var x1 = cx + rad * Math.cos(a1), y1 = cy - rad * Math.sin(a1);
    return "M" + x0.toFixed(2) + " " + y0.toFixed(2) +
      "A" + rad + " " + rad + " 0 0 1 " + x1.toFixed(2) + " " + y1.toFixed(2);
  }

  function spBigHTML(r) {
    if (r.verdict === "warranty") return '무상이면 <b>0원</b>';
    var gap = annualGap(r);
    if (gap < 5000) return '수리하면 연 <b>' + won(gap) + '</b> 차이';
    if (r.verdict === "repair") return '수리하면 연 <b>' + won(gap) + '</b> 절약';
    return '수리하면 연 <b>' + won(gap) + '</b> 더 듦';
  }

  function spSub(r) {
    if (r.verdict === "warranty") {
      return (r.sym.warranty ? r.sym.warranty.label : "부품 무상") + " · 출장비·공임만";
    }
    return (r.overLife ? "수명 초과" : "남은 " + r.remaining + "년") +
      " · 수리 연 " + won(r.annualRepair) + " / 교체 연 " + won(r.annualNew);
  }

  function spAria(r, frac) {
    var where = frac < 0.385 ? "수리 이득" : (frac > 0.615 ? "교체 이득" : "중립");
    var txt = r.verdict === "warranty" ? "무상 보증 확인" : VERDICT[r.verdict].label;
    return "판정 게이지: " + where + " 쪽, " + txt + ", " + spSub(r);
  }

  function spMarkup(r, deg) {
    var frac = gaugeFrac(r);
    var CX = 180, CY = 186, RAD = 148;
    var zones = [
      [0.004, 0.376, "sp-z-rep"],
      [0.394, 0.606, "sp-z-mid"],
      [0.624, 0.996, "sp-z-new"]
    ];
    var active = frac < 0.385 ? 0 : (frac > 0.615 ? 2 : 1);
    var s = '<svg class="sp-svg" viewBox="0 0 360 224" role="img" aria-label="' + esc(spAria(r, frac)) + '">';
    s += '<path class="sp-track" d="' + arcD(CX, CY, RAD, 0.004, 0.996) + '"/>';
    zones.forEach(function (z, i) {
      s += '<path class="sp-zone ' + z[2] + '" d="' + arcD(CX, CY, RAD, z[0], z[1]) + '"' +
        (i === active ? "" : ' opacity="0.42"') + "/>\n";
    });
    s += '<text class="sp-zone-t' + (active === 0 ? " is-on" : "") + '" x="24" y="216" text-anchor="start">수리 이득</text>';
    s += '<text class="sp-zone-t' + (active === 2 ? " is-on" : "") + '" x="336" y="216" text-anchor="end">교체 이득</text>';
    s += '<g class="sp-needle" transform="rotate(' + deg.toFixed(2) + ' ' + CX + ' ' + CY + ')">' +
      '<line class="sp-needle-line" x1="' + CX + '" y1="' + CY + '" x2="' + (CX + 104) + '" y2="' + CY + '"/>' +
      '<circle class="sp-needle-dot" cx="' + (CX + 104) + '" cy="' + CY + '" r="8"/>' +
      "</g>";
    s += '<circle class="sp-hub" cx="' + CX + '" cy="' + CY + '" r="10"/>';
    s += "</svg>";
    return s;
  }

  function animateNeedle(el, from, to) {
    if (!el) return;
    var set = function (a) { el.setAttribute("transform", "rotate(" + a.toFixed(2) + " 180 186)"); };
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !window.requestAnimationFrame) { set(to); return; }
    var t0 = null, dur = 760;
    var step = function (ts) {
      if (t0 === null) t0 = ts;
      var p = Math.min(1, (ts - t0) / dur);
      var e = 1 - Math.pow(1 - p, 3);
      set(from + (to - from) * e);
      if (p < 1) window.requestAnimationFrame(step);
    };
    window.requestAnimationFrame(step);
  }

  /* 누적 비용: 수리비를 남은 수명에 나눠 쓰고, 수명이 끝나면 새 제품 연 비용으로 이어짐 */
  function repAccrued(r, t) {
    var rem = Math.max(r.remaining, 1);
    if (t <= rem) return r.effRepair * (t / rem);
    return r.effRepair + r.annualNew * (t - rem);
  }

  function crossYear(r) {
    var prev = 0;
    for (var k = 1; k <= CURVE_YEARS * 20; k++) {
      var t = k / 20;
      var d = repAccrued(r, t) - r.annualNew * t;
      if ((d > 0) !== (prev > 0) && Math.abs(d - prev) > 1) {
        return t - 0.05 + 0.05 * (Math.abs(prev) / (Math.abs(prev) + Math.abs(d)));
      }
      prev = d;
    }
    return null;
  }

  function curveMarkup(r) {
    var Y = CURVE_YEARS, i;
    var L = 38, R = 352, T = 18, B = 168, VBW = 360, VBH = 196;
    var rep = [], nw = [];
    for (i = 0; i <= Y; i++) { rep.push(repAccrued(r, i)); nw.push(r.annualNew * i); }
    var raw = Math.max(rep[Y], nw[Y], 10000) * 1.1;
    var step = raw > 240000 ? 50000 : (raw > 100000 ? 25000 : (raw > 50000 ? 20000 : 10000));
    var top = Math.ceil(raw / step) * step;
    var X = function (k) { return L + (R - L) * (k / Y); };
    var Yp = function (v) { return B - (B - T) * Math.min(v, top) / top; };
    var repP = [], nwP = [];
    for (i = 0; i <= Y; i++) { repP.push([X(i), Yp(rep[i])]); nwP.push([X(i), Yp(nw[i])]); }
    var dP = function (pts) {
      return pts.map(function (p, k) { return (k ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1); }).join("");
    };
    var areaD = dP(repP) + nwP.slice().reverse().map(function (p) {
      return "L" + p[0].toFixed(1) + " " + p[1].toFixed(1);
    }).join("") + "Z";
    var win = rep[Y] <= nw[Y] ? "rep" : "new";

    var s = '<svg class="cv-svg" viewBox="0 0 ' + VBW + " " + VBH + '" role="img" aria-label="' +
      esc("앞으로 " + Y + "년 누적 비용. 수리 " + won(rep[Y]) + ", 새 제품 " + won(nw[Y])) + '">';
    [0.5, 1].forEach(function (f) {
      var v = top * f, yy = Yp(v).toFixed(1);
      s += '<line class="cv-grid" x1="' + L + '" y1="' + yy + '" x2="' + R + '" y2="' + yy + '"/>';
      s += '<text class="cv-ax" x="' + (L - 6) + '" y="' + (Number(yy) + 3.4).toFixed(1) + '" text-anchor="end">' + wonShort(v) + "</text>";
    });
    s += '<line x1="' + L + '" y1="' + B + '" x2="' + R + '" y2="' + B + '" stroke="#e8dccb" stroke-width="1.2"/>';
    s += '<text class="cv-ax" x="' + (L - 6) + '" y="' + (B + 3.4) + '" text-anchor="end">0</text>';
    s += '<path class="cv-area is-' + win + '" d="' + areaD + '"/>';
    s += '<path class="cv-line-new" d="' + dP(nwP) + '"/>';
    s += '<path class="cv-line-rep" d="' + dP(repP) + '"/>';
    for (i = 0; i <= Y; i++) {
      s += '<circle class="cv-dot-new" cx="' + nwP[i][0].toFixed(1) + '" cy="' + nwP[i][1].toFixed(1) + '" r="2.6"/>';
      s += '<circle class="cv-dot-rep" cx="' + repP[i][0].toFixed(1) + '" cy="' + repP[i][1].toFixed(1) + '" r="2.6"/>';
      s += '<text class="cv-ax" x="' + X(i).toFixed(1) + '" y="' + (B + 15) + '" text-anchor="' + (i === Y ? "end" : "middle") + '">' +
        (i === 0 ? "지금" : i + "년") + "</text>";
    }
    if (r.remaining < Y) {
      var mx = X(r.remaining).toFixed(1);
      s += '<line class="cv-mark" x1="' + mx + '" y1="' + (T + 2) + '" x2="' + mx + '" y2="' + B + '"/>';
      s += '<text class="cv-mark-t" x="' + mx + '" y="' + (T - 5) + '" text-anchor="middle">수명 끝</text>';
    }
    var cr = crossYear(r);
    if (cr != null && cr > 0.2 && cr < Y - 0.2) {
      var cxx = X(cr).toFixed(1), cyy = Yp(r.annualNew * cr);
      s += '<circle cx="' + cxx + '" cy="' + cyy.toFixed(1) + '" r="4" fill="#e0a11a" stroke="#fff" stroke-width="2"/>';
      s += '<text class="cv-mark-t" x="' + cxx + '" y="' + (cyy - 9).toFixed(1) + '" text-anchor="middle" fill="#a1701a">역전</text>';
    }
    s += "</svg>";
    return s;
  }

  function curveHTML(r) {
    var Y = CURVE_YEARS;
    var endRep = repAccrued(r, Y), endNew = r.annualNew * Y;
    var diff = Math.abs(endRep - endNew);
    var winRep = endRep <= endNew;
    var kind = r.verdict === "warranty" ? " is-warn" : (winRep ? "" : " is-new");
    var badge = diff < 5000 ? "거의 비슷" : (Y + "년 " + won(diff) + (winRep ? " 절약" : " 더 듦"));
    var foot = "새 제품 값 ÷ 기대 수명 " + r.life + "년, 수리비 ÷ 남은 " + Math.max(r.remaining, 1) + "년으로 '쓰는 만큼' 쌓은 금액입니다.";
    if (r.remaining < Y) foot += " 수명(" + Math.max(r.remaining, 1) + "년)이 끝나면 새 제품 연 비용으로 이어집니다.";
    if (r.verdict === "warranty") foot = "무상 적용 시 부품 0원, 출장비 " + won(TRAVEL_FEE) + "만 드는 것으로 계산했습니다. " + foot;
    return '<div class="cv-head"><span class="cv-title">앞으로 ' + Y + "년 누적 비용</span>" +
      '<span class="cv-badge' + kind + '">' + esc(badge) + "</span></div>" +
      '<div class="cv-legend">' +
      '<span class="cv-key is-rep"><i></i>수리 <b>' + won(endRep) + "</b></span>" +
      '<span class="cv-key is-new"><i></i>교체 <b>' + won(endNew) + "</b></span>" +
      "</div>" + curveMarkup(r) +
      '<p class="cv-foot">' + esc(foot) + "</p>";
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
    state.gaugeDeg = null;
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
    state.gaugeDeg = null;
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
      warranty: warranty, effRepair: warranty ? TRAVEL_FEE : repair,
      effAnnual: (warranty ? TRAVEL_FEE : repair) / remaining,
      verdict: verdict, vLabel: VERDICT[verdict].label, vIcon: VERDICT[verdict].icon,
      vColor: VERDICT[verdict].color, line: line
    };
    state.result = r;
    state.canvas = null;

    /* 판정 히어로 — 반원형 스피도미터 게이지 */
    var fromDeg = state.gaugeDeg == null ? -180 : state.gaugeDeg;
    var toDeg = 180 * gaugeFrac(r) - 180;
    whatEl.textContent = d.name + " · " + s.label + " · 사용 " + state.age.label;
    verdictEl.className = "dr-speedo " + VERDICT[verdict].cls;
    verdictEl.innerHTML =
      '<div class="sp-head"><span class="sp-kick">1년 사용 비용 판정</span>' +
      '<span class="sp-chip">' + VERDICT[verdict].icon + " " + esc(VERDICT[verdict].label) + "</span></div>" +
      '<div class="sp-dial">' + spMarkup(r, fromDeg) + "</div>" +
      '<p class="sp-num">' + spBigHTML(r) + "</p>" +
      '<p class="sp-sub">' + esc(spSub(r)) + "</p>";
    state.gaugeDeg = toDeg;
    animateNeedle(verdictEl.querySelector(".sp-needle"), fromDeg, toDeg);
    lineEl.textContent = line;

    /* VS 2단 카드 */
    var badge = winnerBadge(r);
    var repRows = [
      ["남은 수명", overLife ? "수명 초과" : remaining + "년"],
      ["예상 수리비", won(repair) + (quoted ? " (견적)" : "")]
    ];
    if (warranty) repRows.push(["무상 적용 시", "0원 + 출장비"]);

    var vsCards = [
      {
        kind: "rep", icon: "🔧", name: "계속 수리해서 쓰기", cost: annualRepair,
        rows: repRows,
        badge: badge.kind === "rep" || badge.kind === "warn" ? badge : null
      },
      {
        kind: "new", icon: "🛒", name: "새 제품으로 바꾸기", cost: annualNew,
        rows: [["기대 수명", life + "년"], ["신품가", won(d.price)]],
        badge: badge.kind === "new" ? badge : null
      }
    ];
    vsEl.innerHTML = vsCards.map(function (c) {
      var winCls = c.badge ? " is-win is-" + (c.badge.kind === "warn" ? "warn" : c.kind) : "";
      return '<article class="vs-card vs-' + c.kind + winCls + '">' +
        '<p class="vs-head"><span class="vs-ico" aria-hidden="true">' + c.icon + "</span>" + esc(c.name) + "</p>" +
        '<p class="vs-cost"><span class="vs-num">' + won(c.cost) + '</span><span class="vs-per">/년</span></p>' +
        '<p class="vs-cap">1년 사용 비용</p>' +
        '<dl class="vs-rows">' + c.rows.map(function (row) {
          return "<div><dt>" + esc(row[0]) + "</dt><dd>" + esc(row[1]) + "</dd></div>";
        }).join("") + "</dl>" +
        (c.badge ? '<span class="vs-ribbon">' + esc(c.badge.text) + "</span>" : "") +
        "</article>";
    }).join("") + '<span class="vs-mid" aria-hidden="true">VS</span>';

    /* 연도별 누적 비용 교차 그래프 */
    curveEl.innerHTML = curveHTML(r);

    /* 손익분기 콜아웃 */
    breakEl.innerHTML = '<span class="dbr-ico" aria-hidden="true">🎯</span>' +
      '<div class="dbr-body"><p class="dbr-t">수리비가 <b>' + won(breakEven) + '</b> 넘으면 <b>교체가 이득</b></p>' +
      '<p class="dbr-s">' + (overLife
        ? "기대 수명(" + life + "년)을 넘겨 남은 수명을 1년으로 계산했습니다."
        : "신품가 " + won(d.price) + " ÷ 기대 수명 " + life + "년 × 남은 " + remaining + "년") + "</p></div>";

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

    guideEl.innerHTML = '<details class="dr-tips"><summary>수리 전에 확인할 것 ' + tips.length + '가지</summary>' +
      "<ul>" + tips.map(function (t) { return "<li>" + t + "</li>"; }).join("") + "</ul></details>" +
      '<div class="dg-links">' + links + "</div>" +
      '<p class="dr-note">실지불 신고의 같은 증상 금액으로 계산한 추정입니다. 모델·연식·지역·방문 시점에 따라 달라지며, 적정가 판정이 아닙니다. ' +
      (quoted ? "입력한 견적 기준" : "실지불 중간값 기준") + ".</p>";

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
      (r.verdict === "warranty"
        ? "무상 보증이면 부품 0원 (출장비·공임만)"
        : (r.verdict === "repair" ? "수리 쪽이 연 " : "교체 쪽이 연 ") + won(annualGap(r)) + " 절약"),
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

  /* 반원 게이지 (Canvas) */
  function drawSpeedo(ctx, cx, cy, rad, frac) {
    ctx.lineCap = "butt";
    ctx.lineWidth = 28;
    ctx.strokeStyle = "#f3e8da";
    ctx.beginPath();
    ctx.arc(cx, cy, rad, Math.PI, Math.PI * 2);
    ctx.stroke();

    var zones = [[0.004, 0.376, "#1cb37c"], [0.394, 0.606, "#eebc50"], [0.624, 0.996, "#f4682e"]];
    var active = frac < 0.385 ? 0 : (frac > 0.615 ? 2 : 1);
    zones.forEach(function (z, i) {
      ctx.globalAlpha = i === active ? 1 : 0.4;
      ctx.strokeStyle = z[2];
      ctx.beginPath();
      ctx.arc(cx, cy, rad, Math.PI + Math.PI * z[0], Math.PI + Math.PI * z[1]);
      ctx.stroke();
    });
    ctx.globalAlpha = 1;

    /* 바늘 */
    var a = Math.PI + Math.PI * frac;
    var nx = cx + Math.cos(a) * rad * 0.68;
    var ny = cy + Math.sin(a) * rad * 0.68;
    ctx.strokeStyle = "#1d2a3d";
    ctx.lineWidth = 8;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(nx, ny);
    ctx.stroke();
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "#1d2a3d";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(nx, ny, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    /* 영역 라벨 */
    ctx.font = "800 21px " + FONT;
    ctx.textAlign = "left";
    ctx.fillStyle = active === 0 ? "#1a7a58" : "#a89e93";
    ctx.fillText("수리 이득", cx - rad + 12, cy + 40);
    ctx.textAlign = "right";
    ctx.fillStyle = active === 2 ? "#b8400f" : "#a89e93";
    ctx.fillText("교체 이득", cx + rad - 12, cy + 40);
    ctx.textAlign = "left";
  }

  /* 누적 비용 미니 차트 (Canvas) */
  function drawMiniChart(ctx, x0, y0, w, h, r) {
    var Y = CURVE_YEARS, i;
    var rep = [], nw = [];
    for (i = 0; i <= Y; i++) { rep.push(repAccrued(r, i)); nw.push(r.annualNew * i); }
    var raw = Math.max(rep[Y], nw[Y], 10000) * 1.1;
    var step = raw > 240000 ? 50000 : (raw > 100000 ? 25000 : (raw > 50000 ? 20000 : 10000));
    var top = Math.ceil(raw / step) * step;
    var L = x0 + 54, R = x0 + w, T = y0 + 12, B = y0 + h - 34;
    var X = function (k) { return L + (R - L) * (k / Y); };
    var V = function (v) { return B - (B - T) * Math.min(v, top) / top; };

    /* 격자 */
    ctx.strokeStyle = "#f0e5d7";
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 7]);
    [0.5, 1].forEach(function (f) {
      var yy = V(top * f);
      ctx.beginPath();
      ctx.moveTo(L, yy);
      ctx.lineTo(R, yy);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = "#9c938c";
      ctx.font = "700 20px " + FONT;
      ctx.textAlign = "right";
      ctx.fillText(wonShort(top * f), L - 10, yy + 7);
      ctx.setLineDash([6, 7]);
    });
    ctx.setLineDash([]);

    /* 영역 채우기 */
    var winRep = rep[Y] <= nw[Y];
    ctx.beginPath();
    for (i = 0; i <= Y; i++) {
      var px = X(i), py = V(rep[i]);
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    for (i = Y; i >= 0; i--) ctx.lineTo(X(i), V(nw[i]));
    ctx.closePath();
    ctx.fillStyle = winRep ? "rgba(18,160,109,0.14)" : "rgba(244,104,46,0.13)";
    ctx.fill();

    /* 선 */
    var draw = function (vals, color) {
      ctx.strokeStyle = color;
      ctx.lineWidth = 4;
      ctx.lineJoin = "round";
      ctx.beginPath();
      for (var k = 0; k <= Y; k++) {
        var xx = X(k), yy2 = V(vals[k]);
        if (k === 0) ctx.moveTo(xx, yy2); else ctx.lineTo(xx, yy2);
      }
      ctx.stroke();
    };
    draw(nw, "#2c3a52");
    draw(rep, "#12a06d");

    /* 점 + x축 */
    for (i = 0; i <= Y; i++) {
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "#2c3a52";
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(X(i), V(nw[i]), 4.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "#12a06d";
      ctx.beginPath(); ctx.arc(X(i), V(rep[i]), 4.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#9c938c";
      ctx.font = "700 19px " + FONT;
      ctx.textAlign = "center";
      ctx.fillText(i === 0 ? "지금" : i + "년", X(i), B + 26);
    }

    /* 수명 끝 표시 */
    if (r.remaining < Y) {
      var mx = X(r.remaining);
      ctx.strokeStyle = "#c9bcac";
      ctx.lineWidth = 1.6;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(mx, T + 2);
      ctx.lineTo(mx, B);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = "#9c938c";
      ctx.font = "800 18px " + FONT;
      ctx.textAlign = "center";
      ctx.fillText("수명 끝", mx, T - 2);
    }

    /* 역전 지점 */
    var cr = crossYear(r);
    if (cr != null && cr > 0.2 && cr < Y - 0.2) {
      ctx.fillStyle = "#e0a11a";
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(X(cr), V(r.annualNew * cr), 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#a1701a";
      ctx.font = "800 18px " + FONT;
      ctx.textAlign = "center";
      ctx.fillText("역전", X(cr), V(r.annualNew * cr) - 14);
    }
    ctx.textAlign = "left";
  }

  function buildCard() {
    var r = state.result;
    if (!r) return null;
    var W = 1080, H = 1350, pad = 64;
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
    ctx.beginPath(); ctx.arc(W - 30, 230, 280, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    /* 헤더 */
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = "#7d7480";
    ctx.font = "700 29px " + FONT;
    ctx.fillText("가전 고장 10초 진단", pad, 108);
    ctx.textAlign = "right";
    ctx.fillStyle = "#a89e93";
    ctx.font = "600 24px " + FONT;
    ctx.fillText("실지불 신고 100건 기반", W - pad, 108);
    ctx.textAlign = "left";
    ctx.fillStyle = "#182233";
    ctx.font = "800 34px " + FONT;
    ctx.fillText(r.dev.name + " · " + r.sym.label, pad, 172);
    ctx.textAlign = "right";
    ctx.fillStyle = "#7d7480";
    ctx.font = "700 25px " + FONT;
    ctx.fillText("사용 " + r.age.label, W - pad, 172);
    ctx.textAlign = "left";

    /* 판정 히어로 — 반원 게이지 */
    var theme = CARD_THEME[r.verdict];
    var hy = 200, hh = 304;
    ctx.fillStyle = theme.bg;
    roundRect(ctx, pad, hy, W - pad * 2, hh, 26);
    ctx.fill();
    ctx.strokeStyle = theme.line;
    ctx.lineWidth = 3;
    ctx.stroke();

    drawSpeedo(ctx, 300, 452, 148, gaugeFrac(r));

    ctx.fillStyle = "#8b8078";
    ctx.font = "800 21px " + FONT;
    ctx.fillText("1년 사용 비용 판정", 496, 292);

    ctx.fillStyle = "#4b5566";
    ctx.font = "700 25px " + FONT;
    ctx.fillText(r.verdict === "warranty" ? "무상이면" : "수리하면 연", 496, 348);

    var amt = r.verdict === "warranty" ? "0원" : won(annualGap(r));
    var tail = r.verdict === "warranty" ? "" :
      (annualGap(r) < 5000 ? " 차이" : (r.verdict === "repair" ? " 절약" : " 더 듦"));
    ctx.font = "900 54px " + FONT;
    ctx.fillStyle = theme.ink;
    ctx.fillText(amt, 496, 410);
    if (tail) {
      var aw = ctx.measureText(amt).width;
      ctx.font = "800 26px " + FONT;
      ctx.fillText(tail, 496 + aw + 6, 408);
    }

    ctx.font = "34px " + EMOJI_FONT;
    ctx.fillStyle = theme.ink;
    ctx.fillText(r.vIcon, 496, 468);
    ctx.font = "900 27px " + FONT;
    ctx.fillText(r.vLabel, 542, 466);

    ctx.fillStyle = "#7d7480";
    ctx.font = "600 21px " + FONT;
    var subLines = wrapLines(ctx, spSub(r), W - pad - 496).slice(0, 1);
    if (subLines.length) ctx.fillText(subLines[0], 496, 494);

    /* 한 줄 요약 */
    ctx.fillStyle = "#3c434d";
    ctx.font = "500 26px " + FONT;
    var lines = wrapLines(ctx, r.line, W - pad * 2).slice(0, 2);
    var ly = 548;
    lines.forEach(function (l) { ctx.fillText(l, pad, ly); ly += 36; });

    /* VS 2단 카드 */
    var vsY = 600, chh = 260;
    var cw = (W - pad * 2 - 24) / 2;
    var badge = winnerBadge(r);
    var repRows = [
      ["남은 수명", r.overLife ? "수명 초과" : r.remaining + "년"],
      ["예상 수리비", won(r.repair) + (r.quoted ? " (견적)" : "")]
    ];
    if (r.verdict === "warranty") repRows[1] = ["예상 수리비", "0원 + 출장비"];

    var cards = [
      {
        x: pad, kind: "rep", icon: "🔧", name: "계속 수리해서 쓰기", cost: r.annualRepair,
        rows: repRows, badge: badge.kind === "rep" || badge.kind === "warn" ? badge : null
      },
      {
        x: pad + cw + 24, kind: "new", icon: "🛒", name: "새 제품으로 바꾸기", cost: r.annualNew,
        rows: [["기대 수명", r.life + "년"], ["신품가", won(r.price)]],
        badge: badge.kind === "new" ? badge : null
      }
    ];

    cards.forEach(function (c) {
      ctx.fillStyle = "#ffffff";
      roundRect(ctx, c.x, vsY, cw, chh, 24);
      ctx.fill();
      ctx.lineWidth = c.badge ? 3 : 2;
      ctx.strokeStyle = c.badge
        ? (c.badge.kind === "warn" ? "#e7c477" : (c.kind === "rep" ? "#9fdfc4" : "#f7bda4"))
        : "#eee0cf";
      ctx.stroke();

      ctx.textAlign = "left";
      ctx.font = "34px " + EMOJI_FONT;
      ctx.fillStyle = "#182233";
      ctx.fillText(c.icon, c.x + 26, vsY + 62);
      ctx.font = "800 26px " + FONT;
      ctx.fillStyle = "#4b5566";
      ctx.fillText(c.name, c.x + 80, vsY + 60);

      ctx.font = "900 56px " + FONT;
      ctx.fillStyle = c.badge && c.badge.kind !== "warn" ? (c.kind === "rep" ? "#0b5c40" : "#a33a12") : "#182233";
      var costText = won(c.cost);
      ctx.fillText(costText, c.x + 26, vsY + 146);
      var costW = ctx.measureText(costText).width;
      ctx.font = "700 23px " + FONT;
      ctx.fillStyle = "#7d7480";
      ctx.fillText("/년", c.x + 34 + costW, vsY + 144);
      ctx.font = "600 21px " + FONT;
      ctx.fillText("1년 사용 비용", c.x + 26, vsY + 178);

      ctx.strokeStyle = "#f0e3d4";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(c.x + 26, vsY + 196);
      ctx.lineTo(c.x + cw - 26, vsY + 196);
      ctx.stroke();

      var ry = vsY + 222;
      c.rows.forEach(function (row) {
        ctx.textAlign = "left";
        ctx.font = "600 22px " + FONT;
        ctx.fillStyle = "#7d7480";
        ctx.fillText(row[0], c.x + 26, ry);
        ctx.textAlign = "right";
        ctx.font = "800 23px " + FONT;
        ctx.fillStyle = "#182233";
        ctx.fillText(row[1], c.x + cw - 26, ry);
        ry += 30;
      });

      if (c.badge) {
        ctx.font = "900 21px " + FONT;
        var pillW = ctx.measureText(c.badge.text).width + 34;
        var px = c.x + cw - pillW - 18;
        var py = vsY - 19;
        var grad = ctx.createLinearGradient(px, 0, px + pillW, 0);
        if (c.badge.kind === "warn") {
          grad.addColorStop(0, "#e0a11a"); grad.addColorStop(1, "#b97708");
        } else if (c.kind === "rep") {
          grad.addColorStop(0, "#12a06d"); grad.addColorStop(1, "#0b7a52");
        } else {
          grad.addColorStop(0, "#ff7a45"); grad.addColorStop(1, "#e04f1f");
        }
        ctx.fillStyle = grad;
        roundRect(ctx, px, py, pillW, 38, 19);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.textAlign = "center";
        ctx.fillText(c.badge.text, px + pillW / 2, py + 26);
        ctx.textAlign = "left";
      }
    });

    /* 누적 비용 차트 */
    var cy0 = vsY + chh + 20, chh2 = 268;
    ctx.fillStyle = "#ffffff";
    roundRect(ctx, pad, cy0, W - pad * 2, chh2, 24);
    ctx.fill();
    ctx.strokeStyle = "#eee0cf";
    ctx.lineWidth = 2;
    ctx.stroke();

    var endRep = repAccrued(r, CURVE_YEARS), endNew = r.annualNew * CURVE_YEARS;
    var winRep = endRep <= endNew;
    ctx.textAlign = "left";
    ctx.fillStyle = "#182233";
    ctx.font = "800 26px " + FONT;
    ctx.fillText("앞으로 " + CURVE_YEARS + "년 누적 비용", pad + 26, cy0 + 42);

    ctx.font = "800 21px " + FONT;
    ctx.fillStyle = r.verdict === "warranty" ? "#a1701a" : (winRep ? "#0b7d55" : "#b8400f");
    ctx.textAlign = "right";
    var diff = Math.abs(endRep - endNew);
    ctx.fillText(CURVE_YEARS + "년 " + won(diff) + (winRep ? " 절약" : " 더 듦"), pad + (W - pad * 2) - 26, cy0 + 42);

    ctx.textAlign = "left";
    ctx.font = "700 21px " + FONT;
    ctx.fillStyle = "#12a06d";
    ctx.fillRect(pad + 26, cy0 + 60, 26, 4);
    ctx.fillStyle = "#4b5566";
    ctx.fillText("수리 " + won(endRep), pad + 60, cy0 + 68);
    var repW2 = ctx.measureText("수리 " + won(endRep)).width;
    ctx.fillStyle = "#2c3a52";
    ctx.fillRect(pad + 90 + repW2, cy0 + 60, 26, 4);
    ctx.fillStyle = "#4b5566";
    ctx.fillText("교체 " + won(endNew), pad + 124 + repW2, cy0 + 68);

    drawMiniChart(ctx, pad + 20, cy0 + 78, W - pad * 2 - 44, chh2 - 88, r);

    /* 손익분기 */
    ctx.font = "34px " + EMOJI_FONT;
    ctx.fillStyle = "#7a4a05";
    ctx.fillText("🎯", pad, cy0 + chh2 + 44);
    ctx.font = "800 25px " + FONT;
    ctx.fillStyle = "#5d3a06";
    ctx.fillText("수리비가 " + won(r.breakEven) + " 넘으면 교체가 이득", pad + 46, cy0 + chh2 + 40);

    /* 푸터 */
    ctx.fillStyle = "#7d7480";
    ctx.font = "500 23px " + FONT;
    var note = (r.quoted ? "입력한 견적 기준" : "실지불 신고 중간값 기준") + " · 모델·연식·지역에 따라 달라집니다.";
    ctx.fillText(note, pad, H - 122);

    ctx.fillStyle = "#182233";
    ctx.font = "800 28px " + FONT;
    ctx.fillText("hanpicklab.github.io/repair/", pad, H - 56);
    ctx.textAlign = "right";
    ctx.fillStyle = "#a89e93";
    ctx.font = "600 24px " + FONT;
    ctx.fillText("무료 · 회원가입 없이", W - pad, H - 56);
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
