/* 2027 월급·4대보험 계산 엔진 (2026 대비 비교용)
   - 2026년/2027년 요율을 각각 적용해 같은 조건의 실수령액을 계산한다.
   - 요율 출처와 기준일은 salary-2027.html 하단에 적어 두었다.
   - 브라우저와 node 양쪽에서 쓸 수 있게 순수 함수만 둔다. */
(function (root) {
  "use strict";

  /* 연도별 요율
     2026: 국민연금 총 9.5%(근로자 4.75%), 건강보험 7.19%(3.595%),
           장기요양 건강보험료의 13.14%, 실업급여 1.8%(0.9%)
     2027: 국민연금 총 10.0%(근로자 5.0%)  ← 국민연금법 부칙(법률 제20903호)
           건강보험 7.19%(3.595%) 동결 ← 건정심 2026.9.8
           장기요양 건강보험료의 13.90% ← 장기요양위원회 2026.10.30
           실업급여 2.0%(1.0%) 예정(시행령 공포 전) / 현행 1.8%(0.9%) */
  var RATES = {
    "2026": {
      label: "2026년",
      np: 0.0475,
      npTotal: 0.095,
      hi: 0.03595,
      hiTotal: 0.0719,
      ltcOfHi: 0.1314,
      ltcOfIncome: 0.009448,
      ei: 0.009,
      eiTotal: 0.018
    },
    "2027": {
      label: "2027년",
      np: 0.05,
      npTotal: 0.1,
      hi: 0.03595,
      hiTotal: 0.0719,
      ltcOfHi: 0.139,
      ltcOfIncome: 0.009994,
      ei: 0.01,
      eiTotal: 0.02,
      /* 시행령이 공포되지 않을 경우를 함께 계산할 때 쓰는 값 */
      eiFallback: 0.009
    }
  };

  /* 국민연금 기준소득월액 하한·상한 (2026.7~2027.6 적용) */
  var NP_MIN = 410000;
  var NP_MAX = 6590000;

  var CHILD_CREDIT = { 1: 250000, 2: 550000 };

  function clamp(n, min, max) {
    return Math.min(Math.max(n, min), max);
  }

  /* 근로소득공제 (한도 2,000만 원) */
  function earnedIncomeDeduct(gross) {
    var d;
    if (gross <= 5000000) d = gross * 0.7;
    else if (gross <= 15000000) d = 3500000 + (gross - 5000000) * 0.4;
    else if (gross <= 45000000) d = 7500000 + (gross - 15000000) * 0.15;
    else if (gross <= 100000000) d = 12000000 + (gross - 45000000) * 0.05;
    else d = 14750000 + (gross - 100000000) * 0.02;
    return Math.min(20000000, d);
  }

  /* 기본세율 · 누진공제 (2027년 개정 없음) */
  var BRACKETS = [
    [14000000, 0.06, 0],
    [50000000, 0.15, 1260000],
    [88000000, 0.24, 5760000],
    [150000000, 0.35, 15440000],
    [300000000, 0.38, 19940000],
    [500000000, 0.4, 25940000],
    [1000000000, 0.42, 35940000],
    [Infinity, 0.45, 65940000]
  ];

  function bracketOf(taxBase) {
    for (var i = 0; i < BRACKETS.length; i++) {
      if (taxBase <= BRACKETS[i][0]) return { rate: BRACKETS[i][1], prog: BRACKETS[i][2] };
    }
    return { rate: 0.45, prog: 65940000 };
  }

  function earnedTaxCredit(sae, gross) {
    var raw = sae <= 1300000 ? sae * 0.55 : 715000 + (sae - 1300000) * 0.3;
    var cap;
    if (gross <= 33000000) cap = 740000;
    else if (gross <= 70000000) cap = Math.max(660000, 740000 - (gross - 33000000) * 0.008);
    else if (gross <= 120000000) cap = Math.max(500000, 660000 - (gross - 70000000) * 0.5);
    else cap = Math.max(200000, 500000 - (gross - 120000000) * 0.5);
    return Math.min(raw, cap);
  }

  function childTaxCredit(n) {
    if (n <= 0) return 0;
    if (n === 1) return CHILD_CREDIT[1];
    if (n === 2) return CHILD_CREDIT[2];
    return CHILD_CREDIT[2] + 400000 * (n - 2);
  }

  /* 한 해 기준으로 실수령액을 계산한다.
     opts: { annualGross, nonTaxMonthly, dependents, children, eiRate(선택) } */
  function compute(opts, year) {
    var R = RATES[String(year)];
    var annualGross = Math.max(0, opts.annualGross || 0);
    var nonTaxMonthly = Math.max(0, opts.nonTaxMonthly || 0);
    var dep = Math.max(1, opts.dependents || 1);
    var kids = Math.max(0, opts.children || 0);
    var eiRate = typeof opts.eiRate === "number" ? opts.eiRate : R.ei;

    var out = {
      year: String(year),
      ok: annualGross > 0,
      annualGross: annualGross,
      grossMonthly: annualGross / 12,
      nonTaxMonthly: nonTaxMonthly,
      taxableAnnual: Math.max(0, annualGross - nonTaxMonthly * 12)
    };

    if (!out.ok) return out;

    var baseMonthly = out.taxableAnnual / 12;

    /* 4대보험 (근로자 부담, 월) */
    var npBase = clamp(baseMonthly, NP_MIN, NP_MAX);
    out.npBaseUsed = npBase;
    out.npCapped = baseMonthly > NP_MAX;
    out.npFloored = baseMonthly < NP_MIN;
    out.np = Math.round(npBase * R.np);
    out.hi = Math.round(baseMonthly * R.hi);
    out.ltc = Math.round(out.hi * R.ltcOfHi);
    out.ei = Math.round(baseMonthly * eiRate);
    out.insMonthly = out.np + out.hi + out.ltc + out.ei;

    /* 소득세 (연간) */
    out.earnedDed = earnedIncomeDeduct(out.taxableAnnual);
    out.personalDed = 1500000 * dep;
    out.npDed = out.np * 12;
    out.healthDed = (out.hi + out.ltc + out.ei) * 12;
    out.taxBase = Math.max(0, out.taxableAnnual - out.earnedDed - out.personalDed - out.npDed - out.healthDed);
    var br = bracketOf(out.taxBase);
    out.rate = br.rate;
    out.sae = Math.max(0, Math.round(out.taxBase * br.rate - br.prog));
    out.earnedCredit = Math.round(earnedTaxCredit(out.sae, out.taxableAnnual));
    out.childCredit = childTaxCredit(kids);
    out.determined = Math.max(0, out.sae - out.earnedCredit - out.childCredit);
    out.localAnnual = Math.round(out.determined * 0.1);

    out.taxMonthly = out.determined / 12;
    out.localMonthly = out.localAnnual / 12;
    out.deductMonthly = out.insMonthly + out.taxMonthly + out.localMonthly;
    out.netMonthly = (annualGross - out.insMonthly * 12 - out.determined - out.localAnnual) / 12;
    out.netAnnual = annualGross - out.insMonthly * 12 - out.determined - out.localAnnual;
    out.deductRate = (1 - out.netMonthly / out.grossMonthly) * 100;
    return out;
  }

  /* 두 해를 계산해 차이를 붙인다 */
  function compare(opts) {
    var a = compute(opts, "2026");
    var b = compute(opts, "2027");
    if (!a.ok || !b.ok) return { ok: false, y2026: a, y2027: b };

    return {
      ok: true,
      y2026: a,
      y2027: b,
      diff: {
        np: b.np - a.np,
        hi: b.hi - a.hi,
        ltc: b.ltc - a.ltc,
        ei: b.ei - a.ei,
        ins: b.insMonthly - a.insMonthly,
        tax: (b.determined + b.localAnnual - a.determined - a.localAnnual) / 12,
        net: b.netMonthly - a.netMonthly,
        netAnnual: b.netAnnual - a.netAnnual
      }
    };
  }

  var API = {
    RATES: RATES,
    NP_MIN: NP_MIN,
    NP_MAX: NP_MAX,
    compute: compute,
    compare: compare
  };

  if (typeof module !== "undefined" && module.exports) module.exports = API;
  root.Salary2027Core = API;
})(typeof window !== "undefined" ? window : globalThis);
