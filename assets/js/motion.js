/* Tutory — parallax text + page transition (up/down) */
(function () {
  'use strict';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;

  /* ---- page enter ---- */
  var dir = 'up';
  try { dir = sessionStorage.getItem('rdDir') || ''; sessionStorage.removeItem('rdDir'); } catch (e) {}
  if (dir && !reduce) root.classList.add('rd-enter-' + dir);
  setTimeout(function () { root.classList.remove('rd-enter-up', 'rd-enter-down'); }, 900);
  window.addEventListener('pageshow', function (e) { if (e.persisted) root.classList.remove('rd-leave-up', 'rd-leave-down'); });

  /* ---- page leave (slide up / down) ---- */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || reduce || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    if (a.target === '_blank' || a.hasAttribute('download')) return;
    var u; try { u = new URL(a.href, location.href); } catch (x) { return; }
    if (u.origin !== location.origin) return;
    if (u.pathname === location.pathname && u.search === location.search) return;
    e.preventDefault();
    var file = (u.pathname.split('/').pop() || 'index.html');
    var d = (file === 'index.html' || file === 'index-new.html') ? 'down' : 'up';
    try { sessionStorage.setItem('rdDir', d); } catch (x) {}
    root.classList.add('rd-leave-' + d);
    setTimeout(function () { location.href = a.href; }, 380);
  });

  /* ---- parallax ---- */
  if (reduce) return;

  /* ---- boxes grow a little under the cursor, on every page ----
     add data-nozoom to a box (or its parent) to switch it off */
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    var SKIP = '#rd-header,#rd-footer,[data-nozoom],[role="dialog"],.modal,.lightbox';
    var ALSO = '.ar-feat,.ar-new li,.rd-teacher,[data-zoom]';
    var isBox = function (el) {
      if (/^(INPUT|SELECT|TEXTAREA|LABEL|IMG|TABLE|SPAN|I|B|BODY|MAIN|SECTION)$/.test(el.tagName)) return false;
      if (el.closest(SKIP)) return false;
      if (el.matches(ALSO)) return true;
      if (el.tagName === 'BUTTON' && el.offsetHeight < 110) return false;
      var w = el.offsetWidth, h = el.offsetHeight;
      if (w < 110 || h < 64 || w > Math.min(innerWidth * 0.52, 720) || h > innerHeight * 1.1) return false;
      var c = getComputedStyle(el);
      if (parseFloat(c.borderTopLeftRadius) < 10 || c.position === 'fixed' || c.position === 'sticky') return false;
      return c.backgroundImage !== 'none' || !/^(transparent|rgba\(.*, 0\))$/.test(c.backgroundColor) ||
        parseFloat(c.borderTopWidth) > 0 || c.boxShadow !== 'none' || c.overflow === 'hidden';
    };
    document.addEventListener('mouseover', function (e) {
      if (!e.target.closest || e.target.closest('.rd-zoom')) return;
      var hit = null;
      for (var el = e.target; el && el !== document.body; el = el.parentElement) if (isBox(el)) hit = el;
      if (!hit) return;
      /* wide boxes grow by the same few pixels as small ones */
      hit.style.setProperty('--zm', (1 + Math.min(0.04, 14 / hit.offsetWidth)).toFixed(4));
      hit.classList.add('rd-zoom');
    });
  }
  var items = [];
  /* give most content blocks a parallax speed automatically */
  var AUTO = [
    ['.rd-head,.section-head,.rd-bar>div:first-child', 0.07],
    ['.rd-circle-wrap,.rd-abt-photo,.rd-shot,.about-visual', -0.06],
    ['.rd-abt-r,.rd-about>div:last-child,.rd-ment>div,.rd-mockbox>div:first-child', 0.05],
    ['.rd-vals-inner>.rv', 0.08],
    ['.rd-cta h2,.cta-band h2', 0.06],
    ['.rd-partners,.rd-schol', 0.04],
    ['.ix-hero-in>div:first-child,.gc-ban>div', 0.05],
    ['.ix-bar>div:first-child,.gc-panel>h2,.gc-adv h2,.gc-faq h2,.ix-split>div,.ix-schol h2', 0.05],
    ['.gc-person,.ix-split-img', -0.05]
  ];
  var GROUPS = ['.rd-paths','.rd-steps','.rd-tgrid','.rd-testis','.rd-qgrid','.rd-teachers','.rd-guar','.rd-vcards','.rd-art-grid','.gc-topics','.gc-sup','.ix-testis','.grid','.rd-abt-stats'];
  var COL = [0.0, 0.05, 0.025];
  function autoAssign() {
    AUTO.forEach(function (a) {
      document.querySelectorAll(a[0]).forEach(function (el) {
        if (!el.hasAttribute('data-px')) el.setAttribute('data-px', a[1]);
      });
    });
    GROUPS.forEach(function (g) {
      document.querySelectorAll(g).forEach(function (p) {
        [].slice.call(p.children).forEach(function (c, i) {
          if (c.nodeType === 1 && !c.hasAttribute('data-px')) c.setAttribute('data-px', COL[i % 3] + 0.015);
        });
      });
    });
  }
  function collect() {
    autoAssign();
    items = [].slice.call(document.querySelectorAll('[data-px]')).map(function (el) {
      var v = parseFloat(el.getAttribute('data-px'));
      return { el: el, s: isNaN(v) ? 0.08 : v };
    });
  }
  /* photo layers: banners move slower than the page, tiles drift inside their frame */
  var tops = [], frames = [];
  function layer(el) {
    var s = document.createElement('span');
    s.className = 'rd-bgpx'; s.setAttribute('aria-hidden', 'true');
    el.classList.add('rd-haspx'); el.insertBefore(s, el.firstChild);
    return s;
  }
  document.querySelectorAll('.rd-aboutbanner,.rd-phero,.rd-alhero,.rd-banner,.partner-hero,.plan-hero,body.rd .page-banner').forEach(function (el) {
    tops.push({ box: el, el: layer(el) });
  });
  document.querySelectorAll('.ix-photo img,.gc-ban>img,.pt-bg img,.ct-bg img').forEach(function (el) {
    el.classList.add('rd-toppx'); tops.push({ box: el.parentNode, el: el });
  });
  document.querySelectorAll('.rd-ptiles .t').forEach(function (el) {
    var l = layer(el); l.classList.add('fr'); frames.push({ box: el, el: l });
  });
  document.querySelectorAll('.gc-pic img,.rd-art img,.ix-thumb img,.sa-pic img,.pt-t .im img').forEach(function (el) {
    el.classList.add('rd-frpx'); frames.push({ box: el.parentNode, el: el });
  });
  var ticking = false;
  function update() {
    ticking = false;
    var vh = window.innerHeight;
    var k = window.innerWidth < 900 ? 0.5 : 1;
    tops.forEach(function (t) {
      var b = t.box.getBoundingClientRect();
      if (b.bottom < 0) return;
      t.el.style.setProperty('--bp', (Math.max(0, -b.top) * 0.28 * k).toFixed(1) + 'px');
    });
    frames.forEach(function (t) {
      var b = t.box.getBoundingClientRect();
      if (b.bottom < -100 || b.top > vh + 100) return;
      var pr = (b.top + b.height / 2 - vh / 2) / (vh / 2 + b.height / 2);
      t.el.style.setProperty('--fp', Math.max(-1, Math.min(1, -pr)).toFixed(3));
    });
    items.forEach(function (it) {
      var r = it.el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      var off = (r.top + r.height / 2 - vh / 2) * it.s * k;
      it.el.style.setProperty('--py', (-off).toFixed(1) + 'px');
    });
  }
  function req() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  window.addEventListener('scroll', req, { passive: true });
  window.addEventListener('resize', req);
  window.addEventListener('load', function () { collect(); update(); });
  collect(); update();
})();
