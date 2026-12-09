/* 전월세 계약 안전점검 · 월세 세액공제 진단기 (2026-12-09) */
(function () {
  "use strict";

  var C = window.Calc;

  /* ---------- 입력 ---------- */
  var safeForm = C.$("#safeForm");
  var market = C.$("#market");
  var deposit = C.$("#deposit");
  var mortgage = C.$("#mortgage");
  var priorDeposit = C.$("#priorDeposit");
  var houseType = C.$("#houseType");
  var ownerMatch = C.$("#ownerMatch");
  var taxClear = C.$("#taxClear");
  var trust = C.$("#trust");
  var illegal = C.$("#illegal");
  var moveIn = C.$("#moveIn");
  var region = C.$("#region");

  var rentForm = C.$("#rentForm");
  var grossSalary = C.$("#grossSalary");
  var otherIncome = C.$("#otherIncome");
  var annualRent = C.$("#annualRent");
  var area = C.$("#area");
  var basePrice = C.$("#basePrice");
  var household = C.$("#household");
  var movedIn = C.$("#movedIn");
  var youth = C.$("#youth");

  [market, deposit, mortgage, priorDeposit, grossSalary, otherIncome, annualRent, basePrice]
    .forEach(C.bindMoney);

  var safeOut = {
    value: C.$("#safeValue"),
    sub: C.$("#safeSub"),
    bar: C.$("#safeBar"),
    ratio: C.$("#safeRatio"),
    depositRatio: C.$("#depositRatio"),
    mortgageRatio: C.$("#mortgageRatio"),
    seniorTotal: C.$("#seniorTotal"),
    coverLeft: C.$("#coverLeft"),
    hugLimit: C.$("#hugLimit"),
    hugCap: C.$("#hugCap"),
    hugSenior: C.$("#hugSenior"),
    hugVerdict: C.$("#hugVerdict"),
    list: C.$("#safeList"),
    note: C.$("#safeNote")
  };

  var rentOut = {
    value: C.$("#rentValue"),
    label: C.$("#rentLabel"),
    sub: C.$("#rentSub"),
    base2026: C.$("#rentBase2026"),
    rate: C.$("#rentRate"),
    credit2026: C.$("#credit2026"),
    refund2026: C.$("#refund2026"),
    base2027: C.$("#rentBase2027"),
    credit2027: C.$("#credit2027"),
    diff: C.$("#creditDiff"),
    list: C.$("#rentList"),
    note: C.$("#rentNote")
  };

  /* ---------- 기준값 (2026-12-09 확인) ---------- */
  var LIMIT_2026 = 10000000;      /* 2026년 귀속 월세 공제 한도 */
  var LIMIT_2027 = 14000000;      /* 2027-01-01 지급분부터 (국회 통과) */
  var HUG_DEPOSIT_LIMIT = { capital: 700000000, other: 500000000 };
  var HUG_LTV = 0.9;              /* 주택가격 × 90% */
  var HUG_SENIOR_CAP = 0.6;       /* 주택가액의 60% */

  function pctText(n) {
    return C.num(n * 100, 1) + "%";
  }

  /* =========================================================
     1) 월세 세액공제 계산 (순수 함수)
     ========================================================= */
  function calcCredit(d) {
    var reasons = [];
    var eligible = true;
    var rate2026 = 0.15;

    if (d.gross <= 55000000 && d.other <= 45000000) {
      rate2026 = 0.17;
    }

    if (d.gross > 80000000) {
      eligible = false;
      reasons.push({ level: "bad", text: "총급여 " + C.won(d.gross) + "으로 8,000만 원을 넘어 공제 대상이 아닙니다." });
    } else if (d.other > 70000000) {
      eligible = false;
      reasons.push({ level: "bad", text: "종합소득금액 " + C.won(d.other) + "으로 7,000만 원을 넘어 공제 대상이 아닙니다." });
    } else {
      reasons.push({ level: "ok", text: "총급여 " + C.won(d.gross) + ", 종합소득금액 " + C.won(d.other) + "으로 소득 요건을 충족합니다." });
    }

    var areaOk = d.area !== "over";
    var priceOk = d.basePrice > 0 && d.basePrice <= 400000000;
    if (!areaOk && d.basePrice === 0) {
      reasons.push({ level: "warn", text: "전용면적이 85㎡를 넘고 기준시가를 입력하지 않았습니다. 기준시가 4억 원 이하인지 확인해 주세요." });
      eligible = false;
    } else if (!areaOk && !priceOk) {
      eligible = false;
      reasons.push({ level: "bad", text: "전용면적이 85㎡를 넘고 기준시가도 4억 원을 넘어 대상 주택이 아닙니다." });
    } else if (priceOk) {
      reasons.push({ level: "ok", text: "기준시가 " + C.won(d.basePrice) + "으로 4억 원 이하 요건을 충족합니다." });
    } else {
      reasons.push({ level: "ok", text: "전용면적 기준(85㎡ 이하)을 충족합니다." });
    }

    if (d.household === "homeowner") {
      eligible = false;
      reasons.push({ level: "bad", text: "유주택 세대는 월세 세액공제 대상이 아닙니다. 12월 31일 기준 무주택 세대여야 합니다." });
    } else if (d.household === "member") {
      reasons.push({ level: "warn", text: "세대원으로 받으려면 세대주가 월세·주택자금 공제를 받지 않아야 합니다. 회사 연말정산에서 한 번 더 확인하세요." });
    } else {
      reasons.push({ level: "ok", text: "무주택 세대주 요건을 선택했습니다." });
    }

    if (!d.movedIn) {
      eligible = false;
      reasons.push({ level: "bad", text: "전입신고를 하지 않으면 계약서 주소와 등본 주소가 달라 공제를 받을 수 없습니다." });
    } else {
      reasons.push({ level: "ok", text: "전입신고를 마쳐 계약서 주소와 등본 주소가 같습니다." });
    }

    var rate2027 = d.youth ? 0.17 : rate2026;
    var base2026 = Math.min(d.rent, LIMIT_2026);
    var base2027 = Math.min(d.rent, LIMIT_2027);
    var credit2026 = eligible ? Math.floor(base2026 * rate2026) : 0;
    var credit2027 = eligible ? Math.floor(base2027 * rate2027) : 0;

    if (eligible && d.rent > LIMIT_2026) {
      reasons.push({ level: "warn", text: "2026년 월세 " + C.won(d.rent) + " 중 " + C.won(d.rent - LIMIT_2026) + "은 연 1,000만 원 한도를 넘어 공제에서 빠집니다." });
    }
    if (eligible && d.youth) {
      reasons.push({ level: "ok", text: "2027년부터 2029년에 낸 월세는 청년 17%가 적용됩니다(시행령에서 나이 확정 예정)." });
    }

    return {
      eligible: eligible,
      reasons: reasons,
      rate2026: rate2026,
      rate2027: rate2027,
      base2026: base2026,
      base2027: base2027,
      credit2026: credit2026,
      credit2027: credit2027,
      refund2026: Math.round(credit2026 * 1.1),
      refund2027: Math.round(credit2027 * 1.1),
      diff: credit2027 - credit2026
    };
  }

  /* =========================================================
     2) 계약 안전점검 (순수 함수)
     ========================================================= */
  function calcSafety(d) {
    if (!(d.market > 0)) return null;

    var senior = d.mortgage + d.prior;
    var ratio = (d.deposit + senior) / d.market;
    var depositRatio = d.deposit / d.market;
    var mortgageRatio = d.mortgage / d.market;
    var items = [];
    var score = 100;

    function add(level, text) { items.push({ level: level, text: text }); }
    function minus(points) { score -= points; }

    if (ratio > 1) {
      minus(55);
      add("bad", "보증금과 선순위 채권의 합이 시세를 넘습니다(" + pctText(ratio) + "). 경매로 넘어가면 보증금을 거의 회수할 수 없는 구조입니다.");
    } else if (ratio > 0.8) {
      minus(38);
      add("bad", "시세 대비 보증금과 선순위가 " + pctText(ratio) + "입니다. 80%를 넘어 보증금 회수 위험이 큰 구간입니다.");
    } else if (ratio > 0.7) {
      minus(18);
      add("warn", "시세 대비 " + pctText(ratio) + "로 80%에 가깝습니다. 집값이 조금만 내려도 순위가 흔들릴 수 있습니다.");
    } else if (ratio > 0.6) {
      minus(8);
      add("warn", "시세 대비 " + pctText(ratio) + "입니다. 여유가 40% 미만이라 근저당 추가 설정 여부를 잔금일에도 확인하세요.");
    } else {
      add("ok", "시세 대비 보증금과 선순위가 " + pctText(ratio) + "로, 담보 여유가 충분한 편입니다.");
    }

    /* HUG 숫자 요건 */
    var houseValue = d.market * HUG_LTV;
    var cap = houseValue - senior;
    var seniorCap = houseValue * HUG_SENIOR_CAP;
    var depositLimit = HUG_DEPOSIT_LIMIT[d.region] || HUG_DEPOSIT_LIMIT.other;
    var depositOk = d.deposit <= depositLimit;
    var capOk = d.deposit <= cap;
    var seniorOk = senior <= seniorCap;

    if (!depositOk) {
      minus(4);
      add("warn", "보증금 " + C.won(d.deposit) + "은 " + (d.region === "capital" ? "수도권 7억 원" : "그 외 지역 5억 원") + " 한도를 넘어 HUG 가입이 어렵습니다.");
    }
    if (!capOk) {
      minus(8);
      add("warn", "HUG 보증한도 " + C.won(cap) + "보다 보증금이 커서 보증보험 가입이 어렵습니다.");
    }
    if (!seniorOk) {
      minus(8);
      add("warn", "선순위 채권 " + C.won(senior) + "이 주택가액(시세 90%)의 60%인 " + C.won(seniorCap) + "를 넘습니다. 보증보험 심사에서 걸립니다.");
    }

    if (d.type === "dandok" && senior > houseValue * 0.8) {
      minus(6);
      add("warn", "단독·다가구는 다른 세입자 보증금까지 더해 주택가액의 80% 이내여야 합니다. 다른 세대 보증금을 반드시 확인하세요.");
    }

    /* 서류·권리 확인 */
    if (d.ownerMatch === "no") {
      minus(22);
      add("bad", "등기부 소유자와 임대인이 다릅니다. 대리인 계약이면 위임장과 인감증명서를 받고, 아니면 계약을 멈추세요.");
    } else if (d.ownerMatch === "unknown") {
      minus(6);
      add("warn", "등기부상 소유자가 임대인과 같은지 아직 확인하지 않았습니다.");
    }

    if (d.taxClear === "no") {
      minus(18);
      add("bad", "임대인에게 국세·지방세 체납이 있습니다. 체납 세금이 내 보증금보다 앞서 배당될 수 있습니다.");
    } else if (d.taxClear === "unknown") {
      minus(6);
      add("warn", "국세·지방세 완납 여부를 확인하지 않았습니다. 납세증명서를 요구하세요.");
    }

    if (d.trust === "yes") {
      minus(16);
      add("bad", "신탁등기가 된 집입니다. 신탁회사(수탁자)의 동의 없이 임대인과 계약하면 보증금 반환이 어려울 수 있습니다.");
    } else if (d.trust === "unknown") {
      minus(6);
      add("warn", "신탁등기 여부를 확인하지 않았습니다. 등기부 갑구에서 '신탁'을 찾아보세요.");
    }

    if (d.illegal === "yes") {
      minus(10);
      add("warn", "위반건축물로 등재된 집입니다. 전세보증금반환보증 가입이 막히고 이행강제금 위험이 있습니다.");
    } else if (d.illegal === "unknown") {
      minus(4);
      add("warn", "건축물대장에서 위반건축물 여부를 확인하지 않았습니다.");
    }

    if (d.moveIn === "later") {
      minus(18);
      add("bad", "전입신고를 며칠 뒤에 하면 그사이 들어온 근저당·가압류에 순위가 밀립니다. 잔금일 같은 날 처리하세요.");
    } else if (d.moveIn === "none") {
      minus(25);
      add("bad", "전입신고와 확정일자 계획이 없습니다. 대항력과 우선변제권을 모두 잃는 가장 흔한 경로입니다.");
    } else {
      add("ok", "잔금일 같은 날 전입신고와 확정일자를 처리하면 다음 날 0시부터 대항력이 생깁니다.");
    }

    if (capOk && depositOk && seniorOk && d.ownerMatch === "yes" && d.trust === "no" && d.illegal === "no") {
      add("ok", "HUG 숫자 요건과 등기·건축물 서류 요건을 모두 통과했습니다. 최종 심사에서 가입 여부가 정해집니다.");
    }

    score = Math.max(0, Math.min(100, Math.round(score)));
    var grade, gradeClass;
    if (score >= 85) { grade = "안전"; gradeClass = "ok"; }
    else if (score >= 70) { grade = "주의"; gradeClass = "warn"; }
    else if (score >= 55) { grade = "경계"; gradeClass = "warn"; }
    else { grade = "위험"; gradeClass = "bad"; }

    var order = { bad: 0, warn: 1, ok: 2 };
    items.sort(function (a, b) { return order[a.level] - order[b.level]; });

    return {
      score: score,
      grade: grade,
      gradeClass: gradeClass,
      ratio: ratio,
      depositRatio: depositRatio,
      mortgageRatio: mortgageRatio,
      senior: senior,
      coverLeft: d.market - d.deposit - senior,
      cap: cap,
      seniorCap: seniorCap,
      depositLimit: depositLimit,
      depositOk: depositOk,
      capOk: capOk,
      seniorOk: seniorOk,
      items: items
    };
  }

  /* =========================================================
     렌더링
     ========================================================= */
  function renderSafety() {
    var d = {
      type: houseType.value,
      market: C.parse(market.value),
      deposit: C.parse(deposit.value),
      mortgage: C.parse(mortgage.value),
      prior: C.parse(priorDeposit.value),
      ownerMatch: ownerMatch.value,
      taxClear: taxClear.value,
      trust: trust.value,
      illegal: illegal.value,
      moveIn: moveIn.value,
      region: region.value
    };
    var r = calcSafety(d);

    if (!r) {
      safeOut.value.textContent = "-";
      safeOut.value.className = "big-value";
      safeOut.sub.textContent = "매매시세를 입력하면 위험도를 계산합니다";
      safeOut.bar.style.width = "0%";
      ["ratio", "depositRatio", "mortgageRatio", "seniorTotal", "coverLeft", "hugLimit", "hugCap", "hugSenior", "hugVerdict"]
        .forEach(function (k) { safeOut[k].textContent = "-"; });
      safeOut.list.innerHTML = "";
      return;
    }

    safeOut.value.textContent = r.score + "점 / " + r.grade;
    safeOut.value.className = "big-value" + (r.gradeClass === "bad" ? " negative" : "");
    safeOut.sub.textContent = "시세 대비 담보 비율 " + pctText(r.ratio) + " / 경매 시 남는 금액 " + C.won(r.coverLeft);
    safeOut.bar.style.width = Math.min(100, r.ratio * 100) + "%";
    safeOut.bar.className = r.gradeClass;

    safeOut.ratio.textContent = pctText(r.ratio);
    safeOut.depositRatio.textContent = pctText(r.depositRatio);
    safeOut.mortgageRatio.textContent = pctText(r.mortgageRatio);
    safeOut.seniorTotal.textContent = C.won(r.senior);
    safeOut.coverLeft.textContent = C.won(r.coverLeft);

    safeOut.hugLimit.textContent = C.won(r.depositLimit);
    safeOut.hugCap.textContent = C.won(r.cap);
    safeOut.hugSenior.textContent = C.won(r.seniorCap);

    var hugOk = r.depositOk && r.capOk && r.seniorOk;
    safeOut.hugVerdict.textContent = hugOk ? "숫자 요건 충족" : "한도 초과";
    safeOut.hugVerdict.className = "v " + (hugOk ? "ok" : "bad");

    var html = "";
    r.items.forEach(function (it) {
      var mark = it.level === "bad" ? "⛔" : it.level === "warn" ? "⚠️" : "✅";
      html += "<li class=\"" + it.level + "\"><span aria-hidden=\"true\">" + mark + "</span> " + it.text + "</li>";
    });
    safeOut.list.innerHTML = html;
  }

  function renderRent() {
    var d = {
      gross: C.parse(grossSalary.value),
      other: C.parse(otherIncome.value),
      rent: C.parse(annualRent.value),
      area: area.value,
      basePrice: C.parse(basePrice.value),
      household: household.value,
      movedIn: movedIn.value === "yes",
      youth: youth.checked
    };
    var r = calcCredit(d);

    rentOut.label.textContent = r.eligible ? "2026년 귀속 예상 공제액" : "2026년 귀속 공제액";
    rentOut.value.textContent = C.won(r.credit2026);
    rentOut.value.className = "big-value" + (r.eligible ? "" : " negative");
    rentOut.sub.textContent = r.eligible
      ? "2027년에는 " + C.won(r.credit2027) + " (" + (r.diff >= 0 ? "+" : "") + C.won(r.diff) + ")"
      : "입력한 조건에서는 공제 대상이 아닙니다";

    rentOut.base2026.textContent = C.won(r.base2026);
    rentOut.rate.textContent = Math.round(r.rate2026 * 100) + "%";
    rentOut.credit2026.textContent = C.won(r.credit2026);
    rentOut.refund2026.textContent = C.won(r.refund2026);
    rentOut.base2027.textContent = C.won(r.base2027);
    rentOut.credit2027.textContent = C.won(r.credit2027);
    rentOut.diff.textContent = (r.diff >= 0 ? "+" : "") + C.won(r.diff);

    var html = "";
    r.reasons.forEach(function (it) {
      var mark = it.level === "bad" ? "⛔" : it.level === "warn" ? "⚠️" : "✅";
      html += "<li class=\"" + it.level + "\"><span aria-hidden=\"true\">" + mark + "</span> " + it.text + "</li>";
    });
    rentOut.list.innerHTML = html;

    if (r.eligible) {
      rentOut.note.hidden = false;
      rentOut.note.className = "note";
      rentOut.note.innerHTML = "공제액은 세금에서 직접 빼는 금액입니다. 실제 환급액은 산출세액에서 다른 세액공제를 뺀 뒤 남은 세금과 기납부세액에 따라 달라지므로, <a href=\"/yearend.html\">연말정산 환급액 계산기</a>에서 함께 확인하세요.";
    } else {
      rentOut.note.hidden = false;
      rentOut.note.className = "note warn";
      rentOut.note.textContent = "위 조건을 하나라도 채우지 못하면 월세 세액공제는 0원입니다. 12월 31일 기준 무주택, 계약서 주소 전입신고, 85㎡ 이하 또는 기준시가 4억 원 이하를 먼저 확인하세요.";
    }
  }

  /* ---------- 이벤트 ---------- */
  safeForm.addEventListener("submit", function (e) {
    e.preventDefault();
    renderSafety();
    C.scrollToResult(C.$("#safeCard"));
  });
  rentForm.addEventListener("submit", function (e) {
    e.preventDefault();
    renderRent();
    C.scrollToResult(C.$("#rentCard"));
  });

  C.$("#safeReset").addEventListener("click", function () {
    market.value = "300,000,000";
    deposit.value = "200,000,000";
    mortgage.value = "60,000,000";
    priorDeposit.value = "0";
    houseType.value = "apt";
    ownerMatch.value = "yes";
    taxClear.value = "unknown";
    trust.value = "no";
    illegal.value = "no";
    moveIn.value = "same";
    region.value = "capital";
    renderSafety();
  });

  C.$("#rentReset").addEventListener("click", function () {
    grossSalary.value = "48,000,000";
    otherIncome.value = "0";
    annualRent.value = "6,000,000";
    area.value = "85";
    basePrice.value = "0";
    household.value = "owner";
    movedIn.value = "yes";
    youth.checked = false;
    renderRent();
  });

  C.$("#safeShare").addEventListener("click", function () {
    var text = "보증금을 걸기 전에 근저당 비율과 HUG 한도를 확인해 보세요.";
    C.share("전월세 계약 안전점검 결과", text, this);
  });
  C.$("#rentShare").addEventListener("click", function () {
    var text = "2026년 월세 세액공제와 2027년 1,400만 원 한도 예상액을 계산해 보세요.";
    C.share("월세 세액공제 진단 결과", text, this);
  });

  C.onInput(safeForm, renderSafety);
  C.onInput(rentForm, renderRent);
  renderSafety();
  renderRent();

  /* 검산용 노출 */
  window.RentCheck = {
    credit: calcCredit,
    safety: calcSafety,
    LIMIT_2026: LIMIT_2026,
    LIMIT_2027: LIMIT_2027
  };
})();
