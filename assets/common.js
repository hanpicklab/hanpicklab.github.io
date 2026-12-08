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

  window.Calc = H;
})();
