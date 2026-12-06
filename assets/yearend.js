/* 2026 연말정산 환급액 계산기 */
(function () {
  "use strict";

  var C = window.Calc;

  var form = C.$("#yeForm");
  var grossInput = C.$("#grossSalary");
  var paidInput = C.$("#paidTax");
  var dependents = C.$("#dependents");
  var children = C.$("#children");
  var cardInput = C.$("#cardUse");
  var checkInput = C.$("#checkUse");
  var specialInput = C.$("#specialUse");
  var pensionInput = C.$("#pension");
  var irpInput = C.$("#irp");
  var rentInput = C.$("#rent");

  var out = {
    refundValue: C.$("#refundValue"),
    refundLabel: C.$("#refundLabel"),
    refundSub: C.$("#refundSub"),
    determined: C.$("#determined"),
    paid: C.$("#paid"),
    localTax: C.$("#localTax"),
    effRate: C.$("#effRate"),
    yeNote: C.$("#yeNote"),
    earnedDed: C.$("#earnedDed"),
    personalDed: C.$("#personalDed"),
    npDed: C.$("#npDed"),
    healthDed: C.$("#healthDed"),
    cardDed: C.$("#cardDed"),
    taxBase: C.$("#taxBase"),
    sae: C.$("#sae"),
    earnedCredit: C.$("#earnedCredit"),
    pensionCredit: C.$("#pensionCredit"),
    rentCredit: C.$("#rentCredit"),
    childCredit: C.$("#childCredit"),
    creditTotal: C.$("#creditTotal"),
    minUse: C.$("#minUse"),
    cardRaw: C.$("#cardRaw"),
    baseLimit: C.$("#baseLimit"),
    addLimit: C.$("#addLimit"),
    cardNormal: C.$("#cardNormal"),
    cardAdd: C.$("#cardAdd"),
    cardFinal: C.$("#cardFinal"),
    itemDetermined: C.$("#itemDetermined"),
    stdDetermined: C.$("#stdDetermined"),
    betterWay: C.$("#betterWay")
  };

  [grossInput, paidInput, cardInput, checkInput, specialInput, pensionInput, irpInput, rentInput].forEach(C.bindMoney);

  var NP_MIN = 410000;
  var NP_MAX = 6590000;
  var NP_RATE = 0.0475;
  var HI_RATE = 0.03595;
  var LTC_RATE = 0.1314;
  var EI_RATE = 0.009;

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

  function earnedIncomeDeduct(gross) {
    var d;
    if (gross <= 5000000) d = gross * 0.7;
    else if (gross <= 15000000) d = 3500000 + (gross - 5000000) * 0.4;
    else if (gross <= 45000000) d = 7500000 + (gross - 15000000) * 0.15;
    else if (gross <= 100000000) d = 12000000 + (gross - 45000000) * 0.05;
    else d = 14750000 + (gross - 100000000) * 0.02;
    return Math.min(20000000, d);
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

  function saeOf(taxBase) {
    var br = bracketOf(taxBase);
    return Math.max(0, Math.round(taxBase * br.rate - br.prog));
  }

  function render() {
    var gross = Math.max(0, C.parse(grossInput.value));
    var paid = Math.max(0, C.parse(paidInput.value));
    var dep = Math.max(1, C.parse(dependents.value) || 1);
    var kids = Math.max(0, C.parse(children.value) || 0);
    var card = Math.max(0, C.parse(cardInput.value));
    var check = Math.max(0, C.parse(checkInput.value));
    var special = Math.max(0, C.parse(specialInput.value));
    var pension = Math.max(0, C.parse(pensionInput.value));
    var irp = Math.max(0, C.parse(irpInput.value));
    var rent = Math.max(0, C.parse(rentInput.value));

    if (gross <= 0) {
      out.refundValue.textContent = "0원";
      out.refundValue.className = "big-value";
      out.refundLabel.textContent = "돌려받을 소득세 (예상)";
      out.refundSub.textContent = "총급여를 입력해 주세요.";
      [out.determined, out.paid, out.localTax, out.effRate, out.earnedDed, out.personalDed,
        out.npDed, out.healthDed, out.cardDed, out.taxBase, out.sae, out.earnedCredit,
        out.pensionCredit, out.rentCredit, out.childCredit, out.creditTotal, out.minUse,
        out.cardRaw, out.baseLimit, out.addLimit, out.cardNormal, out.cardAdd, out.cardFinal,
        out.itemDetermined, out.stdDetermined, out.betterWay].forEach(function (el) {
        el.textContent = "-";
      });
      out.yeNote.hidden = false;
      out.yeNote.className = "note warn";
      out.yeNote.textContent = "총급여를 입력하면 예상 환급액이 계산됩니다.";
      return;
    }

    /* 4대보험료 (본인 부담분, 총급여 기준 추정) — 소득공제용 */
    var baseMonthly = gross / 12;
    var np = Math.round(C.clamp(baseMonthly, NP_MIN, NP_MAX) * NP_RATE);
    var hi = Math.round(baseMonthly * HI_RATE);
    var ltc = Math.round(hi * LTC_RATE);
    var ei = Math.round(baseMonthly * EI_RATE);
    var npDed = np * 12;
    var healthDed = (hi + ltc + ei) * 12;

    /* 소득공제 */
    var earnedDed = earnedIncomeDeduct(gross);
    var personalDed = 1500000 * dep;

    /* 신용카드 등 소득공제 */
    var totalUse = card + check + special;
    var minUse = gross * 0.25;
    var baseLimit = gross <= 70000000
      ? 3000000 + 500000 * Math.min(kids, 2)
      : 2500000 + 250000 * Math.min(kids, 2);
    var addLimit = gross <= 70000000 ? 3000000 : 2000000;

    var cardRawSum = card * 0.15 + check * 0.30 + special * 0.40;
    var thresholdCut;
    if (minUse <= card) {
      thresholdCut = minUse * 0.15;
    } else if (minUse <= card + check) {
      thresholdCut = card * 0.15 + (minUse - card) * 0.30;
    } else {
      thresholdCut = card * 0.15 + check * 0.30 + Math.max(0, minUse - card - check) * 0.40;
    }
    var cardRaw = Math.max(0, cardRawSum - thresholdCut);
    var cardNormal = Math.min(cardRaw, baseLimit);
    var overBase = Math.max(0, cardRaw - baseLimit);
    var addEligible = Math.min(overBase, special * 0.40);
    var cardAdd = Math.min(addEligible, addLimit);
    var cardFinal = Math.round(cardNormal + cardAdd);

    /* 과세표준과 산출세액 */
    var deductionSum = earnedDed + personalDed + npDed + healthDed + cardFinal;
    var taxBase = Math.max(0, gross - deductionSum);
    var sae = saeOf(taxBase);
    var br = bracketOf(taxBase);

    /* 세액공제 */
    var eCredit = Math.round(earnedTaxCredit(sae, gross));

    var pensionTarget = Math.min(pension, 6000000) +
      Math.min(irp, Math.max(0, 9000000 - Math.min(pension, 6000000)));
    var pensionRate = gross <= 55000000 ? 0.15 : 0.12;
    var pCredit = Math.round(pensionTarget * pensionRate);

    var rentCredit = gross <= 80000000
      ? Math.round(Math.min(rent, 10000000) * (gross <= 55000000 ? 0.17 : 0.15))
      : 0;

    var cCredit = childTaxCredit(kids);
    var creditTotal = eCredit + pCredit + rentCredit + cCredit;
    var determined = Math.max(0, sae - creditTotal);
    var localTax = Math.round(determined * 0.1);
    var refund = paid - determined;

    /* 표준세액공제 비교: 건강·고용보험료 공제와 월세 세액공제를 포기 */
    var stdIncome = earnedDed + personalDed + npDed + cardFinal;
    var stdBase = Math.max(0, gross - stdIncome);
    var stdSae = saeOf(stdBase);
    var stdCredit = Math.round(earnedTaxCredit(stdSae, gross)) + pCredit + cCredit + 130000;
    var stdDetermined = Math.max(0, stdSae - stdCredit);

    /* 표시 */
    if (refund >= 0) {
      out.refundLabel.textContent = "돌려받을 소득세 (예상)";
      out.refundValue.textContent = C.won(refund);
      out.refundValue.className = "big-value";
      out.refundSub.textContent = "기납부세액 " + C.won(paid) + " − 결정세액 " + C.won(determined);
    } else {
      out.refundLabel.textContent = "추가로 낼 소득세 (예상)";
      out.refundValue.textContent = C.won(-refund);
      out.refundValue.className = "big-value negative";
      out.refundSub.textContent = "결정세액이 기납부세액보다 " + C.won(-refund) + " 많습니다";
    }

    out.determined.textContent = C.won(determined);
    out.paid.textContent = C.won(paid);
    out.localTax.textContent = C.won(localTax);
    out.effRate.textContent = C.num((determined / gross) * 100, 1) + "%";

    out.earnedDed.textContent = C.won(earnedDed);
    out.personalDed.textContent = C.won(personalDed);
    out.npDed.textContent = C.won(npDed);
    out.healthDed.textContent = C.won(healthDed);
    out.cardDed.textContent = C.won(cardFinal);
    out.taxBase.textContent = C.won(taxBase);

    out.sae.textContent = C.won(sae);
    out.earnedCredit.textContent = C.won(eCredit);
    out.pensionCredit.textContent = C.won(pCredit);
    out.rentCredit.textContent = C.won(rentCredit);
    out.childCredit.textContent = C.won(cCredit);
    out.creditTotal.textContent = C.won(creditTotal);

    out.minUse.textContent = C.won(minUse);
    out.cardRaw.textContent = C.won(cardRaw);
    out.baseLimit.textContent = C.won(baseLimit);
    out.addLimit.textContent = C.won(addLimit);
    out.cardNormal.textContent = C.won(cardNormal);
    out.cardAdd.textContent = C.won(cardAdd);
    out.cardFinal.textContent = C.won(cardFinal);

    out.itemDetermined.textContent = C.won(determined);
    out.stdDetermined.textContent = C.won(stdDetermined);
    if (stdDetermined < determined) {
      out.betterWay.textContent = "표준세액공제 (세금 " + C.won(determined - stdDetermined) + " 적음)";
    } else if (determined < stdDetermined) {
      out.betterWay.textContent = "항목별 공제 (세금 " + C.won(stdDetermined - determined) + " 적음)";
    } else {
      out.betterWay.textContent = "차이 없음";
    }

    var notes = [];
    if (totalUse > 0 && totalUse <= minUse) {
      notes.push("카드 사용액 합계가 최저사용금액(총급여 25%)에 못 미쳐 카드 소득공제는 0원입니다.");
    }
    if (gross > 80000000 && rent > 0) {
      notes.push("총급여가 8,000만 원을 넘어 월세 세액공제는 적용되지 않았습니다.");
    }
    if (pension > 6000000 && irp === 0) {
      notes.push("연금저축만 납입한 경우 공제 한도는 600만 원입니다. IRP를 더 넣으면 합산 900만 원까지 인정됩니다.");
    }
    if (kids > 0) {
      notes.push("자녀세액공제는 8세 이상 자녀 기준입니다. 카드 기본한도 가산은 자녀 수대로 반영했습니다.");
    }
    notes.push("지방소득세는 결정세액의 10%가 따로 부과되며, 환급은 소득세만 해당합니다.");
    out.yeNote.hidden = false;
    out.yeNote.className = "note";
    out.yeNote.textContent = notes.join(" ");
  }

  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    render();
    C.scrollToResult(C.$("#resultCard"));
  });

  C.$("#resetBtn").addEventListener("click", function () {
    grossInput.value = "48,000,000";
    paidInput.value = "2,600,000";
    dependents.value = "1";
    children.value = "1";
    cardInput.value = "12,000,000";
    checkInput.value = "6,000,000";
    specialInput.value = "2,200,000";
    pensionInput.value = "3,000,000";
    irpInput.value = "0";
    rentInput.value = "4,800,000";
    render();
  });

  C.$("#copyBtn").addEventListener("click", function () {
    C.copy(
      "2026 연말정산 예상 " + (out.refundLabel.textContent.indexOf("추가") >= 0 ? "추가납부 " : "환급 ") +
      out.refundValue.textContent + " / 결정세액 " + out.determined.textContent +
      " / 기납부세액 " + out.paid.textContent + " / 유리한 방식: " + out.betterWay.textContent,
      this
    );
  });

  C.$("#shareBtn").addEventListener("click", function () {
    C.share("2026 연말정산 환급액 계산 결과", "카드·연금·월세 공제를 반영한 예상 환급액을 계산해 보세요.", this);
  });

  C.onInput(form, render);
  render();
})();
