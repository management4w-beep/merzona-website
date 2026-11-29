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
