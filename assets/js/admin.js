/* Admin Tutory: mengubah assets/data/*.js lalu mengirimnya ke GitHub, atau mengunduh filenya. */
(function () {
  'use strict';
  var K = window.TutoryKonten, esc = K.esc, rp = K.rp, $ = function (s, r) { return (r || document).querySelector(s); };
  var clone = function (o) { return JSON.parse(JSON.stringify(o)); };
  var data = { harga: clone(window.TutoryHarga), artikel: clone(window.TutoryArtikel), event: clone(window.TutoryEvent) };
  var NAMA = { harga: 'TutoryHarga', artikel: 'TutoryArtikel', event: 'TutoryEvent' };
  var gambar = {}, ubah = {}, edit = null, sibuk = false;
  var stat = $('#stat');
  function say(t, c) { stat.textContent = t; stat.className = c || ''; }
  function tandai(k) { ubah[k] = 1; say('Ada perubahan yang belum diterbitkan.'); }
  var src = function (p) { return gambar[p] || (window.PV || {})[p] || p; }; /* PV: foto di file preview */
  function isiFile(k) { return '/* Diubah lewat admin.html. */\nwindow.' + NAMA[k] + ' = ' + JSON.stringify(data[k], null, 1) + ';\n'; }
  function baca(t) { return JSON.parse(t.slice(t.indexOf('=', t.indexOf('window.Tutory')) + 1).trim().replace(/;\s*$/, '')); }

  /* tab */
  var tabs = [].slice.call(document.querySelectorAll('[role=tab]'));
  function buka(t, h) { tabs.forEach(function (b) { var on = b === t; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; $('#' + b.getAttribute('aria-controls')).hidden = !on; }); if (t.id === 't-lihat') lihat(h); else $('#p-lihat').innerHTML = ''; }
  tabs.forEach(function (b, i) { b.onclick = function () { buka(b); }; b.onkeydown = function (e) { var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { var n = tabs[(i + d + tabs.length) % tabs.length]; buka(n); n.focus(); } }; });

  /* harga */
  function tampilHarga() {
    var g = {}, h = '<h2>Harga</h2><p>Ganti sekali di sini, semua halaman ikut berubah. Harga coret boleh dikosongkan.</p>';
    data.harga.forEach(function (x, i) { (g[x.grup] = g[x.grup] || []).push(i); });
    Object.keys(g).forEach(function (n) {
      h += '<h3>' + esc(n) + '</h3><div class="ad-c"><div class="ad-h hd"><span>Paket</span><span>Harga (Rp)</span><span>Harga coret (Rp)</span><span></span></div>' + g[n].map(function (i) {
        var x = data.harga[i];
        return '<div class="ad-h" data-i="' + i + '"><b>' + esc(x.nama) + '</b><input inputmode="numeric" data-f="harga" aria-label="Harga ' + esc(x.nama) + '" value="' + rp(x.harga) + '"><input inputmode="numeric" data-f="coret" placeholder="Kosong" aria-label="Harga coret ' + esc(x.nama) + '" value="' + (x.coret ? rp(x.coret) : '') + '"><em></em></div>';
      }).join('') + '</div>';
    });
    $('#p-harga').innerHTML = h; document.querySelectorAll('.ad-h[data-i]').forEach(ket);
  }
  function ket(r) {
    var x = data.harga[r.getAttribute('data-i')], e = $('em', r), bad = !(x.harga > 0) || (x.coret && x.coret <= x.harga);
    e.className = bad ? 'bad' : ''; e.textContent = !(x.harga > 0) ? 'Isi harganya' : bad ? 'Harga coret harus lebih tinggi' : x.coret ? 'Hemat ' + rp(x.coret - x.harga) : '';
  }
  $('#p-harga').addEventListener('input', function (e) {
    var r = e.target.closest('.ad-h'), n = +e.target.value.replace(/\D/g, ''); data.harga[r.getAttribute('data-i')][e.target.getAttribute('data-f')] = n;
    e.target.value = n ? rp(n) : ''; ket(r); tandai('harga');
  });

  /* foto: diperkecil di browser sebelum disimpan */
  function foto(file, banner, cb) {
    if (!file) return; if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return say('Pakai foto JPG, PNG, atau WebP.', 'bad');
    var u = URL.createObjectURL(file), im = new Image();
    im.onerror = function () { say('Foto tidak bisa dibuka.', 'bad'); };
    im.onload = function () {
      var c = document.createElement('canvas'), x = c.getContext('2d'), w = im.naturalWidth, h = im.naturalHeight, beda = false;
      if (banner) {
        c.width = 1400; c.height = 1000; x.fillStyle = '#0b1b5c'; x.fillRect(0, 0, 1400, 1000);
        beda = Math.abs(w / h / 1.4 - 1) > .02; var s = beda ? Math.min(1400 / w, 1000 / h) : Math.max(1400 / w, 1000 / h);
        x.imageSmoothingQuality = 'high'; x.drawImage(im, (1400 - w * s) / 2, (1000 - h * s) / 2, w * s, h * s);
      } else { var k = Math.min(1, 1600 / w); c.width = Math.round(w * k); c.height = Math.round(h * k); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, c.width, c.height); }
      URL.revokeObjectURL(u); cb(c.toDataURL('image/jpeg', .88), beda);
    };
    im.src = u;
  }
  var slug = function (s) { return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60).replace(/-$/, ''); };
  var cap = function () { return Date.now().toString(36); };
  var hari = function () { var d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };

  /* artikel */
  function tampilArtikel() {
    var p = $('#p-artikel'); if (edit) return formArtikel(p);
    p.innerHTML = '<h2>Artikel</h2><p>Artikel terbaru muncul paling atas di halaman Artikel. Tiga artikel pertama (Writing Task 2, esai beasiswa, jadwal belajar) punya halaman sendiri dan tidak diubah dari sini.</p><p><button type="button" class="ad-b y" data-a="baru">Tulis artikel baru</button></p>' +
      (data.artikel.artikel.length ? data.artikel.artikel.map(function (a, i) {
        return '<div class="ad-c ad-i"><img src="' + esc(src(a.foto)) + '" alt=""><div><b>' + esc(a.judul) + '</b><small>' + esc(a.kategori) + ', ' + esc(a.tanggal) + (a.tampil === false ? ', disembunyikan' : '') + '</small></div><div class="ad-r"><button type="button" class="ad-b s" data-a="edit" data-i="' + i + '">Edit</button><button type="button" class="ad-b s d" data-a="hapus" data-i="' + i + '">Hapus</button></div></div>';
      }).join('') : '<div class="ad-c">Belum ada artikel dari admin.</div>') +
      '<label class="ad-cek"><input type="checkbox" id="segera"' + (data.artikel.segera !== false ? ' checked' : '') + '> Tampilkan topik berlabel "Segera hadir"</label>';
  }
  function formArtikel(p) {
    var a = edit.a, f = function (k, l, t, h) { return '<label>' + l + (t === 'area' ? '<textarea data-k="' + k + '">' + esc(a[k] || '') + '</textarea>' : '<input data-k="' + k + '" type="' + (t || 'text') + '" value="' + esc(a[k] || '') + '">') + (h ? '<small>' + h + '</small>' : '') + '</label>'; };
    p.innerHTML = '<h2>' + (edit.i < 0 ? 'Artikel baru' : 'Edit artikel') + '</h2><p></p><div class="ad-c">' + f('judul', 'Judul') + f('ringkas', 'Ringkasan', 'area', 'Satu atau dua kalimat, muncul di kartu artikel.') +
      '<div class="ad-g"><label>Kategori<select data-k="kategori">' + K.kategori.map(function (k) { return '<option' + (k === a.kategori ? ' selected' : '') + '>' + k + '</option>'; }).join('') + '</select></label>' + f('tanggal', 'Tanggal', 'date') + f('penulis', 'Penulis') + '</div>' +
      '<label>Foto utama<br><input type="file" accept="image/jpeg,image/png,image/webp" data-foto="utama"></label>' + (a.foto ? '<img class="ad-foto" src="' + esc(src(a.foto)) + '" alt="Foto utama">' : '') +
      '<label for="isi">Isi artikel</label><div class="ad-r"><button type="button" class="ad-b s" data-m="## |">Subjudul</button><button type="button" class="ad-b s" data-m="**|**">Tebal</button><button type="button" class="ad-b s" data-m="- |">Daftar</button><button type="button" class="ad-b s" data-m="1. |">Nomor</button><button type="button" class="ad-b s" data-m="> |">Kotak tips</button><button type="button" class="ad-b s" data-m="[|](https://)">Tautan</button><button type="button" class="ad-b s" data-a="fotoisi">Foto</button><input type="file" hidden id="fotoisi" data-foto="isi" accept="image/jpeg,image/png,image/webp"></div><textarea class="isi" id="isi" data-k="isi">' + esc(a.isi || '') + '</textarea><p></p>' +
      '<details' + (a.judul_en ? ' open' : '') + '><summary><b>Versi Inggris (boleh kosong)</b></summary><p>Kalau kosong, mode Inggris menampilkan teks Indonesianya.</p>' + f('judul_en', 'Judul (Inggris)') + f('ringkas_en', 'Ringkasan (Inggris)', 'area') + f('isi_en', 'Isi (Inggris)', 'area') + '</details><p></p>' +
      '<label class="ad-cek"><input type="checkbox" data-k="tampil"' + (a.tampil !== false ? ' checked' : '') + '> Tampilkan di website</label>' +
      '<div class="ad-r"><button type="button" class="ad-b y" data-a="simpan">Simpan artikel</button><button type="button" class="ad-b" data-a="lihat">Lihat di website</button><button type="button" class="ad-b" data-a="batal">Batal</button></div></div>';
  }
  $('#p-artikel').addEventListener('input', function (e) { var k = e.target.getAttribute('data-k'); if (k) { edit.a[k] = e.target.type === 'checkbox' ? e.target.checked : e.target.value; edit.kotor = true; } });
  $('#p-artikel').addEventListener('change', function (e) {
    if (e.target.id === 'segera') { data.artikel.segera = e.target.checked; return tandai('artikel'); }
    var w = e.target.getAttribute('data-foto'), ed = edit; if (!w) return;
    foto(e.target.files[0], false, function (d) {
      if (edit !== ed) return; var n = 'assets/img/artikel/' + (slug(ed.a.judul) || 'artikel') + '-' + cap() + '.jpg'; gambar[n] = d; ed.kotor = true;
      if (w === 'utama') { ed.a.foto = n; tampilArtikel(); } else { sisip('\n\n![|](' + n + ')\n\n'); }
    });
  });
  function sisip(m) {
    var t = $('#isi'), s = t.selectionStart, e = t.selectionEnd, p = m.split('|'), v = t.value, pre = v.slice(0, s);
    if (/^(#|-|1|>)/.test(m) && pre && !/\n$/.test(pre)) p[0] = (m[0] === '#' || m[0] === '>' ? '\n\n' : '\n') + p[0];
    t.value = pre + p[0] + v.slice(s, e) + p[1] + v.slice(e); edit.a.isi = t.value; edit.kotor = true; t.focus(); t.setSelectionRange(s + p[0].length, e + p[0].length);
  }
  $('#p-artikel').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return; var m = b.getAttribute('data-m'), a = b.getAttribute('data-a'), i = +b.getAttribute('data-i'), L = data.artikel.artikel;
    if (m) return sisip(m);
    if (a === 'fotoisi') return $('#fotoisi').click();
    if (a === 'baru') edit = { i: -1, a: { judul: '', ringkas: '', kategori: K.kategori[0], tanggal: hari(), penulis: 'Oleh Tim Tutory', foto: '', isi: '', tampil: true } };
    if (a === 'edit') edit = { i: i, a: clone(L[i]) };
    if (a === 'hapus') { if (!confirm('Hapus artikel "' + L[i].judul + '"?')) return; L.splice(i, 1); tandai('artikel'); }
    if (a === 'batal') { if (edit.kotor && !confirm('Buang tulisan yang belum disimpan?')) return; edit = null; }
    if (a === 'lihat') return keLihat('artikel.html?a=' + encodeURIComponent(edit.a.id || 'draf-artikel'));
    if (a === 'simpan') {
      var x = edit.a, kurang = !x.judul.trim() ? 'judul' : !x.ringkas.trim() ? 'ringkasan' : !x.foto ? 'foto utama' : !x.isi.trim() ? 'isi artikel' : !x.tanggal ? 'tanggal' : '';
      if (kurang) return say('Lengkapi dulu: ' + kurang + '.', 'bad');
      if (!x.id) { var id = slug(x.judul) || 'artikel', n = id, k = 2; while (L.some(function (y) { return y.id === n; })) n = id + '-' + k++; x.id = n; }
      if (edit.i < 0) L.unshift(x); else L[edit.i] = x; edit = null; tandai('artikel');
    }
    tampilArtikel(); scrollTo(0, 0);
  });

  /* pop-up event */
  var MAX = 5;
  function tampilEvent() {
    var E = data.event, B = E.banner;
    $('#p-event').innerHTML = '<h2>Pop-up event</h2><p>Ukuran banner 1400 x 1000. Kalau lebih dari satu, banner bergeser sendiri setiap 5 detik. Setelah ditutup, pop-up baru muncul lagi di kunjungan berikutnya.</p><div class="ad-c"><label class="ad-cek"><input type="checkbox" data-e="aktif"' + (E.aktif ? ' checked' : '') + '> Nyalakan pop-up</label><label>Muncul di<select data-e="tampil"><option value="beranda"' + (E.tampil !== 'semua' ? ' selected' : '') + '>Beranda saja</option><option value="semua"' + (E.tampil === 'semua' ? ' selected' : '') + '>Semua halaman</option></select></label></div>' +
      B.map(function (b, i) {
        var t = b.wa ? 'wa' : b.link ? 'link' : b._t || 'tidak', f = function (k, l, y, h) { return '<label>' + l + '<input type="' + (y || 'text') + '" data-k="' + k + '" value="' + esc(b[k] || '') + '">' + (h ? '<small>' + h + '</small>' : '') + '</label>'; };
        return '<div class="ad-c ad-e" data-i="' + i + '"><div><img src="' + esc(src(b.gambar)) + '" alt="Banner ' + (i + 1) + '"><div class="ad-r"><button type="button" class="ad-b s" data-a="naik" aria-label="Geser ke atas"' + (i ? '' : ' disabled') + '>Naik</button><button type="button" class="ad-b s" data-a="turun" aria-label="Geser ke bawah"' + (i < B.length - 1 ? '' : ' disabled') + '>Turun</button><button type="button" class="ad-b s d" data-a="hapus">Hapus</button></div></div><div><h3 style="margin-top:0">Banner ' + (i + 1) + (K.berlaku(b) ? '' : ' (di luar tanggal tayang)') + '</h3>' + f('judul', 'Keterangan banner', '', 'Dibaca oleh pembaca layar dan mesin pencari.') +
          '<label>Kalau banner diklik<select data-k="_t"><option value="wa"' + (t === 'wa' ? ' selected' : '') + '>Buka WhatsApp admin</option><option value="link"' + (t === 'link' ? ' selected' : '') + '>Buka tautan</option><option value="tidak"' + (t === 'tidak' ? ' selected' : '') + '>Tidak membuka apa-apa</option></select></label>' + (t === 'wa' ? f('wa', 'Isi pesan WhatsApp') : t === 'link' ? f('link', 'Alamat tautan', 'text', 'Contoh: https://forms.gle/...') : '') +
          '<div class="ad-g">' + f('mulai', 'Mulai tayang', 'date', 'Kosong berarti langsung.') + f('sampai', 'Terakhir tayang', 'date', 'Kosong berarti terus tayang.') + '</div></div></div>';
      }).join('') + (B.length < MAX ? '<div class="ad-c"><label>Tambah banner<br><input type="file" accept="image/jpeg,image/png,image/webp" id="tambah"></label></div>' : '') + '<button type="button" class="ad-b" data-a="coba"' + (B.length ? '' : ' disabled') + '>Coba pop-up</button>';
  }
  $('#p-event').addEventListener('input', function (e) {
    var k = e.target.getAttribute('data-k'), g = e.target.getAttribute('data-e'), c = e.target.closest('[data-i]');
    if (g) { data.event[g] = e.target.type === 'checkbox' ? e.target.checked : e.target.value; return tandai('event'); }
    if (!k) return; var b = data.event.banner[c.getAttribute('data-i')];
    if (k === '_t') { b.wa = e.target.value === 'wa' ? 'Halo Tutory English! Saya mau daftar event ini.' : ''; b.link = ''; b._t = e.target.value; tampilEvent(); } else b[k] = e.target.value;
    tandai('event');
  });
  $('#p-event').addEventListener('change', function (e) {
    if (e.target.id !== 'tambah') return;
    foto(e.target.files[0], true, function (d, beda) {
      var n = 'assets/img/event/event-' + cap() + '.jpg'; gambar[n] = d; data.event.banner.push({ gambar: n, judul: '', wa: 'Halo Tutory English! Saya mau daftar event ini.', link: '', mulai: '', sampai: '' });
      tampilEvent(); tandai('event'); if (beda) say('Rasio gambarnya bukan 1400 x 1000, jadi ada tepi biru supaya tidak terpotong.');
    });
  });
  $('#p-event').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return; var a = b.getAttribute('data-a'), B = data.event.banner;
    if (a === 'coba') return K.popup(B.map(function (x) { var y = clone(x); y.gambar = src(x.gambar); return y; }));
    var i = +b.closest('[data-i]').getAttribute('data-i');
    if (a === 'hapus') { if (!confirm('Hapus banner ' + (i + 1) + '?')) return; B.splice(i, 1); } else { var j = i + (a === 'naik' ? -1 : 1), t = B[i]; B[i] = B[j]; B[j] = t; }
    tampilEvent(); tandai('event');
  });

  /* Login: nama + kata sandi. Yang tertulis di sini hanya sidik kata sandinya, bukan kata sandinya.
     Login ini membuka halaman admin; izin mengubah website tetap ada di token GitHub, yang dikunci
     dengan kata sandi dan disimpan di browser ini saja. */
  var ORANG = ['jessen', 'sheren'], SIDIK = { g: 'VlTTLMZpaZ8/syuRoW+tSQ==', h: 'ZE402XfdOt6AgewQoITMftzmcbLEl5yez7GNoblHn5k=' };
  var LOK = 'tutoryAkun', SES = 'tutoryMasuk', atur = {}, coba = false, lokal = location.protocol === 'file:' || !!window.TutoryPratinjau;
  try { localStorage.removeItem('tutoryAdmin'); sessionStorage.removeItem('tutoryAdmin'); } catch (e) {}
  function simpanan() { try { return JSON.parse(localStorage.getItem(LOK) || 'null'); } catch (e) { return null; } }
  var b64 = function (b) { return btoa(String.fromCharCode.apply(null, new Uint8Array(b))); }, bin = function (s) { return Uint8Array.from(atob(s), function (c) { return c.charCodeAt(0); }); };
  function kunci(sandi, garam) {
    if (!window.crypto || !crypto.subtle) return Promise.reject(new Error('Buka halaman ini lewat alamat https:// supaya login bisa dipakai.'));
    return crypto.subtle.importKey('raw', new TextEncoder().encode(sandi), 'PBKDF2', false, ['deriveKey']).then(function (k) { return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: garam, iterations: 600000 }, k, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']); });
  }
  function cocok(sandi) {
    if (!window.crypto || !crypto.subtle) return Promise.reject(new Error('Buka halaman ini lewat alamat https:// supaya login bisa dipakai.'));
    return crypto.subtle.importKey('raw', new TextEncoder().encode(sandi), 'PBKDF2', false, ['deriveBits']).then(function (k) { return crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: bin(SIDIK.g), iterations: 600000 }, k, 256); }).then(function (b) { return b64(b) === SIDIK.h; });
  }
  function gembok(sandi, token) {
    var g = crypto.getRandomValues(new Uint8Array(16)), v = crypto.getRandomValues(new Uint8Array(12));
    return kunci(sandi, g).then(function (k) { return crypto.subtle.encrypt({ name: 'AES-GCM', iv: v }, k, new TextEncoder().encode(token)); }).then(function (d) { return { g: b64(g), v: b64(v), d: b64(d) }; });
  }
  function bukaGembok(sandi, a) {
    return kunci(sandi, bin(a.g)).then(function (k) { return crypto.subtle.decrypt({ name: 'AES-GCM', iv: bin(a.v) }, k, bin(a.d)).catch(function () { throw new Error('Sambungan GitHub di browser ini tidak bisa dibuka. Sambungkan lagi di tab Akun.'); }); }).then(function (d) { return new TextDecoder().decode(d); });
  }
  var CARA = '<details><summary><b>Cara membuat token GitHub</b></summary><ol><li>Masuk ke GitHub, klik foto profil, lalu Settings, Developer settings, Personal access tokens, Fine-grained tokens.</li><li>Klik Generate new token. Isi nama dan masa berlakunya.</li><li>Di Repository access, pilih Only select repositories, lalu pilih repository website ini saja.</li><li>Di Permissions, tambahkan Contents dengan akses Read and write.</li><li>Klik Generate token, salin, lalu tempel di sini.</li></ol></details>';
  function pesan(t, ok) { var p = $('#masuk .pesan'); p.textContent = t; p.classList.toggle('ok', !!ok); }
  function layarMasuk(info) {
    $('#ruang').hidden = $('#bar').hidden = $('#akun').hidden = true; $('#masuk').hidden = false;
    $('#masuk').innerHTML = '<div class="ad-c"><h1>Masuk</h1><p>Masuk untuk mengubah harga, artikel, dan pop-up event.</p><form id="fm"><label>Nama<input id="u" type="text" autocomplete="username" autocapitalize="none" required></label><label>Kata sandi<input id="s" type="password" autocomplete="current-password" required></label><button class="ad-b y" id="ok">Masuk</button><p class="pesan" role="alert"></p></form>' + (lokal && !(window.crypto && crypto.subtle) ? '<button type="button" class="ad-link" id="coba">Coba dulu tanpa login</button>' : '') + '</div>';
    if (info) pesan(info);
    $('#fm').onsubmit = function (e) { e.preventDefault(); masuk(); };
    if ($('#coba')) $('#coba').onclick = function () { coba = true; atur = { u: 'coba' }; ruang(); };
    $('#u').focus();
  }
  function masuk() {
    var u = $('#u').value.trim().toLowerCase(), s = $('#s').value; $('#ok').disabled = true; pesan('Memeriksa...', true);
    cocok(s).then(function (ya) { if (!ya || ORANG.indexOf(u) < 0) throw new Error('Nama atau kata sandi salah.'); atur = { u: u, s: s }; return bukaRuang(); })
      .catch(function (e) { atur = {}; pesan(e.message); $('#ok').disabled = false; $('#s').value = ''; $('#s').focus(); });
  }
  /* pakai sambungan GitHub yang tersimpan kalau ada; kalau gagal, admin tetap terbuka */
  function bukaRuang() {
    var a = simpanan(); sesi(); if (!a) { ruang(); return Promise.resolve(); }
    return bukaGembok(atur.s, a).then(function (t) { atur.repo = a.repo; atur.token = t; return muat(); }).then(function () { ruang(); }, function (e) { atur.token = ''; ruang(); say(e.message, 'bad'); });
  }
  /* selama tab ini terbuka, memuat ulang halaman tidak perlu login lagi */
  function sesi() { try { sessionStorage.setItem(SES, JSON.stringify({ u: atur.u, s: atur.s })); } catch (e) {} }
  function ruang() {
    $('#masuk').innerHTML = ''; $('#masuk').hidden = true; $('#ruang').hidden = $('#bar').hidden = $('#akun').hidden = false; $('#siapa').textContent = 'Halo, ' + atur.u.charAt(0).toUpperCase() + atur.u.slice(1);
    tampilHarga(); tampilArtikel(); tampilEvent(); tampilAtur(); buka(tabs[0]); say(atur.token ? 'Tersambung ke ' + atur.repo + '.' : 'Belum ada perubahan.', atur.token ? 'ok' : '');
  }
  $('#keluar').onclick = function () {
    if (kotor() && !confirm('Ada perubahan yang belum diterbitkan. Tetap keluar dan membuangnya?')) return;
    try { sessionStorage.removeItem(SES); } catch (e) {} ubah = {}; edit = null; location.reload();
  };
  function tampilAtur() {
    $('#p-atur').innerHTML = '<h2>Akun</h2>' + (atur.token ? '<div class="ad-c"><p>Tersambung ke <b>' + esc(atur.repo) + '</b>. Tombol Terbitkan siap dipakai di browser ini.</p><button type="button" class="ad-b d" id="putus">Putuskan GitHub dari browser ini</button></div>' :
      '<p>Sambungkan GitHub sekali di browser ini supaya tombol Terbitkan bisa dipakai. Setelah itu kamu cukup masuk dengan nama dan kata sandi.</p><form class="ad-c" id="fg"><label>Repository GitHub<input id="repo" autocomplete="off" required placeholder="namaakun/nama-repository"></label><label>Token GitHub<input id="token" type="password" autocomplete="off" required><small>Dikunci dengan kata sandi login dan hanya disimpan di browser ini. Jangan dibagikan.</small></label><p><button class="ad-b y" id="sambung">Sambungkan</button></p>' + CARA + '</form>');
    if (atur.token) $('#putus').onclick = function () { if (!confirm('Putuskan GitHub dari browser ini?')) return; try { localStorage.removeItem(LOK); } catch (e) {} atur.token = ''; tampilAtur(); say('GitHub diputuskan dari browser ini.'); };
    else $('#fg').onsubmit = function (e) {
      e.preventDefault(); if (coba) return say('Sambungan GitHub dipakai dari website online.', 'bad');
      var r = $('#repo').value.trim().replace(/^https?:\/\/github\.com\//, '').replace(/(\.git)?\/*$/, ''), t = $('#token').value.trim();
      if (!/^[\w.-]+\/[\w.-]+$/.test(r)) return say('Tulis repository seperti ini: namaakun/nama-repository.', 'bad');
      kerja('Memeriksa token ke GitHub...', function () { atur.repo = r; atur.token = t; return muat().then(function () { return gembok(atur.s, t); }).then(function (x) { x.repo = r; localStorage.setItem(LOK, JSON.stringify(x)); tampilAtur(); say('Tersambung ke ' + r + '. Sekarang kamu bisa menerbitkan.', 'ok'); }); }).then(function (ok) { if (!ok) atur.token = ''; });
    };
  }

  /* pratinjau: halaman asli dibuka di bingkai, isinya diambil dari draf di bawah */
  var HAL = [['index.html', 'Beranda'], ['programs.html', 'Program & Harga'], ['programs-ielts.html', 'Persiapan IELTS'], ['programs-scholarship.html', 'IELTS + Beasiswa'], ['programs-scholarship-prep.html', 'Persiapan Beasiswa'], ['programs-official-test.html', 'Tes Resmi IELTS'], ['programs-general.html', 'Bahasa Inggris Umum'], ['programs-toefl.html', 'Persiapan TOEFL'], ['class-basic-coaching.html', 'Detail Basic Coaching'], ['class-scholarship-2027.html', 'Detail Beasiswa 2027'], ['articles.html', 'Artikel']];
  var lebar = 1280, hal = 'index.html';
  function draf() {
    var a = clone(data.artikel);
    if (edit) { var x = clone(edit.a); x.id = x.id || 'draf-artikel'; x.judul = x.judul || 'Judul artikel'; x.tampil = true; if (edit.i < 0) a.artikel.unshift(x); else a.artikel[edit.i] = x; }
    window.TutoryDraf = { harga: clone(data.harga), artikel: a, event: clone(data.event), gambar: Object.assign({}, window.PV, gambar) }; return a.artikel;
  }
  function lihat(h) {
    var arts = draf(), L = HAL.concat(arts.map(function (a) { return ['artikel.html?a=' + encodeURIComponent(a.id), 'Artikel: ' + a.judul]; }));
    if (h) hal = h; if (!L.some(function (x) { return x[0] === hal; })) hal = 'index.html';
    $('#p-lihat').innerHTML = '<h2>Pratinjau website</h2><p>Beginilah website setelah diterbitkan. Pengunjung belum melihat perubahan ini.</p><div class="ad-pt"><label>Halaman<select id="hal">' + L.map(function (x) { return '<option value="' + esc(x[0]) + '"' + (x[0] === hal ? ' selected' : '') + '>' + esc(x[1]) + '</option>'; }).join('') + '</select></label><div class="ad-r"><button type="button" class="ad-b" data-l="1280" aria-pressed="' + (lebar === 1280) + '">Laptop</button><button type="button" class="ad-b" data-l="390" aria-pressed="' + (lebar === 390) + '">HP</button></div></div><div class="ad-lay"><iframe title="Pratinjau website" id="bingkai"></iframe></div>';
    $('#hal').onchange = function () { hal = this.value; isi(); };
    document.querySelectorAll('#p-lihat [data-l]').forEach(function (b) { b.onclick = function () { lebar = +b.getAttribute('data-l'); document.querySelectorAll('#p-lihat [data-l]').forEach(function (c) { c.setAttribute('aria-pressed', c === b); }); ukur(); isi(); }; });
    ukur(); isi();
  }
  function isi() { var f = $('#bingkai'); if (window.TutoryPratinjau) window.TutoryPratinjau(f, hal); else f.src = hal; }
  function ukur() {
    var f = $('#bingkai'); if (!f) return; var w = $('#p-lihat').clientWidth; if (!w) return;
    var k = Math.min(1, w / lebar), t = lebar === 390 ? 760 : 800; f.style.width = lebar + 'px'; f.style.height = t + 'px'; f.style.transform = k < 1 ? 'scale(' + k + ')' : ''; f.parentNode.style.width = lebar * k + 'px'; f.parentNode.style.height = t * k + 'px';
  }
  addEventListener('resize', ukur);
  function keLihat(h) { buka($('#t-lihat'), h); scrollTo(0, 0); }
  $('#pratinjau').onclick = function () {
    var t = tabs.filter(function (b) { return b.getAttribute('aria-selected') === 'true'; })[0].id;
    keLihat(edit && t === 't-artikel' ? 'artikel.html?a=' + encodeURIComponent(edit.a.id || 'draf-artikel') : t === 't-harga' ? 'programs-ielts.html' : t === 't-artikel' ? 'articles.html' : t === 't-event' ? 'index.html' : hal);
  };

  /* GitHub */
  function api(path, opt) {
    opt = opt || {}; return fetch('https://api.github.com/repos/' + atur.repo + path, { method: opt.method || 'GET', cache: 'no-store', headers: { Authorization: 'Bearer ' + atur.token, Accept: opt.raw ? 'application/vnd.github.raw+json' : 'application/vnd.github+json' }, body: opt.body ? JSON.stringify(opt.body) : undefined }).then(function (r) {
      if (!r.ok) { var e = new Error({ 401: 'Token salah atau sudah kedaluwarsa.', 403: 'Token belum punya izin Contents: Read and write.', 404: 'Repository atau file tidak ditemukan. Cek nama repository dan izin token.', 409: 'Isi GitHub baru saja berubah. Coba lagi.', 422: 'Isi GitHub baru saja berubah. Coba lagi.' }[r.status] || 'GitHub menolak permintaan (' + r.status + ').'); e.status = r.status; throw e; }
      return opt.raw ? r.text() : r.json();
    }, function () { throw new Error('Tidak bisa menghubungi GitHub. Cek internetmu.'); });
  }
  function kerja(t, f) {
    if (sibuk) return Promise.resolve(false); sibuk = true; say(t); $('#terbit').disabled = true;
    return f().then(function () { return true; }, function (e) { say(e.message, 'bad'); return false; }).then(function (r) { sibuk = false; $('#terbit').disabled = false; return r; });
  }
  var FILES = Object.keys(NAMA), asal = {}, dasar = {}; FILES.forEach(function (k) { dasar[k] = JSON.stringify(window[NAMA[k]]); });
  /* ambil isi terbaru dari GitHub, karena website bisa tertinggal beberapa menit */
  function muat() {
    return api('').then(function (r) { atur.branch = r.default_branch; if (r.permissions && !r.permissions.push) throw new Error('Token belum punya izin Contents: Read and write.'); return Promise.all(FILES.map(ambil)); }).then(function (t) {
      var beda = FILES.filter(function (k, i) { return ubah[k] && JSON.stringify(baca(t[i])) !== dasar[k]; });
      if (beda.length) throw new Error('Data ' + beda.join(', ') + ' di GitHub lebih baru dari yang kamu ubah. Catat perubahanmu, muat ulang halaman ini, lalu ulangi.');
      FILES.forEach(function (k, i) { asal[k] = t[i]; if (!ubah[k]) data[k] = baca(t[i]); dasar[k] = JSON.stringify(baca(t[i])); });
      if (!$('#ruang').hidden) { tampilHarga(); if (!edit) tampilArtikel(); tampilEvent(); }
    });
  }
  function ambil(k) { return api('/contents/assets/data/' + k + '.js?ref=' + encodeURIComponent(atur.branch), { raw: 1 }).catch(function (e) { if (e.status === 404) throw new Error('File assets/data/' + k + '.js belum ada di GitHub. Upload dulu website versi terbaru.'); throw e; }); }
  function daftarFile() {
    var teks = FILES.filter(function (k) { return ubah[k]; }), t = teks.map(function (k) { return isiFile(k); }), all = t.join('');
    var o = teks.map(function (k, i) { return { path: 'assets/data/' + k + '.js', content: t[i], encoding: 'utf-8' }; });
    Object.keys(gambar).forEach(function (n) { if (all.indexOf(n) >= 0) o.push({ path: n, content: gambar[n].split(',')[1], encoding: 'base64' }); });
    return o;
  }
  function cek() {
    if (edit) { buka(tabs[1]); return 'Simpan atau batalkan dulu artikel yang sedang ditulis.'; }
    if (data.harga.some(function (x) { return !(x.harga > 0) || (x.coret && x.coret <= x.harga); })) { buka(tabs[0]); return 'Ada harga yang belum benar. Lihat tulisan merah.'; }
    var b = data.event.banner.filter(function (x) { return !x.judul.trim() || (x._t === 'link' && !/^https?:\/\//.test(x.link)) || (x.link && !/^https?:\/\//.test(x.link)) || (x.mulai && x.sampai && x.mulai > x.sampai); })[0];
    if (b) { buka(tabs[2]); return 'Cek banner ' + (data.event.banner.indexOf(b) + 1) + ': isi keterangannya, pastikan tautan diawali https:// dan tanggalnya berurutan.'; }
    data.event.banner.forEach(function (x) { delete x._t; });
    return Object.keys(ubah).length ? '' : 'Belum ada perubahan.';
  }
  $('#terbit').onclick = function () {
    var c = cek(); if (c) return say(c, 'bad'); if (!atur.token) { buka($('#t-atur')); return say('Sambungkan GitHub sekali dulu di sini, lalu klik Terbitkan lagi.', 'bad'); }
    var f = daftarFile(), kirim = Object.keys(ubah);
    if (!confirm('Terbitkan ' + f.length + ' file ke website?')) return;
    kerja('Menerbitkan...', function () {
      var head;
      return (atur.branch && asal[kirim[0]] ? Promise.resolve() : muat()).then(function () { return api('/git/ref/heads/' + atur.branch); }).then(function (r) { head = r.object.sha; return Promise.all(kirim.map(ambil)); }).then(function (t) {
        kirim.forEach(function (k, i) { if (t[i] !== asal[k]) throw new Error('Data ' + k + ' sudah diubah dari tempat lain. Muat ulang halaman ini supaya perubahan itu tidak tertimpa.'); });
        return Promise.all([api('/git/commits/' + head)].concat(f.map(function (x) { return api('/git/blobs', { method: 'POST', body: { content: x.content, encoding: x.encoding } }); })));
      }).then(function (r) { return api('/git/trees', { method: 'POST', body: { base_tree: r[0].tree.sha, tree: f.map(function (x, i) { return { path: x.path, mode: '100644', type: 'blob', sha: r[i + 1].sha }; }) } }); })
        .then(function (t) { return api('/git/commits', { method: 'POST', body: { message: 'Perbarui ' + kirim.join(', ') + ' lewat admin (' + atur.u + ')', tree: t.sha, parents: [head] } }); })
        .then(function (c) { return api('/git/refs/heads/' + atur.branch, { method: 'PATCH', body: { sha: c.sha } }); })
        .then(function () { kirim.forEach(function (k) { asal[k] = isiFile(k); dasar[k] = JSON.stringify(data[k]); }); ubah = {}; say('Terkirim. Website biasanya berubah dalam beberapa menit.', 'ok'); });
    });
  };
  $('#unduh').onclick = function () {
    var c = cek(); if (c) return say(c, 'bad'); var f = daftarFile();
    f.forEach(function (x, i) { setTimeout(function () { var a = document.createElement('a'); a.href = x.encoding === 'base64' ? gambar[x.path] : URL.createObjectURL(new Blob([x.content], { type: 'text/javascript' })); a.download = x.path.split('/').pop(); document.body.appendChild(a); a.click(); a.remove(); }, i * 400); });
    say('Upload ke GitHub sesuai foldernya: ' + f.map(function (x) { return x.path; }).join(', '));
  };
  function kotor() { return Object.keys(ubah).length > 0 || !!(edit && edit.kotor); }
  addEventListener('beforeunload', function (e) { if (kotor()) e.preventDefault(); });
  var lama = null; try { lama = JSON.parse(sessionStorage.getItem(SES) || 'null'); } catch (e) {}
  if (lama && lama.s && ORANG.indexOf(lama.u) >= 0) { atur = lama; $('#masuk').innerHTML = '<div class="ad-c"><p class="pesan ok" role="status">Membuka admin...</p></div>'; bukaRuang(); } else layarMasuk();
})();
