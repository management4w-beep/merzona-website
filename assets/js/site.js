/* ميرزونا: عارض الصور (lightbox) فقط. بدون مكتبات. */
(function () {
  'use strict';
  var dlg, img, list = [], idx = 0;
  function build() {
    if (dlg) return;
    dlg = document.createElement('dialog');
    dlg.className = 'lb';
    dlg.innerHTML = '<div class="lb-in"><img alt=""><button type="button" class="lb-x" aria-label="Close">&times;</button><button type="button" class="lb-p" aria-label="Previous">&#8249;</button><button type="button" class="lb-n" aria-label="Next">&#8250;</button></div>';
    document.body.appendChild(dlg);
    img = dlg.querySelector('img');
    dlg.querySelector('.lb-x').onclick = function () { dlg.close(); };
    dlg.querySelector('.lb-p').onclick = function () { show(idx - 1); };
    dlg.querySelector('.lb-n').onclick = function () { show(idx + 1); };
    dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target.className === 'lb-in') dlg.close(); });
    dlg.addEventListener('keydown', function (e) {
      var rtl = document.documentElement.dir === 'rtl';
      if (e.key === 'ArrowLeft') show(idx + (rtl ? 1 : -1));
      if (e.key === 'ArrowRight') show(idx + (rtl ? -1 : 1));
    });
  }
  function show(i) {
    if (!list.length) return;
    idx = (i + list.length) % list.length;
    img.src = list[idx];
  }
  function open(buttons, i) {
    build();
    list = buttons.map(function (b) { return b.getAttribute('data-full'); });
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
    show(i);
  }
  Array.prototype.forEach.call(document.querySelectorAll('.gal'), function (gal) {
    var btns = Array.prototype.slice.call(gal.querySelectorAll('.g-it'));
    btns.forEach(function (b, i) { b.addEventListener('click', function () { open(btns, i); }); });
  });
})();

/* تفاعل خفيف: ظهور ناعم + شريط تقدّم (لا مكتبات، يحترم تقليل الحركة) */
(function () {
  try {
    var d = document, r = d.documentElement;
    var bar = d.createElement('div'); bar.className = 'prog'; bar.setAttribute('aria-hidden', 'true'); d.body.appendChild(bar);
    var tick = false;
    function upd() { var h = r.scrollHeight - r.clientHeight; bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, (window.pageYOffset || r.scrollTop) / h) : 0) + ')'; tick = false; }
    window.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true });
    upd();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
    var els = d.querySelectorAll('main .sec>.wrap>h2, main .sec .acard, main .sec .tile, main .sec .pcard, main .branch, main .gvis figure, main .steps li, main .about-in>*');
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach(function (el, i) {
      if (el.getBoundingClientRect().top < window.innerHeight) return;
      el.classList.add('rv'); el.style.transitionDelay = (i % 4) * 70 + 'ms'; io.observe(el);
    });
  } catch (e) {}
})();

/* مصطلحات حسب بلد الزائر (سوريا / الإمارات): يبدّل النص بعد التحميل فقط، والـHTML المفهرس يبقى كما هو */
(function () {
  try {
    var d = document;
    if ((d.documentElement.lang || '').slice(0, 2) !== 'ar') return;
    // لإضافة مصطلح إماراتي جديد: أضف زوجاً [نمط, بديل] هنا (الأطول أولاً)
    var AE = [[/السيكوريت/g, 'المقسّى الحراري'], [/سيكوريت/g, 'مقسّى حراري']];
    var KEY = 'mz_region';
    function saved() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
    function guess() {
      var tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
      return /^Asia\/(Dubai|Muscat)$/.test(tz) ? 'ae' : 'sy';
    }
    var region = saved() || guess();
    var orig = new WeakMap();
    function walk(root, on) {
      var w = d.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
        acceptNode: function (n) {
          var p = n.parentNode; if (!p || /^(SCRIPT|STYLE|NOSCRIPT)$/.test(p.nodeName)) return NodeFilter.FILTER_REJECT;
          if (p.closest && p.closest('[data-noswap]')) return NodeFilter.FILTER_REJECT;
          return NodeFilter.FILTER_ACCEPT;
        }
      }), n, list = [];
      while ((n = w.nextNode())) list.push(n);
      list.forEach(function (n) {
        if (on) {
          var t = n.nodeValue;
          if (!/سيكوريت/.test(t) || /تمبرد|مقسّى/.test(t)) return; // الجمل التي تشرح المصطلحات تبقى كما هي
          orig.set(n, t);
          AE.forEach(function (r) { t = t.replace(r[0], r[1]); });
          n.nodeValue = t;
        } else if (orig.has(n)) { n.nodeValue = orig.get(n); orig.delete(n); }
      });
    }
    function apply(r) { region = r; walk(d.body, r === 'ae'); sync(); }
    var box = d.createElement('div'); box.className = 'region'; box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'المصطلحات');
    box.innerHTML = '<span>المصطلحات:</span><button type="button" data-r="sy">سوريا</button><button type="button" data-r="ae">الإمارات</button>';
    function sync() { [].forEach.call(box.querySelectorAll('button'), function (b) { b.setAttribute('aria-pressed', String(b.dataset.r === region)); }); }
    box.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      try { localStorage.setItem(KEY, b.dataset.r); } catch (x) {}
      apply(b.dataset.r);
    });
    var ft = d.querySelector('.ft .wrap') || d.querySelector('.ft');
    if (ft) ft.appendChild(box);
    sync();
    if (region === 'ae') walk(d.body, true);
  } catch (e) {}
})();

/* حركة اللوغو: الزجاج يسكر على الإطار فيكتمل، ثم يفتح فيرجع الإطار ناقصاً — مرتان ثم يثبت، مرة لكل جلسة */
(function () {
  try {
    var svg = document.querySelector('.brand svg.lg');
    if (!svg || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
    try { if (sessionStorage.getItem('mz_logo')) return; sessionStorage.setItem('mz_logo', '1'); } catch (e) {}
    var OPEN = [[56, 30], [167, 7], [150, 139], [61, 123]], CLOSED = [[36, 10], [92, 18], [88, 131], [45, 133]];
    var BAR = [[90, 19], [97, 16], [95, 134], [86, 131]];
    function H(src, dst) {
      var A = [], b = [], i, c, r, k, p, t, f;
      for (i = 0; i < 4; i++) {
        var x = src[i][0], y = src[i][1], u = dst[i][0], v = dst[i][1];
        A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); b.push(u);
        A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); b.push(v);
      }
      for (c = 0; c < 8; c++) {
        p = c; for (r = c + 1; r < 8; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
        t = A[c]; A[c] = A[p]; A[p] = t; t = b[c]; b[c] = b[p]; b[p] = t;
        for (r = 0; r < 8; r++) { if (r === c) continue; f = A[r][c] / A[c][c]; for (k = c; k < 8; k++) A[r][k] -= f * A[c][k]; b[r] -= f * b[c]; }
      }
      var h = []; for (i = 0; i < 8; i++) h.push(b[i] / A[i][i]); return h;
    }
    function ap(h, p) { var d = h[6] * p[0] + h[7] * p[1] + 1; return [(h[0] * p[0] + h[1] * p[1] + h[2]) / d, (h[3] * p[0] + h[4] * p[1] + h[5]) / d]; }
    function str(P) { return P.map(function (q) { return q[0].toFixed(2) + ',' + q[1].toFixed(2); }).join(' '); }
    function sm(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }
    function ease(t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
    var polys = [].map.call(svg.querySelectorAll('[data-m]'), function (el) {
      return { el: el, pts: el.getAttribute('points').trim().split(/\s+/).map(function (s) { return s.split(',').map(Number); }) };
    });
    var bar = svg.querySelector('.bar'), hinges = svg.querySelectorAll('.hg');
    function render(c) {
      var Q = OPEN.map(function (o, i) { return [o[0] + (CLOSED[i][0] - o[0]) * c, o[1] + (CLOSED[i][1] - o[1]) * c]; });
      var h = H(OPEN, Q);
      polys.forEach(function (p) { p.el.setAttribute('points', str(p.pts.map(function (q) { return ap(h, q); }))); });
      var b = sm((c - .55) / .45);
      if (b < .02) bar.style.display = 'none';
      else {
        bar.style.display = '';
        var m = function (a, z) { return [a[0] + (z[0] - a[0]) * b, a[1] + (z[1] - a[1]) * b]; };
        bar.setAttribute('points', str([BAR[0], m(BAR[0], BAR[1]), m(BAR[3], BAR[2]), BAR[3]]));
      }
      for (var i = 0; i < hinges.length; i++) hinges[i].style.opacity = 1 - sm((c - .4) / .4);
    }
    function reset() { render(0); bar.style.display = 'none'; for (var i = 0; i < hinges.length; i++) hinges[i].style.opacity = ''; polys.forEach(function (p) { p.el.setAttribute('points', str(p.pts)); }); }
    var seq = [['c', 800], ['h', 350], ['o', 800], ['h', 250], ['c', 800], ['h', 350], ['o', 800]], t0 = null;
    function tick(ts) {
      if (t0 === null) t0 = ts + 500;
      var t = ts - t0;
      if (t < 0) { requestAnimationFrame(tick); return; }
      var acc = 0, c = 0, done = true;
      for (var i = 0; i < seq.length; i++) {
        var k = seq[i][0], d = seq[i][1];
        if (t < acc + d) { var u = (t - acc) / d; c = k === 'c' ? ease(u) : k === 'h' ? 1 : 1 - ease(u); done = false; break; }
        acc += d;
      }
      if (done) { reset(); return; }
      render(c); requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  } catch (e) {}
})();

/* شريط اليوم الوطني السوري: يظهر من 6 إلى 9 كانون الأول 2026 بتوقيت دمشق ثم يختفي وحده. ?nd=1 للمعاينة. */
(function () {
  try {
    var el = document.getElementById('nd');
    if (!el) return;
    var d = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Damascus' });
    var preview = /[?&]nd=1(&|$)/.test(location.search);
    if (preview || (d >= '2026-12-06' && d <= '2026-12-09')) { el.hidden = false; var hf = document.getElementById('hflag'); if (hf) hf.hidden = false; }
  } catch (e) {}
})();

/* عدّاد زيارات خاص بميرزونا: أعداد بس، بدون كوكيز وبدون أي معلومة عن الزائر. الأرقام: /site-stats بسيرفر ميرزونا */
(function () {
  try {
    if (!/^(www\.)?merzona\.ae$/.test(location.hostname) || navigator.webdriver || !navigator.sendBeacon) return;
    var URL_ = 'https://merzona-server-production.up.railway.app/site-hit';
    var path = location.pathname.replace(/index\.html$/, '');
    var send = function (q) { try { navigator.sendBeacon(URL_ + '?p=' + encodeURIComponent(path) + q); } catch (e) {} };
    var host = ''; try { host = document.referrer ? new URL(document.referrer).hostname : ''; } catch (e) {}
    var nav = (performance.getEntriesByType && performance.getEntriesByType('navigation')[0]) || {};
    var src = '';
    if (!/(^|\.)merzona\.ae$/.test(host) && nav.type !== 'reload' && nav.type !== 'back_forward') {
      var from = ((location.search.match(/[?&]utm_source=([^&]*)/) || [])[1] || host).toLowerCase();
      var map = [['google', /google/], ['bing', /bing/], ['instagram', /instagram|^ig$/], ['facebook', /facebook|^fb/], ['tiktok', /tiktok/], ['youtube', /youtu/], ['whatsapp', /whatsapp|wa\.me/], ['ai', /chatgpt|openai|claude|perplexity|gemini|copilot/]];
      src = from ? 'other' : 'direct';
      for (var i = 0; i < map.length; i++) if (map[i][1].test(from)) { src = map[i][0]; break; }
      if (/gemini|copilot/.test(from)) src = 'ai';
    }
    send('&e=view' + (src ? '&s=' + src : ''));
    document.addEventListener('click', function (ev) {
      var a = ev.target && ev.target.closest && ev.target.closest('a[href]'); if (!a) return;
      var h = a.getAttribute('href') || '', e = /^https:\/\/wa\.me\//.test(h) ? 'wa' : /^tel:/.test(h) ? 'tel' : ''; if (!e) return;
      send('&e=' + e + '&b=' + (/963939919670/.test(h) ? 'sy' : /971508471158/.test(h) ? 'ae' : ''));
    }, true);
  } catch (e) {}
})();
