/* 2026 연봉 실수령액 계산기 */
(function () {
  "use strict";

  var C = window.Calc;

  var form = C.$("#salForm");
  var salary = C.$("#salary");
  var nonTaxable = C.$("#nonTaxable");
  var dependents = C.$("#dependents");
  var children = C.$("#children");
  var salaryLabel = C.$("#salaryLabel");

  var out = {
    netMonthly: C.$("#netMonthly"),
    netLabel: C.$("#netLabel"),
    netSub: C.$("#netSub"),
    grossMonthly: C.$("#grossMonthly"),
    insMonthly: C.$("#insMonthly"),
    taxMonthly: C.$("#taxMonthly"),
    localMonthly: C.$("#localMonthly"),
    deductMonthly: C.$("#deductMonthly"),
    salNote: C.$("#salNote"),
    npMonthly: C.$("#npMonthly"),
    hiMonthly: C.$("#hiMonthly"),
    ltcMonthly: C.$("#ltcMonthly"),
    eiMonthly: C.$("#eiMonthly"),
    baseMonthly: C.$("#baseMonthly"),
    grossAnnual: C.$("#grossAnnual"),
    earnedDed: C.$("#earnedDed"),
    personalDed: C.$("#personalDed"),
    npDed: C.$("#npDed"),
    healthDed: C.$("#healthDed"),
    taxBase: C.$("#taxBase"),
    taxRate: C.$("#taxRate"),
    sae: C.$("#sae"),
    earnedCredit: C.$("#earnedCredit"),
    childCredit: C.$("#childCredit"),
    determined: C.$("#determined"),
    localAnnual: C.$("#localAnnual"),
    netAnnual: C.$("#netAnnual")
  };

  [salary, nonTaxable].forEach(C.bindMoney);

  var NP_MIN = 410000;
  var NP_MAX = 6590000;
  var NP_RATE = 0.0475;
  var HI_RATE = 0.03595;
  var LTC_RATE = 0.1314;
  var EI_RATE = 0.009;

  function mode() {
    var checked = document.querySelector('input[name="payMode"]:checked');
    return checked ? checked.value : "year";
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

  /* 기본세율 · 누진공제 */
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
    if (n === 1) return 250000;
    if (n === 2) return 550000;
    return 550000 + 400000 * (n - 2);
  }

  function render() {
    var input = C.parse(salary.value);
    var annualGross = mode() === "year" ? input : input * 12;
    var nonTaxMonthly = Math.max(0, C.parse(nonTaxable.value));
    var dep = Math.max(1, C.parse(dependents.value) || 1);
    var kids = Math.max(0, C.parse(children.value) || 0);

    if (annualGross <= 0) {
      out.netMonthly.textContent = "0원";
      out.netSub.textContent = "세전 급여를 입력해 주세요.";
      [out.grossMonthly, out.insMonthly, out.taxMonthly, out.localMonthly, out.deductMonthly,
        out.npMonthly, out.hiMonthly, out.ltcMonthly, out.eiMonthly, out.baseMonthly,
        out.grossAnnual, out.earnedDed, out.personalDed, out.npDed, out.healthDed,
        out.taxBase, out.taxRate, out.sae, out.earnedCredit, out.childCredit,
        out.determined, out.localAnnual, out.netAnnual].forEach(function (el) {
        el.textContent = "-";
      });
      out.salNote.hidden = false;
      out.salNote.className = "note warn";
      out.salNote.textContent = "연봉 또는 월급을 입력하면 실수령액이 계산됩니다.";
      return;
    }

    var grossMonthly = annualGross / 12;
    var taxableAnnual = Math.max(0, annualGross - nonTaxMonthly * 12);
    var baseMonthly = taxableAnnual / 12;

    /* 4대보험 (근로자 부담, 월) */
    var npBase = C.clamp(baseMonthly, NP_MIN, NP_MAX);
    var np = Math.round(npBase * NP_RATE);
    var hi = Math.round(baseMonthly * HI_RATE);
    var ltc = Math.round(hi * LTC_RATE);
    var ei = Math.round(baseMonthly * EI_RATE);
    var insMonthly = np + hi + ltc + ei;

    /* 소득세 (연간) */
    var earnedDed = earnedIncomeDeduct(taxableAnnual);
    var personalDed = 1500000 * dep;
    var npDed = np * 12;
    var healthDed = (hi + ltc + ei) * 12;
    var taxBase = Math.max(0, taxableAnnual - earnedDed - personalDed - npDed - healthDed);
    var br = bracketOf(taxBase);
    var sae = Math.max(0, Math.round(taxBase * br.rate - br.prog));
    var eCredit = Math.round(earnedTaxCredit(sae, taxableAnnual));
    var cCredit = childTaxCredit(kids);
    var determined = Math.max(0, sae - eCredit - cCredit);
    var localAnnual = Math.round(determined * 0.1);

    var annualNet = annualGross - insMonthly * 12 - determined - localAnnual;
    var monthlyNet = annualNet / 12;
    var taxMonthly = determined / 12;
    var localMonthly = localAnnual / 12;
    var deductMonthly = insMonthly + taxMonthly + localMonthly;

    out.netMonthly.textContent = C.won(monthlyNet);
    out.netSub.textContent = "연봉 " + C.won(annualGross) + " · 공제율 " +
      C.num((1 - monthlyNet / grossMonthly) * 100, 1) + "%";

    out.grossMonthly.textContent = C.won(grossMonthly);
    out.insMonthly.textContent = C.won(insMonthly);
    out.taxMonthly.textContent = C.won(taxMonthly);
    out.localMonthly.textContent = C.won(localMonthly);
    out.deductMonthly.textContent = C.won(deductMonthly);

    out.npMonthly.textContent = C.won(np);
    out.hiMonthly.textContent = C.won(hi);
    out.ltcMonthly.textContent = C.won(ltc);
    out.eiMonthly.textContent = C.won(ei);
    out.baseMonthly.textContent = C.won(baseMonthly);

    out.grossAnnual.textContent = C.won(taxableAnnual);
    out.earnedDed.textContent = C.won(earnedDed);
    out.personalDed.textContent = C.won(personalDed);
    out.npDed.textContent = C.won(npDed);
    out.healthDed.textContent = C.won(healthDed);
    out.taxBase.textContent = C.won(taxBase);
    out.taxRate.textContent = C.num(br.rate * 100, 0) + "%";
    out.sae.textContent = C.won(sae);
    out.earnedCredit.textContent = C.won(eCredit);
    out.childCredit.textContent = C.won(cCredit);
    out.determined.textContent = C.won(determined);
    out.localAnnual.textContent = C.won(localAnnual);
    out.netAnnual.textContent = C.won(annualNet);

    var notes = [];
    if (nonTaxMonthly > 0) {
      notes.push("월 비과세액 " + C.won(nonTaxMonthly) + "은 소득세와 4대보험료 부과 대상에서 뺐습니다.");
    }
    if (baseMonthly > NP_MAX) {
      notes.push("월급이 국민연금 상한(기준소득월액 659만 원)을 넘어 국민연금은 상한액 기준으로 계산했습니다.");
    }
    if (kids > 0) {
      notes.push("자녀세액공제는 8세 이상 자녀 기준입니다. 8세 미만 자녀가 포함되면 실제 공제는 더 적습니다.");
    }
    notes.push("회사는 간이세액표로 매달 원천징수하므로 월별 공제액은 계산과 조금 다를 수 있습니다. 연금계좌·카드·월세 공제는 연말정산에서 반영됩니다.");
    out.salNote.hidden = false;
    out.salNote.className = "note";
    out.salNote.textContent = notes.join(" ");
  }

  function syncMode() {
    if (mode() === "year") {
      salaryLabel.innerHTML = '세전 연봉 <span class="hint">상여금 포함 연간 총액</span>';
    } else {
      salaryLabel.innerHTML = '세전 월급 <span class="hint">상여금 제외한 월 기준</span>';
    }
    render();
  }

  /* 입력 기준을 바꾸면 금액도 함께 환산 */
  var lastMode = mode();
  C.$$('input[name="payMode"]').forEach(function (radio) {
    radio.addEventListener("change", function () {
      var value = C.parse(salary.value);
      var next = mode();
      if (value > 0 && next !== lastMode) {
        value = next === "month" ? Math.round(value / 12) : value * 12;
        salary.value = C.num(value);
      }
      lastMode = next;
      syncMode();
    });
  });

  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    render();
    C.scrollToResult(C.$("#resultCard"));
  });

  C.$("#resetBtn").addEventListener("click", function () {
    document.querySelector('input[name="payMode"][value="year"]').checked = true;
    lastMode = "year";
    salary.value = "50,000,000";
    nonTaxable.value = "200,000";
    dependents.value = "1";
    children.value = "0";
    syncMode();
  });

  C.$("#copyBtn").addEventListener("click", function () {
    C.copy(
      "월 실수령액 " + out.netMonthly.textContent +
      " (세전 월급 " + out.grossMonthly.textContent +
      " / 4대보험 " + out.insMonthly.textContent +
      " / 소득세 " + out.taxMonthly.textContent +
      " / 지방소득세 " + out.localMonthly.textContent + ")",
      this
    );
  });

  C.$("#shareBtn").addEventListener("click", function () {
    C.share("2026 연봉 실수령액 계산 결과", "연봉에서 4대보험과 세금을 뺀 월 실수령액을 계산해 보세요.", this);
  });

  C.onInput(form, render);
  syncMode();
})();
