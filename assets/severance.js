/* 퇴직금 및 실업급여 계산기 */
(function () {
  "use strict";

  var C = window.Calc;

  var form = C.$("#sevForm");
  var startDate = C.$("#startDate");
  var endDate = C.$("#endDate");
  var salary = C.$("#salary");
  var bonus = C.$("#bonus");
  var insuranceYears = C.$("#insuranceYears");
  var maxDaily = C.$("#maxDaily");
  var minDaily = C.$("#minDaily");

  var out = {
    severancePay: C.$("#severancePay"),
    sevSub: C.$("#sevSub"),
    workDays: C.$("#workDays"),
    workPeriod: C.$("#workPeriod"),
    avgDaily: C.$("#avgDaily"),
    ordinaryDaily: C.$("#ordinaryDaily"),
    baseDaily: C.$("#baseDaily"),
    threeMonthWage: C.$("#threeMonthWage"),
    threeMonthDays: C.$("#threeMonthDays"),
    sevNote: C.$("#sevNote"),
    dailyBenefit: C.$("#dailyBenefit"),
    benefitDays: C.$("#benefitDays"),
    monthlyBenefit: C.$("#monthlyBenefit"),
    totalBenefit: C.$("#totalBenefit"),
    benefitNote: C.$("#benefitNote")
  };

  [salary, bonus, maxDaily, minDaily].forEach(C.bindMoney);

  function ageOver50() {
    var checked = document.querySelector('input[name="age50"]:checked');
    return checked ? checked.value === "yes" : false;
  }

  /* 퇴직일 이전 3개월(역월)의 일수 */
  function threeMonthSpan(end) {
    var retire = new Date(end.getFullYear(), end.getMonth(), end.getDate() + 1);
    var start = new Date(retire.getFullYear(), retire.getMonth() - 3, retire.getDate());
    return C.daysBetween(start, retire);
  }

  /* 고용보험 가입기간 구간 (0: 1년 미만, 1~4: 위 표의 열) */
  function insuranceBucket() {
    var v = insuranceYears.value;
    if (v !== "auto") return Number(v);
    var s = C.parseDate(startDate.value);
    var e = C.parseDate(endDate.value);
    if (!s || !e) return 0;
    var days = C.daysBetween(s, e) + 1;
    var years = days / 365;
    if (years < 1) return 0;
    if (years < 3) return 1;
    if (years < 5) return 2;
    if (years < 10) return 3;
    return 4;
  }

  var DAYS_TABLE = {
    under50: [120, 150, 180, 210, 240],
    over50: [120, 180, 210, 240, 270]
  };

  function render() {
    var s = C.parseDate(startDate.value);
    var e = C.parseDate(endDate.value);
    var monthWage = C.parse(salary.value);
    var yearBonus = C.parse(bonus.value);

    if (!s || !e || e < s) {
      out.severancePay.textContent = "0원";
      out.sevSub.textContent = "입사일과 퇴사일을 확인해 주세요.";
      [out.workDays, out.workPeriod, out.avgDaily, out.ordinaryDaily, out.baseDaily,
        out.threeMonthWage, out.threeMonthDays, out.dailyBenefit, out.benefitDays,
        out.monthlyBenefit, out.totalBenefit].forEach(function (el) {
        el.textContent = "-";
      });
      out.sevNote.hidden = false;
      out.sevNote.className = "note bad";
      out.sevNote.textContent = "퇴사일이 입사일보다 빠릅니다. 날짜를 다시 확인해 주세요.";
      out.benefitNote.hidden = true;
      return;
    }

    var workDays = C.daysBetween(s, e) + 1;
    var span = threeMonthSpan(e);
    var wageTotal = monthWage * 3 + (yearBonus * 3) / 12;
    var avgDaily = span > 0 ? wageTotal / span : 0;
    var ordinaryDaily = (monthWage / 209) * 8;
    var baseDaily = Math.max(avgDaily, ordinaryDaily);

    var eligible = workDays >= 365;
    var severance = eligible ? baseDaily * 30 * (workDays / 365) : 0;

    out.workDays.textContent = C.num(workDays) + "일";
    out.workPeriod.textContent = C.fmtPeriod(workDays);
    out.avgDaily.textContent = C.won(avgDaily);
    out.ordinaryDaily.textContent = C.won(ordinaryDaily);
    out.baseDaily.textContent = C.won(baseDaily) + (ordinaryDaily > avgDaily ? " (통상임금 적용)" : "");
    out.threeMonthWage.textContent = C.won(wageTotal);
    out.threeMonthDays.textContent = C.num(span) + "일";

    out.severancePay.textContent = C.won(severance);
    out.severancePay.className = "big-value" + (eligible ? "" : " negative");
    out.sevSub.textContent = eligible
      ? C.won(baseDaily) + " × 30일 × " + C.num(workDays / 365, 2) + "년"
      : "계속근로기간 1년 미만이라 법정 퇴직금이 없습니다";

    var sevNotes = [];
    if (!eligible) {
      sevNotes.push("계속근로기간이 1년 미만이라 근로자퇴직급여보장법상 퇴직금 지급 대상이 아닙니다. 회사 사규가 더 넉넉하면 그 기준을 따릅니다.");
    }
    if (ordinaryDaily > avgDaily) {
      sevNotes.push("평균임금이 통상임금보다 낮아 통상임금 " + C.won(ordinaryDaily) + "을 기준으로 계산했습니다.");
    }
    if (yearBonus > 0) {
      sevNotes.push("연간 상여금의 3개월분 " + C.won((yearBonus * 3) / 12) + "을 임금총액에 더했습니다. 연차수당은 포함하지 않았습니다.");
    }
    if (monthWage <= 0) {
      sevNotes.push("세전 월급을 입력하면 결과가 계산됩니다.");
    }
    if (sevNotes.length) {
      out.sevNote.hidden = false;
      out.sevNote.className = "note" + (eligible ? " warn" : " bad");
      out.sevNote.textContent = sevNotes.join(" ");
    } else {
      out.sevNote.hidden = true;
    }

    /* 실업급여 */
    var maxV = C.parse(maxDaily.value) || 68100;
    var minV = C.parse(minDaily.value) || 66048;
    var raw = avgDaily * 0.6;
    var daily = C.clamp(raw, minV, maxV);
    var bucket = insuranceBucket();
    var days = (ageOver50() ? DAYS_TABLE.over50 : DAYS_TABLE.under50)[bucket];
    var total = daily * days;

    out.dailyBenefit.textContent = C.won(daily);
    out.benefitDays.textContent = C.num(days) + "일";
    out.monthlyBenefit.textContent = C.won(daily * 30);
    out.totalBenefit.textContent = C.won(total);

    var bNotes = [];
    if (raw < minV) {
      bNotes.push("평균임금의 60%(" + C.won(raw) + ")가 하한액보다 낮아 하한액 " + C.won(minV) + "을 적용했습니다.");
    } else if (raw > maxV) {
      bNotes.push("평균임금의 60%(" + C.won(raw) + ")가 상한액을 넘어 상한액 " + C.won(maxV) + "을 적용했습니다.");
    }
    if (bankDaysCheck(workDays)) {
      bNotes.push("퇴직 전 18개월 중 피보험단위기간 180일 요건도 함께 확인해야 합니다.");
    }
    bNotes.push("대기기간 7일은 지급일수에 포함되지 않으며, 퇴직 후 12개월 안에만 받을 수 있습니다.");
    out.benefitNote.hidden = false;
    out.benefitNote.className = "note";
    out.benefitNote.textContent = bNotes.join(" ");
  }

  function bankDaysCheck(days) {
    return days < 540;
  }

  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    render();
    C.scrollToResult(C.$("#resultCard"));
  });

  C.$("#resetBtn").addEventListener("click", function () {
    startDate.value = "2021-03-02";
    endDate.value = "2026-11-30";
    salary.value = "3,500,000";
    bonus.value = "0";
    insuranceYears.value = "auto";
    document.querySelector('input[name="age50"][value="no"]').checked = true;
    maxDaily.value = "68,100";
    minDaily.value = "66,048";
    render();
  });

  C.$("#copyBtn").addEventListener("click", function () {
    C.copy(
      "근속 " + out.workPeriod.textContent + " / 1일 평균임금 " + out.avgDaily.textContent +
      " / 예상 퇴직금 " + out.severancePay.textContent +
      " / 실업급여 1일 " + out.dailyBenefit.textContent + " × " + out.benefitDays.textContent,
      this
    );
  });

  C.$("#shareBtn").addEventListener("click", function () {
    C.share("퇴직금 계산 결과", "입사일과 월급으로 퇴직금과 실업급여를 계산해 보세요.", this);
  });

  C.onInput(form, render);
  render();
})();
