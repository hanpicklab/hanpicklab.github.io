/* 일상 스마트 계산기 공통 스크립트 */
(function () {
  "use strict";

  var H = {};

  /* 숫자 서식 */
  H.num = function (n, digits) {
    if (n === null || n === undefined || isNaN(n)) return "-";
    var d = typeof digits === "number" ? digits : 0;
    return Number(n).toLocaleString("ko-KR", {
      minimumFractionDigits: d,
      maximumFractionDigits: d
    });
  };

  H.won = function (n) {
    if (n === null || n === undefined || isNaN(n)) return "-";
    return H.num(Math.round(n)) + "원";
  };

  H.pct = function (n, digits) {
    var d = typeof digits === "number" ? digits : 1;
    return H.num(n, d) + "%";
  };

  /* 금액 문자열 -> 숫자 */
  H.parse = function (value) {
    if (typeof value === "number") return value;
    if (!value) return 0;
    var cleaned = String(value).replace(/[^0-9.\-]/g, "");
    var n = parseFloat(cleaned);
    return isNaN(n) ? 0 : n;
  };

  H.clamp = function (n, min, max) {
    return Math.min(Math.max(n, min), max);
  };

  /* 원 단위 콤마 입력 */
  H.bindMoney = function (input) {
    if (!input) return;
    var apply = function () {
      var raw = String(input.value).replace(/[^0-9]/g, "");
      if (raw === "") {
        input.value = "";
        return;
      }
      raw = raw.replace(/^0+(?=\d)/, "");
      input.value = Number(raw).toLocaleString("ko-KR");
    };
    input.addEventListener("input", apply);
    input.addEventListener("blur", apply);
    if (input.value && /[0-9]/.test(input.value)) apply();
  };

  /* 숫자(소수 허용) 입력 */
  H.bindDecimal = function (input) {
    if (!input) return;
    input.addEventListener("input", function () {
      var v = input.value.replace(/[^0-9.]/g, "");
      var parts = v.split(".");
      if (parts.length > 2) v = parts[0] + "." + parts.slice(1).join("");
      input.value = v;
    });
  };

  H.set = function (el, value, className) {
    if (!el) return;
    el.textContent = value;
    if (className) {
      el.className = className;
    }
  };

  /* 천 단위 구분 + 호버 접근성 */
  H.$ = function (sel, root) {
    return (root || document).querySelector(sel);
  };
  H.$$ = function (sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  };

  /* 표 렌더링 */
  H.renderTable = function (tbody, rows) {
    if (!tbody) return;
    var html = "";
    rows.forEach(function (r) {
      html += "<tr>";
      r.forEach(function (cell, i) {
        html += "<td>" + (i === 0 ? cell : cell) + "</td>";
      });
      html += "</tr>";
    });
    tbody.innerHTML = html;
  };

  /* 스크롤 이동 (결과 카드로)
     모바일(폭 900px 이하)에서 계산을 누른 직후 결과 카드가 화면 밖에 있으면
     부드럽게 끌어올린다. 이미 보이면 건드리지 않는다. */
  H.scrollToResult = function (el) {
    if (!el) return;
    var isMobile = window.matchMedia
      ? window.matchMedia("(max-width: 900px)").matches
      : window.innerWidth <= 900;
    if (!isMobile) return;

    /* 모바일 키보드가 올라와 있으면 내려서 화면 높이를 확보 */
    var active = document.activeElement;
    if (active && active !== document.body && active.tagName !== "BUTTON" &&
        typeof active.blur === "function") {
      active.blur();
    }

    var move = function () {
      window.setTimeout(function () {
        var vh = window.innerHeight || document.documentElement.clientHeight || 0;
        var top = el.getBoundingClientRect().top;
        /* 카드 첫 부분이 헤더 아래 적당한 자리에 이미 있으면 그대로 둔다 */
        if (top >= 56 && top <= vh * 0.45) return;
        if (top < 56) {
          el.scrollIntoView({ behavior: "smooth", block: "nearest" });
        } else {
          /* 화면 아래나 절반보다 낮게 걸쳐 있으면 카드 머리부터 보여 준다 */
          el.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }, 90);
    };

    if (window.requestAnimationFrame) {
      window.requestAnimationFrame(move);
    } else {
      move();
    }
  };

  /* 클립보드 복사 */
  H.copy = function (text, btn, label) {
    var done = function () {
      if (!btn) return;
      var original = label || btn.textContent;
      btn.textContent = "복사했어요";
      setTimeout(function () { btn.textContent = original; }, 1600);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { fallback(); });
    } else {
      fallback();
    }
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); } catch (e) {}
      document.body.removeChild(ta);
      done();
    }
  };

  /* 링크 공유 */
  H.share = function (title, text, btn) {
    var url = window.location.href;
    if (navigator.share) {
      navigator.share({ title: title, text: text, url: url }).catch(function () {});
      return;
    }
    H.copy(url, btn);
  };

  /* 날짜 유틸 */
  H.daysBetween = function (a, b) {
    var A = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
    var B = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
    return Math.round((B - A) / 86400000);
  };

  H.parseDate = function (str) {
    if (!str) return null;
    var m = String(str).match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!m) return null;
    var d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    if (isNaN(d.getTime())) return null;
    return d;
  };

  H.fmtDate = function (d) {
    var mm = String(d.getMonth() + 1).padStart(2, "0");
    var dd = String(d.getDate()).padStart(2, "0");
    return d.getFullYear() + ". " + mm + ". " + dd + ".";
  };

  /* 근속 기간 표기 */
  H.fmtPeriod = function (days) {
    if (days <= 0) return "0일";
    var years = Math.floor(days / 365);
    var rest = days % 365;
    var months = Math.floor(rest / 30);
    var d = rest % 30;
    var out = [];
    if (years) out.push(years + "년");
    if (months) out.push(months + "개월");
    if (d) out.push(d + "일");
    return out.length ? out.join(" ") : "0일";
  };

  /* 숫자 입력 디바운스 */
  H.onInput = function (root, handler) {
    if (!root) return;
    var timer = null;
    var run = function () {
      clearTimeout(timer);
      timer = setTimeout(handler, 60);
    };
    root.addEventListener("input", run);
    root.addEventListener("change", run);
    handler();
  };

  /* =========================================================
     결과지 인쇄·PDF 저장 / 이모지 결과 카드 (2026-12-09)
     모든 계산기 결과 카드에 공통으로 붙는다.
     ========================================================= */

  function elText(el) {
    return el ? String(el.textContent || "").replace(/\s+/g, " ").trim() : "";
  }

  H.cardTitle = function (card) {
    var own = card && card.getAttribute ? String(card.getAttribute("data-title") || "").trim() : "";
    if (own) return own;
    var h1 = document.querySelector("main h1") || document.querySelector("h1");
    var t = elText(h1) || document.title || "계산 결과";
    return t.split("|")[0].trim();
  };

  H.cardReady = function (card) {
    var v = elText(card.querySelector(".big-value"));
    return !!v && v !== "-";
  };

  /* 카톡·스레드·인스타 스토리에 붙여넣는 이모지 결과 카드 */
  H.buildEmojiCard = function (card) {
    var label = elText(card.querySelector(".big-label"));
    var value = elText(card.querySelector(".big-value"));
    var sub = elText(card.querySelector(".big-sub"));
    var rows = [];
    var list = H.$$(".res-row", card);
    for (var i = 0; i < list.length && rows.length < 5; i++) {
      var k = elText(list[i].querySelector(".k, dt"));
      var v = elText(list[i].querySelector(".v, dd"));
      if (!k || !v || v === "-") continue;
      rows.push(k + " : " + v);
    }

    var lines = ["🧮 " + H.cardTitle(card)];
    lines.push("━━━━━━━━━━━━");
    if (label) lines.push("💡 " + label);
    lines.push("👉 " + value);
    if (sub) lines.push("   " + sub);
    if (rows.length) {
      lines.push("");
      rows.forEach(function (r) { lines.push("• " + r); });
    }
    lines.push("");
    lines.push("🔗 " + window.location.origin + window.location.pathname);
    return lines.join("\n");
  };

  /* 결과 카드만 골라 인쇄·PDF 저장 */
  H.printCard = function (card) {
    if (!card) return;
    var old = document.getElementById("printSheet");
    if (old) old.parentNode.removeChild(old);

    var sheet = document.createElement("div");
    sheet.id = "printSheet";
    sheet.className = "print-sheet";

    var head = document.createElement("div");
    head.className = "print-head";
    var brand = document.createElement("div");
    brand.className = "print-brand";
    brand.textContent = "일상 스마트 계산기 · 한픽랩";
    var h = document.createElement("h1");
    h.textContent = H.cardTitle(card);
    var meta = document.createElement("p");
    meta.className = "print-meta";
    var d = new Date();
    meta.textContent = "출력일 " + d.getFullYear() + ". " +
      String(d.getMonth() + 1).padStart(2, "0") + ". " +
      String(d.getDate()).padStart(2, "0") + ".  |  " +
      window.location.origin + window.location.pathname;
    head.appendChild(brand);
    head.appendChild(h);
    head.appendChild(meta);

    var clone = card.cloneNode(true);
    H.$$(".result-actions, .result-tools, button, .no-print", clone).forEach(function (n) {
      n.parentNode.removeChild(n);
    });
    H.$$("[id]", clone).forEach(function (n) { n.removeAttribute("id"); });
    clone.className = "result-card print-card";

    var foot = document.createElement("p");
    foot.className = "print-foot";
    foot.textContent = "입력한 값으로 계산한 참고용 결과입니다. 실제 금액은 개인 상황과 해당 기관의 기준에 따라 달라질 수 있습니다.";

    sheet.appendChild(head);
    sheet.appendChild(clone);
    sheet.appendChild(foot);
    document.body.appendChild(sheet);
    document.body.classList.add("print-sheet-open");

    var finished = false;
    var cleanup = function () {
      if (finished) return;
      finished = true;
      document.body.classList.remove("print-sheet-open");
      window.removeEventListener("afterprint", cleanup);
      if (sheet.parentNode) sheet.parentNode.removeChild(sheet);
    };
    window.addEventListener("afterprint", cleanup);

    window.setTimeout(function () {
      try { window.print(); } catch (e) {}
    }, 60);
    /* 인쇄 창을 닫지 않고 돌아온 브라우저를 위한 안전 정리 */
    window.setTimeout(function () {
      if (document.body.classList.contains("print-sheet-open")) cleanup();
    }, 60000);
  };

  /* 결과 카드에 인쇄·복사 도구를 붙인다 */
  H.attachResultTools = function (card) {
    if (!card || card.querySelector(".result-tools")) return;
    var tools = document.createElement("div");
    tools.className = "result-tools";

    var printBtn = document.createElement("button");
    printBtn.type = "button";
    printBtn.className = "btn btn-sm";
    printBtn.textContent = "결과지 인쇄·PDF 저장";
    printBtn.addEventListener("click", function () { H.printCard(card); });

    var copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "btn btn-sm";
    copyBtn.textContent = "이모지 카드 복사";
    copyBtn.title = "카톡·스레드에 붙여넣기 좋은 결과 카드";
    copyBtn.addEventListener("click", function () {
      if (!H.cardReady(card)) {
        var was = copyBtn.textContent;
        copyBtn.textContent = "먼저 계산해 주세요";
        window.setTimeout(function () { copyBtn.textContent = was; }, 1600);
        return;
      }
      H.copy(H.buildEmojiCard(card), copyBtn, "이모지 카드 복사");
    });

    tools.appendChild(printBtn);
    tools.appendChild(copyBtn);

    var actions = card.querySelector(".result-actions");
    if (actions && actions.parentNode === card) {
      card.insertBefore(tools, actions.nextSibling);
    } else {
      card.appendChild(tools);
    }
  };

  function attachAll() {
    H.$$(".result-card").forEach(H.attachResultTools);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", attachAll);
  } else {
    attachAll();
  }

  window.Calc = H;
})();
