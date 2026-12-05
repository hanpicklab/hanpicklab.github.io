/* 대출 이자 및 월 상환액 계산기 */
(function () {
  "use strict";

  var C = window.Calc;

  var form = C.$("#loanForm");
  var principal = C.$("#principal");
  var rate = C.$("#rate");
  var years = C.$("#years");
  var grace = C.$("#grace");
  var feeInput = C.$("#feeAmount");

  var out = {
    bigLabel: C.$("#bigLabel"),
    monthlyPay: C.$("#monthlyPay"),
    monthlySub: C.$("#monthlySub"),
    totalPay: C.$("#totalPay"),
    totalInterest: C.$("#totalInterest"),
    interestRatio: C.$("#interestRatio"),
    months: C.$("#months"),
    firstInterest: C.$("#firstInterest"),
    methodNote: C.$("#methodNote"),
    scheduleBody: C.$("#scheduleBody"),
    compareBody: C.$("#compareBody")
  };

  [principal, grace, feeInput].forEach(C.bindMoney);
  C.bindDecimal(rate);
  C.bindDecimal(years);

  function method() {
    var checked = document.querySelector('input[name="method"]:checked');
    return checked ? checked.value : "equal";
  }

  /* 상환 스케줄 계산 */
  function schedule(P, annualRate, n, graceMonths, type) {
    var r = annualRate / 100 / 12;
    var rows = [];
    var balance = P;
    var totalInterest = 0;
    var totalPayment = 0;
    var g = Math.min(Math.max(graceMonths, 0), n);
    var amortMonths = n - g;
    var i;

    if (P <= 0 || n <= 0) {
      return { rows: [], totalInterest: 0, totalPayment: 0, first: 0, last: 0 };
    }

    /* 거치기간: 이자만 납부 */
    if (g > 0) {
      for (i = 1; i <= g; i++) {
        var gi = balance * r;
        rows.push({ no: i, payment: gi, principal: 0, interest: gi, balance: balance, grace: true });
        totalInterest += gi;
        totalPayment += gi;
      }
    }

    if (type === "equal") {
      var pay;
      if (r === 0) {
        pay = balance / amortMonths;
      } else {
        pay = (balance * r) / (1 - Math.pow(1 + r, -amortMonths));
      }
      for (i = 1; i <= amortMonths; i++) {
        var interest = balance * r;
        var princ = i === amortMonths ? balance : pay - interest;
        if (i === amortMonths) {
          princ = balance;
        }
        var payment = princ + interest;
        balance = Math.max(0, balance - princ);
        rows.push({ no: g + i, payment: payment, principal: princ, interest: interest, balance: balance });
        totalInterest += interest;
        totalPayment += payment;
      }
    } else if (type === "principal") {
      var base = balance / amortMonths;
      for (i = 1; i <= amortMonths; i++) {
        var it = balance * r;
        var pr = i === amortMonths ? balance : base;
        var pm = pr + it;
        balance = Math.max(0, balance - pr);
        rows.push({ no: g + i, payment: pm, principal: pr, interest: it, balance: balance });
        totalInterest += it;
        totalPayment += pm;
      }
    } else {
      /* 만기일시 */
      for (i = 1; i <= amortMonths; i++) {
        var in2 = balance * r;
        var pr2 = i === amortMonths ? balance : 0;
        var pm2 = in2 + pr2;
        balance = Math.max(0, balance - pr2);
        rows.push({ no: g + i, payment: pm2, principal: pr2, interest: in2, balance: balance });
        totalInterest += in2;
        totalPayment += pm2;
      }
    }

    return {
      rows: rows,
      totalInterest: totalInterest,
      totalPayment: totalPayment,
      first: rows.length ? rows[0].payment : 0,
      last: rows.length ? rows[rows.length - 1].payment : 0
    };
  }

  function labelFor(type) {
    if (type === "principal") return "원금균등";
    if (type === "bullet") return "만기일시";
    return "원리금균등";
  }

  function render() {
    var P = C.parse(principal.value);
    var annual = C.parse(rate.value);
    var y = C.parse(years.value);
    var n = Math.round(y * 12);
    var g = Math.round(C.parse(grace.value));
    var type = method();
    var fee = C.parse(feeInput.value);

    var res = schedule(P, annual, n, g, type);

    if (!P || !n) {
      out.monthlyPay.textContent = "0원";
      out.monthlySub.textContent = "대출금액과 기간을 입력해 주세요.";
      out.totalPay.textContent = "-";
      out.totalInterest.textContent = "-";
      out.interestRatio.textContent = "-";
      out.months.textContent = "-";
      out.firstInterest.textContent = "-";
      out.compareBody.innerHTML = '<tr><td colspan="5" class="center text-sub">대출금액과 기간을 입력해 주세요.</td></tr>';
      out.scheduleBody.innerHTML = "";
      return;
    }

    if (type === "equal") {
      out.bigLabel.textContent = "매달 내는 돈";
      out.monthlyPay.textContent = C.won(res.first);
      out.monthlySub.textContent = "원리금균등 " + C.num(n) + "회, 매달 같은 금액";
    } else if (type === "principal") {
      out.bigLabel.textContent = "첫 달 납입금";
      out.monthlyPay.textContent = C.won(res.first);
      out.monthlySub.textContent = "마지막 달 " + C.won(res.last) + ", 매달 " + C.won((res.first - res.last) / Math.max(1, n - 1)) + "씩 줄어듭니다";
    } else {
      out.bigLabel.textContent = "매달 내는 이자";
      out.monthlyPay.textContent = C.won(res.first);
      out.monthlySub.textContent = "만기(" + C.num(n) + "회차)에 원금 " + C.won(P) + "을 함께 갚습니다";
    }

    out.totalPay.textContent = C.won(res.totalPayment + fee);
    out.totalInterest.textContent = C.won(res.totalInterest);
    out.interestRatio.textContent = P > 0 ? C.pct((res.totalInterest / P) * 100) : "-";
    out.months.textContent = C.num(res.rows.length) + "회";
    out.firstInterest.textContent = C.won(res.rows.length ? res.rows[0].interest : 0);

    var notes = [];
    if (annual === 0) {
      notes.push("금리가 0%로 입력되어 이자가 없는 조건입니다.");
    }
    if (g > 0) {
      notes.push("거치기간 " + C.num(Math.min(g, n)) + "개월 동안은 이자만 냅니다. 원금 상환은 그 이후에 시작됩니다.");
    }
    if (g >= n) {
      notes.push("거치기간이 전체 기간보다 길거나 같습니다. 거치기간을 다시 확인해 주세요.");
    }
    if (fee > 0) {
      notes.push("취급 수수료 " + C.won(fee) + "는 총 상환액에 더해 표시했습니다. 이자에는 포함되지 않습니다.");
    }
    if (notes.length) {
      out.methodNote.hidden = false;
      out.methodNote.textContent = notes.join(" ");
      out.methodNote.className = "note warn";
    } else {
      out.methodNote.hidden = true;
    }

    /* 스케줄 */
    var html = "";
    var list = res.rows;
    for (var i = 0; i < list.length; i++) {
      var row = list[i];
      var cls = row.grace ? ' style="color:#666e7a"' : "";
      html += "<tr" + cls + ">";
      html += "<td>" + row.no + "회" + (row.grace ? " (거치)" : "") + "</td>";
      html += "<td>" + C.num(Math.round(row.payment)) + "</td>";
      html += "<td>" + C.num(Math.round(row.principal)) + "</td>";
      html += "<td>" + C.num(Math.round(row.interest)) + "</td>";
      html += "<td>" + C.num(Math.round(row.balance)) + "</td>";
      html += "</tr>";
    }
    out.scheduleBody.innerHTML = html;

    /* 비교 표 */
    var types = ["equal", "principal", "bullet"];
    var cmp = "";
    types.forEach(function (t) {
      var s = schedule(P, annual, n, g, t);
      var isCurrent = t === type;
      cmp += "<tr" + (isCurrent ? ' style="background:#eef3ff;font-weight:700"' : "") + ">";
      cmp += "<td>" + labelFor(t) + (isCurrent ? " (선택)" : "") + "</td>";
      cmp += "<td>" + C.num(Math.round(s.first)) + "</td>";
      cmp += "<td>" + C.num(Math.round(s.last)) + "</td>";
      cmp += "<td>" + C.num(Math.round(s.totalInterest)) + "</td>";
      cmp += "<td>" + C.num(Math.round(s.totalPayment)) + "</td>";
      cmp += "</tr>";
    });
    out.compareBody.innerHTML = cmp;
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    render();
    C.scrollToResult(C.$("#resultCard"));
  });

  C.$("#resetBtn").addEventListener("click", function () {
    principal.value = "300,000,000";
    rate.value = "4.5";
    years.value = "30";
    grace.value = "0";
    feeInput.value = "0";
    document.querySelector('input[name="method"][value="equal"]').checked = true;
    render();
  });

  C.$("#copyBtn").addEventListener("click", function () {
    var P = C.parse(principal.value);
    var annual = C.parse(rate.value);
    var n = Math.round(C.parse(years.value) * 12);
    var g = Math.round(C.parse(grace.value));
    var type = method();
    var res = schedule(P, annual, n, g, type);
    var text =
      "대출 " + C.won(P) + ", 연 " + annual + "%, " + C.num(n) + "개월, " + labelFor(type) +
      " / 월 " + C.won(res.first) + " / 총 이자 " + C.won(res.totalInterest) +
      " / 총 상환 " + C.won(res.totalPayment);
    C.copy(text, this);
  });

  C.$("#shareBtn").addEventListener("click", function () {
    C.share("대출 이자 계산 결과", "대출금액과 금리를 넣고 월 상환액을 계산해 보세요.", this);
  });

  C.onInput(form, render);
  render();
})();
