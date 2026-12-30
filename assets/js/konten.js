/* Tutory: menampilkan isi dari assets/data (harga, artikel, pop-up event).
   Isinya diubah lewat admin.html, jadi file ini tidak perlu disentuh. */
(function () {
  'use strict';
  var PG = window.TutoryPages = window.TutoryPages || {};
  var page = (location.pathname.split('/').pop() || 'index.html');
  if (page.indexOf('.') < 0) page += '.html';
  /* Pratinjau di admin.html: pakai isi yang belum diterbitkan */
  var DRAF = null; try { if (window.parent !== window) DRAF = window.parent.TutoryDraf || null; } catch (e) {}
  if (DRAF) { window.TutoryHarga = DRAF.harga; window.TutoryArtikel = DRAF.artikel; window.TutoryEvent = DRAF.event; }
  var WA = 'https://wa.me/6287762013051';
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  var safe = function (u) { u = String(u || '').trim(); return /^(https?:\/\/|mailto:|tel:)/i.test(u) || (/^[\w#./?=&%-]+$/.test(u) && u.indexOf('//') < 0) ? u : ''; };
  var pic = function (u) { u = DRAF && DRAF.gambar[u] || u; return /^(assets\/img\/[\w./ -]+|data:image\/(jpeg|png|webp);base64,[\w+/=]+|blob:[\w:/.-]+)$/.test(u || '') ? u : ''; };
  var rp = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); };
  /* kata Inggris untuk teks yang ditulis lewat admin */
  function en(id, e) { if (id && e) PG[String(id).replace(/\s+/g, ' ').trim()] = String(e).trim(); }

  /* ---------- harga ---------- */
  function harga() {
    var list = {}; (window.TutoryHarga || []).forEach(function (h) { list[h.id] = h; });
    function put(el, n) {
      var t = el.firstChild; while (t && t.nodeType !== 3) t = t.nextSibling;
      var v = (/^\s*Rp\d/.test(t ? t.nodeValue : '') ? 'Rp' : 'Rp ') + rp(n);
      if (!t) el.insertBefore(document.createTextNode(v), el.firstChild); else if (t.nodeValue.trim() !== v) t.nodeValue = v;
    }
    document.querySelectorAll('[data-harga]').forEach(function (box) {
      var h = list[box.getAttribute('data-harga')]; if (!h || !(h.harga > 0)) return;
      var now = box.querySelector('b,.plist-now'), old = box.querySelector('s'), save = null;
      put(now, h.harga);
      box.querySelectorAll('small').forEach(function (s) { if (/^\s*Hemat/.test(s.textContent)) save = s; });
      var cut = h.coret > h.harga;
      if (cut) {
        if (!old) { old = document.createElement('s'); if (now.tagName === 'B') now.parentNode.insertBefore(old, box.classList.contains('gc-price') ? now : now.nextSibling); else now.appendChild(old); }
        put(old, h.coret);
      }
      if (old) old.hidden = !cut;
      if (cut && !save && box.classList.contains('gc-price')) { save = document.createElement('small'); now.parentNode.insertBefore(save, now.nextSibling); }
      if (save) {
        save.hidden = !cut;
        var t = 'Hemat Rp ' + rp(h.coret - h.harga);
        if (cut) { en(t, t.replace('Hemat', 'Save')); if (save.textContent !== t) save.textContent = t; }
      }
    });
    document.querySelectorAll('[data-cicil]').forEach(function (el) {
      var p = el.getAttribute('data-cicil').split(':'), h = list[p[0]];
      if (h && h.harga > 0) put(el, h.harga * p[1] / 100);
    });
  }

  /* ---------- artikel ---------- */
  var KAT = { 'Tips IELTS': 'IELTS Tips', 'Beasiswa': 'Scholarship', 'Panduan Belajar': 'Study Guide', 'Panduan Studi': 'Study Abroad Guide' };
  var LAMA = [
    { url: 'artikel-writing-task-2.html', foto: 'assets/img/tiles/ielts.jpg', judul: 'Menyusun Jawaban Writing Task 2 yang Runtut', kategori: 'Tips IELTS', ringkas: 'Cara menyusun esai supaya pembaca tidak perlu menebak maksudmu.', ringkas_en: 'How to arrange your essay so the reader never has to guess.', baca: 2 },
    { url: 'artikel-esai-beasiswa.html', foto: 'assets/img/tiles/scholar.jpg', judul: 'Menulis Esai Beasiswa yang Jujur dan Meyakinkan', kategori: 'Beasiswa', ringkas: 'Menyampaikan siapa kamu dan rencanamu dengan bahasa sederhana.', ringkas_en: 'Explain who you are and what you plan in simple language.', baca: 2 },
    { url: 'artikel-jadwal-belajar-ielts.html', foto: 'assets/img/about-study.jpg', judul: 'Membuat Jadwal Belajar IELTS yang Realistis', kategori: 'Panduan Belajar', ringkas: 'Jadwal yang masih kamu jalankan di minggu keempat.', ringkas_en: 'A schedule you will still be following in week four.', baca: 2 },
    { url: 'https://www.tutory-english.com/blog/beasiswa-s2-luar-negeri-2027/', foto: 'assets/img/blog/beasiswa-s2-luar-negeri-2027.jpg', judul: 'Beasiswa S2 Luar Negeri 2027 yang Masih Buka untuk WNI', judul_en: '2027 Master\'s Scholarships Abroad Still Open to Indonesians', kategori: 'Beasiswa', ringkas: 'Daftar beasiswa S2 yang masih buka, lengkap dengan deadline dan skor IELTS.', ringkas_en: 'Scholarships that are still open, with deadlines and IELTS scores.', baca: 4 },
    { url: 'https://www.tutory-english.com/blog/skor-ielts-untuk-beasiswa/', foto: 'assets/img/blog/skor-ielts-untuk-beasiswa.jpg', judul: 'Skor IELTS untuk Beasiswa: LPDP, AAS, Fulbright, Chevening', judul_en: 'IELTS Scores for Scholarships: LPDP, AAS, Fulbright, Chevening', kategori: 'Beasiswa', ringkas: 'Syarat skor IELTS tiap beasiswa dan cara menentukan targetmu.', ringkas_en: 'IELTS requirements for each scholarship and how to set your target.', baca: 3 },
    { url: 'https://www.tutory-english.com/blog/stipendium-hungaricum-2027/', foto: 'assets/img/blog/stipendium-hungaricum-2027.jpg', judul: 'Stipendium Hungaricum 2027: Syarat dan Cara Daftar', judul_en: 'Stipendium Hungaricum 2027: Requirements and How to Apply', kategori: 'Beasiswa', ringkas: 'Benefit, syarat, dokumen, dan cara mendaftar beasiswa ke Hungaria.', ringkas_en: 'Benefits, requirements, documents, and how to apply for the Hungary scholarship.', baca: 4 }
  ];
  /* tulisan admin -> HTML. ## subjudul, - daftar, 1. nomor, > kotak tips, **tebal**, [teks](alamat), ![](foto) */
  function inline(s) {
    return esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (m, t, u) {
      u = safe(u.replace(/&#38;/g, '&')); return u ? '<a href="' + esc(u) + '"' + (/^http/i.test(u) ? ' target="_blank" rel="noopener"' : '') + '>' + t + '</a>' : t;
    });
  }
  function markup(text, gambar) {
    var out = [], list = null, para = [];
    function end() { if (para.length) { out.push('<p>' + para.join('<br>') + '</p>'); para = []; } if (list) { out.push('</' + list + '>'); list = null; } }
    String(text || '').replace(/\r/g, '').split('\n').forEach(function (l) {
      var m; l = l.trim();
      if (!l) return end();
      if ((m = l.match(/^!\[([^\]]*)\]\(([^)]+)\)$/))) { end(); var u = pic(gambar && gambar[m[2]] || m[2]); if (u) out.push('<img class="cov" src="' + esc(u) + '" alt="' + esc(m[1]) + '" loading="lazy">'); return; }
      if ((m = l.match(/^#{1,4}\s+(.+)$/))) { end(); out.push('<h2>' + inline(m[1]) + '</h2>'); return; }
      if ((m = l.match(/^>\s*(.+)$/))) { end(); out.push('<p class="tip">' + inline(m[1]) + '</p>'); return; }
      if ((m = l.match(/^([-*•]|\d+[.)])\s+(.+)$/))) {
        var k = /\d/.test(m[1]) ? 'ol' : 'ul'; if (list !== k) { end(); out.push('<' + k + '>'); list = k; } out.push('<li>' + inline(m[2]) + '</li>'); return;
      }
      if (list) end(); para.push(inline(l));
    });
    end(); return out.join('\n');
  }
  function siap(a) {
    var n = String(a.isi || '').split(/\s+/).length;
    en(a.judul, a.judul_en); en(a.ringkas, a.ringkas_en);
    return { url: 'artikel.html?a=' + encodeURIComponent(a.id), foto: a.foto, judul: a.judul, kategori: a.kategori, ringkas: a.ringkas, baca: Math.max(1, Math.round(n / 200)), a: a };
  }
  function semua() {
    var d = window.TutoryArtikel || {};
    var baru = (d.artikel || []).filter(function (a) { return a.tampil !== false; }).sort(function (x, y) { return x.tanggal < y.tanggal ? 1 : x.tanggal > y.tanggal ? -1 : 0; }).map(siap);
    LAMA.forEach(function (l) { en(l.judul, l.judul_en); en(l.ringkas, l.ringkas_en); });
    var r = baru.concat(LAMA);
    r.forEach(function (x) { en(x.kategori, KAT[x.kategori]); en(x.baca + ' menit baca', x.baca + ' min read'); });
    return r;
  }
  var baris = function (x) { return '<li><a href="' + esc(x.url) + '"><img src="' + esc(pic(x.foto)) + '" alt="" loading="lazy"><div><h3>' + esc(x.judul) + '</h3><small><span>' + esc(x.kategori) + '</span><i></i><span>' + x.baca + ' menit baca</span></small></div></a></li>'; };
  function daftar() {
    var ul = document.querySelector('.ar-new ul'), row = document.getElementById('arRow'); if (!ul || !row) return;
    var d = window.TutoryArtikel || {}, all = semua(), judul = {};
    all.forEach(function (x) { judul[x.judul.toLowerCase()] = 1; });
    var soon = [].slice.call(ul.children).filter(function (li) { return !li.querySelector('a'); });
    ul.innerHTML = all.slice(0, 4).map(baris).join('');
    [].slice.call(row.children).concat(soon).forEach(function (c) {
      if (d.segera === false || judul[c.querySelector('h3').textContent.trim().toLowerCase()]) c.remove();
    });
    if (all.length < 4 && d.segera !== false) soon.forEach(function (c) { if (!judul[c.querySelector('h3').textContent.trim().toLowerCase()]) ul.appendChild(c); });
    row.insertAdjacentHTML('afterbegin', all.slice(4).map(function (x) {
      return '<a class="ar-card" href="' + esc(x.url) + '"><div class="im"><img src="' + esc(pic(x.foto)) + '" alt="" loading="lazy"></div><span class="ar-pill">' + esc(x.kategori) + '</span><h3>' + esc(x.judul) + '</h3><p>' + esc(x.ringkas) + '</p><small>' + x.baca + ' menit baca</small></a>';
    }).join(''));
    if (!row.children.length) document.querySelectorAll('.ar-hd,.ar-row,.ar-pg').forEach(function (e) { e.style.display = 'none'; });
  }
  var BLN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  var BLE = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function badan(x, gambar) {
    var a = x.a, t = String(a.tanggal || '').split('-'), tgl = t.length === 3 ? +t[2] + ' ' + BLN[t[1] - 1] + ' ' + t[0] : '';
    if (tgl) en(tgl, +t[2] + ' ' + BLE[t[1] - 1] + ' ' + t[0]);
    var isi = markup(a.isi, gambar);
    if (String(a.isi_en || '').trim()) isi = '<div data-lang="id">' + isi + '</div><div data-lang="en">' + markup(a.isi_en, gambar) + '</div>'; else isi = '<div data-notr>' + isi + '</div>';
    return '<h1>' + esc(a.judul) + '</h1><small><span>' + esc(a.penulis || 'Oleh Tim Tutory') + '</span><i></i>' + (tgl ? '<span>' + tgl + '</span><i></i>' : '') + '<span>' + x.baca + ' menit baca</span></small>' +
      (pic(gambar && gambar[a.foto] || a.foto) ? '<img class="cov" src="' + esc(pic(gambar && gambar[a.foto] || a.foto)) + '" alt="">' : '') + (a.ringkas ? '<p class="ld">' + esc(a.ringkas) + '</p>' : '') + isi;
  }
  function artikel() {
    var box = document.getElementById('artikelIsi'); if (!box) return;
    var m = location.search.match(/[?&]a=([^&]+)/), id = m ? decodeURIComponent(m[1]) : '', all = semua();
    var x = all.filter(function (y) { return y.a && y.a.id === id; })[0];
    if (x) {
      box.innerHTML = badan(x); document.title = x.judul + ' — Tutory English';
      var d = document.querySelector('meta[name=description]'); if (d) d.content = x.ringkas || x.judul;
      var k = document.getElementById('artikelKat'); if (k) k.textContent = x.kategori;
    }
    document.getElementById('artikelLain').innerHTML = all.filter(function (y) { return y !== x; }).slice(0, 4).map(baris).join('');
  }

  /* ---------- pop-up event ---------- */
  function popup(list, opt) {
    opt = opt || {}; list = list.filter(function (b) { return pic(b.gambar); }); if (!list.length || document.querySelector('.tp-pop')) return null;
    var before = document.activeElement, many = list.length > 1, at = 0, timer, x0 = null;
    var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var w = document.createElement('div'); w.className = 'tp-pop'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true'); w.setAttribute('aria-label', 'Event Tutory English');
    var ar = function (d) { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>'; };
    w.innerHTML = '<div class="tp-box"><button type="button" class="tp-x" aria-label="Tutup">' + ar('M6 6l12 12M18 6L6 18') + '</button><div class="tp-view"><div class="tp-track">' + list.map(function (b) {
      var u = b.wa ? WA + '?text=' + encodeURIComponent(b.wa) : safe(b.link), im = '<img src="' + esc(pic(b.gambar)) + '" width="1400" height="1000" alt="' + esc(b.judul) + '" draggable="false">';
      return '<div class="tp-s">' + (u ? '<a href="' + esc(u) + '"' + (/^http/i.test(u) ? ' target="_blank" rel="noopener"' : '') + '>' + im + '</a>' : im) + '</div>';
    }).join('') + '</div></div>' + (many ? '<button type="button" class="tp-a l" aria-label="Banner sebelumnya">' + ar('M15 5l-7 7 7 7') + '</button><button type="button" class="tp-a r" aria-label="Banner berikutnya">' + ar('M9 5l7 7-7 7') + '</button><div class="tp-dots">' + list.map(function (b, i) { return '<button type="button" aria-label="Banner ' + (i + 1) + '"></button>'; }).join('') + '</div>' : '') + '</div>';
    var tr = w.querySelector('.tp-track'), sl = [].slice.call(tr.children), dots = [].slice.call(w.querySelectorAll('.tp-dots button'));
    function show(i) {
      at = (i + list.length) % list.length; tr.style.transform = 'translateX(' + -100 * at + '%)';
      sl.forEach(function (s, k) { s.inert = k !== at; }); dots.forEach(function (d, k) { d.classList.toggle('on', k === at); if (k === at) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); });
    }
    function stop() { clearInterval(timer); }
    function play() { stop(); if (many && !still) timer = setInterval(function () { show(at + 1); }, 5000); }
    function close() { stop(); document.removeEventListener('keydown', key); w.remove(); document.documentElement.classList.remove('tp-on'); if (before && before.focus) before.focus({ preventScroll: true }); if (opt.tutup) opt.tutup(); }
    function key(e) {
      if (e.key === 'Escape') close();
      else if (many && e.key === 'ArrowRight') { show(at + 1); play(); } else if (many && e.key === 'ArrowLeft') { show(at - 1); play(); }
      else if (e.key === 'Tab') {
        var f = [].slice.call(w.querySelectorAll('button,a')).filter(function (n) { return !n.closest('[inert]'); }), i = f.indexOf(document.activeElement);
        e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
      }
    }
    w.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (e.target === w || (b && b.classList.contains('tp-x'))) return close();
      if (!b) return; if (b.classList.contains('l')) show(at - 1); else if (b.classList.contains('r')) show(at + 1); else show(dots.indexOf(b)); play();
    });
    var v = w.querySelector('.tp-view');
    v.addEventListener('pointerdown', function (e) { x0 = e.clientX; stop(); });
    window.addEventListener('pointerup', function (e) { if (x0 === null) return; var d = e.clientX - x0; x0 = null; if (many && Math.abs(d) > 45) { show(at + (d < 0 ? 1 : -1)); w._geser = Date.now(); } if (w.isConnected) play(); });
    window.addEventListener('pointercancel', function () { x0 = null; });
    v.addEventListener('click', function (e) { if (Date.now() - (w._geser || 0) < 350) { e.preventDefault(); e.stopPropagation(); } }, true);
    v.addEventListener('mouseenter', stop); v.addEventListener('mouseleave', play);
    document.addEventListener('keydown', key); document.body.appendChild(w); document.documentElement.classList.add('tp-on');
    show(0); play(); w.querySelector('.tp-x').focus({ preventScroll: true }); return w;
  }
  function berlaku(b, now) {
    now = now || Date.now();
    return !(b.mulai && now < Date.parse(b.mulai + 'T00:00:00+07:00')) && !(b.sampai && now > Date.parse(b.sampai + 'T23:59:59+07:00'));
  }
  function event() {
    var e = window.TutoryEvent; if (!e || !e.aktif || (e.tampil !== 'semua' && page !== 'index.html')) return;
    var list = (e.banner || []).filter(function (b) { return berlaku(b); }); if (!list.length) return;
    var id = 'tutoryPop:' + list.map(function (b) { return b.gambar; }).join('|').slice(-200);
    try { if (!DRAF && sessionStorage.getItem(id)) return; } catch (x) {}
    var first = new Image(); first.onload = function () { setTimeout(function () { popup(list, { tutup: function () { try { if (!DRAF) sessionStorage.setItem(id, 1); } catch (x) {} } }); }, 900); }; first.src = pic(list[0].gambar);
  }

  window.TutoryKonten = { markup: markup, popup: popup, badan: badan, siap: siap, esc: esc, rp: rp, berlaku: berlaku, kategori: Object.keys(KAT) };
  if (page === 'admin.html') return;
  harga(); daftar(); artikel(); event();
})();
