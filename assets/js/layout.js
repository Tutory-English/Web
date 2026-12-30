/* ============================================================
   Tutory English — shared header + footer (redesign)
   Place <div id="rd-header"></div> and <div id="rd-footer"></div>
   in the page, then load this file BEFORE i18n.js.
   ============================================================ */
(function () {
  'use strict';
  var WA = 'https://wa.me/6287762013051?text=Halo%20kak%2C%20saya%20mau%20konsultasi%20program%20IELTS%20di%20Tutory%20English';
  var REG = 'https://tutory-team-system-2.vercel.app/registration';
  var EMAIL = 'business@tutory-english.com';
  var page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  if (page === '' || page === 'index-new.html') page = 'index.html';

  var caret = '<svg class="rd-caret" viewBox="0 0 12 12"><path d="M2 4l4 4 4-4"/></svg>';
  function act(files) { return files.indexOf(page) !== -1 ? ' active' : ''; }
  function sub(href, k) {
    return '<li><a href="' + href + '"><span data-i18n="' + k + '"></span><small data-i18n="' + k + '.sub"></small></a></li>';
  }

  var header = '' +
  '<header class="rd-header"><nav class="rd-nav">' +
    '<a class="rd-brand" href="index.html"><img src="assets/img/tutory-logo.png" alt="Tutory English"><span>Tutory English<small>Learn. Grow. Succeed.</small></span></a>' +
    '<button class="rd-burger" aria-label="Menu"><span></span><span></span><span></span></button>' +
    '<ul class="rd-menu">' +
      '<li><a class="' + act(['index.html']).trim() + '" href="index.html" data-i18n="nav.home"></a></li>' +
      '<li class="has-drop"><a class="' + act(['about.html', 'teachers.html', 'alumni.html', 'teacher-sheren.html', 'teacher-nala.html', 'teacher-adilla.html', 'teacher-lucia.html', 'teacher-diandra.html', 'teacher-nabil.html']).trim() + '" href="about.html" data-i18n="nav.about"></a><button type="button" class="rd-dt" aria-label="Buka submenu" aria-expanded="false">' + caret + '</button>' +
        '<ul class="rd-drop">' +
          sub('teachers.html', 'nav.teachers') +
          sub('alumni.html', 'nav.alumni') +
        '</ul></li>' +
      '<li class="has-drop"><a class="' + (page.indexOf('programs') === 0 || page.indexOf('class-') === 0 || page.indexOf('learning-tools') === 0 ? 'active' : '') + '" href="programs.html" data-i18n="nav.programs"></a><button type="button" class="rd-dt" aria-label="Buka submenu" aria-expanded="false">' + caret + '</button>' +
        '<ul class="rd-drop">' +
          sub('programs-ielts.html', 'nav.p.ielts') +
          sub('programs-scholarship.html', 'nav.p.scholar') +
          sub('programs-scholarship-prep.html', 'nav.p.prep') +
          sub('programs-general.html', 'nav.p.general') +
          sub('programs-official-test.html', 'nav.p.official') +
          sub('programs-toefl.html', 'nav.p.toefl') +
          sub('learning-tools.html', 'nav.p.self') +
          sub('programs-translate.html', 'nav.p.translate') +
          sub('programs-visa.html', 'nav.p.visa') +
        '</ul></li>' +
      '<li><a class="' + act(['articles.html', 'artikel.html', 'artikel-writing-task-2.html', 'artikel-esai-beasiswa.html', 'artikel-jadwal-belajar-ielts.html']).trim() + '" href="articles.html" data-i18n="nav.articles"></a></li>' +
      '<li><a class="' + act(['partnership.html']).trim() + '" href="partnership.html" data-i18n="nav.partnership"></a></li>' +
      '<li><a class="' + act(['contact.html']).trim() + '" href="contact.html" data-i18n="nav.contact"></a></li>' +
    '</ul>' +
    '<div class="rd-actions">' +
      '<div class="rd-lang"><button data-lang="id">ID</button><button data-lang="en">EN</button></div>' +
      '<a class="rd-btn rd-btn-outline rd-btn-sm" href="' + WA + '" target="_blank" rel="noopener" data-i18n="nav.chat"></a>' +
      '<a class="rd-btn rd-btn-primary rd-btn-sm" href="' + REG + '" target="_blank" rel="noopener" data-i18n="nav.register"></a>' +
    '</div>' +
  '</nav></header>';

  var footer = '' +
  '<footer class="rd-footer" id="contact"><div class="rd-container">' +
    '<div class="rd-foot-grid">' +
      '<div><a class="rd-brand" href="index.html"><img src="assets/img/tutory-logo.png" alt="Tutory English"><span>Tutory English</span></a><p data-i18n="foot.desc"></p></div>' +
      '<div><h4 data-i18n="foot.programs"></h4><ul>' +
        '<li><a href="programs-ielts.html" data-i18n="nav.p.ielts"></a></li>' +
        '<li><a href="programs-scholarship.html" data-i18n="nav.p.scholar"></a></li>' +
        '<li><a href="programs-scholarship-prep.html" data-i18n="nav.p.prep"></a></li>' +
        '<li><a href="programs-general.html" data-i18n="nav.p.general"></a></li>' +
        '<li><a href="programs-official-test.html" data-i18n="nav.p.official"></a></li>' +
        '<li><a href="programs-toefl.html" data-i18n="nav.p.toefl"></a></li><li><a href="learning-tools.html" data-i18n="nav.p.self"></a></li><li><a href="programs-translate.html" data-i18n="nav.p.translate"></a></li><li><a href="programs-visa.html" data-i18n="nav.p.visa"></a></li></ul></div>' +
      '<div><h4 data-i18n="foot.company"></h4><ul>' +
        '<li><a href="about.html" data-i18n="nav.company"></a></li>' +
        '<li><a href="teachers.html" data-i18n="nav.teachers"></a></li>' +
        '<li><a href="alumni.html" data-i18n="nav.alumni"></a></li>' +
        '<li><a href="articles.html" data-i18n="nav.articles"></a></li>' +
        '<li><a href="partnership.html" data-i18n="nav.partnership"></a></li>' +
        '<li><a href="contact.html" data-i18n="nav.contact"></a></li></ul></div>' +
      '<div><h4 data-i18n="foot.contact"></h4><ul>' +
        '<li><a href="https://wa.me/6287762013051" target="_blank" rel="noopener">WhatsApp 0877-6201-3051</a></li>' +
        '<li><a href="mailto:' + EMAIL + '">' + EMAIL + '</a></li>' +
        '<li><a href="https://instagram.com/tutoryenglish" target="_blank" rel="noopener">@tutoryenglish</a></li></ul></div>' +
    '</div>' +
    '<div class="rd-copy"><span data-i18n="foot.copy"></span><span data-i18n="foot.note"></span></div>' +
  '</div></footer>';

  var h = document.getElementById('rd-header'); if (h) h.outerHTML = header;
  var f = document.getElementById('rd-footer'); if (f) f.outerHTML = footer;

  /* dropdown + mobile menu behaviour */
  document.addEventListener('click', function (e) {
    var btn = e.target.closest && e.target.closest('.rd-menu .has-drop > button');
    var openLi = document.querySelector('.rd-menu .has-drop.open');
    if (btn) {
      var li = btn.parentNode;
      var wasOpen = li.classList.contains('open');
      document.querySelectorAll('.rd-menu .has-drop.open').forEach(function (x) { x.classList.remove('open'); x.querySelector('.rd-dt').setAttribute('aria-expanded', 'false'); });
      if (!wasOpen) { li.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); }
      return;
    }
    if (openLi && !(e.target.closest && e.target.closest('.rd-drop'))) openLi.classList.remove('open');
    var burger = e.target.closest && e.target.closest('.rd-burger');
    if (burger) document.querySelector('.rd-menu').classList.toggle('show');
  });
})();
