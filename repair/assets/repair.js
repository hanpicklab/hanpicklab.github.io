/* 가전 수리비 실지불 DB — 계산기·필터·이벤트 */
(function () {
  'use strict';

  function won(n) {
    if (!isFinite(n)) return '-';
    return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',') + '원';
  }
  function num(el) {
    var v = (el && el.value ? el.value : '').replace(/[^0-9.]/g, '');
    var n = parseFloat(v);
    return isFinite(n) ? n : 0;
  }
  function ga(name, params) {
    if (typeof window.gtag === 'function') {
      try { window.gtag('event', name, params || {}); } catch (e) {}
    }
  }

  /* ---------------- 계산기 ---------------- */
  var calc = document.getElementById('calcCard');
  if (calc) {
    var iRepair = document.getElementById('cRepair');
    var iNew = document.getElementById('cNew');
    var iDist = document.getElementById('cDist');
    var iLife = document.getElementById('cLife');
    var btn = document.getElementById('calcBtn');
    var res = document.getElementById('calcResult');
    var vEl = document.getElementById('verdict');
    var vSub = document.getElementById('verdictSub');
    var lines = document.getElementById('calcLines');
    var be = document.getElementById('breakeven');
    var cp = document.getElementById('coupangBox');
    var dev = calc.getAttribute('data-dev') || '';
    var pageName = calc.getAttribute('data-page') || '';

    var run = function () {
      var repair = num(iRepair);
      var newPrice = num(iNew);
      var dist = num(iDist);
      var life = num(iLife);
      if (!repair || !newPrice) { return; }
      if (!dist || dist <= 0) { dist = 1; }
      if (!life || life <= 0) { life = 10; }

      var perRepair = repair / dist;
      var perNew = newPrice / life;
      var ratio = (repair / newPrice) * 100;
      var breakEven = repair / perNew;
      var replace = perRepair > perNew;

      vEl.className = 'verdict ' + (replace ? 'v-replace' : 'v-repair');
      vEl.textContent = replace
        ? '지금 수리보다 교체를 검토할 구간입니다'
        : '지금은 수리가 유리한 구간입니다';
      vSub.textContent = replace
        ? '수리 후 ' + dist.toFixed(0) + '년을 쓰는 것으로 계산하면, 새 제품을 사는 쪽이 연간 비용이 더 낮습니다.'
        : '수리 후 ' + dist.toFixed(0) + '년만 더 써도 새 제품을 사는 것보다 연간 비용이 낮습니다.';

      lines.innerHTML =
        '<div class="calc-line"><span>수리비</span><b>' + won(repair) + '</b></div>' +
        '<div class="calc-line"><span>신품 가격</span><b>' + won(newPrice) + '</b></div>' +
        '<div class="calc-line is-key"><span>수리 후 연간 비용 (' + dist.toFixed(0) + '년 사용)</span><b>' + won(perRepair) + '</b></div>' +
        '<div class="calc-line is-key"><span>신품 연간 비용 (' + life.toFixed(0) + '년 사용)</span><b>' + won(perNew) + '</b></div>' +
        '<div class="calc-line"><span>수리비가 신품 가격에서 차지하는 비율</span><b>' + ratio.toFixed(0) + '%</b></div>';

      be.innerHTML = '이 수리비를 뽑으려면 최소 <b>' + (Math.ceil(breakEven * 10) / 10).toFixed(1) +
        '년</b>은 더 써야 합니다. 그보다 짧게 쓸 것 같으면 교체가 낫습니다.' +
        (ratio >= 50 ? ' 수리비가 신품 가격의 절반을 넘으므로, 고장 이력이 잦은 기기라면 교체 쪽이 안전합니다.' : '');

      res.hidden = false;
      if (cp) { cp.hidden = !replace; }
      ga('repair_calc_run', {
        page: pageName,
        appliance: dev,
        repair_value: Math.round(repair),
        new_price: Math.round(newPrice),
        extra_years: dist,
        verdict: replace ? 'replace' : 'repair'
      });
      try {
        if (history.replaceState) {
          history.replaceState(null, '', '#' + (replace ? 'replace' : 'repair'));
        }
      } catch (e) {}
    };

    btn.addEventListener('click', run);
    [iRepair, iNew, iDist, iLife].forEach(function (el) {
      if (el) el.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { e.preventDefault(); run(); }
      });
    });

    /* 쿠팡 클릭 이벤트 */
    Array.prototype.forEach.call(document.querySelectorAll('[data-coupang]'), function (a) {
      a.addEventListener('click', function () {
        ga('repair_coupang_click', {
          page: pageName,
          appliance: a.getAttribute('data-coupang') || dev,
          product: a.getAttribute('data-product') || ''
        });
      });
    });
  }

  /* ---------------- 허브 필터 ---------------- */
  var fbtns = document.querySelectorAll('.dev-filter button');
  if (fbtns.length) {
    fbtns.forEach(function (b) {
      b.addEventListener('click', function () {
        var d = b.getAttribute('data-dev');
        fbtns.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        document.querySelectorAll('.pcard').forEach(function (c) {
          var cd = c.getAttribute('data-dev');
          c.style.display = (d === 'all' || cd === d) ? '' : 'none';
        });
        ga('repair_filter', { appliance: d });
      });
    });
  }

  /* ---------------- 제보 ---------------- */
  Array.prototype.forEach.call(document.querySelectorAll('[data-report]'), function (a) {
    a.addEventListener('click', function () {
      ga('repair_report_click', { page: a.getAttribute('data-report') || '' });
    });
  });

  var copyBtn = document.getElementById('copyReport');
  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var tpl = document.getElementById('reportTemplate');
      if (!tpl) return;
      var text = tpl.value;
      var done = function () {
        copyBtn.textContent = '양식 복사됨 ✓';
        setTimeout(function () { copyBtn.textContent = '제보 양식 복사'; }, 2200);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () { tpl.select(); tpl.style.position = 'static'; tpl.style.height = '160px'; });
      } else {
        tpl.style.position = 'static';
        tpl.style.height = '160px';
        tpl.select();
        try { document.execCommand('copy'); done(); } catch (e) {}
      }
      ga('repair_report_click', { page: pageName + '_copy' });
    });
  }
})();
