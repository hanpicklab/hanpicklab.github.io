/* 판매 마진 및 부가세 계산기 */
(function () {
  "use strict";

  var C = window.Calc;

  var form = C.$("#marginForm");
  var salePrice = C.$("#salePrice");
  var costPrice = C.$("#costPrice");
  var shipCost = C.$("#shipCost");
  var feeRate = C.$("#feeRate");
  var etcCost = C.$("#etcCost");
  var monthQty = C.$("#monthQty");
  var buField = C.$("#buField");
  var buRate = C.$("#buRate");

  var out = {
    netProfit: C.$("#netProfit"),
    marginRate: C.$("#marginRate"),
    supplyPrice: C.$("#supplyPrice"),
    salesVat: C.$("#salesVat"),
    purchaseVat: C.$("#purchaseVat"),
    creditLabel: C.$("#creditLabel"),
    feeAmount: C.$("#feeAmount"),
    costSum: C.$("#costSum"),
    etcAmount: C.$("#etcAmount"),
    vatPay: C.$("#vatPay"),
    monthSales: C.$("#monthSales"),
    monthProfit: C.$("#monthProfit"),
    monthVat: C.$("#monthVat"),
    breakevenNote: C.$("#breakevenNote"),
    warnBox: C.$("#warnBox")
  };

  [salePrice, costPrice, shipCost, etcCost, monthQty].forEach(C.bindMoney);
  C.bindDecimal(feeRate);

  function taxType() {
    var checked = document.querySelector('input[name="taxType"]:checked');
    return checked ? checked.value : "general";
  }

  /* 주어진 판매가에서 순수익을 구하는 핵심 함수 */
  function evaluate(price) {
    var cost = C.parse(costPrice.value);
    var ship = C.parse(shipCost.value);
    var rate = C.parse(feeRate.value) / 100;
    var etc = C.parse(etcCost.value);
    var type = taxType();
    var bu = C.parse(buRate.value) / 100;

    var fee = price * rate;
    var salesVat = 0;
    var purchaseVat = 0;
    var vatPay = 0;

    if (type === "general") {
      salesVat = price / 11;
      purchaseVat = (cost + ship + fee) / 11;
      vatPay = salesVat - purchaseVat;
    } else if (type === "simple") {
      salesVat = price * bu * 0.1;
      purchaseVat = (cost + ship + fee) * 0.005;
      vatPay = Math.max(0, salesVat - purchaseVat);
    }

    var net = price - cost - ship - fee - etc - vatPay;

    return {
      price: price,
      cost: cost,
      ship: ship,
      fee: fee,
      etc: etc,
      salesVat: salesVat,
      purchaseVat: purchaseVat,
      vatPay: vatPay,
      net: net,
      supply: type === "general" ? price / 1.1 : price
    };
  }

  /* 손익분기 판매가 (이분법) */
  function breakevenPrice() {
    var cost = C.parse(costPrice.value);
    var ship = C.parse(shipCost.value);
    var etc = C.parse(etcCost.value);
    var lo = 0;
    var hi = Math.max((cost + ship + etc) * 6, 10000);
    if (evaluate(hi).net <= 0) return null;
    for (var i = 0; i < 60; i++) {
      var mid = (lo + hi) / 2;
      if (evaluate(mid).net > 0) hi = mid;
      else lo = mid;
    }
    return Math.ceil(hi);
  }

  function render() {
    var type = taxType();
    buField.hidden = type !== "simple";

    var r = evaluate(C.parse(salePrice.value));
    var qty = Math.max(1, Math.round(C.parse(monthQty.value)) || 1);

    var negative = r.net < 0;
    out.netProfit.textContent = (negative ? "-" : "") + C.won(Math.abs(r.net));
    out.netProfit.className = "big-value" + (negative ? " negative" : "");

    var marginPct = r.price > 0 ? (r.net / r.price) * 100 : 0;
    out.marginRate.textContent = "마진율 " + C.pct(marginPct) + " (판매가 대비)";
    out.marginRate.className = "big-sub" + (negative ? " text-sub" : "");

    out.supplyPrice.textContent = C.won(r.supply);
    out.salesVat.textContent = C.won(r.salesVat);

    if (type === "general") {
      out.creditLabel.textContent = "매입세액 공제";
      out.purchaseVat.textContent = C.won(r.purchaseVat);
    } else if (type === "simple") {
      out.creditLabel.textContent = "매입 공제 (0.5%)";
      out.purchaseVat.textContent = C.won(r.purchaseVat);
    } else {
      out.creditLabel.textContent = "매입세액 공제";
      out.purchaseVat.textContent = "해당 없음";
    }

    out.feeAmount.textContent = C.won(r.fee);
    out.costSum.textContent = C.won(r.cost + r.ship);
    out.etcAmount.textContent = C.won(r.etc);
    out.vatPay.textContent = r.vatPay < 0 ? C.won(r.vatPay) + " (환급)" : C.won(r.vatPay);

    out.monthSales.textContent = C.won(r.price * qty);
    out.monthProfit.textContent = C.won(r.net * qty);
    out.monthProfit.className = "v" + (r.net < 0 ? " bad" : "");
    out.monthVat.textContent = C.won(r.vatPay * qty);

    var be = breakevenPrice();
    if (r.price <= 0) {
      out.breakevenNote.textContent = "판매가를 입력하면 손익분기 판매가와 조언을 보여 드립니다.";
      out.breakevenNote.className = "note";
    } else if (be === null) {
      out.breakevenNote.textContent = "현재 원가와 비용 구조에서는 어느 가격으로 팔아도 순수익이 나지 않습니다. 매입원가나 수수료율을 다시 확인해 주세요.";
      out.breakevenNote.className = "note bad";
    } else {
      out.breakevenNote.innerHTML =
        "이 조건에서 손해를 보지 않는 <strong>손익분기 판매가</strong>는 <strong>" +
        C.won(be) + "</strong>입니다. 판매가를 이 금액보다 높게 잡으면 순수익이 남습니다.";
      out.breakevenNote.className = "note";
    }

    var messages = [];
    if (negative) {
      messages.push("지금 조건에서는 1건 팔 때마다 " + C.won(Math.abs(r.net)) + "씩 손해입니다. 판매가를 올리거나 원가, 수수료율을 다시 확인하세요.");
    }
    if (type === "simple") {
      var yearSales = r.price * qty * 12;
      if (yearSales < 48000000) {
        messages.push("월 " + C.num(qty) + "개 판매 기준 연 매출은 약 " + C.won(yearSales) + "으로, 4,800만원 미만이면 부가세 납부의무가 면제될 수 있습니다. 다만 신고는 해야 합니다.");
      }
    }
    if (type === "general" && r.vatPay < 0) {
      messages.push("매입세액이 매출세액보다 커서 이번 기간에는 부가세를 돌려받는 구조입니다. 다만 다른 매출과 합산해 신고해야 실제 환급액이 정해집니다.");
    }
    if (messages.length) {
      out.warnBox.hidden = false;
      out.warnBox.className = "note " + (negative ? "bad" : "warn");
      out.warnBox.innerHTML = messages.join(" ");
    } else {
      out.warnBox.hidden = true;
      out.warnBox.textContent = "";
    }
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    render();
    C.scrollToResult(C.$("#resultCard"));
  });

  C.$("#resetBtn").addEventListener("click", function () {
    salePrice.value = "29,900";
    costPrice.value = "12,000";
    shipCost.value = "3,000";
    feeRate.value = "11";
    etcCost.value = "0";
    monthQty.value = "100";
    document.querySelector('input[name="taxType"][value="general"]').checked = true;
    buRate.value = "15";
    render();
  });

  C.$("#copyBtn").addEventListener("click", function () {
    var r = evaluate(C.parse(salePrice.value));
    var text =
      "판매가 " + C.won(r.price) + " / 원가 " + C.won(r.cost) +
      " / 수수료 " + C.won(r.fee) + " / 부가세 " + C.won(r.vatPay) +
      " / 순수익 " + C.won(r.net) + " (마진율 " + C.pct(r.price > 0 ? (r.net / r.price) * 100 : 0) + ")";
    C.copy(text, this);
  });

  C.$("#shareBtn").addEventListener("click", function () {
    C.share("판매 마진 계산 결과", "판매가와 원가를 넣고 순수익을 계산해 보세요.", this);
  });

  C.onInput(form, render);
  window.addEventListener("resize", render);
  render();
})();
