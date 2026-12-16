/* 2027 연봉 실수령액 계산기 (2026년 대비 비교) */
(function () {
  "use strict";

  var C = window.Calc;
  var Engine = window.Salary2027Core;
  var form = C.$("#sal2027Form");
  if (!form || !Engine) return;

  var salary = C.$("#salary");
  var nonTaxable = C.$("#nonTaxable");
  var dependents = C.$("#dependents");
  var children = C.$("#children");
  var eiBase = C.$("#eiBase");
  var salaryLabel = C.$("#salaryLabel");
  var salaryUnit = C.$("#salaryUnit");

  var out = {
    net2027: C.$("#net2027"),
    net2027Sub: C.$("#net2027Sub"),
    net2027Again: C.$("#net2027Again"),
    net2026: C.$("#net2026"),
    diffMonth: C.$("#diffMonth"),
    diffYear: C.$("#diffYear"),
    diffHint: C.$("#diffHint"),
    deltaList: C.$("#deltaList"),
    salNote: C.$("#salNote"),
    npMonthly: C.$("#npMonthly"),
    hiMonthly: C.$("#hiMonthly"),
    ltcMonthly: C.$("#ltcMonthly"),
    eiMonthly: C.$("#eiMonthly"),
    insMonthly: C.$("#insMonthly"),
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

  function mode() {
    var checked = document.querySelector('input[name="payMode"]:checked');
    return checked ? checked.value : "year";
  }

  function won(n) {
    return C.won(n);
  }

  /* 증가·감소를 색으로 구분한 금액 (0이면 '변동 없음') */
  function signed(n) {
    var r = Math.round(n);
    if (r === 0) return { text: "변동 없음", cls: "" };
    return {
      text: (r > 0 ? "+" : "-") + C.num(Math.abs(r)) + "원",
      cls: r > 0 ? "num-bad" : "num-ok"
    };
  }

  function setSigned(el, n) {
    if (!el) return;
    var s = signed(n);
    el.textContent = s.text;
    el.className = s.cls;
  }

  function clearAll() {
    out.net2027.textContent = "0원";
    out.net2027Sub.textContent = "세전 급여를 입력해 주세요.";
    var all = [out.net2027Again, out.net2026, out.diffMonth, out.diffYear,
      out.npMonthly, out.hiMonthly, out.ltcMonthly, out.eiMonthly, out.insMonthly,
      out.baseMonthly, out.grossAnnual, out.earnedDed, out.personalDed, out.npDed,
      out.healthDed, out.taxBase, out.taxRate, out.sae, out.earnedCredit, out.childCredit,
      out.determined, out.localAnnual, out.netAnnual];
    all.forEach(function (el) { el.textContent = "-"; });
    out.diffMonth.className = "";
    out.diffYear.className = "";
    out.deltaList.innerHTML = "";
    out.salNote.hidden = false;
    out.salNote.className = "note warn";
    out.salNote.textContent = "연봉 또는 월급을 입력하면 2027년 실수령액이 계산됩니다.";
  }

  function render() {
    var input = C.parse(salary.value);
    var annualGross = mode() === "year" ? input : input * 12;
    var nonTaxMonthly = Math.max(0, C.parse(nonTaxable.value));
    var dep = Math.max(1, C.parse(dependents.value) || 1);
    var kids = Math.max(0, C.parse(children.value) || 0);
    /* 선택값은 실업급여 총요율(1.8·2.0%)이므로 근로자 몫은 절반 */
    var eiRate = C.parse(eiBase.value) / 200;

    if (annualGross <= 0) { clearAll(); return; }

    var opts = {
      annualGross: annualGross,
      nonTaxMonthly: nonTaxMonthly,
      dependents: dep,
      children: kids
    };

    var y26 = Engine.compute(opts, "2026");
    var y27 = Engine.compute({
      annualGross: annualGross,
      nonTaxMonthly: nonTaxMonthly,
      dependents: dep,
      children: kids,
      eiRate: eiRate
    }, "2027");
    /* 고용보험 요율 두 경우의 차이를 안내문에 쓰기 위한 값 */
    var eiLow = Engine.compute({
      annualGross: annualGross, nonTaxMonthly: nonTaxMonthly,
      dependents: dep, children: kids, eiRate: 0.009
    }, "2027").ei;
    var eiHigh = Engine.compute({
      annualGross: annualGross, nonTaxMonthly: nonTaxMonthly,
      dependents: dep, children: kids, eiRate: 0.01
    }, "2027").ei;
    var eiGap = eiHigh - eiLow;

    var tax26m = Math.round(y26.determined / 12) + Math.round(y26.localAnnual / 12);
    var tax27m = Math.round(y27.determined / 12) + Math.round(y27.localAnnual / 12);

    out.net2027.textContent = won(y27.netMonthly);
    out.net2027Sub.textContent = "세전 월급 " + won(y27.grossMonthly) + " · 2027년 공제율 " +
      C.num(y27.deductRate, 1) + "%";

    out.net2026.textContent = won(y26.netMonthly);
    out.net2027Again.textContent = won(y27.netMonthly);
    /* 화면에 보이는 두 금액의 차이와 같아지도록 반올림한 값끼리 뺀다 */
    var netDiffMonth = Math.round(y27.netMonthly) - Math.round(y26.netMonthly);
    var netDiffYear = Math.round(y27.netAnnual) - Math.round(y26.netAnnual);
    setSigned(out.diffMonth, netDiffMonth);
    setSigned(out.diffYear, netDiffYear);
    out.diffHint.textContent = "같은 연봉·같은 부양가족 조건에서 요율만 2026년과 2027년으로 바꿔 비교한 값입니다. 고용보험은 " +
      (eiRate > 0.0095 ? "2027년 2.0% 인상안" : "현행 1.8% 유지") + " 기준입니다.";

    /* 달라진 항목 표 */
    var rows = [
      ["국민연금", y26.np, y27.np],
      ["건강보험", y26.hi, y27.hi],
      ["장기요양", y26.ltc, y27.ltc],
      ["고용보험", y26.ei, y27.ei],
      ["소득세·지방세", tax26m, tax27m],
      ["월 공제 합계", Math.round(y26.insMonthly + tax26m), Math.round(y27.insMonthly + tax27m)]
    ];
    var html = "";
    rows.forEach(function (r, i) {
      /* 마지막 합계 행은 실수령액 차이와 부호가 반대이므로 그 값으로 맞춘다 */
      var d = (i === rows.length - 1)
        ? Math.round(y26.netMonthly) - Math.round(y27.netMonthly)
        : r[2] - r[1];
      var s = signed(d);
      html += "<div class=\"res-row" + (i === rows.length - 1 ? " total" : "") + "\">" +
        "<span class=\"k\">" + r[0] + "</span>" +
        "<span class=\"v\">" +
          "<span style=\"color:#6b7280;font-weight:500\">" + won(r[1]) + " → </span>" +
          won(r[2]) + " <span class=\"" + s.cls + "\">(" + s.text + ")</span>" +
        "</span></div>";
    });
    out.deltaList.innerHTML = html;

    /* 2027년 4대보험 내역 */
    out.npMonthly.textContent = won(y27.np);
    out.hiMonthly.textContent = won(y27.hi);
    out.ltcMonthly.textContent = won(y27.ltc);
    out.eiMonthly.textContent = won(y27.ei);
    out.insMonthly.textContent = won(y27.insMonthly);
    out.baseMonthly.textContent = won(y27.taxableAnnual / 12);

    /* 연간 내역 */
    out.grossAnnual.textContent = won(y27.taxableAnnual);
    out.earnedDed.textContent = won(y27.earnedDed);
    out.personalDed.textContent = won(y27.personalDed);
    out.npDed.textContent = won(y27.npDed);
    out.healthDed.textContent = won(y27.healthDed);
    out.taxBase.textContent = won(y27.taxBase);
    out.taxRate.textContent = C.num(y27.rate * 100, 0) + "%";
    out.sae.textContent = won(y27.sae);
    out.earnedCredit.textContent = won(y27.earnedCredit);
    out.childCredit.textContent = won(y27.childCredit);
    out.determined.textContent = won(y27.determined);
    out.localAnnual.textContent = won(y27.localAnnual);
    out.netAnnual.textContent = won(y27.netAnnual);

    /* 안내 문구 */
    var notes = [];
    notes.push("2027년에는 4대보험이 월 " + C.num(Math.round(y27.insMonthly - y26.insMonthly)) +
      "원 늘고 소득세·지방세가 " + C.num(Math.round(tax26m - tax27m)) +
      "원 줄어, 월 실수령액은 " + C.num(Math.abs(netDiffMonth)) + "원 적습니다.");
    if (nonTaxMonthly > 0) {
      notes.push("월 비과세액 " + won(nonTaxMonthly) + "은 소득세와 4대보험료 부과 대상에서 뺐습니다. 식대 비과세 한도는 2027년에도 월 20만 원입니다.");
    }
    if (y27.npCapped) {
      notes.push("월급이 국민연금 기준소득월액 상한(659만 원)을 넘어 국민연금은 상한액 기준 329,500원으로 계산했습니다. 이 상한은 2026년 7월~2027년 6월 적용값입니다.");
    }
    if (eiRate > 0.0095) {
      notes.push("고용보험 실업급여 2.0%(근로자 1.0%)는 2027년 1월 1일 시행을 목표로 한 시행령 개정안(2026.9.22. 입법예고)입니다. 2026년 12월 16일 기준 공포 전이므로, 공포되지 않으면 이 항목이 월 " +
        C.num(Math.round(eiGap)) + "원 적게 빠집니다.");
    } else {
      notes.push("고용보험은 현행 법령(실업급여 1.8%·근로자 0.9%)이 유지된다고 보고 계산했습니다. 시행령이 공포되면 이 항목이 월 " +
        C.num(Math.round(eiGap)) + "원 더 빠집니다.");
    }
    if (kids > 0) {
      notes.push("자녀세액공제는 8세 이상 자녀 기준입니다. 8세 미만 자녀가 포함되면 실제 공제는 더 적습니다.");
    }
    notes.push("2027년 근로소득 간이세액표는 아직 발표 전이라, 회사가 매달 떼는 금액은 이 계산과 조금 다를 수 있습니다. 연금계좌·카드·월세 공제는 연말정산에서 반영됩니다.");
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
    eiBase.value = "2.0";
    syncMode();
  });

  C.$("#copyBtn").addEventListener("click", function () {
    C.copy(
      "2027년 월 실수령액 " + out.net2027.textContent +
      " (2026년 " + out.net2026.textContent +
      " / 월 차이 " + out.diffMonth.textContent +
      " / 4대보험 " + out.insMonthly.textContent +
      " / 소득세 " + won(Math.round(Engine.compute({
        annualGross: mode() === "year" ? C.parse(salary.value) : C.parse(salary.value) * 12,
        nonTaxMonthly: C.parse(nonTaxable.value),
        dependents: C.parse(dependents.value) || 1,
        children: C.parse(children.value) || 0,
        eiRate: C.parse(eiBase.value) / 200
      }, "2027").determined / 12)) + ")",
      this
    );
  });

  C.$("#shareBtn").addEventListener("click", function () {
    C.share(
      "2027 연봉 실수령액 계산 결과",
      "2027년 요율로 계산한 월 실수령액과 2026년 같은 조건의 금액을 비교해 보세요.",
      this
    );
  });

  C.onInput(form, render);
  syncMode();
})();
