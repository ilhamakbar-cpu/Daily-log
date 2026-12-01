/* ===== OTH-5c2d2a-end ===== */
/* ===== OTH-5c2d2b-begin (23 Nov 2026): Sinaps > Hafalan, bagian 5c-2d-2b: PROGRES HAFAL di tiap baris DAFTAR surah Ruang hafal ("3 dari 7 ayat · 43%" + bilah 4 px di bawah "arti · N ayat"). HANYA surah yang sudah ada ayat hafalnya (kosong = tanpa baris tambahan, supaya daftar 38 sampai 114 surah tidak jadi papan dasbor); belum siap atau versi lebih baru = tanpa baris (tidak menulis "Memuat" di puluhan baris). Memakai fungsi murni 5c-2a (`hfhProgres`, `hfhLabel`), keadaan 5c-2b (`HFN`), dan aturan teks 5c-2d-2a (`hfrProgTeks`). Pembungkus `hfrItems` (render awal, hasil cari, kembali dari surah) + `hfrListApply()` yang memperbarui di TEMPAT sesudah catatan selesai dimuat. Hanya membaca: tanpa penyimpanan baru. Membalik: hapus blok ini dan CSS OTH-5c2d2b. ===== */
function hfrLpTeks(pr, siap, blok) {   // MURNI: progres satu surah + keadaan catatan -> { m, teks, persen }; m = jalan | penuh, selain itu '' (kosong, belum siap, versi baru, tak sah = tanpa baris)
  const x = hfrProgTeks(pr, siap, blok);
  return x.m === 'jalan' || x.m === 'penuh' ? x : { m: '', teks: '', persen: 0 };
}
function hfrLpIsi(x) {   // MURNI: { m, teks, persen } -> baris progres daftar (teks polos + bilah dekoratif); m kosong = ''
  if (!x || !x.m) return '';
  return '<span class="hfr-lp" data-m="' + x.m + '"><span class="hfr-lp-t">' + esc(x.teks) + '</span><span class="hfr-lp-b" aria-hidden="true"><span class="hfr-lp-f" style="width:' + x.persen + '%"></span></span></span>';
}
function hfrLpKini(n) { return hfrLpTeks(hfhProgres(HFN.ready ? HFN.data.hafal : null, n), HFN.ready, HFN.blocked); }
{ const b = hfrItems; hfrItems = function () {   // baris progres dipasang di akhir `.hfr-nm` tiap baris (sebelum nama Arab); fungsi asli (DL.oth5a.items) tetap murni
  const x = b.apply(this, arguments); if (!HFN.ready || HFN.blocked) return x;
  return x.replace(/<button class="hfr-row"[^>]*data-n="(\d+)"[\s\S]*?<\/span><span class="hfr-ar"/g, (m, n) => { const p = hfrLpIsi(hfrLpKini(Number(n))); return p ? m.replace(/<\/span><span class="hfr-ar"$/, () => p + '</span><span class="hfr-ar"') : m; });
}; }
function hfrListApply() {   // perbarui baris progres daftar di tempat (elemen daftar dan fokus tetap); tanpa daftar (surah terbuka) = diam
  const ul = $('#hfrList'); if (!ul || HFR.n) return;
  ul.querySelectorAll('button.hfr-row[data-n]').forEach(bt => {
    const nm = bt.querySelector('.hfr-nm'); if (!nm) return;
    const x = hfrLpKini(Number(bt.dataset.n)), cur = nm.querySelector('.hfr-lp');
    if (!x.m) { if (cur) cur.remove(); return; }
    if (!cur) { nm.insertAdjacentHTML('beforeend', hfrLpIsi(x)); return; }
    cur.setAttribute('data-m', x.m);
    const t = cur.querySelector('.hfr-lp-t'), f = cur.querySelector('.hfr-lp-f');
    if (t && t.textContent !== x.teks) t.textContent = x.teks;
    if (f) f.style.width = x.persen + '%';
  });
}
function hfrListMuat() { if (HFR.n || HFN.ready || !$('#hfrList')) return; hfnLoad().then(hfrListApply); }   // daftar tampil tapi catatan belum siap: muat lalu pasang baris (gagal atau waktu habis = tetap tanpa baris, tanpa pesan)
{ const b = hfrMount; hfrMount = function () { const r = b.apply(this, arguments); hfrListMuat(); return r; }; }
{ const b = hfrDraw; hfrDraw = function () { b.apply(this, arguments); hfrListMuat(); }; }
window.DL = Object.freeze(Object.assign({}, window.DL, { oth5c2d2b: Object.freeze({ teks: hfrLpTeks, isi: hfrLpIsi, kini: hfrLpKini, items: hfrItems, apply: hfrListApply, muat: hfrListMuat }) }));
/* ===== OTH-5c2d2b-end ===== */
/* ===== OTH-5c2d2c1-begin (23 Nov 2026): Sinaps > Hafalan, bagian 5c-2d-2c-1: tombol "Tandai semua" dan "Kosongkan" di judul surah Ruang hafal, KEDUANYA lewat lembar konfirmasi (openSheet; tindakan menyentuh puluhan sampai ratusan ayat dan hanya bisa dibalik dengan tangan). Memakai `hfnSemua` / `hfnKosong` (5c-2b: satu pintu tulis, antrean simpan yang ada; menulis HANYA bila ada yang berubah). Tombol mati (`aria-disabled`) bila catatan belum siap, versi baru, atau tidak ada yang bisa diubah (penuh = Tandai semua mati; belum ada = Kosongkan mati); mengetuk tombol mati = toast alasan, tidak ada lembar. Setelah konfirmasi: keadaan dibaca ulang (surah harus sama), hasil lewat `hfrHfApply` (ayat, progres, tombol ikut tanpa gambar ulang). Tidak ada penyimpanan baru. Belum ada rentang hafal (5c-2d-2c-2). Membalik: hapus blok ini dan blok CSS-nya. ===== */
function hfrBkKeadaan(pr, siap, blok) {   // MURNI: progres + keadaan catatan -> { semua:{mati,kode}, kosong:{mati,kode} } beku; progres tak sah = null; kode '' bila aktif
  if (!pr || typeof pr !== 'object' || !Number.isInteger(pr.hafal) || !Number.isInteger(pr.total) || pr.total < 1 || pr.hafal < 0 || pr.hafal > pr.total) return null;
  const k = (m, c) => Object.freeze({ mati: m, kode: c });
  if (!siap) return Object.freeze({ semua: k(true, 'belum_siap'), kosong: k(true, 'belum_siap') });
  if (blok) return Object.freeze({ semua: k(true, 'versi_baru'), kosong: k(true, 'versi_baru') });
  return Object.freeze({ semua: pr.hafal >= pr.total ? k(true, 'sudah_semua') : k(false, ''), kosong: pr.hafal <= 0 ? k(true, 'belum_ada') : k(false, '') });
}
function hfrBkPesan(kode) {   // MURNI: kode -> kalimat toast
  if (kode === 'sudah_semua') return 'Semua ayat surah ini sudah ditandai hafal.';
  if (kode === 'belum_ada') return 'Belum ada ayat yang ditandai hafal.';
  return hfrHfPesan(kode);
}
function hfrBkKonfirm(jenis, nama, pr) {   // MURNI: jenis semua | kosong + nama surah + progres -> { title, note, label, danger } atau null
  if (!pr || !Number.isInteger(pr.hafal) || !Number.isInteger(pr.total) || pr.total < 1) return null;
  const s = String(nama || '').trim() || 'ini';
  if (jenis === 'semua') return Object.freeze({ title: 'Tandai semua ayat hafal?', note: 'Semua ' + pr.total + ' ayat surah ' + s + ' akan ditandai hafal' + (pr.hafal > 0 ? ' (' + pr.hafal + ' ayat sudah ditandai sebelumnya).' : '.') + ' Tanda bisa dilepas lagi satu per satu atau lewat Kosongkan.', label: 'Tandai semua', danger: false });
  if (jenis === 'kosong') return Object.freeze({ title: 'Kosongkan tanda hafal?', note: pr.hafal + ' tanda hafal di surah ' + s + ' akan dihapus. Ayatnya sendiri tidak terhapus dan bisa ditandai lagi.', label: 'Kosongkan', danger: true });
  return null;
}
function hfrBkHtml(pr, siap, blok) {   // MURNI: baris dua tombol; progres tak sah = teks kosong
  const x = hfrBkKeadaan(pr, siap, blok); if (!x) return '';
  const t = (q, lb, s) => '<button class="btn sm' + (s.mati ? ' mati' : '') + '" type="button" data-q="' + q + '" data-fk="hfr-mb-' + (q === 'hfrBkSemua' ? 'semua' : 'kosong') + '"' + (s.mati ? ' aria-disabled="true"' : '') + '>' + lb + '</button>';
  return '<div class="hfr-mb" id="hfrMb" role="group" aria-label="Tanda hafal seluruh surah">' + t('hfrBkSemua', 'Tandai semua', x.semua) + t('hfrBkKosong', 'Kosongkan', x.kosong) + '</div>';
}
function hfrBkKini() { return HFR.n ? hfhProgres(HFN.ready ? HFN.data.hafal : null, HFR.n) : null; }
{ const b = hfrHtml; hfrHtml = function () {   // dua tombol tepat sesudah baris progres di judul surah (hanya saat ayat tampil)
  const x = b.apply(this, arguments); if (!(HFR.n && HFR.st === 'ok' && HFR.s)) return x;
  const h = hfrBkHtml(hfrBkKini(), HFN.ready, HFN.blocked); if (!h) return x;
  return x.replace(/(<div class="hfr-prog"[^>]*>[\s\S]*?<\/div>)(<\/div>)/, (m, a, c) => a + h + c);
}; }
function hfrBkApply() {   // perbarui keadaan tombol di tempat (elemen dan fokus tetap)
  const r = $('#hfrMb'); if (!r || !HFR.n) return;
  const x = hfrBkKeadaan(hfrBkKini(), HFN.ready, HFN.blocked); if (!x) { r.remove(); return; }
  [['hfrBkSemua', x.semua], ['hfrBkKosong', x.kosong]].forEach(([q, s]) => { const k = r.querySelector('[data-q="' + q + '"]'); if (!k) return; k.classList.toggle('mati', s.mati); if (s.mati) k.setAttribute('aria-disabled', 'true'); else k.removeAttribute('aria-disabled'); });
}
{ const b = hfrHfApply; hfrHfApply = function () { const v = b.apply(this, arguments); hfrBkApply(); return v; }; }
function hfrBkJalan(jenis, n) {   // jalankan sesudah konfirmasi; surah harus masih yang sama
  if (HFR.n !== n || HFR.st !== 'ok') { closeSheet(); return Promise.resolve(); }
  closeSheet();
  return (jenis === 'semua' ? hfnSemua(n) : hfnKosong(n)).then(r => {
    if (!r || !r.ok) toast(hfrHfPesan(r && r.kode));
    else if (!r.ubah) toast(hfrBkPesan(jenis === 'semua' ? 'sudah_semua' : 'belum_ada'));
    else { const p = hfhProgres(HFN.data.hafal, n); toast(jenis === 'semua' ? 'Semua ' + p.total + ' ayat ditandai hafal' : 'Tanda hafal surah ini dikosongkan'); }
    hfrHfApply();
  }, () => { toast(hfrHfPesan('')); hfrHfApply(); });
}
function hfrBkBuka(jenis, el) {
  if (!hfvOn() || HFR.st !== 'ok' || !HFR.s || !HFR.n) return;
  if (!HFN.ready) { toast(hfrHfPesan('belum_siap')); hfnLoad().then(hfrHfApply); return; }
  const x = hfrBkKeadaan(hfrBkKini(), HFN.ready, HFN.blocked); if (!x) return;
  const s = jenis === 'semua' ? x.semua : x.kosong; if (s.mati) { toast(hfrBkPesan(s.kode)); return; }
  const n = HFR.n, kf = hfrBkKonfirm(jenis, HFR.s.latin || HFR.s.nama || '', hfrBkKini()); if (!kf) return;
  openSheet({ title: kf.title, note: kf.note, actions: [closeBtn, { label: kf.label, primary: !kf.danger, danger: kf.danger, fn: () => hfrBkJalan(jenis, n) }] });
}
QACT.hfrBkSemua = el => hfrBkBuka('semua', el);
QACT.hfrBkKosong = el => hfrBkBuka('kosong', el);
window.DL = Object.freeze(Object.assign({}, window.DL, { oth5c2d2c1: Object.freeze({ keadaan: hfrBkKeadaan, pesan: hfrBkPesan, konfirm: hfrBkKonfirm, html: hfrBkHtml, apply: hfrBkApply, kini: hfrBkKini }) }));
/* ===== OTH-5c2d2c1-end ===== */
/* ===== OTH-5c2d2c2a-begin (23 Nov 2026): Sinaps > Hafalan, bagian 5c-2d-2c-2a: LOGIKA MURNI rentang hafal. `hfhParse(teks, n)` MEMBACA teks rentang seperti "1-5, 7, 9-11" menjadi daftar ayat sah surah n (kebalikan dari `hfhRentang` yang hanya memformat); `hfhTerap(data, n, ayat, nilai)` menandai (true) atau melepas (false) BANYAK ayat sekaligus dalam satu hasil; `hfhTerapTeks` = keduanya; `hfhPesanRentang(kode, detail)` = kode galat -> kalimat. Hanya hitung: TIDAK menulis, TIDAK menyimpan, belum ada isian, tombol, atau tampilan (2c-2b tampilan teks rentang, 2c-2c isian dan penulisan lewat satu pintu `hfn*`). Pemisah bagian: koma, titik koma, koma Arab, baris baru; tanda rentang: strip, tanda pisah (en dash), tanda pisah panjang, tanda minus; angka Latin, Arab-Indik, dan Persia diterima; bagian kosong (mis. koma di ujung) dilewati. Galat dilaporkan menurut bagian PERTAMA yang salah (kiri ke kanan). Batas teks (1000 huruf, 150 bagian) dipilih supaya SEMUA keadaan yang bisa ditampilkan `hfhRentang` bisa dibaca balik (kasus terburuk: surah 2 dengan ayat selang-seling = 143 bagian, sekitar 715 huruf). Membalik: hapus blok ini. ===== */
const HFRT = Object.freeze({ maxPanjang: 1000, maxBagian: 150, maxAngka: 6 });
function hfrtAngka(s) {   // MURNI: angka Arab-Indik (U+0660..0669) dan Persia (U+06F0..06F9) -> angka Latin; tanda pisah dan minus -> strip; pemisah Arab -> pemisah biasa
  return s.replace(/[\u0660-\u0669]/g, c => String(c.charCodeAt(0) - 0x660)).replace(/[\u06F0-\u06F9]/g, c => String(c.charCodeAt(0) - 0x6F0))
    .replace(/[\u2010-\u2015\u2212]/g, '-').replace(/[\u060C\u061B;\r\n]/g, ',');
}
function hfhParse(teks, n) {   // MURNI: teks rentang + nomor surah -> { ok:true, ayat:[naik, tanpa ganda] (beku), bagian, total } atau { ok:false, kode, detail? } (beku); tidak melempar; kode: surah_tak_sah | kosong | terlalu_panjang | terlalu_banyak | format_salah | ayat_di_luar | rentang_terbalik
  const g = (kode, detail) => Object.freeze(detail === undefined ? { ok: false, kode } : { ok: false, kode, detail });
  const k = hfzNo(n); if (!k) return g('surah_tak_sah');
  if (typeof teks !== 'string') return g('kosong');
  if (teks.length > HFRT.maxPanjang) return g('terlalu_panjang');
  const total = QR_SURAH[k - 1][2], bag = hfrtAngka(teks).split(',').map(x => x.trim()).filter(x => x.length);
  if (!bag.length) return g('kosong');
  if (bag.length > HFRT.maxBagian) return g('terlalu_banyak', bag.length);
  const re1 = new RegExp('^([0-9]{1,' + HFRT.maxAngka + '})$'), re2 = new RegExp('^([0-9]{1,' + HFRT.maxAngka + '})\\s*-\\s*([0-9]{1,' + HFRT.maxAngka + '})$'), pot = x => x.length > 12 ? x.slice(0, 12) + '…' : x, s = new Set();
  for (const b of bag) {
    const m1 = re1.exec(b), m2 = m1 ? null : re2.exec(b); if (!m1 && !m2) return g('format_salah', pot(b));
    const x = Number(m1 ? m1[1] : m2[1]), y = Number(m1 ? m1[1] : m2[2]);
    if (x > y) return g('rentang_terbalik', pot(b));
    if (x < 1 || y > total) return g('ayat_di_luar', pot(b));
    for (let a = x; a <= y; a++) s.add(a);
  }
  return Object.freeze({ ok: true, ayat: Object.freeze([...s].sort((p, q) => p - q)), bagian: bag.length, total });
}
function hfhTerap(data, n, ayat, nilai) {   // MURNI: tandai (nilai true) atau lepas (false) BANYAK ayat surah n -> { ok:true, ubah, jumlah (ayat yang benar-benar berubah), data } atau { ok:false, kode: surah_tak_sah | nilai_tak_sah | kosong | ayat_tak_sah }; ubah=false dan jumlah=0 bila tidak ada yang berubah; data selalu versi bersih; satu ayat tak sah di daftar = seluruh daftar ditolak
  const k = hfzNo(n); if (!k) return Object.freeze({ ok: false, kode: 'surah_tak_sah' });
  if (nilai !== true && nilai !== false) return Object.freeze({ ok: false, kode: 'nilai_tak_sah' });
  if (!Array.isArray(ayat) || !ayat.length) return Object.freeze({ ok: false, kode: 'kosong' });
  const v = []; for (const a of ayat) { const x = typeof a === 'number' ? hfhAyat(k, a) : 0; if (!x) return Object.freeze({ ok: false, kode: 'ayat_tak_sah' }); v.push(x); }
  const d = hfhBersih(data), cur = d[String(k)] || [], s = new Set(cur); let jumlah = 0;
  v.forEach(x => { if (nilai ? !s.has(x) : s.has(x)) { jumlah++; if (nilai) s.add(x); else s.delete(x); } });
  if (!jumlah) return Object.freeze({ ok: true, ubah: false, jumlah: 0, data: d });
  const o = Object.assign({}, d), nx = [...s].sort((p, q) => p - q); if (nx.length) o[String(k)] = Object.freeze(nx); else delete o[String(k)];
  return Object.freeze({ ok: true, ubah: true, jumlah, data: Object.freeze(o) });
}
function hfhTerapTeks(data, n, teks, nilai) {   // MURNI: baca teks rentang lalu terapkan -> { ok:true, ubah, jumlah, data, ayat (daftar yang ditulis) } atau galat dari hfhParse / hfhTerap
  const p = hfhParse(teks, n); if (!p.ok) return p;
  const r = hfhTerap(data, n, p.ayat, nilai); return r.ok ? Object.freeze(Object.assign({}, r, { ayat: p.ayat })) : r;
}
function hfhPesanRentang(kode, detail) {   // MURNI: kode galat (dan detail dari hfhParse) -> kalimat untuk toast atau teks bantu; kode tak dikenal = kalimat umum
  const d = detail === undefined || detail === null ? '' : String(detail);
  if (kode === 'kosong') return 'Tulis rentang ayat dulu, misalnya 1-5, 7, 9-11.';
  if (kode === 'format_salah') return 'Format belum dikenal' + (d ? ': "' + d + '"' : '') + '. Pakai angka, tanda hubung, dan koma, misalnya 1-5, 7, 9-11.';
  if (kode === 'ayat_di_luar') return 'Ayat ' + (d ? '"' + d + '" ' : '') + 'di luar surah ini. Cek jumlah ayat surah lalu tulis ulang.';
  if (kode === 'rentang_terbalik') return 'Rentang ' + (d ? '"' + d + '" ' : '') + 'terbalik: tulis angka yang kecil dulu.';
  if (kode === 'terlalu_panjang') return 'Teks terlalu panjang (maksimal ' + HFRT.maxPanjang + ' huruf).';
  if (kode === 'terlalu_banyak') return 'Terlalu banyak bagian (maksimal ' + HFRT.maxBagian + ' dipisah koma).';
  if (kode === 'surah_tak_sah') return 'Surah tidak dikenal.';
  return 'Rentang tidak bisa dibaca. Tulis seperti 1-5, 7, 9-11.';
}
window.DL = Object.freeze(Object.assign({}, window.DL, { oth5c2d2c2a: Object.freeze({ parse: hfhParse, terap: hfhTerap, terapTeks: hfhTerapTeks, pesan: hfhPesanRentang, batas: HFRT }) }));
/* ===== OTH-5c2d2c2a-end ===== */
/* ===== OTH-5c2d2c2b-begin (23 Nov 2026): Sinaps > Hafalan, bagian 5c-2d-2c-2b: TEKS RENTANG HAFAL di judul surah Ruang hafal ("Hafal: 1–5, 7, 9–11"), HANYA BACA. Memakai `hfhRentang` (5c-2a) dan keadaan `HFN` (5c-2b). Dipasang tepat sesudah baris progres (sebelum dua tombol massal). Surah belum ada hafalnya, catatan belum siap, atau versi lebih baru = tanpa teks (tidak menulis "Memuat" dua kali; baris progres sudah memberi tahu). Hidup: diperbarui di tempat lewat pembungkus `hfrHfApply` yang sama dengan progres dan tombol massal (ketukan Hafal, Tandai semua, Kosongkan, muat selesai). Tanpa role=status supaya pembaca layar tidak membacakan dua kali bersama baris progres. Teks panjang membungkus (tidak melebarkan halaman). */
function hfrRgTeks(data, n, siap, blok) {   // MURNI: data hafal + surah + keadaan -> "Hafal: 1–5, 7" atau "" (kosong, belum siap, versi baru, surah tak sah); tidak melempar
  if (!siap || blok) return '';
  const r = hfhRentang(data, n); return r ? 'Hafal: ' + r : '';
}
function hfrRgHtml(teks) { return teks ? '<p class="hfr-rg" id="hfrRg">' + esc(teks) + '</p>' : ''; }   // MURNI: teks kosong = ''
function hfrRgKini() { return HFR.n ? hfrRgTeks(HFN.ready ? HFN.data.hafal : null, HFR.n, HFN.ready, HFN.blocked) : ''; }
{ const b = hfrHtml; hfrHtml = function () {   // teks tepat sesudah baris progres di judul surah (hanya saat ayat tampil)
  const x = b.apply(this, arguments); if (!(HFR.n && HFR.st === 'ok' && HFR.s)) return x;
  const h = hfrRgHtml(hfrRgKini()); if (!h) return x;
  return x.replace(/(<div class="hfr-prog"[^>]*>[\s\S]*?<\/div>)/, (m, a) => a + h);
}; }
function hfrRgApply() {   // perbarui di tempat (elemen sama bila ada); tanpa surah terbuka = diam
  if (!HFR.n) return; const r = $('#hfrRg'), t = hfrRgKini();
  if (!t) { if (r) r.remove(); return; }
  if (r) { if (r.textContent !== t) r.textContent = t; return; }
  const p = $('#hfrProg'); if (p) p.insertAdjacentHTML('afterend', hfrRgHtml(t));
}
{ const b = hfrHfApply; hfrHfApply = function () { const v = b.apply(this, arguments); hfrRgApply(); return v; }; }
window.DL = Object.freeze(Object.assign({}, window.DL, { oth5c2d2c2b: Object.freeze({ teks: hfrRgTeks, html: hfrRgHtml, kini: hfrRgKini, apply: hfrRgApply }) }));
/* ===== OTH-5c2d2c2b-end ===== */
/* ===== OTH-5c2d2c2b2-begin (23 Nov 2026): Sinaps > Hafalan, bagian 5c-2d-2c-2b-2: teks rentang hafal yang PANJANG dipotong 3 baris dengan tombol "Selengkapnya" / "Lebih sedikit" (keputusan pemilik untuk (de)). Dibangun DI ATAS blok 5c-2d-2c-2b lewat pembungkus (0 baris lama diubah). Tombol hanya ada bila teks lebih dari 30 huruf (lebih pendek tak mungkin melebihi 3 baris), lalu DIUKUR di layar: dalam keadaan tertutup tombol disembunyikan bila teks ternyata muat (scrollHeight <= clientHeight); gagal ukur (elemen tak terlihat) = tombol tetap tampil (aman). Keadaan terbuka satu saja (hanya satu kartu surah), direset tiap surah dibuka atau diganti. Diukur ulang saat teks berubah (lewat hfrRgApply), kartu digambar ulang (hfrDraw), ukuran layar berubah, dan font selesai dimuat. */
const HFRG = { n: 0, buka: false };
const HFRG_MIN = 30;
function hfrRgPanjang(teks) { return typeof teks === 'string' && teks.length > HFRG_MIN; }   // MURNI
function hfrRgBtn(teks, buka) {   // MURNI: tombol sesuai keadaan; teks pendek atau bukan teks = ''
  if (!hfrRgPanjang(teks)) return '';
  return '<button class="hfr-rgk" id="hfrRgK" type="button" data-q="hfrRgK" data-fk="hfr-rgk" aria-controls="hfrRg" aria-expanded="' + (buka ? 'true' : 'false') + '">' + (buka ? 'Lebih sedikit' : 'Selengkapnya') + '</button>';
}
function hfrRgBuka() { if (HFRG.n !== HFR.n) { HFRG.n = HFR.n; HFRG.buka = false; } return HFRG.buka; }   // keadaan terbuka; ganti surah = tertutup
{ const b = hfrRgHtml; hfrRgHtml = function (teks) {   // tambah data-k pada <p> dan tombol tepat sesudahnya
  const x = b.apply(this, arguments); if (!x) return x; const o = hfrRgBuka();
  return x.replace('<p class="hfr-rg" id="hfrRg">', '<p class="hfr-rg" id="hfrRg" data-k="' + (o ? 'buka' : 'tutup') + '">') + hfrRgBtn(teks, o);
}; }
function hfrRgSync() {   // selaraskan tombol dan data-k dengan teks yang ada, lalu ukur; tanpa teks = buang tombol sisa
  const p = $('#hfrRg'), k = $('#hfrRgK');
  if (!p) { if (k) k.remove(); return; }
  const t = p.textContent;
  if (!hfrRgPanjang(t)) { HFRG.buka = false; p.setAttribute('data-k', 'tutup'); if (k) k.remove(); return; }
  const o = hfrRgBuka(); p.setAttribute('data-k', o ? 'buka' : 'tutup');
  let b = k; if (!b) { p.insertAdjacentHTML('afterend', hfrRgBtn(t, o)); b = $('#hfrRgK'); if (!b) return; }
  b.textContent = o ? 'Lebih sedikit' : 'Selengkapnya'; b.setAttribute('aria-expanded', o ? 'true' : 'false');
  if (o) b.hidden = false; else if (p.clientWidth > 0) b.hidden = !(p.scrollHeight > p.clientHeight + 1);
}
QACT.hfrRgK = () => { if (!HFR.n || !$('#hfrRg')) return; const o = hfrRgBuka(); HFRG.buka = !o; hfrRgSync(); };
{ const b = hfrRgApply; hfrRgApply = function () { const v = b.apply(this, arguments); hfrRgSync(); return v; }; }
{ const b = hfrDraw; hfrDraw = function () { const v = b.apply(this, arguments); hfrRgSync(); return v; }; }
{ const b = QACT.hfrBuka; QACT.hfrBuka = function () { HFRG.buka = false; return b.apply(this, arguments); }; }
window.addEventListener('resize', hfrRgSync);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(hfrRgSync, () => {});
window.DL = Object.freeze(Object.assign({}, window.DL, { oth5c2d2c2b2: Object.freeze({ panjang: hfrRgPanjang, tombol: hfrRgBtn, buka: hfrRgBuka, sinkron: hfrRgSync }) }));
/* ===== OTH-5c2d2c2b2-end ===== */
/* ===== OTH-5c2d2c2c1-begin (23 Nov 2026): Sinaps > Hafalan, bagian 5c-2d-2c-2c-1: LOGIKA MURNI + PINTU TULIS untuk isian rentang hafal di judul surah (tampilan isian dan tombol menyusul di 2c-2c-2; blok ini TANPA tampilan, TANPA tombol, TANPA penyimpanan baru). `hfrRtRencana(data, n, teks, nilai)` = LARI KERING murni: membaca teks (`hfhParse`) lalu menghitung ayat yang BENAR-BENAR berubah pada data sekarang (`berubah`, `jumlah`), tanpa menulis; `konfirm` = true bila yang berubah dua ayat atau lebih (keputusan dc: lembar konfirmasi wajib); `hfrRtKonfirm` = kalimat lembar konfirmasi; `hfrRtHasil` = kalimat toast; `hfrRtPesan` = kode galat -> kalimat (galat per bagian dari `hfhPesanRentang`, galat catatan dari `hfrHfPesan`); `hfrRtKeadaan` = isian aktif atau mati; `hfnRentang(n, teks, nilai, now)` = SATU-SATUNYA jalan tulis rentang, lewat `hfnJalan` (antrean simpan yang ada; menulis HANYA bila ada ayat yang berubah; versi baru dan belum siap dijaga di sana). Membalik: hapus blok ini. ===== */
const HFRR = Object.freeze({ ringkasMax: 60, konfirmDari: 2 });
function hfrRtRingkas(n, ayat) {   // MURNI: daftar ayat -> teks rentang ringkas "1–5, 7"; lebih dari 60 huruf dipotong di batas koma lalu ", …" (tidak pernah memotong di tengah angka); tak sah = ""
  const k = hfzNo(n); if (!k || !Array.isArray(ayat)) return '';
  const t = hfhRentang({ [String(k)]: ayat }, k); if (t.length <= HFRR.ringkasMax) return t;
  const c = t.slice(0, HFRR.ringkasMax), i = c.lastIndexOf(', '); return (i > 0 ? c.slice(0, i) : c) + ', …';
}
function hfrRtPesan(kode, detail) {   // MURNI: kode galat (hfhParse, hfhTerap, hfnJalan) -> kalimat; galat teks lewat hfhPesanRentang, galat catatan lewat hfrHfPesan
  if (kode === 'kosong' || kode === 'format_salah' || kode === 'ayat_di_luar' || kode === 'rentang_terbalik' || kode === 'terlalu_panjang' || kode === 'terlalu_banyak' || kode === 'surah_tak_sah') return hfhPesanRentang(kode, detail);
  if (kode === 'nilai_tak_sah' || kode === 'ayat_tak_sah') return hfhPesanRentang('', '');
  return hfrHfPesan(kode);
}
function hfrRtRencana(data, n, teks, nilai) {   // MURNI: lari kering -> { ok:true, nilai, n, ayat, diminta, berubah, jumlah, ubah, konfirm, ringkas } atau { ok:false, kode, detail?, pesan } (beku); tidak menulis, tidak melempar
  const g = (kode, detail) => Object.freeze(detail === undefined ? { ok: false, kode, pesan: hfrRtPesan(kode) } : { ok: false, kode, detail, pesan: hfrRtPesan(kode, detail) });
  if (nilai !== true && nilai !== false) return g('nilai_tak_sah');
  const p = hfhParse(teks, n); if (!p.ok) return g(p.kode, p.detail);
  const k = hfzNo(n), s = new Set(hfhBersih(data)[String(k)] || []), berubah = p.ayat.filter(a => nilai ? !s.has(a) : s.has(a));
  return Object.freeze({ ok: true, nilai, n: k, ayat: p.ayat, diminta: p.ayat.length, berubah: Object.freeze(berubah), jumlah: berubah.length, ubah: berubah.length > 0, konfirm: berubah.length >= HFRR.konfirmDari, ringkas: hfrRtRingkas(k, berubah) });
}
function hfrRtKeadaan(siap, blok) {   // MURNI: keadaan catatan -> { mati, kode } beku; kode '' bila aktif
  if (!siap) return Object.freeze({ mati: true, kode: 'belum_siap' });
  if (blok) return Object.freeze({ mati: true, kode: 'versi_baru' });
  return Object.freeze({ mati: false, kode: '' });
}
function hfrRtKonfirm(nilai, nama, r) {   // MURNI: rencana + nama surah -> { title, note, label, danger } atau null (rencana gagal atau tidak ada yang berubah)
  if (!r || r.ok !== true || !r.ubah || (nilai !== true && nilai !== false) || r.nilai !== nilai) return null;
  const s = String(nama || '').trim() || 'ini', lain = r.diminta - r.jumlah;
  if (nilai) return Object.freeze({ title: 'Tandai ' + r.jumlah + ' ayat hafal?', note: 'Ayat ' + r.ringkas + ' surah ' + s + ' akan ditandai hafal' + (lain > 0 ? ' (' + lain + ' ayat lain di rentang itu sudah ditandai).' : '.') + ' Tanda bisa dilepas lagi.', label: 'Tandai', danger: false });
  return Object.freeze({ title: 'Lepas ' + r.jumlah + ' tanda hafal?', note: 'Tanda hafal ayat ' + r.ringkas + ' surah ' + s + ' akan dilepas' + (lain > 0 ? ' (' + lain + ' ayat lain di rentang itu memang belum ditandai).' : '.') + ' Ayatnya sendiri tidak terhapus dan bisa ditandai lagi.', label: 'Lepas', danger: true });
}
function hfrRtHasil(nilai, r) {   // MURNI: hasil hfnRentang -> kalimat toast; galat = hfrRtPesan
  if (!r || r.ok !== true) return hfrRtPesan(r && r.kode, r && r.detail);
  if (!r.ubah) return nilai ? 'Semua ayat di rentang itu sudah ditandai hafal.' : 'Belum ada ayat di rentang itu yang ditandai hafal.';
  return nilai ? r.jumlah + ' ayat ditandai hafal' : r.jumlah + ' tanda hafal dilepas';
}
const hfnRentang = (n, teks, nilai, now) => hfnJalan(h => hfhTerapTeks(h, n, teks, nilai), now);   // -> { ok, ubah, jumlah, data, ayat } | { ok:false, kode, detail? } (kode hfhParse/hfhTerap + belum_siap, versi_baru, waktu)
window.DL = Object.freeze(Object.assign({}, window.DL, { oth5c2d2c2c1: Object.freeze({ batas: HFRR, ringkas: hfrRtRingkas, pesan: hfrRtPesan, rencana: hfrRtRencana, keadaan: hfrRtKeadaan, konfirm: hfrRtKonfirm, hasil: hfrRtHasil, tulis: hfnRentang }) }));
/* ===== OTH-5c2d2c2c1-end ===== */
/* ===== OTH-5c2d2c2c2a-begin (25 Nov 2026): Sinaps > Hafalan, bagian 5c-2d-2c-2c-2a: TAMPILAN isian rentang ayat + tombol "Tandai" dan "Lepas" di judul surah Ruang hafal, tepat DI BAWAH dua tombol massal. BELUM MENULIS: ketukan hanya membaca isian lewat `hfrRtRencana` (lari kering, 2c-2c-1) lalu menampilkan galat per bagian atau rencana ("Rencana: 3 ayat (1–3) akan ditandai hafal. Belum disimpan (tahap uji)."); tidak memanggil `hfnRentang`, tidak membuka lembar konfirmasi, tidak menyimpan apa pun (penulisan + lembar konfirmasi = 2c-2c-2b). Tombol mati (`aria-disabled`) bila catatan belum siap atau versi baru (`hfrRtKeadaan`); mengetuk tombol mati = toast alasan. Isian TIDAK hilang saat kartu digambar ulang (disimpan di `HFRI`), direset saat surah diganti atau ditutup; ketikan menghapus pesan lama; rencana yang tampil dihitung ulang bila data hafal berubah (ketukan Hafal, Tandai semua, Kosongkan) lewat `hfrHfApply`. Enter di isian TIDAK memicu apa pun (hindari tanda tak sengaja). Membalik: hapus blok ini dan blok CSS-nya. ===== */
const HFRI = { n: 0, teks: '', pesan: '', mode: '', nilai: null };   // satu isian (hanya satu kartu surah); mode '' | err | info
function hfrRiReset() { HFRI.n = HFR.n; HFRI.teks = ''; HFRI.pesan = ''; HFRI.mode = ''; HFRI.nilai = null; }
function hfrRiSelaras() { if (HFRI.n !== HFR.n) hfrRiReset(); }   // ganti surah = isian kosong
function hfrRiPesan(nilai, r) {   // MURNI: rencana (hfrRtRencana) -> { pesan, mode } ; galat = err, rencana atau tidak ada yang berubah = info; bukan rencana = { '', '' }
  if (!r || typeof r !== 'object' || (nilai !== true && nilai !== false)) return Object.freeze({ pesan: '', mode: '' });
  if (r.ok !== true) return Object.freeze({ pesan: String(r.pesan || hfrRtPesan(r.kode, r.detail)), mode: 'err' });
  if (!r.ubah) return Object.freeze({ pesan: hfrRtHasil(nilai, r), mode: 'info' });
  return Object.freeze({ pesan: nilai ? 'Rencana: ' + r.jumlah + ' ayat (' + r.ringkas + ') akan ditandai hafal. Belum disimpan (tahap uji).' : 'Rencana: ' + r.jumlah + ' tanda hafal (ayat ' + r.ringkas + ') akan dilepas. Belum disimpan (tahap uji).', mode: 'info' });
}
function hfrRiHtml(n, teks, pesan, mode, siap, blok) {   // MURNI: isian + dua tombol + tempat pesan; surah tak sah = ''
  const i = hfzInfo(n); if (!i) return '';
  const k = hfrRtKeadaan(siap, blok), salah = mode === 'err' && !!pesan, m = k.mati ? ' mati' : '', d = k.mati ? ' aria-disabled="true"' : '';
  const t = (q, lb, fk) => '<button class="btn sm' + m + '" type="button" data-q="' + q + '" data-fk="' + fk + '"' + d + '>' + lb + '</button>';
  return '<div class="hfr-rt" id="hfrRt" role="group" aria-labelledby="hfrRtL">' +
    '<label class="hfr-rt-l" id="hfrRtL" for="hfrRtIn">Rentang ayat <span>(1–' + i.total + ')</span></label>' +
    '<input id="hfrRtIn" class="hfr-rt-in" type="text" inputmode="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="Contoh: 1-5, 7, 9-11" data-fk="hfr-rt-in" aria-describedby="hfrRtE" aria-invalid="' + (salah ? 'true' : 'false') + '" value="' + esc(teks) + '">' +
    '<div class="hfr-rt-b">' + t('hfrRtTandai', 'Tandai', 'hfr-rt-tandai') + t('hfrRtLepas', 'Lepas', 'hfr-rt-lepas') + '</div>' +
    '<p class="hfr-rt-e" id="hfrRtE" aria-live="polite"' + (pesan && mode ? ' data-m="' + (mode === 'err' ? 'err' : 'info') + '"' : '') + '>' + esc(pesan) + '</p></div>';
}
function hfrRiKini() { hfrRiSelaras(); return HFR.n ? hfrRiHtml(HFR.n, HFRI.teks, HFRI.pesan, HFRI.mode, HFN.ready, HFN.blocked) : ''; }
{ const b = hfrHtml; hfrHtml = function () {   // isian tepat sesudah dua tombol massal di judul surah (hanya saat ayat tampil)
  const x = b.apply(this, arguments); if (!(HFR.n && HFR.st === 'ok' && HFR.s)) return x;
  const h = hfrRiKini(); if (!h) return x;
  return x.replace(/(<div class="hfr-mb"[^>]*>[\s\S]*?<\/div>)/, (m, a) => a + h);
}; }
function hfrRiHitung(nilai) {   // hitung rencana dari isian + data sekarang (tanpa menulis) dan simpan pesannya
  const r = hfrRtRencana(HFN.ready ? HFN.data.hafal : null, HFR.n, HFRI.teks, nilai), x = hfrRiPesan(nilai, r);
  HFRI.pesan = x.pesan; HFRI.mode = x.mode; HFRI.nilai = x.mode ? nilai : null;
}
function hfrRiTulis() {   // pasang pesan dan aria-invalid ke elemen yang ada (isian tidak disentuh)
  const e = $('#hfrRtE'), i = $('#hfrRtIn'); if (!e) return;
  if (e.textContent !== HFRI.pesan) e.textContent = HFRI.pesan;
  if (HFRI.pesan && HFRI.mode) e.setAttribute('data-m', HFRI.mode === 'err' ? 'err' : 'info'); else e.removeAttribute('data-m');
  if (i) i.setAttribute('aria-invalid', HFRI.mode === 'err' && HFRI.pesan ? 'true' : 'false');
}
function hfrRiApply() {   // perbarui di tempat: keadaan tombol + rencana yang basi; elemen isian dan fokus tidak berubah
  const r = $('#hfrRt'); if (!r || !HFR.n) return; hfrRiSelaras();
  const k = hfrRtKeadaan(HFN.ready, HFN.blocked);
  r.querySelectorAll('[data-q="hfrRtTandai"],[data-q="hfrRtLepas"]').forEach(x => { x.classList.toggle('mati', k.mati); if (k.mati) x.setAttribute('aria-disabled', 'true'); else x.removeAttribute('aria-disabled'); });
  if (HFRI.mode === 'info' && HFRI.nilai !== null && !k.mati) hfrRiHitung(HFRI.nilai);   // data hafal berubah sesudah rencana tampil: hitung ulang
  hfrRiTulis();
}
{ const b = hfrHfApply; hfrHfApply = function () { const v = b.apply(this, arguments); hfrRiApply(); return v; }; }
function hfrRiTap(nilai) {   // Tandai (true) atau Lepas (false): baca isian, hitung rencana, tampilkan; TIDAK menulis
  if (!hfvOn() || HFR.st !== 'ok' || !HFR.s || !HFR.n) return;
  hfrRiSelaras();
  const k = hfrRtKeadaan(HFN.ready, HFN.blocked);
  if (k.mati) { toast(hfrRtPesan(k.kode)); if (k.kode === 'belum_siap') hfnLoad().then(hfrHfApply); return; }
  const i = $('#hfrRtIn'); if (i) HFRI.teks = String(i.value).slice(0, HFRT.maxPanjang + 1);
  hfrRiHitung(nilai); hfrRiTulis();
}
QACT.hfrRtTandai = () => hfrRiTap(true);
QACT.hfrRtLepas = () => hfrRiTap(false);
document.addEventListener('input', ev => {   // ketikan: simpan teks, hapus pesan lama (isian dan fokus tidak disentuh)
  const el = ev.target; if (!el || el.id !== 'hfrRtIn' || !HFR.n) return;
  hfrRiSelaras(); HFRI.teks = String(el.value).slice(0, HFRT.maxPanjang + 1);
  if (HFRI.pesan) { HFRI.pesan = ''; HFRI.mode = ''; HFRI.nilai = null; hfrRiTulis(); }
});
{ const b = hfrDraw; hfrDraw = function () {   // kartu digambar ulang: fokus (lewat data-fk) dan posisi kursor isian dipertahankan
  const ae = document.activeElement, cs = ae && ae.id === 'hfrRtIn' ? { a: ae.selectionStart, b: ae.selectionEnd } : null;
  const v = b.apply(this, arguments);
  if (cs) { const i = $('#hfrRtIn'); if (i && document.activeElement === i) { try { i.setSelectionRange(cs.a, cs.b); } catch (e) { /* abaikan */ } } }
  return v;
}; }
{ const b = QACT.hfrBuka; QACT.hfrBuka = function () { hfrRiReset(); return b.apply(this, arguments); }; }   // surah dibuka (juga surah yang sama): isian kosong
{ const b = QACT.hfrTutup; QACT.hfrTutup = function () { hfrRiReset(); return b.apply(this, arguments); }; }
window.DL = Object.freeze(Object.assign({}, window.DL, { oth5c2d2c2c2a: Object.freeze({ html: hfrRiHtml, pesan: hfrRiPesan, kini: hfrRiKini, apply: hfrRiApply, hitung: hfrRiHitung, tap: hfrRiTap, reset: hfrRiReset }) }));
/* ===== OTH-5c2d2c2c2a-end ===== */
/* ===== OTH-5c2d2c2c2b-begin (25 Nov 2026): Sinaps > Hafalan, bagian 5c-2d-2c-2c-2b: MENULIS. Tombol "Tandai" dan "Lepas" (2a) kini benar-benar menulis lewat `hfnRentang` (satu-satunya pintu tulis rentang, antrean simpan yang ada; tidak ada penyimpanan baru). Alur ketukan: baca isian -> `hfrRtRencana` (lari kering) -> galat atau "tidak ada yang berubah" tampil di bawah isian (tidak menulis) | tepat 1 ayat berubah = langsung tulis | 2 ayat atau lebih = lembar konfirmasi (`openSheet`, kalimat dari `hfrRtKonfirm`) lalu tulis. Sesudah berhasil: toast dari hasil tulis NYATA (`hfrRtHasil`), isian dikosongkan, ayat + progres + tombol massal ikut lewat `hfrHfApply`. Hasil tulis dibaca ulang: surah harus masih sama, rencana dihitung ulang oleh `hfnRentang` pada data sekarang. Ketukan ganda saat menulis diabaikan (`HFRW.sibuk`). Teks sementara \"Rencana ... Belum disimpan (tahap uji)\" dibuang: bila ada ayat yang akan berubah pesan inline kosong (keputusan ada di tombol/lembar). Membalik: hapus blok ini. ===== */
const HFRW = { sibuk: false };   // true selama satu penulisan berjalan
{ const b = hfrRiPesan; hfrRiPesan = function (nilai, r) {   // ada ayat yang akan berubah = tidak ada pesan inline (tidak ada lagi teks "tahap uji")
  if (r && typeof r === 'object' && r.ok === true && r.ubah && (nilai === true || nilai === false)) return Object.freeze({ pesan: '', mode: '' });
  return b.apply(this, arguments);
}; }
function hfrRtKosongkan() {   // isian dan pesannya dikosongkan (sesudah penulisan berhasil)
  HFRI.teks = ''; HFRI.pesan = ''; HFRI.mode = ''; HFRI.nilai = null;
  const i = $('#hfrRtIn'); if (i) i.value = ''; hfrRiTulis();
}
function hfrRtJalan(nilai, teks, n, lembar) {   // tulis rentang; dipanggil langsung (1 ayat) atau dari lembar konfirmasi; surah harus masih sama
  if (lembar) closeSheet();
  if (HFRW.sibuk || HFR.n !== n || HFR.st !== 'ok') return Promise.resolve();
  HFRW.sibuk = true;
  return hfnRentang(n, teks, nilai).then(r => {
    HFRW.sibuk = false;
    toast(hfrRtHasil(nilai, r));
    if (r && r.ok === true && r.ubah === true && HFR.n === n) hfrRtKosongkan();
    hfrHfApply();
  }, () => { HFRW.sibuk = false; toast(hfrHfPesan('')); hfrHfApply(); });
}
function hfrRtTap(nilai) {   // Tandai (true) atau Lepas (false)
  if (!hfvOn() || HFR.st !== 'ok' || !HFR.s || !HFR.n || HFRW.sibuk) return;
  hfrRiSelaras();
  const k = hfrRtKeadaan(HFN.ready, HFN.blocked);
  if (k.mati) { toast(hfrRtPesan(k.kode)); if (k.kode === 'belum_siap') hfnLoad().then(hfrHfApply); return; }
  const i = $('#hfrRtIn'); if (i) HFRI.teks = String(i.value).slice(0, HFRT.maxPanjang + 1);
  const n = HFR.n, teks = HFRI.teks, r = hfrRtRencana(HFN.data.hafal, n, teks, nilai);
  hfrRiHitung(nilai); hfrRiTulis();   // galat atau "tidak ada yang berubah" tampil; ada perubahan = pesan kosong
  if (!r.ok || !r.ubah) return;
  if (!r.konfirm) { hfrRtJalan(nilai, teks, n, false); return; }
  const kf = hfrRtKonfirm(nilai, HFR.s.latin || HFR.s.nama || '', r); if (!kf) return;
  openSheet({ title: kf.title, note: kf.note, actions: [closeBtn, { label: kf.label, primary: !kf.danger, danger: kf.danger, fn: () => hfrRtJalan(nilai, teks, n, true) }] });
}
QACT.hfrRtTandai = () => hfrRtTap(true);
QACT.hfrRtLepas = () => hfrRtTap(false);
window.DL = Object.freeze(Object.assign({}, window.DL, { oth5c2d2c2c2b: Object.freeze({ pesan: hfrRiPesan, tap: hfrRtTap, jalan: hfrRtJalan, kosongkan: hfrRtKosongkan, st: () => ({ sibuk: HFRW.sibuk }) }) }));
/* ===== OTH-5c2d2c2c2b-end ===== */
/* ===== OTH-6h1-begin (25 Nov 2026): Sinaps > Hafalan, Ruang hafal, H1: BISMILLAH sebagai baris tersendiri di awal surah (keputusan terbuka 5a (b), bawaan: ya). Pembaca Ibadah (`qrGet`) membuang Bismillah dari ayat 1, jadi sebelum ini tidak tampil. Aturan sama dengan pembaca Ibadah: tampil di semua surah KECUALI Al-Fatihah (n=1, Bismillah = ayat 1) dan At-Taubah (n=9, tanpa Bismillah). Baris ini BUKAN ayat: tanpa nomor, tanpa tombol hafal, tidak masuk progres, tidak ikut mode tutup, tidak ikut audio berurutan. Tidak menulis ke penyimpanan. Membalik: hapus blok ini. ===== */
const HFR_BSM_LAT = 'Bismill\u0101hir-ra\u1e25m\u0101nir-ra\u1e25\u012bm', HFR_BSM_ID = 'Dengan nama Allah Yang Maha Pengasih, Maha Penyayang.';
function hfrBsmAda(n) { return Number.isInteger(n) && n >= 1 && n <= 114 && n !== 1 && n !== 9; }   // MURNI
function hfrBsmHtml(n) {   // MURNI: baris Bismillah, atau '' bila surah tidak memakainya
  if (!hfrBsmAda(n)) return '';
  return '<div class="hfr-bsm" role="group" aria-label="Bismillah"><p class="hfr-arab" lang="ar" dir="rtl">' + esc(QR_BSM_TXT) + '</p><p class="hfr-lat">' + esc(HFR_BSM_LAT) + '</p><p class="hfr-id">' + esc(HFR_BSM_ID) + '</p></div>';
}
{ const b = hfrHtml; hfrHtml = function () {   // sisip tepat sebelum daftar ayat (sesudah bilah kontrol), hanya saat ayat sudah dimuat
  const x = b.apply(this, arguments);
  if (!(HFR.n && HFR.st === 'ok' && HFR.s)) return x;
  const k = x.indexOf('<ol class="hfr-ay">'), s = hfrBsmHtml(HFR.n);
  return k >= 0 && s ? x.slice(0, k) + s + x.slice(k) : x;
}; }
window.DL = Object.freeze(Object.assign({}, window.DL, { oth6h1: Object.freeze({ hfrBsmAda, hfrBsmHtml }) }));
/* ===== OTH-6h1-end ===== */
/* ===== OTH-6h2a-begin (25 Nov 2026): Sinaps > Hafalan, Ruang hafal, H2a = 5d RANTAI AYAT, LOGIKA MURNI (TANPA tampilan, TANPA tombol, TANPA penyimpanan; tampilan menyusul di H2b). KEPUTUSAN ARTI (bawaan, dicatat sebelum kode): \"rantai\" = urutan ayat hafal BERURUTAN (n, n+1, n+2, ...) di SATU surah, dihitung dari penanda hafal yang sudah ada (`hfhBersih`); rantai TIDAK menyambung antar surah (ayat terakhir surah n dan ayat 1 surah n+1 bukan satu rantai). \"Celah\" = ayat belum hafal yang memisahkan atau mengapit rantai. Semua fungsi menerima data mentah apa pun (dibersihkan `hfhBersih`), tidak melempar, tidak mengubah masukan, mengembalikan objek beku; nomor surah tak sah -> [] atau null. ===== */
function hfcRun(a) {   // MURNI: larik ayat naik tanpa ganda -> larik { dari, ke, panjang } beku (rantai beruntun)
  const out = []; let i = 0;
  while (i < a.length) { let j = i; while (j + 1 < a.length && a[j + 1] === a[j] + 1) j++; out.push(Object.freeze({ dari: a[i], ke: a[j], panjang: j - i + 1 })); i = j + 1; }
  return Object.freeze(out);
}
function hfcRantai(data, n) { const k = hfzNo(n); return k ? hfcRun(hfhBersih(data)[String(k)] || []) : Object.freeze([]); }   // MURNI: semua rantai surah n, urut naik; tak sah atau kosong = []
function hfcPilih(r) { let b = null; r.forEach(x => { if (!b || x.panjang > b.panjang) b = x; }); return b; }   // MURNI: rantai terpanjang; sama panjang = yang paling awal; kosong = null
function hfcTerpanjang(data, n) { return hfcPilih(hfcRantai(data, n)); }   // MURNI
function hfcCelah(data, n) {   // MURNI: semua ayat BELUM hafal surah n sebagai rentang { dari, ke, panjang }, urut naik; surah tanpa tanda = satu celah 1..total; tak sah = []
  const k = hfzNo(n); if (!k) return Object.freeze([]);
  const t = QR_SURAH[k - 1][2], s = new Set(hfhBersih(data)[String(k)] || []), out = []; let i = 1;
  while (i <= t) { if (s.has(i)) { i++; continue; } let j = i; while (j + 1 <= t && !s.has(j + 1)) j++; out.push(Object.freeze({ dari: i, ke: j, panjang: j - i + 1 })); i = j + 1; }
  return Object.freeze(out);
}
function hfcRingkas(data, n) {   // MURNI: ringkasan rantai surah n -> { n, total, hafal, jumlahRantai, terpanjang, jumlahCelah, dariAwal, penuh, belumPertama } beku; dariAwal = rantai pertama mulai di ayat 1; belumPertama = nomor ayat belum hafal yang paling awal (0 bila penuh); n tak sah = null
  const k = hfzNo(n); if (!k) return null;
  const t = QR_SURAH[k - 1][2], r = hfcRantai(data, k), c = hfcCelah(data, k), h = r.reduce((x, y) => x + y.panjang, 0);
  return Object.freeze({ n: k, total: t, hafal: h, jumlahRantai: r.length, terpanjang: hfcPilih(r), jumlahCelah: c.length, dariAwal: r.length > 0 && r[0].dari === 1, penuh: h === t, belumPertama: c.length ? c[0].dari : 0 });
}
function hfcGlobal(data) {   // MURNI: seluruh data -> { surahMulai, jumlahRantai, terpanjang: { n, dari, ke, panjang } | null } beku; sama panjang = surah lebih kecil, lalu ayat lebih awal
  const d = hfhBersih(data); let b = null, rantai = 0, mulai = 0;
  for (let k = 1; k <= 114; k++) {
    const r = hfcRun(d[String(k)] || []); if (!r.length) continue; mulai++; rantai += r.length;
    r.forEach(x => { if (!b || x.panjang > b.panjang) b = Object.freeze({ n: k, dari: x.dari, ke: x.ke, panjang: x.panjang }); });
  }
  return Object.freeze({ surahMulai: mulai, jumlahRantai: rantai, terpanjang: b });
}
function hfcTeks(r) { return r && Number.isInteger(r.dari) && Number.isInteger(r.ke) ? (r.dari === r.ke ? String(r.dari) : r.dari + '\u2013' + r.ke) : ''; }   // MURNI: rantai atau celah -> \"3\" atau \"1\u20135\" (tanda sama dengan `hfhRentang`); tak sah = \"\"
function hfcLabel(rs) {   // MURNI: ringkasan (dari hfcRingkas) -> kalimat untuk tampilan (H2b); null atau tak lengkap = \"\"
  if (!rs || typeof rs !== 'object' || !Number.isInteger(rs.hafal) || !Number.isInteger(rs.total) || rs.total < 1) return '';
  if (rs.hafal <= 0) return 'Belum ada rantai';
  if (rs.hafal >= rs.total) return 'Satu rantai penuh: ' + rs.total + ' ayat';
  const p = rs.terpanjang, t = hfcTeks(p); if (!p || !Number.isInteger(p.panjang) || !t || !Number.isInteger(rs.jumlahRantai)) return '';
  return 'Rantai terpanjang ' + p.panjang + ' ayat (' + t + ')' + (rs.jumlahRantai > 1 ? ' \u00b7 ' + rs.jumlahRantai + ' rantai' : '');
}
window.DL = Object.freeze(Object.assign({}, window.DL, { oth6h2a: Object.freeze({ run: hfcRun, rantai: hfcRantai, terpanjang: hfcTerpanjang, celah: hfcCelah, ringkas: hfcRingkas, global: hfcGlobal, teks: hfcTeks, label: hfcLabel }) }));
/* ===== OTH-6h2a-end ===== */
/* ===== OTH-6h2b-begin (25 Nov 2026): Sinaps > Hafalan, Ruang hafal, H2b = TAMPILAN rantai ayat (5d): SATU baris teks di judul surah, tepat sesudah teks "Hafal: ..." (urutan: arti, progres, Hafal, RANTAI, dua tombol massal, isian rentang). Teks dari `hfcLabel` (H2a): "Rantai terpanjang 5 ayat (1\u20135) \u00b7 2 rantai". HANYA BACA: tanpa tombol, tanpa penyimpanan, tanpa skrip baru. KEPUTUSAN (bawaan, bisa dibalik dengan mengubah HFC_MIN jadi 1): baris TAMPIL hanya bila ada >= 2 rantai (HFC_MIN = 2), karena dengan satu rantai teks "Hafal: 1\u20135" di atasnya sudah memberi tahu hal yang sama (baris kembar = sampah); surah kosong, penuh (progres sudah "Hafal semua N ayat"), belum siap memuat, dan catatan versi lebih baru = tanpa baris. Hidup: diperbarui di tempat lewat pembungkus `hfrHfApply` yang sama dengan progres/Hafal/tombol massal (ketukan Hafal, Tandai/Lepas rentang, muat selesai). Tanpa role=status (pembaca layar tidak membacakan dua kali bersama progres). H2b-2a (25 Nov 2026): baris diletakkan sesudah tombol "Selengkapnya" (#hfrRgK) bila ada, supaya tombol tetap menempel pada teks Hafal yang dipotongnya (sebelumnya baris terselip di antara teks dan tombol; ditemukan dari tangkapan layar surah 2). R1 (25 Nov 2026, evaluasi diri H2b-3): baris JUGA tidak tampil bila rantai terpanjang cuma 1 ayat (HFC_PJ = 2; syarat >= 2 rantai TETAP, supaya satu rantai tidak mengulang teks Hafal); sebelumnya surah dengan ayat-ayat tersebar memuat kalimat "terpanjang 1 ayat" yang tidak berarti. R2+R3 (25 Nov 2026, evaluasi diri H2b-3): kalimat menjadi \"Berurutan terpanjang: N ayat (a\u2013b)\" tanpa jumlah rantai (hfcLabel H2a TIDAK diubah, hanya tidak dipakai di sini); bagian sesudah \": \" dibungkus span nowrap. Membalik: hapus blok ini dan CSS OTH-6h2b. ===== */
const HFC_MIN = 2, HFC_PJ = 2;   // R1: HFC_PJ = rantai terpanjang minimal 2 ayat (kalimat "terpanjang 1 ayat" tidak berarti)
function hfcKalimat(rs) {   // R2: "Berurutan terpanjang: 5 ayat (1\u20135)" (tanpa jumlah rantai; jumlah rantai terbaca dari koma di teks Hafal); data tak lengkap = ""
  const p = rs && rs.terpanjang, t = hfcTeks(p); return p && Number.isInteger(p.panjang) && t ? 'Berurutan terpanjang: ' + p.panjang + ' ayat (' + t + ')' : '';
}
function hfcIsi(teks) { const s = String(teks), i = s.indexOf(': '); return i < 0 ? esc(s) : esc(s.slice(0, i + 2)) + '<span class="hfr-nw">' + esc(s.slice(i + 2)) + '</span>'; }   // R3: sesudah ": " satu span nowrap (angka, "ayat", rentang tidak terpecah)
function hfcBaris(data, n, siap, blok) {   // MURNI: data hafal + surah + keadaan catatan -> teks baris rantai atau "" (belum siap, versi baru, kurang dari HFC_MIN rantai, surah tak sah); tidak melempar
  if (!siap || blok) return '';
  const rs = hfcRingkas(data, n); if (!rs || rs.jumlahRantai < HFC_MIN || !rs.terpanjang || rs.terpanjang.panjang < HFC_PJ) return '';
  return hfcKalimat(rs);
}
function hfcHtml(teks) { return teks ? '<p class="hfr-rn" id="hfrRn">' + hfcIsi(teks) + '</p>' : ''; }   // MURNI: teks kosong = ''
function hfcKini() { return HFR.n ? hfcBaris(HFN.ready ? HFN.data.hafal : null, HFR.n, HFN.ready, HFN.blocked) : ''; }
{ const b = hfrHtml; hfrHtml = function () {   // tepat sesudah teks "Hafal: ..." (atau sesudah baris progres bila teks itu tak ada), hanya saat ayat sudah tampil
  const x = b.apply(this, arguments); if (!(HFR.n && HFR.st === 'ok' && HFR.s)) return x;
  const h = hfcHtml(hfcKini()); if (!h) return x;
  const y = x.replace(/(<p class="hfr-rg"[^>]*>[\s\S]*?<\/p>(?:\s*<button class="hfr-rgk"[^>]*>[\s\S]*?<\/button>)?)/, (m, a) => a + h);
  return y !== x ? y : x.replace(/(<div class="hfr-prog"[^>]*>[\s\S]*?<\/div>)/, (m, a) => a + h);
}; }
function hfcApply() {   // perbarui di tempat (elemen sama bila ada); tanpa surah terbuka = diam
  if (!HFR.n) return; const r = $('#hfrRn'), t = hfcKini();
  if (!t) { if (r) r.remove(); return; }
  if (r) { if (r.textContent !== t) r.innerHTML = hfcIsi(t); return; }
  const a = $('#hfrRgK') || $('#hfrRg') || $('#hfrProg'); if (a) a.insertAdjacentHTML('afterend', hfcHtml(t));
}
{ const b = hfrHfApply; hfrHfApply = function () { const v = b.apply(this, arguments); hfcApply(); return v; }; }
window.DL = Object.freeze(Object.assign({}, window.DL, { oth6h2b: Object.freeze({ min: HFC_MIN, baris: hfcBaris, html: hfcHtml, kini: hfcKini, apply: hfcApply }) }));
/* ===== OTH-6h2b-end ===== */
/* ===== OTH-6h3-begin (25 Nov 2026): Sinaps > Hafalan, Ruang hafal, H3 = LATIHAN SAMBUNG AYAT (fitur kecil, satu serah). TAFSIRAN SAYA (spesifikasi di catatan hanya \"latihan sambung ayat\"; mohon dikoreksi): soal = ayat A yang tampil, ayat A+1 disembunyikan sampai diketuk; hanya dari PASANGAN yang A dan A+1 sama-sama sudah ditandai hafal (surah tanpa pasangan = tombol tidak tampil); penilaian sendiri (Lupa / Lancar); skor hanya di MEMORI selama lembar terbuka (TIDAK menyimpan apa pun, tidak mengubah tanda hafal); soal acak, tidak mengulang ayat yang sama berturut-turut bila ada pasangan lain. Satu tombol \"Latihan sambung ayat\" di judul surah, tepat sesudah isian rentang; hidup lewat `hfrHfApply` (muncul/hilang bersama tanda hafal). Lembar memakai `openSheet` yang ada. Fungsi murni menerima angka acak sebagai masukan (bisa diuji). Membalik: hapus blok ini dan CSS OTH-6h3. ===== */
function smbPasang(data, n) {   // MURNI: data hafal + surah -> daftar ayat A (naik) yang A dan A+1 sama-sama hafal; data/surah tak sah = []
  const i = hfzInfo(n); if (!i) return Object.freeze([]);
  const h = hfhBersih(data)[String(i.n)] || [], s = new Set(h);
  return Object.freeze(h.filter(a => a < i.total && s.has(a + 1)));
}
function smbPilih(pasang, acak, hindari) {   // MURNI: daftar pasangan + angka acak [0,1) (di luar/NaN dijepit) + ayat terakhir -> ayat A; tidak mengulang `hindari` bila ada pilihan lain; kosong = 0
  if (!Array.isArray(pasang) || !pasang.length) return 0;
  const r = Number.isFinite(acak) ? Math.min(Math.max(acak, 0), 0.999999) : 0; let k = Math.floor(r * pasang.length);
  if (pasang.length > 1 && pasang[k] === hindari) k = (k + 1) % pasang.length;
  return pasang[k];
}
function smbSoal(ay, a) {   // MURNI: daftar ayat surah (hfrAyat: {a, ar, ...}) + A -> { dari, ke } atau null bila salah satu ayat/teks Arabnya tak ada
  const f = v => Array.isArray(ay) ? ay.find(y => y && Number(y.a) === v) : null, d = f(a), k = f(a + 1);
  return d && k && d.ar && k.ar ? { dari: d, ke: k } : null;
}
function smbTampil(data, n, siap, blok) { return !!siap && !blok && smbPasang(data, n).length > 0; }   // MURNI: tombol tampil?
function smbHtml(tampil) { return tampil ? '<div class="hfr-sm" id="hfrSm"><button class="btn sm" type="button" data-q="smbBuka" data-fk="hfr-smb">Latihan sambung ayat</button></div>' : ''; }   // MURNI
function smbKini() { return HFR.n ? smbHtml(smbTampil(HFN.ready ? HFN.data.hafal : null, HFR.n, HFN.ready, HFN.blocked)) : ''; }
{ const b = hfrHtml; hfrHtml = function () {   // sesudah isian rentang (#hfrRt), hanya saat ayat sudah tampil
  const x = b.apply(this, arguments); if (!(HFR.n && HFR.st === 'ok' && HFR.s)) return x;
  const h = smbKini(); if (!h) return x;
  return x.replace(/(<p class="hfr-rt-e" id="hfrRtE"[^>]*>[\s\S]*?<\/p><\/div>)/, (m, a) => a + h);
}; }
function smbApply() {   // perbarui di tempat: muncul/hilang bersama tanda hafal; tanpa surah terbuka = diam
  if (!HFR.n) return; const r = $('#hfrSm'), h = smbKini();
  if (!h) { if (r) r.remove(); return; }
  if (r) return;
  const a = $('#hfrRt') || $('#hfrMb') || $('#hfrProg'); if (a) a.insertAdjacentHTML('afterend', h);
}
{ const b = hfrHfApply; hfrHfApply = function () { const v = b.apply(this, arguments); smbApply(); return v; }; }
const SMB = { n: 0, a: 0, lancar: 0, lupa: 0 };   // sesi di MEMORI saja
function smbSkor() { return SMB.lancar + SMB.lupa ? 'Lancar ' + SMB.lancar + ' \u00b7 Lupa ' + SMB.lupa : ''; }
/* ===== OTH-6h8c-begin (28 Nov 2026): H8-R3 = Latin saat Arab tertutup di lembar Latihan sambung ayat (keputusan terbuka (b) H3: \"bawaan ya\"). TAFSIRAN SAYA: Arab tertutup = mode Ruang hafal \"Tutup Arab\" atau \"Tutup semua\"; di mode itu lembar menampilkan tulisan Latin ayat A (dan A+1 sesudah Lihat) sebagai pengganti Arab; mode Baca = Arab seperti H3. Bila salah satu dari dua ayat tidak punya Latin berisi, lembar memakai Arab untuk soal itu (tidak pernah kosong, tidak campur). Tanpa penyimpanan baru. Latin di lembar polos (tanpa warna H8a/H8b). */
function smbLat(mode, s) {   // MURNI: mode tampilan ayat + soal {dari, ke} -> true bila lembar harus memakai Latin (Arab tertutup DAN kedua ayat punya Latin berisi)
  const ada = v => !!v && typeof v.lat === 'string' && v.lat.trim() !== '';
  return (mode === 'arab' || mode === 'semua') && !!s && ada(s.dari) && ada(s.ke);
}
function smbAyHtml(x, lat) { return '<div class="smb-ay"><span class="hfr-nn" aria-label="Ayat ' + esc(x.a) + '">' + esc(x.a) + '</span>' + (lat ? '<p class="hfr-lat smb-lat">' + esc(x.lat) + '</p>' : '<p class="hfr-arab" lang="ar" dir="rtl">' + esc(x.ar) + '</p>') + '</div>'; }
/* ===== OTH-6h8c-end ===== */
/* ===== OTH-6h8e-begin (28 Nov 2026): H8-R3c = lembar Latihan sambung ayat kembali ke ATAS saat SOAL BARU. Sebab (H8-R3b): openSheet memakai ulang panel `#sheet .panel` yang sama, jadi gulir soal lama terbawa ke soal berikutnya; pada ayat panjang awal ayat A dan judul terpotong di atas layar. Hanya soal baru (jawab=false, termasuk pembukaan pertama); tahap Lihat (jawab=true) TIDAK diubah. openSheet bersama TIDAK disentuh (di luar tab Hafalan). Tanpa penyimpanan, tanpa CSS. Membalik: hapus blok ini, satu baris di smbLembar, dan satu baris API. */
function smbAtas() { const p = document.querySelector('#sheet .panel'); if (p) p.scrollTop = 0; return !!p; }
/* ===== OTH-6h8e-end ===== */
function smbLembar(jawab) {   // jawab=false: ayat A tampil, A+1 disembunyikan; true: keduanya tampil + Lupa/Lancar
  const s = HFR.n === SMB.n && HFR.s ? smbSoal(HFR.s.ay, SMB.a) : null; if (!s) { closeSheet(); return; }
  const ke = Number(s.ke.a), skor = smbSkor(), nm = HFR.s.latin || HFR.s.nama || '';
  const lat = smbLat(HFT.m, s);
  openSheet({ title: 'Sambung ayat' + (nm ? ' \u00b7 ' + nm : ''), note: jawab ? (skor || 'Sudah lancar?') : 'Sambung ke ayat ' + ke + ' dari ingatan, lalu ketuk Lihat.',
    extra: '<span class="smb-mk" hidden></span>' + smbAyHtml(s.dari, lat) + (jawab ? smbAyHtml(s.ke, lat) : '<p class="smb-t">Ayat ' + ke + ' belum dilihat' + (skor ? ' \u00b7 ' + skor : '') + '</p>'),
    onClose: () => { const k = smbSkor(); if (k) toast(k); },
    actions: jawab ? [{ label: 'Selesai', fn: closeSheet }, { label: 'Lupa', fn: () => smbNilai(false) }, { label: 'Lancar', primary: true, fn: () => smbNilai(true) }]
                   : [closeBtn, { label: 'Lihat ayat ' + ke, primary: true, fn: () => smbLembar(true) }] });
  if (!jawab) smbAtas();
}
function smbNilai(ok) { if (ok) SMB.lancar++; else SMB.lupa++; SMB.a = smbPilih(smbPasang(HFN.data.hafal, SMB.n), Math.random(), SMB.a); if (!SMB.a) { closeSheet(); return; } smbLembar(false); }
function smbBuka() {
  if (!hfvOn() || HFR.st !== 'ok' || !HFR.s || !HFR.n || !HFN.ready || HFN.blocked) return;
  const p = smbPasang(HFN.data.hafal, HFR.n); if (!p.length) return;
  SMB.n = HFR.n; SMB.lancar = 0; SMB.lupa = 0; SMB.a = smbPilih(p, Math.random(), 0); smbLembar(false);
}
QACT.smbBuka = () => smbBuka();
window.DL = Object.freeze(Object.assign({}, window.DL, { oth6h3: Object.freeze({ pasang: smbPasang, pilih: smbPilih, soal: smbSoal, tampil: smbTampil, html: smbHtml, kini: smbKini, apply: smbApply }) }));
window.DL = Object.freeze(Object.assign({}, window.DL, { oth6h8c: Object.freeze({ lat: smbLat, ay: smbAyHtml }) }));
window.DL = Object.freeze(Object.assign({}, window.DL, { oth6h8e: Object.freeze({ atas: smbAtas }) }));
/* ===== OTH-6h3-end ===== */
/* ===== OTH-6h4a-begin (25 Nov 2026): Sinaps > Hafalan, Ruang hafal, H4-1 = ULANGAN POLA HARIAN, LOGIKA MURNI (TANPA penyimpanan, TANPA tampilan, TANPA tombol; penyimpanan = H4-2, tampilan = H4-3). TAFSIRAN SAYA (catatan OTH-5a hanya berbunyi \"ayat baru + ulang kemarin + ulang pekan lalu\"; mohon dikoreksi): butuh CATATAN TANGGAL kapan ayat ditandai hafal, bentuk `{ \"YYYY-MM-DD\": { \"<surah>\":[ayat...] } }` (tiap hari memakai bentuk data hafal yang sama sehingga memakai ulang `hfhBersih` / `hfhTerap`); \"kemarin\" = ayat yang dicatat TANGGAL-1 dan MASIH hafal; \"pekan lalu\" = ayat yang dicatat TANGGAL-7 dan masih hafal; \"ayat baru\" = ayat sesudah ujung rantai dari surah yang paling banyak disetor pada hari terakhir yang tercatat (<= tanggal); catatan dibatasi 90 tanggal terbaru (bukan menurut umur, supaya jam perangkat yang salah tidak menghapus semuanya). Tanggal = teks YYYY-MM-DD (kalender lokal dihitung pemanggil; di sini hanya hitungan hari murni, tanpa zona waktu). Semua fungsi menerima masukan apa pun, tidak melempar, tidak mengubah masukan, mengembalikan objek beku. Membalik: hapus blok ini. ===== */
const HFT_MAKS = 90;
function hftTgl(s) {   // MURNI: teks YYYY-MM-DD tanggal kalender nyata tahun 2000..2100 -> teks itu; selain itu ''
  if (typeof s !== 'string' || !/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(s)) return '';
  const y = Number(s.slice(0, 4)), m = Number(s.slice(5, 7)), d = Number(s.slice(8, 10));
  if (y < 2000 || y > 2100) return '';
  const t = new Date(Date.UTC(y, m - 1, d)); return t.getUTCFullYear() === y && t.getUTCMonth() === m - 1 && t.getUTCDate() === d ? s : '';
}
function hftGeser(s, hari) {   // MURNI: tanggal + sejumlah hari (bilangan bulat, boleh negatif, |hari| <= 4000) -> tanggal baru yang sah, selain itu ''
  const k = hftTgl(s); if (!k || !Number.isInteger(hari) || Math.abs(hari) > 4000) return '';
  const t = new Date(Date.UTC(Number(k.slice(0, 4)), Number(k.slice(5, 7)) - 1, Number(k.slice(8, 10)) + hari));
  return hftTgl(String(t.getUTCFullYear()).padStart(4, '0') + '-' + String(t.getUTCMonth() + 1).padStart(2, '0') + '-' + String(t.getUTCDate()).padStart(2, '0'));
}
function hftBersih(raw) {   // MURNI: masukan apa pun -> catatan BERSIH beku { tanggal: dataHafalBersih }; tanggal tak sah dan hari kosong dibuang; kunci tanggal naik; paling banyak HFT_MAKS tanggal terbaru
  const o = raw !== null && typeof raw === 'object' && !Array.isArray(raw) ? raw : {}, ks = [];
  Object.keys(o).forEach(k => { if (hftTgl(k) === k) { const b = hfhBersih(o[k]); if (Object.keys(b).length) ks.push(k); } });
  ks.sort(); const out = {}; ks.slice(Math.max(0, ks.length - HFT_MAKS)).forEach(k => { out[k] = hfhBersih(o[k]); });
  return Object.freeze(out);
}
function hftCatat(log, tgl, n, ayat) {   // MURNI: catat ayat (larik) surah n pada tanggal -> { ok:true, ubah, jumlah, data } atau { ok:false, kode: tanggal_tak_sah | surah_tak_sah | kosong | ayat_tak_sah | nilai_tak_sah }; gabung (union) dengan catatan hari itu; ubah=false bila semua ayat sudah tercatat hari itu; satu ayat tak sah = seluruh daftar ditolak
  const k = hftTgl(tgl), d = hftBersih(log);
  if (!k) return Object.freeze({ ok: false, kode: 'tanggal_tak_sah' });
  const r = hfhTerap(d[k] || {}, n, ayat, true);
  if (!r.ok) return Object.freeze({ ok: false, kode: r.kode });
  if (!r.ubah) return Object.freeze({ ok: true, ubah: false, jumlah: 0, data: d });
  const baru = Object.assign({}, d); baru[k] = r.data;
  return Object.freeze({ ok: true, ubah: true, jumlah: r.jumlah, data: hftBersih(baru) });
}
function hftPola(hafal, log, tgl) {   // MURNI: data hafal + catatan + tanggal -> { tgl, baru:{n,a}|null, selesai:nomorSurah|0, hariIni, kemarin, pekan, kosong } beku, atau null bila tanggal tak sah; hariIni/kemarin/pekan = larik [{ n, ayat, teks }] naik menurut surah, hanya ayat yang MASIH hafal
  const k = hftTgl(tgl); if (!k) return null;
  const h = hfhBersih(hafal), d = hftBersih(log);
  const ambil = tg => {
    const x = d[tg], out = []; if (!x) return Object.freeze(out);
    Object.keys(x).sort((a, b) => Number(a) - Number(b)).forEach(s => {
      const n = Number(s), a = x[s].filter(v => hfhAda(h, n, v));
      if (a.length) { const dd = {}; dd[s] = a; out.push(Object.freeze({ n, ayat: Object.freeze(a), teks: hfhRentang(dd, n) })); }
    });
    return Object.freeze(out);
  };
  let baru = null, selesai = 0;
  const hari = Object.keys(d).filter(x => x <= k).sort().reverse();
  for (let i = 0; i < hari.length; i++) {
    const L = ambil(hari[i]); if (!L.length) continue;
    let b = L[0]; for (let j = 1; j < L.length; j++) if (L[j].ayat.length > b.ayat.length) b = L[j];
    const inf = hfzInfo(b.n); if (!inf) break;
    let a = b.ayat[b.ayat.length - 1]; while (hfhAda(h, b.n, a + 1)) a++;
    if (a < inf.total) baru = Object.freeze({ n: b.n, a: a + 1 }); else selesai = b.n;
    break;
  }
  const hariIni = ambil(k), kemarin = ambil(hftGeser(k, -1)), pekan = ambil(hftGeser(k, -7));
  return Object.freeze({ tgl: k, baru, selesai, hariIni, kemarin, pekan, kosong: !baru && !kemarin.length && !pekan.length });
}
window.DL = Object.freeze(Object.assign({}, window.DL, { oth6h4a: Object.freeze({ tgl: hftTgl, geser: hftGeser, bersih: hftBersih, catat: hftCatat, pola: hftPola, maks: HFT_MAKS }) }));
/* ===== OTH-6h4a-end ===== */
/* ===== OTH-6h4b-begin (25 Nov 2026): Sinaps > Hafalan, Ruang hafal, H4-2a = TEMPAT SIMPAN CATATAN TANGGAL `dailylog:hafalan-tgl:v1` + PENCATATAN OTOMATIS saat ayat ditandai hafal (pola OTH-5c2b: antrean simpan yang ada, waktu habis saat memuat = BELUM siap, `versi_baru` = tidak menimpa). Bentuk: { v, tgl:{ \"YYYY-MM-DD\": { \"<surah>\":[ayat...] } }, u } (isi `tgl` = keluaran `hftBersih` H4-1). Pencatatan memakai pembungkus `hfnJalan` (satu-satunya pintu tulis tanda hafal): bila tulisan itu benar-benar menambah ayat, ayat BARU (sesudah dikurangi yang sudah hafal sebelumnya) dicatat pada tanggal lokal hari itu (`ymd`). Melepas tanda TIDAK menghapus catatan (ulangan menyaring yang masih hafal). Kegagalan mencatat TIDAK pernah mengubah hasil tulisan tanda hafal (tanda tetap tersimpan, hanya tanggalnya hilang). Ikut \"Hapus semua data\". BELUM ikut cadangan JSON/sinkron (H4-2b), BELUM ada tampilan (H4-3). Ayat yang sudah hafal sebelum blok ini TIDAK punya tanggal (tidak ada tanggal tebakan). Membalik: hapus blok ini (kunci simpanan yang sudah terbentuk tidak dibaca siapa pun). ===== */
const HTS_KEY = 'dailylog:hafalan-tgl:v1', HTS_V = 1, HTS_WAIT = 4000;
function htsClean(raw) {   // MURNI: masukan apa pun -> { data:{v,tgl,u}, buang, catatan } beku; buang = jumlah ayat yang tidak ikut (tanggal/surah/ayat tak sah, ganda, lewat batas 90 tanggal); tidak melempar, tidak mengubah masukan
  const o = raw !== null && typeof raw === 'object' && !Array.isArray(raw) ? raw : null, catatan = [];
  if (raw !== null && raw !== undefined && !o) catatan.push('bukan_objek');
  if (o && typeof o.v === 'number' && o.v > HTS_V) catatan.push('versi_baru');
  const m = o && o.tgl !== null && typeof o.tgl === 'object' && !Array.isArray(o.tgl) ? o.tgl : null, bersih = hftBersih(m);
  let mentah = 0, sisa = 0;
  if (m) Object.keys(m).forEach(t => { const h = m[t]; if (h !== null && typeof h === 'object' && !Array.isArray(h)) Object.keys(h).forEach(k => { mentah += Array.isArray(h[k]) ? h[k].length : 1; }); else mentah += 1; });
  Object.keys(bersih).forEach(t => Object.keys(bersih[t]).forEach(k => { sisa += bersih[t][k].length; }));
  const u = o && typeof o.u === 'number' && isFinite(o.u) && o.u >= 0 && o.u <= HFN_UMAX ? o.u : 0;
  return Object.freeze({ data: Object.freeze({ v: HTS_V, tgl: bersih, u }), buang: Math.max(0, mentah - sisa), catatan: Object.freeze(catatan) });
}
const HTS = { ready: false, loading: false, p: null, gen: 0, blocked: false, catatan: [], data: htsClean(null).data };
STORES.hafalanTgl = { key: HTS_KEY, get: () => HTS.data }; dirty.hafalanTgl = false;   // khusus perangkat sampai H4-2b (ekspor/impor)
function htsLoad0() {
  const g = HTS.gen; HTS.loading = true;
  const lama = new Promise(r => setTimeout(() => r(undefined), HTS_WAIT));
  return Promise.race([store.load(HTS_KEY), lama]).then(raw => {
    if (g !== HTS.gen) return;
    if (raw === undefined) { HTS.p = null; return; }   // waktu habis: BELUM siap (bukan dianggap kosong, supaya data tersimpan tidak tertimpa)
    const r = htsClean(raw); HTS.data = r.data; HTS.catatan = r.catatan.slice(); HTS.blocked = r.catatan.indexOf('versi_baru') >= 0; HTS.ready = true;
  }).catch(() => { if (g === HTS.gen) HTS.p = null; }).then(() => { if (g === HTS.gen) HTS.loading = false; });
}
function htsLoad() { if (!HTS.p) HTS.p = htsLoad0(); return HTS.p; }
async function htsCatat(n, ayat, now) {   // -> hasil hftCatat { ok, ubah, jumlah, data } atau { ok:false, kode: belum_siap | versi_baru | waktu | kode hftCatat }; menulis HANYA bila ada ayat baru pada tanggal itu
  await htsLoad();
  const fail = kode => Object.freeze({ ok: false, kode });
  if (!HTS.ready) return fail('belum_siap');
  if (HTS.blocked) return fail('versi_baru');
  const w = now === undefined ? Date.now() : now;
  if (!(Number.isSafeInteger(w) && w >= 0 && w <= HFN_UMAX)) return fail('waktu');
  const r = hftCatat(HTS.data.tgl, ymd(new Date(w)), n, ayat); if (!r.ok || !r.ubah) return r;
  HTS.data = Object.freeze({ v: HTS_V, tgl: r.data, u: Math.max(w, HTS.data.u + 1) }); dirty.hafalanTgl = true; queueSave('hafalanTgl');
  return r;
}
function htsBaru(sebelum, sesudah) {   // MURNI: dua data hafal -> { "<surah>":[ayat yang ADA di sesudah dan TIDAK di sebelum] } (hanya surah yang bertambah); masukan apa pun, tidak melempar
  const a = hfhBersih(sebelum), b = hfhBersih(sesudah), out = {};
  Object.keys(b).forEach(k => { const s = new Set(a[k] || []), n = b[k].filter(v => !s.has(v)); if (n.length) out[k] = Object.freeze(n); });
  return Object.freeze(out);
}
{ const dasar = hfnJalan; hfnJalan = async function (fn, now) {   // catat tanggal HANYA bila tulisan tanda hafal benar-benar menambah ayat
  await hfnLoad(); const sebelum = HFN.ready ? HFN.data.hafal : null;
  const r = await dasar.apply(this, arguments);
  if (r && r.ok && r.ubah && sebelum) {
    try { const b = htsBaru(sebelum, HFN.data.hafal), ks = Object.keys(b); for (let i = 0; i < ks.length; i++) await htsCatat(Number(ks[i]), b[ks[i]], now); } catch (e) { /* tanggal hilang, tanda hafal tetap tersimpan */ }
  }
  return r;
}; }
async function htsPola(now) {   // -> hftPola untuk tanggal lokal `now` (ms); belum siap atau diblok = null
  await Promise.all([hfnLoad(), htsLoad()]);
  if (!HFN.ready || !HTS.ready || HTS.blocked) return null;
  const w = now === undefined ? Date.now() : now; if (!(Number.isSafeInteger(w) && w >= 0 && w <= HFN_UMAX)) return null;
  return hftPola(HFN.data.hafal, HTS.data.tgl, ymd(new Date(w)));
}
function htsState() { return Object.freeze({ ready: HTS.ready, loading: HTS.loading, blocked: HTS.blocked, dirty: dirty.hafalanTgl, catatan: HTS.catatan.slice(), hari: Object.keys(HTS.data.tgl).length, u: HTS.data.u }); }
function htsWipe() { HTS.gen++; HTS.data = htsClean(null).data; HTS.blocked = false; HTS.catatan = []; HTS.ready = true; HTS.loading = false; HTS.p = Promise.resolve(); }   // dipanggil "Hapus semua data": sesudahnya flush menulis data kosong
{ const baseHtsWipe = odWipe; odWipe = function () { htsWipe(); return baseHtsWipe.apply(this, arguments); }; }
window.DL = Object.freeze(Object.assign({}, window.DL, { oth6h4b: Object.freeze({ key: HTS_KEY, clean: htsClean, baru: htsBaru, load: htsLoad, get: () => HTS.data, catat: htsCatat, pola: htsPola, state: htsState }) }));
/* ===== OTH-6h4b-end ===== */
/* ===== OTH-6h4c-begin (25 Nov 2026): Sinaps > Hafalan, Ruang hafal, H4-2b = catatan TANGGAL hafal (H4-2a, `dailylog:hafalan-tgl:v1`) IKUT cadangan JSON dan impor (`extra.hafalanTgl`) dan jalur SINKRON yang sama (pola OTH-5c2c). htsSnap = salinan murni untuk cadangan (null bila tidak ada tanggal; kunci tanggal naik); htsMergeIn = gabung MURNI = UNION ayat per surah per tanggal, lalu batas 90 tanggal terbaru (komutatif, asosiatif, idempoten: hasil SAMA di kedua arah dan untuk urutan impor apa pun); catatan lokal TIDAK dibuang kecuali tanggal paling lama yang melewati batas 90 (sama dengan pencatatan biasa); `u` = yang terbesar dari dua sisi. Catatan lokal dari versi lebih baru (`HTS.blocked`) tidak diekspor dan tidak ditimpa. exMergeTgl dipanggil exMerge (apply=false hanya menghitung). Toko baru ikut `exReady`/`exEnsure` (impor menunggu sampai catatan tanggal selesai dimuat supaya tidak ditimpa pemuatan). Membalik: hapus blok ini dan perubahan di app/001 (lihat patch_oth6h4c.py). ===== */
function htsSnap(data) {   // MURNI: data apa pun -> salinan bersih beku { v, tgl, u } atau null bila tidak ada tanggal
  const d = htsClean(data).data;
  if (!Object.keys(d.tgl).length) return null;
  return Object.freeze({ v: HTS_V, tgl: d.tgl, u: d.u });
}
function htsMergeIn(cur, raw) {   // MURNI: -> { data, add, same, hari, tak, baru } beku; add = pasangan (tanggal, ayat) BARU di sini; same = yang sudah ada di sini; hari = jumlah tanggal yang bertambah ayatnya; tak = isian file dibuang karena tidak sah; baru = file dari versi lebih baru (isian sah tetap dibaca); u = terbesar dari dua sisi
  const c = htsClean(cur).data, inc = htsClean(raw), gab = {};
  let same = 0;
  const tambah = (t, h, cek) => { const g = gab[t] || (gab[t] = {}); Object.keys(h).forEach(k => { const s = new Set(g[k] || []); h[k].forEach(v => { if (cek && c.tgl[t] && (c.tgl[t][k] || []).indexOf(v) >= 0) same++; s.add(v); }); g[k] = [...s].sort((x, y) => x - y); }); };
  Object.keys(c.tgl).forEach(t => tambah(t, c.tgl[t], false));
  Object.keys(inc.data.tgl).forEach(t => tambah(t, inc.data.tgl[t], true));
  const tgl = hftBersih(gab); let add = 0, hari = 0;
  Object.keys(tgl).forEach(t => { let n = 0; Object.keys(tgl[t]).forEach(k => { const a = c.tgl[t] && c.tgl[t][k] ? c.tgl[t][k] : []; tgl[t][k].forEach(v => { if (a.indexOf(v) < 0) n++; }); }); if (n) { add += n; hari++; } });
  return Object.freeze({ data: Object.freeze({ v: HTS_V, tgl, u: Math.max(c.u, inc.data.u) }), add, same, hari, tak: inc.buang, baru: inc.catatan.indexOf('versi_baru') >= 0 });
}
function htsSnapOut() { return HTS.blocked ? null : htsSnap(HTS.data); }   // catatan lokal dari versi lebih baru: tidak diekspor
function exMergeTgl(src, r, apply) {   // dipanggil exMerge
  r.exAdded = r.exAdded || 0; r.exSame = r.exSame || 0;
  if (!src || typeof src !== 'object' || !src.hafalanTgl) return;
  if (HTS.blocked) { r.htgBlok = 1; return; }   // catatan lokal dari versi lebih baru: tidak ditimpa
  const m = htsMergeIn(HTS.data, src.hafalanTgl);
  r.htgAdd = (r.htgAdd || 0) + m.add; r.htgHari = (r.htgHari || 0) + m.hari; r.htgTak = (r.htgTak || 0) + m.tak;
  if (m.add) r.exAdded += m.add; else r.exSame++;
  if (apply && (m.add || m.data.u !== HTS.data.u)) { HTS.data = m.data; dirty.hafalanTgl = true; queueSave('hafalanTgl'); }   // u selalu ikut maju supaya dua perangkat konvergen walau isi sama
}
window.DL = Object.freeze(Object.assign({}, window.DL, { oth6h4c: Object.freeze({ snap: htsSnap, mergeIn: htsMergeIn, snapOut: htsSnapOut, exMerge: exMergeTgl }) }));
/* ===== OTH-6h4c-end ===== */
/* ===== OTH-6h4d-begin (25 Nov 2026): Sinaps > Hafalan, Ruang hafal, H4-3 = TAMPILAN kartu "Ulangan hari ini" (pola harian, H4-1 logika + H4-2 simpanan). Kartu SENDIRI (`#hfwBody`) tepat DI ATAS kartu Ruang hafal, isi dari `hftPola` (data hafal + catatan tanggal + tanggal lokal hari ini): "Lanjut hafal" (ayat baru, atau surah yang sudah tamat), "Ulang kemarin", "Ulang pekan lalu", dan satu baris kecil "Disetor hari ini". Tiap baris surah = tombol yang membuka surah itu di Ruang hafal (memakai `hfrBuka` yang ada, tanpa jalur baru). TANPA menulis ke penyimpanan, TANPA skrip baru, tanpa penyimpanan baru. KEPUTUSAN (bawaan, bisa dibalik): (1) kartu TIDAK tampil bila catatan belum siap, atau tanda hafal / catatan tanggal berasal dari versi lebih baru (sama dengan H2b); (2) bila belum ada apa pun, kartu tampil dengan satu kalimat petunjuk (supaya fitur bisa ditemukan; tanpa itu pemilik tidak melihat perubahan apa pun sampai ada ayat bertanggal); (3) paling banyak HFW_MAKS = 5 baris surah per kelompok, sisanya "dan N surah lain"; (4) kartu diperbarui saat kartu Ruang hafal digambar (buka/tutup surah, muat selesai), bukan tiap ketukan Hafal, dan tidak berganti sendiri saat tengah malam lewat. Membalik: hapus blok ini dan CSS OTH-6h4d. ===== */
const HFW_MAKS = 5;
function hfwBar(x, sub) {   // MURNI: { n } + teks kecil -> <li> tombol surah, atau '' bila nomor surah tak sah; semua teks lewat esc()
  const i = hfzInfo(x && x.n); if (!i) return '';
  return '<li><button class="hfr-row" type="button" data-q="hfrBuka" data-n="' + i.n + '"><span class="hfr-no">' + i.n + '</span><span class="hfr-nm"><b>' + esc(i.latin) + '</b><i>' + esc(sub) + '</i></span><span class="hfr-ar" lang="ar" dir="rtl">' + esc(i.arab) + '</span></button></li>';
}
function hfwSisa(daftar) { const s = daftar.length - HFW_MAKS; return s > 0 ? '<p class="nw-fine">dan ' + s + ' surah lain</p>' : ''; }
function hfwDaftar(judul, daftar) {   // MURNI: judul + larik [{ n, ayat, teks }] -> judul + daftar (paling banyak HFW_MAKS) + "dan N surah lain"; larik kosong atau tak sah = ''
  if (!Array.isArray(daftar) || !daftar.length) return '';
  const li = daftar.slice(0, HFW_MAKS).map(x => hfwBar(x, x && x.teks ? 'Ayat ' + x.teks : '')).join(''); if (!li) return '';
  return '<h4 class="hfw-k">' + esc(judul) + '</h4><ul class="hfw-l">' + li + '</ul>' + hfwSisa(daftar);
}
function hfwHariIni(daftar) {   // MURNI: larik hari ini -> satu baris kecil "Disetor hari ini: Al-Mulk 7\u20138; An-Nas 1" atau ''
  if (!Array.isArray(daftar) || !daftar.length) return '';
  const t = daftar.slice(0, HFW_MAKS).map(x => { const i = hfzInfo(x && x.n); return i ? i.latin + (x.teks ? ' ' + x.teks : '') : ''; }).filter(Boolean); if (!t.length) return '';
  const s = daftar.length - HFW_MAKS;
  return '<p class="nw-fine">Disetor hari ini: ' + esc(t.join('; ')) + (s > 0 ? ' dan ' + s + ' surah lain' : '') + '</p>';
}
function hfwHtml(p) {   // MURNI: keluaran hftPola (atau apa pun) -> teks kartu; bukan pola sah = ''
  if (!p || typeof p !== 'object' || !hftTgl(p.tgl)) return '';
  let x = '';
  const bi = p.baru ? hfzInfo(p.baru.n) : null, si = !bi && p.selesai ? hfzInfo(p.selesai) : null;
  if (bi) x += '<h4 class="hfw-k">Lanjut hafal</h4><ul class="hfw-l">' + hfwBar(p.baru, 'Lanjut dari ayat ' + p.baru.a) + '</ul>';
  else if (si) x += '<h4 class="hfw-k">Lanjut hafal</h4><p class="hfw-t">' + esc(si.latin) + ' sudah hafal semua. Pilih surah berikutnya di bawah.</p>';
  x += hfwDaftar('Ulang kemarin', p.kemarin) + hfwDaftar('Ulang pekan lalu', p.pekan) + hfwHariIni(p.hariIni);
  if (!x) x = '<p class="nw-p">Belum ada ayat untuk diulang. Ayat yang ditandai hafal mulai sekarang muncul di sini besok dan pekan depan.</p><p class="nw-fine">Ayat yang sudah ditandai sebelumnya belum punya tanggal.</p>';
  return '<section class="nw-card hfv-card hfw-card" id="hfwBody" aria-label="Ulangan hari ini"><div class="nw-hd"><h3>Ulangan hari ini</h3></div>' + x + '</section>';
}
function hfwPola(now) {   // pola untuk tanggal lokal `now` (ms; bawaan sekarang) dari data yang sudah dimuat; belum siap atau versi lebih baru = null
  if (!HFN.ready || !HTS.ready || HFN.blocked || HTS.blocked) return null;
  return hftPola(HFN.data.hafal, HTS.data.tgl, ymd(new Date(now === undefined ? Date.now() : now)));
}
const HFW = { sig: '', muat: false };   // sig = teks kartu yang terakhir dipasang (tanpa ini kartu digambar ulang tanpa perubahan)
function hfwApply() {   // pasang/perbarui/buang kartu di tempat; hanya di tab Hafalan dan bila kartu Ruang hafal ada; tidak melempar
  try {
    if (!hfvOn()) return;
    const o = $('#hfwBody'), r = $('#hfrBody'); if (!r) return;
    const h = hfwHtml(hfwPola());
    if (!h) { if (o) o.remove(); HFW.sig = ''; return; }
    if (o && HFW.sig === h) return;
    HFW.sig = h; if (o) o.outerHTML = h; else r.insertAdjacentHTML('beforebegin', h);
  } catch (e) { /* abaikan */ }
}
function hfwMuat() {   // catatan belum siap: muat lalu pasang (sekali per pemasangan; waktu habis = tidak ada kartu, bukan putaran ulang)
  if (HFW.muat || (HFN.ready && HTS.ready)) return; HFW.muat = true;
  Promise.all([hfnLoad(), htsLoad()]).then(() => { HFW.muat = false; hfwApply(); }, () => { HFW.muat = false; });
}
{ const b = hfrMount; hfrMount = function () { const r = b.apply(this, arguments); try { document.querySelectorAll('#hfwBody').forEach(x => x.remove()); HFW.sig = ''; hfwApply(); hfwMuat(); } catch (e) { /* abaikan */ } return r; }; }
{ const b = hfrDraw; hfrDraw = function () { b.apply(this, arguments); hfwApply(); }; }
window.DL = Object.freeze(Object.assign({}, window.DL, { oth6h4d: Object.freeze({ maks: HFW_MAKS, html: hfwHtml, pola: hfwPola, apply: hfwApply }) }));
/* ===== OTH-6h4d-end ===== */
/* ===== OTH-6h5a-begin (26 Nov 2026): Sinaps > Hafalan, H5-1 = CATATAN PRIBADI PER AYAT, LOGIKA MURNI (TANPA penyimpanan, TANPA tampilan, TANPA tombol; penyimpanan = H5-2, tampilan = H5-3). TAFSIRAN SAYA (catatan OTH-5a hanya berbunyi \"catatan pribadi per ayat\"; mohon dikoreksi): SATU catatan teks polos per ayat; bentuk `{ \"<surah>\": { \"<ayat>\": { t:\"teks\", u:waktuMs } } }` (kunci surah kanonik \"1\"..\"114\", kunci ayat 1..jumlah ayat surah itu; `u` = bilangan bulat milidetik 0..4102444800000, dipasok pemanggil, 0 = tak diketahui); teks dibersihkan (CR/CRLF dan U+2028/2029 jadi baris baru, karakter kontrol dan pengatur arah tulis U+202A-202E, U+2066-2069 dibuang, tab jadi spasi, spasi akhir baris dibuang, 3+ baris kosong jadi 1, pangkas ujung); batas 500 karakter per catatan (dihitung per titik kode, bukan per unit UTF-16) dan 1000 catatan seluruhnya; saat menulis, teks terlalu panjang DITOLAK (bukan dipotong diam-diam), saat membaca data kotor (simpanan, impor) dipotong; bila lebih dari 1000 catatan terbaca, yang dipertahankan 1000 TERBARU menurut `u` (seri: surah kecil, ayat kecil). GABUNG (untuk cadangan/sinkron nanti): per ayat catatan yang `u`-nya LEBIH BARU menang; `u` sama = teks yang lebih besar menurut urutan kode menang (supaya hasil sama di kedua arah); teks sama = `u` terbesar. Penghapusan TIDAK disebarkan oleh gabung (tidak ada tanda hapus; keputusan H5-2). Semua fungsi menerima masukan apa pun, tidak melempar, tidak mengubah masukan, mengembalikan objek beku. Membalik: hapus blok ini. ===== */
const HCT_MAKS = 1000, HCT_PANJANG = 500, HCT_WAKTU = 4102444800000;
const hctWaktuSah = u => Number.isInteger(u) && u >= 0 && u <= HCT_WAKTU;
function hctTeks(s) {   // MURNI: teks apa pun -> teks catatan BERSIH (tanpa pemotongan panjang); bukan teks = ''
  if (typeof s !== 'string') return '';
  return s.replace(/\r\n?|[\u2028\u2029]/g, '\n')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F\uFEFF\u202A-\u202E\u2066-\u2069]/g, '')
    .replace(/\t/g, ' ').replace(/ +\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
}
function hctPanjang(s) { return Array.from(hctTeks(s)).length; }   // MURNI: jumlah karakter (titik kode) teks yang sudah dibersihkan
function hctBaca(raw) {   // MURNI: data mentah (simpanan, impor, apa pun) -> { data, buang, pangkas } beku; buang = isian yang dibuang karena tidak sah (satu per ayat, atau satu per surah yang rusak); pangkas = catatan yang tersisih karena melewati HCT_MAKS
  const o = raw !== null && typeof raw === 'object' && !Array.isArray(raw) ? raw : {}, ada = [];
  let buang = 0;
  Object.keys(o).forEach(ks => {
    const n = /^[0-9]{1,3}$/.test(ks) && String(Number(ks)) === ks ? hfzNo(ks) : 0, sub = o[ks];
    if (!n || sub === null || typeof sub !== 'object' || Array.isArray(sub)) { buang++; return; }
    Object.keys(sub).forEach(as => {
      const a = /^[0-9]{1,4}$/.test(as) && String(Number(as)) === as ? hfhAyat(n, Number(as)) : 0, e = sub[as];
      const t = e !== null && typeof e === 'object' && !Array.isArray(e) ? hctTeks(e.t) : '';
      if (!a || !t) { buang++; return; }
      ada.push({ n, a, t: hctTeks(Array.from(t).slice(0, HCT_PANJANG).join('')), u: hctWaktuSah(e.u) ? e.u : 0 });
    });
  });
  ada.sort((x, y) => y.u - x.u || x.n - y.n || x.a - y.a);
  const simpan = ada.slice(0, HCT_MAKS).sort((x, y) => x.n - y.n || x.a - y.a), data = {};
  simpan.forEach(e => { const k = String(e.n); (data[k] = data[k] || {})[String(e.a)] = Object.freeze({ t: e.t, u: e.u }); });
  Object.keys(data).forEach(k => Object.freeze(data[k]));
  return Object.freeze({ data: Object.freeze(data), buang, pangkas: ada.length - simpan.length });
}
function hctBersih(raw) { return hctBaca(raw).data; }   // MURNI: data apa pun -> { surah: { ayat: { t, u } } } BERSIH beku
function hctGet(cat, n, a) {   // MURNI: catatan { t, u } ayat a surah n, atau null
  const k = hfzNo(n), v = k ? hfhAyat(n, a) : 0, d = hctBersih(cat);
  return k && v && d[String(k)] && d[String(k)][String(v)] ? d[String(k)][String(v)] : null;
}
function hctHitung(cat) {   // MURNI: -> { total, surah } beku; surah = jumlah surah yang punya catatan
  const d = hctBersih(cat); let total = 0; const ks = Object.keys(d);
  ks.forEach(k => { total += Object.keys(d[k]).length; });
  return Object.freeze({ total, surah: ks.length });
}
function hctDaftar(cat, n) {   // MURNI: catatan surah n -> larik beku [{ a, t, u }] naik menurut ayat; surah tak sah = []
  const k = hfzNo(n), d = hctBersih(cat), out = [];
  if (k && d[String(k)]) Object.keys(d[String(k)]).forEach(v => out.push(Object.freeze({ a: Number(v), t: d[String(k)][v].t, u: d[String(k)][v].u })));
  return Object.freeze(out);
}
function hctSet(cat, n, a, teks, u) {   // MURNI: tulis/ubah catatan -> { ok:true, ubah, baru, data } atau { ok:false, kode: surah_tak_sah | ayat_tak_sah | teks_bukan_teks | waktu_tak_sah | kosong | terlalu_panjang | penuh }; teks sama dengan yang ada = ubah:false (waktu TIDAK dimajukan)
  const gagal = kode => Object.freeze({ ok: false, kode }), k = hfzNo(n), v = k ? hfhAyat(n, a) : 0;
  if (!k) return gagal('surah_tak_sah');
  if (!v) return gagal('ayat_tak_sah');
  if (typeof teks !== 'string') return gagal('teks_bukan_teks');
  if (!hctWaktuSah(u)) return gagal('waktu_tak_sah');
  const t = hctTeks(teks);
  if (!t) return gagal('kosong');
  if (Array.from(t).length > HCT_PANJANG) return gagal('terlalu_panjang');
  const d = hctBersih(cat), K = String(k), V = String(v), lama = d[K] && d[K][V] ? d[K][V] : null;
  if (lama && lama.t === t) return Object.freeze({ ok: true, ubah: false, baru: false, data: d });
  if (!lama && hctHitung(d).total >= HCT_MAKS) return gagal('penuh');
  const x = Object.assign({}, d); x[K] = Object.assign({}, d[K] || {}); x[K][V] = { t, u };
  return Object.freeze({ ok: true, ubah: true, baru: !lama, data: hctBersih(x) });
}
function hctHapus(cat, n, a) {   // MURNI: hapus catatan -> { ok:true, ubah, data } atau { ok:false, kode: surah_tak_sah | ayat_tak_sah }; catatan yang tidak ada = ubah:false
  const k = hfzNo(n), v = k ? hfhAyat(n, a) : 0;
  if (!k) return Object.freeze({ ok: false, kode: 'surah_tak_sah' });
  if (!v) return Object.freeze({ ok: false, kode: 'ayat_tak_sah' });
  const d = hctBersih(cat), K = String(k), V = String(v);
  if (!d[K] || !d[K][V]) return Object.freeze({ ok: true, ubah: false, data: d });
  const x = Object.assign({}, d); x[K] = Object.assign({}, d[K]); delete x[K][V];
  return Object.freeze({ ok: true, ubah: true, data: hctBersih(x) });
}
const hctMenang = (i, l) => (i.u !== l.u ? i.u > l.u : i.t > l.t);   // MURNI: apakah catatan i mengalahkan l (u lebih baru; seri: teks lebih besar)
function hctGabung(cur, raw) {   // MURNI: gabung catatan lokal `cur` dengan `raw` (cadangan/sinkron) -> { data, baru, ganti, simpan, sama, tak, pangkas } beku; baru = ayat yang hanya ada di raw; ganti = raw menang atas isi lokal yang beda; simpan = lokal menang atas raw yang beda; sama = teks sama (waktu terbesar dipakai); tak = isian raw tak sah; hasil SAMA di kedua arah (komutatif, asosiatif, idempoten)
  const c = hctBersih(cur), r = hctBaca(raw), x = {};
  let baru = 0, ganti = 0, simpan = 0, sama = 0;
  Object.keys(c).forEach(k => { x[k] = Object.assign({}, c[k]); });
  Object.keys(r.data).forEach(k => Object.keys(r.data[k]).forEach(v => {
    const i = r.data[k][v], l = c[k] && c[k][v] ? c[k][v] : null;
    if (!l) { baru++; (x[k] = x[k] || {})[v] = i; }
    else if (l.t === i.t) { sama++; if (i.u > l.u) x[k][v] = i; }
    else if (hctMenang(i, l)) { ganti++; x[k][v] = i; }
    else simpan++;
  }));
  const g = hctBaca(x);
  return Object.freeze({ data: g.data, baru, ganti, simpan, sama, tak: r.buang, pangkas: g.pangkas });
}
window.DL = Object.freeze(Object.assign({}, window.DL, { oth6h5a: Object.freeze({ teks: hctTeks, panjang: hctPanjang, baca: hctBaca, bersih: hctBersih, get: hctGet, hitung: hctHitung, daftar: hctDaftar, set: hctSet, hapus: hctHapus, gabung: hctGabung, maks: HCT_MAKS, maksTeks: HCT_PANJANG, maksWaktu: HCT_WAKTU }) }));
/* ===== OTH-6h5a-end ===== */
/* ===== OTH-6h5d-begin (26 Nov 2026): Sinaps > Hafalan, H5-2d-1 = TANDA HAPUS (penanda hapus) untuk catatan pribadi per ayat, LOGIKA MURNI (tanpa penyimpanan, tanpa tampilan; menyambung ke simpanan/cadangan/sinkron = H5-2d-2). Keputusan pemilik 26 Nov 2026 atas keputusan terbuka (a) H5-2c: "buat penanda hapus". TAFSIRAN SAYA (mohon dikoreksi): (1) bentuk `{ "<surah>": { "<ayat>": waktuMs } }` = waktu catatan itu dihapus; (2) tiap ayat paling banyak SATU dari {catatan, tanda hapus} (bentuk kanonik, seperti register "terbaru menang"): tanda hapus yang waktunya >= waktu catatan = catatan MATI (seri = hapus menang, supaya yang dihapus tetap terhapus); catatan yang lebih baru daripada tanda hapusnya menggantikannya dan tanda hapus itu dibuang; (3) tanda hapus <= 1000 (HCD_MAKS), yang terbaru dipertahankan; (4) menghapus catatan yang ADA = catatan dibuang + tanda hapus bertanggal max(waktu, waktu catatan + 1); menghapus yang tidak ada = tidak ada perubahan dan TIDAK membuat tanda hapus; (5) menulis catatan pada ayat yang bertanda hapus memakai waktu > waktu tanda hapusnya, lalu tanda hapus itu dibuang. Gabung dua keadaan = per ayat terbaru menang: komutatif, asosiatif, idempoten (selama tidak melewati batas 1000). Semua fungsi menerima masukan apa pun, tidak melempar, tidak mengubah masukan, mengembalikan objek beku. Membalik: hapus blok ini. ===== */
const HCD_MAKS = 1000;
const hcdObj = x => x !== null && typeof x === 'object' && !Array.isArray(x);
const hcdAda = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
function hcdBaca(raw) {   // MURNI: data mentah { "<surah>": { "<ayat>": waktuMs } } apa pun -> { del, buang, pangkas } beku; buang = isian tak sah (satu per ayat, atau satu per surah rusak); pangkas = tanda hapus tersisih karena melewati HCD_MAKS (yang terbaru dipertahankan; seri: surah kecil, ayat kecil)
  const o = hcdObj(raw) ? raw : {}, ada = [];
  let buang = 0;
  Object.keys(o).forEach(ks => {
    const n = /^[0-9]{1,3}$/.test(ks) && String(Number(ks)) === ks ? hfzNo(ks) : 0, sub = o[ks];
    if (!n || !hcdObj(sub)) { buang++; return; }
    Object.keys(sub).forEach(as => {
      const a = /^[0-9]{1,4}$/.test(as) && String(Number(as)) === as ? hfhAyat(n, Number(as)) : 0;
      if (!a || !hctWaktuSah(sub[as])) { buang++; return; }
      ada.push({ n, a, u: sub[as] });
    });
  });
  ada.sort((x, y) => y.u - x.u || x.n - y.n || x.a - y.a);
  const simpan = ada.slice(0, HCD_MAKS).sort((x, y) => x.n - y.n || x.a - y.a), del = {};
  simpan.forEach(e => { const k = String(e.n); (del[k] = del[k] || {})[String(e.a)] = e.u; });
  Object.keys(del).forEach(k => Object.freeze(del[k]));
  return Object.freeze({ del: Object.freeze(del), buang, pangkas: ada.length - simpan.length });
}
function hcdGet(del, n, a) {   // MURNI: waktu tanda hapus ayat a surah n, atau null
  const k = hfzNo(n), v = k ? hfhAyat(n, a) : 0, d = hcdBaca(del).del;
  return k && v && d[String(k)] && hcdAda(d[String(k)], String(v)) ? d[String(k)][String(v)] : null;
}
function hcdHitung(del) { const d = hcdBaca(del).del; let total = 0; Object.keys(d).forEach(k => { total += Object.keys(d[k]).length; }); return total; }   // MURNI: jumlah tanda hapus
function hcdSaring(cat, del) {   // MURNI: catatan yang MASIH HIDUP terhadap tanda hapus (mati bila tanda hapus ayatnya >= waktu catatan) -> { cat, mati } beku
  const c = hctBersih(cat), d = hcdBaca(del).del, x = {};
  let mati = 0;
  Object.keys(c).forEach(k => Object.keys(c[k]).forEach(v => {
    if (d[k] && hcdAda(d[k], v) && d[k][v] >= c[k][v].u) { mati++; return; }
    (x[k] = x[k] || {})[v] = c[k][v];
  }));
  return Object.freeze({ cat: hctBersih(x), mati });
}
function hcdTerap(cat, del) {   // MURNI: pasangan (catatan, tanda hapus) apa pun -> bentuk KANONIK { cat, del, mati, usang } beku: catatan mati bila tanda hapusnya >= waktunya; tanda hapus yang sudah ditimpa catatan lebih baru = usang (dibuang); tanda hapus <= HCD_MAKS terbaru
  const s = hcdSaring(cat, del), d = hcdBaca(del).del, x = {};
  let usang = 0;
  Object.keys(d).forEach(k => Object.keys(d[k]).forEach(v => {
    if (s.cat[k] && s.cat[k][v]) { usang++; return; }
    (x[k] = x[k] || {})[v] = d[k][v];
  }));
  return Object.freeze({ cat: s.cat, del: hcdBaca(x).del, mati: s.mati, usang });
}
function hcdKeadaan(st) { const o = hcdObj(st) ? st : {}, t = hcdTerap(o.cat, o.del); return Object.freeze({ cat: t.cat, del: t.del }); }   // MURNI: { cat, del } apa pun -> keadaan kanonik beku
function hcdUnion(a, b) {   // MURNI: gabung dua peta tanda hapus, per ayat yang TERBARU -> { del, tambah } beku; tambah = tanda hapus di b yang belum ada di a atau lebih baru
  const p = hcdBaca(a).del, q = hcdBaca(b).del, x = {};
  let tambah = 0;
  [p, q].forEach(m => Object.keys(m).forEach(k => Object.keys(m[k]).forEach(v => { const o = (x[k] = x[k] || {}); if (!hcdAda(o, v) || m[k][v] > o[v]) o[v] = m[k][v]; })));
  Object.keys(q).forEach(k => Object.keys(q[k]).forEach(v => { if (!(p[k] && hcdAda(p[k], v)) || q[k][v] > p[k][v]) tambah++; }));
  return Object.freeze({ del: hcdBaca(x).del, tambah });
}
function hcdGabung(a, b) {   // MURNI: gabung dua keadaan { cat, del } -> keadaan kanonik beku { cat, del }; per ayat yang terbaru menang (catatan lawan catatan = aturan H5-1; tanda hapus >= catatan = terhapus); komutatif, asosiatif, idempoten selama gabungan <= 1000 catatan dan <= 1000 tanda hapus
  const p = hcdKeadaan(a), q = hcdKeadaan(b), du = hcdUnion(p.del, q.del).del;
  const g = hctGabung(hcdSaring(p.cat, du).cat, hcdSaring(q.cat, du).cat), t = hcdTerap(g.data, du);
  return Object.freeze({ cat: t.cat, del: t.del });
}
const hcdSalin = d => { const x = {}; Object.keys(d).forEach(k => { x[k] = Object.assign({}, d[k]); }); return x; };
function hcdTulis(st, n, a, teks, w) {   // MURNI: tulis/ubah catatan pada keadaan st -> { ok:true, ubah, baru, data, del } atau { ok:false, kode } (kode seperti hctSet; tambahan: waktu_tak_sah bila waktu tidak bisa lebih baru dari tanda hapus ayat itu); waktu catatan = max(w, waktu catatan lama + 1, waktu tanda hapus + 1); tanda hapus ayat itu dibuang bila catatan berubah
  const s = hcdKeadaan(st), l = hctGet(s.cat, n, a), tb = hcdGet(s.del, n, a);
  const wu = hctWaktuSah(w) ? Math.min(HCT_WAKTU, Math.max(w, l ? l.u + 1 : 0, tb !== null ? tb + 1 : 0)) : w;
  const r = hctSet(s.cat, n, a, teks, wu);
  if (!r.ok) return r;
  if (tb !== null && wu <= tb) return Object.freeze({ ok: false, kode: 'waktu_tak_sah' });
  if (!r.ubah) return Object.freeze({ ok: true, ubah: false, baru: false, data: r.data, del: s.del });
  const x = hcdSalin(s.del); if (tb !== null) delete x[String(hfzNo(n))][String(hfhAyat(n, a))];
  return Object.freeze({ ok: true, ubah: true, baru: r.baru, data: r.data, del: hcdBaca(x).del });
}
function hcdHapus(st, n, a, w) {   // MURNI: hapus catatan pada keadaan st -> { ok:true, ubah, data, del } atau { ok:false, kode: surah_tak_sah | ayat_tak_sah | waktu_tak_sah }; catatan yang tidak ada = ubah:false dan TIDAK membuat tanda hapus; yang ada = dibuang + tanda hapus bertanggal max(w, waktu catatan + 1)
  const s = hcdKeadaan(st), r = hctHapus(s.cat, n, a);
  if (!r.ok) return r;
  if (!hctWaktuSah(w)) return Object.freeze({ ok: false, kode: 'waktu_tak_sah' });
  if (!r.ubah) return Object.freeze({ ok: true, ubah: false, data: r.data, del: s.del });
  const l = hctGet(s.cat, n, a), x = hcdSalin(s.del), K = String(hfzNo(n));
  (x[K] = x[K] || {})[String(hfhAyat(n, a))] = Math.min(HCT_WAKTU, Math.max(w, l.u + 1));
  return Object.freeze({ ok: true, ubah: true, data: r.data, del: hcdBaca(x).del });
}
window.DL = Object.freeze(Object.assign({}, window.DL, { oth6h5d: Object.freeze({ baca: hcdBaca, get: hcdGet, hitung: hcdHitung, saring: hcdSaring, terap: hcdTerap, keadaan: hcdKeadaan, union: hcdUnion, gabung: hcdGabung, tulis: hcdTulis, hapus: hcdHapus, maks: HCD_MAKS }) }));
/* ===== OTH-6h5d-end ===== */
/* ===== OTH-6h5e (H5-2d-2, 26 Nov 2026): blok ini sudah memuat TANDA HAPUS: bentuk simpanan { v, cat, del?, u } (`del` hanya ada bila tidak kosong; bentuk tanpa penghapusan sama dengan H5-2a/b), hapus = tanda hapus bertanggal (hcdHapus), tulis memakai hcdTulis. ===== */
/* ===== OTH-6h5b-begin (26 Nov 2026): Sinaps > Hafalan, H5-2a = TEMPAT SIMPAN catatan pribadi per ayat `dailylog:hafalan-cat:v1` (pola OTH-6h4b; TANPA tampilan; cadangan/impor/sinkron = H5-2b). Bentuk { v:1, cat:{ "<surah>":{ "<ayat>":{ t, u } } }, u } (isi `cat` = hctBaca, H5-1). Data dari versi lebih baru = DIBLOK (tidak ditulis). Muat yang kehabisan waktu = BELUM siap (bukan dianggap kosong, supaya catatan tersimpan tidak tertimpa). Waktu catatan yang DIUBAH selalu lebih baru daripada versi lamanya walau jam perangkat mundur, supaya versi lama dari perangkat lain tidak menang saat digabung. Hapus hanya di perangkat ini (tanpa tanda hapus; keputusan (d) H5-1, bawaan). "Hapus semua data" ikut mengosongkan. Membalik: hapus blok ini (dan blok OTH-6h5c bila ada). ===== */
const HCS_KEY = 'dailylog:hafalan-cat:v1', HCS_V = 1, HCS_WAIT = 4000;
const hcsObj = x => x !== null && typeof x === 'object' && !Array.isArray(x);
function hcsBentuk(cat, del, u) { const o = { v: HCS_V, cat }; if (Object.keys(del).length) o.del = del; o.u = u; return Object.freeze(o); }   // MURNI: bentuk simpanan beku; `del` hanya ada bila tidak kosong
function hcsClean(raw) {   // MURNI: masukan apa pun -> { data:{v,cat,del?,u}, buang, pangkas, catatan } beku, bentuk KANONIK (hcdTerap: catatan yang kalah dari tanda hapus dibuang); tidak melempar, tidak mengubah masukan
  const o = hcsObj(raw) ? raw : null, catatan = [];
  if (raw !== null && raw !== undefined && !o) catatan.push('bukan_objek');
  if (o && typeof o.v === 'number' && o.v > HCS_V) catatan.push('versi_baru');
  const b = hctBaca(o ? o.cat : null), d = hcdBaca(o ? o.del : null), rusak = (o && o.cat !== undefined && !hcsObj(o.cat) ? 1 : 0) + (o && o.del !== undefined && !hcsObj(o.del) ? 1 : 0), k = hcdTerap(b.data, d.del);
  return Object.freeze({ data: hcsBentuk(k.cat, k.del, o && hctWaktuSah(o.u) ? o.u : 0), buang: b.buang + d.buang + rusak, pangkas: b.pangkas + d.pangkas, catatan: Object.freeze(catatan) });
}
const HCS = { ready: false, loading: false, p: null, gen: 0, blocked: false, catatan: [], data: hcsClean(null).data };   // gen naik tiap "Hapus semua data": hasil muat yang datang terlambat dibuang
STORES.hafalanCat = { key: HCS_KEY, get: () => HCS.data }; dirty.hafalanCat = false;
function hcsLoad0() {
  const g = HCS.gen; HCS.loading = true;
  const lama = new Promise(r => setTimeout(() => r(undefined), HCS_WAIT));
  return Promise.race([store.load(HCS_KEY), lama]).then(raw => {
    if (g !== HCS.gen) return;
    if (raw === undefined) { HCS.p = null; return; }   // waktu habis: BELUM siap
    const r = hcsClean(raw); HCS.data = r.data; HCS.catatan = r.catatan.slice(); HCS.blocked = r.catatan.indexOf('versi_baru') >= 0; HCS.ready = true;
  }).catch(() => { if (g === HCS.gen) HCS.p = null; }).then(() => { if (g === HCS.gen) HCS.loading = false; });
}
function hcsLoad() { if (!HCS.p) HCS.p = hcsLoad0(); return HCS.p; }
function hcsPasang(cat, del, w) { HCS.data = hcsBentuk(cat, del, Math.min(HCT_WAKTU, Math.max(w, HCS.data.u + 1))); dirty.hafalanCat = true; queueSave('hafalanCat'); }
async function hcsUbah(kerja, now) {   // -> hasil hctSet/hctHapus, atau { ok:false, kode: belum_siap | versi_baru | waktu_tak_sah }; menulis HANYA bila isi berubah
  await hcsLoad();
  const gagal = kode => Object.freeze({ ok: false, kode });
  if (!HCS.ready) return gagal('belum_siap');
  if (HCS.blocked) return gagal('versi_baru');
  const w = now === undefined ? Date.now() : now;
  if (!hctWaktuSah(w)) return gagal('waktu_tak_sah');
  const r = kerja({ cat: HCS.data.cat, del: HCS.data.del || {} }, w);
  if (r.ok && r.ubah) hcsPasang(r.data, r.del, w);
  return r;
}
function hcsTulis(n, a, teks, now) { return hcsUbah((s, w) => hcdTulis(s, n, a, teks, w), now); }
function hcsHapus(n, a, now) { return hcsUbah((s, w) => hcdHapus(s, n, a, w), now); }   // catatan dibuang + TANDA HAPUS bertanggal (tidak kembali lewat impor/sinkron); yang tidak ada = tidak ada perubahan
function hcsState() { const h = hctHitung(HCS.data.cat); return Object.freeze({ ready: HCS.ready, loading: HCS.loading, blocked: HCS.blocked, dirty: dirty.hafalanCat, catatan: HCS.catatan.slice(), total: h.total, surah: h.surah, tanda: hcdHitung(HCS.data.del || {}), u: HCS.data.u }); }
function hcsWipe() { HCS.gen++; HCS.data = hcsClean(null).data; HCS.blocked = false; HCS.catatan = []; HCS.ready = true; HCS.loading = false; HCS.p = Promise.resolve(); }   // dipanggil "Hapus semua data": sesudahnya flush menulis data kosong
{ const baseHcsWipe = odWipe; odWipe = function () { hcsWipe(); return baseHcsWipe.apply(this, arguments); }; }
window.DL = Object.freeze(Object.assign({}, window.DL, { oth6h5b: Object.freeze({ key: HCS_KEY, clean: hcsClean, load: hcsLoad, get: () => HCS.data, tulis: hcsTulis, hapus: hcsHapus, state: hcsState }) }));
/* ===== OTH-6h5b-end ===== */
/* ===== OTH-6h5c-begin (26 Nov 2026): Sinaps > Hafalan, H5-2b = catatan ayat (H5-2a, `dailylog:hafalan-cat:v1`) IKUT cadangan JSON dan impor (`extra.hafalanCat`) dan jalur SINKRON yang sama (pola OTH-6h4c). hcsSnap = salinan bersih untuk cadangan (null bila tidak ada catatan). hcsMergeIn = gabung MURNI memakai hctGabung (per ayat yang lebih baru menang), TETAPI catatan lokal TIDAK PERNAH dibuang karena batas 1000: catatan BARU dari file hanya masuk sebanyak sisa ruang (yang terbaru dulu), sisanya dilaporkan. Selama gabungan <= 1000 hasilnya sama di kedua arah. Catatan lokal dari versi lebih baru (`HCS.blocked`) tidak diekspor dan tidak ditimpa. Gabung tidak pernah menghapus, jadi catatan yang dihapus bisa kembali dari cadangan lama atau perangkat lain. exMergeCat dipanggil exMerge (apply=false hanya menghitung). Membalik: hapus blok ini dan sambungannya di app/001 (patch_oth6h5c.py). ===== */
function hcsSnap(data) { const d = hcsClean(data).data; return Object.keys(d.cat).length || d.del ? d : null; }   // MURNI: data apa pun -> { v, cat, u } bersih beku, atau null bila tidak ada catatan
function hcsMergeIn(cur, raw) {   // MURNI: -> { data, add, ganti, hapus, tanda, penuh, tak, baru, ubah } beku; add = catatan BARU di sini; ganti = catatan lokal diganti versi file yang menang; hapus = catatan lokal yang mati karena tanda hapus di file; tanda = tanda hapus baru/lebih baru di sini; penuh = catatan file yang tidak masuk karena batas; tak = isian file tidak sah; baru = file dari versi lebih baru; ubah = data hasil berbeda dari lokal
  const c = hcsClean(cur).data, inc = hcsClean(raw), m = inc.data, cd = c.del || {}, md = m.del || {};
  const du = hcdUnion(cd, md).del, lk = hcdSaring(c.cat, du), lok = lk.cat, msc = hcdSaring(m.cat, du).cat, calon = [], saring = {};
  Object.keys(msc).forEach(k => Object.keys(msc[k]).forEach(v => { if (!(lok[k] && lok[k][v])) calon.push({ k, v, u: msc[k][v].u }); }));
  calon.sort((x, y) => y.u - x.u || x.k - y.k || x.v - y.v);
  const tolak = new Set(calon.slice(HCT_MAKS - hctHitung(lok).total).map(e => e.k + ':' + e.v));
  Object.keys(msc).forEach(k => Object.keys(msc[k]).forEach(v => { if (!tolak.has(k + ':' + v)) (saring[k] = saring[k] || {})[v] = msc[k][v]; }));
  const g = hctGabung(lok, saring), z = hcdTerap(g.data, du), u = Math.max(c.u, m.u);
  let tanda = 0;
  Object.keys(z.del).forEach(k => Object.keys(z.del[k]).forEach(v => { if (!(cd[k] && hcdAda(cd[k], v)) || z.del[k][v] > cd[k][v]) tanda++; }));
  return Object.freeze({ data: hcsBentuk(z.cat, z.del, u), add: g.baru, ganti: g.ganti, hapus: lk.mati, tanda, penuh: tolak.size + inc.pangkas, tak: inc.buang, baru: inc.catatan.indexOf('versi_baru') >= 0, ubah: u !== c.u || JSON.stringify(z.cat) !== JSON.stringify(c.cat) || JSON.stringify(z.del) !== JSON.stringify(cd) });
}
function hcsSnapOut() { return HCS.blocked ? null : hcsSnap(HCS.data); }   // catatan lokal dari versi lebih baru: tidak diekspor
function exMergeCat(src, r, apply) {   // dipanggil exMerge
  r.exAdded = r.exAdded || 0; r.exSame = r.exSame || 0;
  if (!src || typeof src !== 'object' || !src.hafalanCat) return;
  if (HCS.blocked) { r.hcBlok = 1; return; }   // catatan lokal dari versi lebih baru: tidak ditimpa
  const m = hcsMergeIn(HCS.data, src.hafalanCat), n0 = m.add + m.ganti + m.hapus, tt = n0 ? 0 : m.tanda, n = n0 + tt;   // OTH-6h5e: catatan yang mati karena tanda hapus ikut dihitung; tanda hapus yang tidak menyentuh catatan apa pun dihitung hanya bila tidak ada perubahan lain (supaya tetap bisa diadopsi lewat impor)
  r.hcAdd = (r.hcAdd || 0) + m.add; r.hcUpd = (r.hcUpd || 0) + m.ganti; r.hcDel = (r.hcDel || 0) + m.hapus; r.hcTanda = (r.hcTanda || 0) + tt; r.hcPenuh = (r.hcPenuh || 0) + m.penuh; r.hcTak = (r.hcTak || 0) + m.tak;
  if (n) r.exAdded += n; else r.exSame++;
  if (apply && m.ubah) { HCS.data = m.data; dirty.hafalanCat = true; queueSave('hafalanCat'); }
}
window.DL = Object.freeze(Object.assign({}, window.DL, { oth6h5c: Object.freeze({ snap: hcsSnap, mergeIn: hcsMergeIn, snapOut: hcsSnapOut, exMerge: exMergeCat }) }));
/* ===== OTH-6h5c-end ===== */
/* ===== OTH-6h5f-begin (26 Nov 2026): Sinaps > Hafalan, Ruang hafal, H5-3a = IKON CATATAN PER AYAT + LEMBAR TULIS (menyambung penyimpanan H5-2 ke layar). Satu ikon (44 px) di baris nomor ayat, sesudah tombol putar; bertanda titik bila ayat sudah punya catatan. Mengetuknya membuka lembar `openSheet` (kolom teks #shText): ayat Arab, kolom tulis, hitungan huruf (maks 500, dihitung per titik kode lewat hctPanjang), Simpan (mati bila kosong, terlalu panjang, atau tidak berubah), Hapus (dua ketukan: ketukan pertama mengubah label jadi \"Ketuk lagi untuk hapus\"). Menulis HANYA lewat hcsTulis/hcsHapus (pintu simpan H5-2). Catatan dari versi lebih baru (HCS.blocked): lembar hanya BACA. Rangkuman per surah dan lompatan ke ayat = H5-3b. Awalan pengenal `hci`/`HCI`. Membalik: hapus blok ini dan CSS OTH-6h5f. ===== */
const HCI_IC = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4.5h8.5l3.5 3.5v11.5H6z"/><path d="M9 12h6M9 15.5h4"/></svg>';
function hciPesan(kode) {   // MURNI: kode galat hcsTulis/hcsHapus -> kalimat; kode tak dikenal = kalimat umum
  const m = { kosong: 'Catatan masih kosong. Gunakan Hapus bila ingin membuangnya.', terlalu_panjang: 'Catatan terlalu panjang. Maksimal ' + HCT_PANJANG + ' huruf.', penuh: 'Sudah ada ' + HCT_MAKS + ' catatan. Hapus satu catatan dulu.', belum_siap: 'Catatan belum bisa dibaca di perangkat ini.', versi_baru: 'Catatan berasal dari versi aplikasi yang lebih baru, jadi tidak bisa diubah di sini.', waktu_tak_sah: 'Jam perangkat tidak wajar, catatan tidak disimpan.' };
  return typeof kode === 'string' && Object.prototype.hasOwnProperty.call(m, kode) ? m[kode] : 'Catatan tidak bisa disimpan.';
}
function hciStatus(teks, awal, blok) {   // MURNI: isi kolom + teks tersimpan + diblokir? -> { n, maks, lebih, kosong, kotor, simpan } beku
  const b = hctTeks(teks), a = typeof awal === 'string' ? awal : '', n = Array.from(b).length, lebih = n > HCT_PANJANG, kosong = n === 0, kotor = b !== a;
  return Object.freeze({ n, maks: HCT_PANJANG, lebih, kosong, kotor, simpan: blok !== true && !kosong && !lebih && kotor });
}
function hciLabel(a, ada) { return (ada ? 'Lihat atau ubah catatan ayat ' : 'Tulis catatan ayat ') + a; }   // MURNI
function hciTombol(a, ada) {   // MURNI: tombol ikon untuk ayat a; ada = sudah punya catatan
  return '<button class="hfr-cn' + (ada ? ' has' : '') + '" type="button" data-q="hciBuka" data-a="' + a + '" data-fk="hfr-cn-' + a + '" aria-label="' + hciLabel(a, ada) + '">' + HCI_IC + '</button>';
}
function hciAda(a) { return HCS.ready && HFR.n ? !!hctGet(HCS.data.cat, HFR.n, a) : false; }
{ const b = hfrAyat; hfrAyat = function (s) {   // sisipkan ikon catatan di akhir baris nomor ayat
  return b.apply(this, arguments).replace(/<div class="hfr-hd">([\s\S]*?)<\/div>/g, (m, x) => { const k = /aria-label="Ayat (\d+)"/.exec(x); return k ? '<div class="hfr-hd">' + x + hciTombol(Number(k[1]), hciAda(Number(k[1]))) + '</div>' : m; });
}; }
function hciApply() {   // perbarui penanda di tempat tanpa gambar ulang kartu
  const r = $('#hfrBody'); if (!r || !HFR.n) return;
  r.querySelectorAll('.hfr-a').forEach(li => {
    const a = Number(li.id.slice(6)), bt = li.querySelector('.hfr-cn'); if (!bt) return;
    const ada = hciAda(a); bt.classList.toggle('has', ada); bt.setAttribute('aria-label', hciLabel(a, ada));
  });
}
{ const b = hfrHfApply; hfrHfApply = function () { const v = b.apply(this, arguments); hciApply(); if (!HCS.ready && HFR.n) hcsLoad().then(hciApply).catch(() => { /* diam */ }); return v; }; }
const HCI = { n: 0, a: 0, awal: '', blok: false, hapus: false, selesai: false };
function hciCacah() { const t = $('#shText'), s = hciStatus(t ? t.value : '', HCI.awal, HCI.blok), c = $('#hciC'); if (c) { c.textContent = s.n + ' dari ' + s.maks + ' huruf'; c.classList.toggle('is-lebih', s.lebih); }
  const bt = $('#hciSimpan'); if (bt) bt.disabled = !s.simpan; return s; }
function hciTutupOk(pesan) { HCI.selesai = true; closeSheet(); hciApply(); toast(pesan); }
async function hciSimpan() {
  const t = $('#shText'); if (!t || HCI.blok) return; const s = hciStatus(t.value, HCI.awal, false); if (!s.simpan) return;
  const r = await hcsTulis(HCI.n, HCI.a, t.value);
  if (r && r.ok) hciTutupOk(r.ubah ? 'Catatan disimpan' : 'Catatan tidak berubah'); else toast(hciPesan(r && r.kode));
}
async function hciHapus() {
  if (HCI.blok || !HCI.awal) return;
  const bt = $('#hciHapus'); if (!HCI.hapus) { HCI.hapus = true; if (bt) bt.textContent = 'Ketuk lagi untuk hapus'; return; }
  const r = await hcsHapus(HCI.n, HCI.a); if (r && r.ok) hciTutupOk('Catatan dihapus'); else toast(hciPesan(r && r.kode));
}
QACT.hciBuka = async el => {
  const a = Number(el && el.dataset ? el.dataset.a : 0), s = HFR.s, n = HFR.n;
  if (!n || !s || !Array.isArray(s.ay) || !Number.isInteger(a) || a < 1 || a > s.ay.length) return;
  await hcsLoad(); if (!HCS.ready || HFR.n !== n) { if (!HCS.ready) toast(hciPesan('belum_siap')); return; }
  const c = hctGet(HCS.data.cat, n, a), ay = s.ay.find(y => y && Number(y.a) === a), blok = HCS.blocked === true, nm = s.latin || s.nama || '';
  Object.assign(HCI, { n, a, awal: c ? c.t : '', blok, hapus: false, selesai: false });
  openSheet({ title: 'Catatan ayat ' + a + (nm ? ' \u00b7 ' + nm : ''), note: blok ? hciPesan('versi_baru') : 'Catatan pribadi, tersimpan di perangkat ini dan ikut cadangan.',
    text: HCI.awal, readonly: blok, placeholder: 'Tulis catatan untuk ayat ini', onInput: hciCacah,
    extra: (ay && ay.ar ? smbAyHtml(ay) : '') + '<p class="hci-c" id="hciC" role="status"></p>',
    onClose: () => { const t = $('#shText'), k = t && !HCI.blok && !HCI.selesai ? hciStatus(t.value, HCI.awal, false).kotor : false; HCI.n = 0; HCI.a = 0; if (k) toast('Perubahan tidak disimpan'); },
    actions: blok ? [closeBtn] : [closeBtn].concat(HCI.awal ? [{ label: 'Hapus', danger: true, fn: hciHapus }] : [], [{ label: 'Simpan', primary: true, fn: hciSimpan }]) });
  const ab = $('#shActs'); if (ab) { const bs = ab.querySelectorAll('button'); bs.forEach(x => { if (x.textContent === 'Hapus') x.id = 'hciHapus'; if (x.textContent === 'Simpan') x.id = 'hciSimpan'; }); }
  hciCacah(); const tt = $('#shText'); if (tt && !blok && !HCI.awal) tt.focus();
};
window.DL = Object.freeze(Object.assign({}, window.DL, { oth6h5f: Object.freeze({ pesan: hciPesan, status: hciStatus, label: hciLabel, tombol: hciTombol, ikon: HCI_IC, apply: hciApply, buka: QACT.hciBuka, state: () => ({ n: HCI.n, a: HCI.a, awal: HCI.awal, blok: HCI.blok, hapus: HCI.hapus }) }) }));
/* ===== OTH-6h5f-end ===== */
/* ===== OTH-6h5g-begin (26 Nov 2026): Sinaps > Hafalan, Ruang hafal, H5-3b = RANGKUMAN CATATAN PER SURAH + LOMPAT KE AYAT. Bila surah yang terbuka punya catatan, muncul satu tombol "Catatan (N)" tepat sesudah tombol sambung ayat/isian rentang; mengetuknya membuka lembar daftar (nomor ayat + cuplikan 60 huruf, naik menurut ayat); mengetuk satu baris menutup lembar, menggulir ke ayat itu, dan menyorotnya sebentar. Hanya membaca (menulis tetap lewat lembar H5-3a). Hidup lewat hciApply (ikut simpan/hapus). Awalan `hcr`/`HCR`. Membalik: hapus blok ini dan CSS OTH-6h5g. ===== */
const HCR_CUP = 60;
function hcrCuplikan(t) {   // MURNI: teks catatan -> satu baris <= 60 huruf (titik kode), baris baru jadi spasi, "…" bila dipotong; bukan teks = ''
  const s = typeof t === 'string' ? t.replace(/\s+/g, ' ').trim() : '', a = Array.from(s);
  return a.length > HCR_CUP ? a.slice(0, HCR_CUP).join('').trimEnd() + '\u2026' : s;
}
function hcrJumlah(cat, n) { return hctDaftar(cat, n).length; }   // MURNI
function hcrTombol(j) { return j > 0 ? '<div class="hfr-cr" id="hfrCr"><button class="btn sm" type="button" data-q="hcrBuka" data-fk="hfr-cr">Catatan (' + j + ')</button></div>' : ''; }   // MURNI
function hcrBaris(x) { return '<li><button class="hcr-row" type="button" data-q="hcrLompat" data-a="' + x.a + '"><span class="hfr-nn" aria-label="Ayat ' + x.a + '">' + x.a + '</span><span class="hcr-t">' + esc(hcrCuplikan(x.t)) + '</span></button></li>'; }   // MURNI
function hcrApply() {   // pasang/ubah/buang tombol di tempat; tanpa surah terbuka = diam
  if (!HFR.n) return; const r = $('#hfrCr'), h = hcrTombol(HCS.ready ? hcrJumlah(HCS.data.cat, HFR.n) : 0);
  if (!h) { if (r) r.remove(); return; }
  if (r) { r.outerHTML = h; return; }
  const a = $('#hfrSm') || $('#hfrRt') || $('#hfrMb') || $('#hfrProg'), y = $('#hfrBody .hfr-ay');
  if (a) a.insertAdjacentHTML('afterend', h); else if (y) y.insertAdjacentHTML('beforebegin', h);   // tanpa jangkar (belum ada tanda hafal): tepat di atas daftar ayat
}
{ const b = hfrHtml; hfrHtml = function () {   // saat kartu digambar: tombol sudah ada bila simpanan siap (tanpa kedip)
  const x = b.apply(this, arguments); if (!(HFR.n && HFR.st === 'ok' && HFR.s && HCS.ready)) return x;
  const h = hcrTombol(hcrJumlah(HCS.data.cat, HFR.n)); return h ? x.replace('<ol class="hfr-ay">', h + '<ol class="hfr-ay">') : x;
}; }
{ const b = hciApply; hciApply = function () { const v = b.apply(this, arguments); hcrApply(); return v; }; }
QACT.hcrBuka = () => {
  { const tt = $('#toast'); if (tt) tt.hidden = true; }   /* OTH-6ui1 (U05): toast lama tidak menutupi daftar */
  if (!HFR.n || !HCS.ready) return; const d = hctDaftar(HCS.data.cat, HFR.n); if (!d.length) return; const nm = HFR.s && (HFR.s.latin || HFR.s.nama) || '';
  openSheet({ title: 'Catatan' + (nm ? ' \u00b7 ' + nm : ''), note: d.length + ' catatan di surah ini. Ketuk satu untuk menuju ayatnya.', extra: '<ul class="hcr-l">' + d.map(hcrBaris).join('') + '</ul>', actions: [closeBtn] });
};
QACT.hcrLompat = el => {
  const a = Number(el && el.dataset ? el.dataset.a : 0); closeSheet(); const li = a ? $('#hfr-a-' + a) : null; if (!li) return;
  let kurang = false; try { kurang = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { /* biasa */ }
  li.scrollIntoView({ block: 'center', behavior: kurang ? 'auto' : 'smooth' }); li.classList.add('hcr-now'); setTimeout(() => li.classList.remove('hcr-now'), 1800);
};
window.DL = Object.freeze(Object.assign({}, window.DL, { oth6h5g: Object.freeze({ cuplikan: hcrCuplikan, jumlah: hcrJumlah, tombol: hcrTombol, baris: hcrBaris, apply: hcrApply, cup: HCR_CUP }) }));
/* ===== OTH-6h5g-end ===== */
/* ===== OTH-6h6a-begin (26 Nov 2026): Sinaps > Hafalan, H6-1 = PENGINGAT HARIAN (5i), LOGIKA MURNI (TANPA penyimpanan, TANPA tampilan, TANPA notifikasi nyata; penyimpanan = H6-2, tampilan + notifikasi + berkas kalender = H6-3). TAFSIRAN SAYA (bukan kutipan pemilik): pengingat = satu aturan harian { on, jam, hari, nt, lihat, sembunyi }; jatuh tempo bila aktif, hari terpilih, jam sudah lewat, tidak disembunyikan, dan belum ada setoran hari ini (dari hftPola). Aplikasi web tidak bisa membunyikan alarm saat tertutup, jadi alarm sungguhan = berkas kalender (H6-3); notifikasi sistem hanya saat aplikasi terbuka. Semua fungsi murni: tanggal, menit, dan izin diberikan oleh pemanggil. ===== */
const HFI_JAM0 = '06:00', HFI_RE = /^([01]\d|2[0-3]):([0-5]\d)$/, HFI_HR = Object.freeze(['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA']);
function hfiMenit(s) {   // MURNI: "HH:MM" (24 jam, dua angka) -> menit sejak tengah malam 0..1439, selain itu -1
  if (typeof s !== 'string') return -1;
  const m = HFI_RE.exec(s); return m ? Number(m[1]) * 60 + Number(m[2]) : -1;
}
function hfiHari(tgl) {   // MURNI: tanggal YYYY-MM-DD sah -> hari pekan 0 (Minggu) .. 6 (Sabtu), selain itu -1
  const k = hftTgl(tgl); if (!k) return -1;
  return new Date(Date.UTC(Number(k.slice(0, 4)), Number(k.slice(5, 7)) - 1, Number(k.slice(8, 10)))).getUTCDay();
}
function hfiBersih(raw) {   // MURNI: masukan apa pun -> { on, jam, hari, nt, lihat, sembunyi } beku; tidak melempar, tidak mengubah masukan; hari bukan larik = semua hari, larik = hanya 0..6 bulat tanpa ganda (boleh kosong)
  const o = raw !== null && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  const hari = Array.isArray(o.hari) ? Array.from(new Set(o.hari.filter(d => Number.isInteger(d) && d >= 0 && d <= 6))).sort((a, b) => a - b) : [0, 1, 2, 3, 4, 5, 6];
  return Object.freeze({ on: o.on === true, jam: hfiMenit(o.jam) >= 0 ? o.jam : HFI_JAM0, hari: Object.freeze(hari), nt: o.nt === true, lihat: hftTgl(o.lihat), sembunyi: hftTgl(o.sembunyi) });
}
function hfiJatuh(pref, tgl, menit, pola) {   // MURNI: aturan + tanggal lokal + menit lokal + pola hari ini (hftPola, boleh null) -> { due, alasan } beku; alasan: masukan_tak_sah | mati | bukan_hari | belum_jam | disembunyikan | sudah_setor | '' (due)
  const r = (due, alasan) => Object.freeze({ due, alasan });
  const k = hftTgl(tgl);
  if (!k || !Number.isInteger(menit) || menit < 0 || menit > 1439) return r(false, 'masukan_tak_sah');
  const p = hfiBersih(pref);
  if (!p.on) return r(false, 'mati');
  if (!p.hari.includes(hfiHari(k))) return r(false, 'bukan_hari');
  if (menit < hfiMenit(p.jam)) return r(false, 'belum_jam');
  if (p.sembunyi === k) return r(false, 'disembunyikan');
  if (pola && typeof pola === 'object' && pola.tgl === k && Array.isArray(pola.hariIni) && pola.hariIni.length) return r(false, 'sudah_setor');
  return r(true, '');
}
function hfiIsi(pola) {   // MURNI: keluaran hftPola (atau apa pun) -> { judul, isi } beku untuk kartu dan notifikasi; bukan pola sah = isi umum
  const judul = 'Waktunya hafalan', s = [];
  if (pola && typeof pola === 'object' && hftTgl(pola.tgl)) {
    const bi = pola.baru ? hfzInfo(pola.baru.n) : null, si = !bi && pola.selesai ? hfzInfo(pola.selesai) : null;
    if (bi) s.push('Lanjut ' + bi.latin + ' ayat ' + pola.baru.a); else if (si) s.push(si.latin + ' sudah hafal semua');
    if (Array.isArray(pola.kemarin) && pola.kemarin.length) s.push('Ulang kemarin: ' + pola.kemarin.length + ' surah');
    if (Array.isArray(pola.pekan) && pola.pekan.length) s.push('Ulang pekan lalu: ' + pola.pekan.length + ' surah');
  }
  return Object.freeze({ judul, isi: s.length ? s.join('. ') + '.' : 'Pilih satu surah dan hafal satu ayat.' });
}
function hfiNotif(pref, izin, tgl, due) {   // MURNI: kirim notifikasi sistem? hanya bila due === true, nt aktif, izin 'granted', dan belum dikirim pada tanggal itu
  const k = hftTgl(tgl); if (!k || due !== true || izin !== 'granted') return false;
  const p = hfiBersih(pref); return p.nt && p.lihat !== k;
}
function hfiLihat(pref, tgl) { const k = hftTgl(tgl), p = hfiBersih(pref); return k ? hfiBersih(Object.assign({}, p, { lihat: k })) : p; }   // MURNI: catat notifikasi terkirim pada tanggal itu; tanggal tak sah = tanpa perubahan
function hfiSembunyi(pref, tgl) { const k = hftTgl(tgl), p = hfiBersih(pref); return k ? hfiBersih(Object.assign({}, p, { sembunyi: k })) : p; }   // MURNI: sembunyikan kartu pada tanggal itu (besok muncul lagi)
function hfiUbah(pref, kunci, nilai) {   // MURNI: ubah satu pengaturan -> { ok:true, ubah, pref } atau { ok:false, kode: kunci_tak_sah | nilai_tak_sah | jam_tak_sah | hari_tak_sah } beku; on/nt = boolean; jam = "HH:MM"; hari = bilangan 0..6 yang DIBALIK (ada -> dibuang, tak ada -> ditambah); jam atau hari yang benar-benar berubah mengosongkan lihat dan sembunyi
  const gagal = kode => Object.freeze({ ok: false, kode }), p = hfiBersih(pref);
  let n;
  if (kunci === 'on' || kunci === 'nt') { if (typeof nilai !== 'boolean') return gagal('nilai_tak_sah'); n = Object.assign({}, p); n[kunci] = nilai; }
  else if (kunci === 'jam') { if (hfiMenit(nilai) < 0) return gagal('jam_tak_sah'); n = Object.assign({}, p, { jam: nilai }); }
  else if (kunci === 'hari') { if (!Number.isInteger(nilai) || nilai < 0 || nilai > 6) return gagal('hari_tak_sah'); n = Object.assign({}, p, { hari: p.hari.includes(nilai) ? p.hari.filter(d => d !== nilai) : p.hari.concat([nilai]) }); }
  else return gagal('kunci_tak_sah');
  const b = hfiBersih(n), ubah = JSON.stringify(b) !== JSON.stringify(p);
  const t = ubah && (kunci === 'jam' || kunci === 'hari') ? hfiBersih(Object.assign({}, b, { lihat: '', sembunyi: '' })) : b;
  return Object.freeze({ ok: true, ubah, pref: t });
}
function hfiIcs(pref, dari, stamp) {   // MURNI: aturan + tanggal mulai (YYYY-MM-DD) + cap waktu (ms UTC) -> teks berkas kalender (satu acara berulang mingguan + alarm tepat waktu, jam lokal mengambang), atau '' bila hari kosong, tanggal atau cap tak sah, atau hari terpilih pertama jatuh sesudah tahun 2100; aturan on tidak disyaratkan
  const k = hftTgl(dari), p = hfiBersih(pref);
  if (!k || !Number.isInteger(stamp) || stamp < 0 || stamp > 4102444800000 || !p.hari.length) return '';
  let d0 = k; for (let i = 0; i < 7 && !p.hari.includes(hfiHari(d0)); i++) d0 = hftGeser(d0, 1);
  if (!d0) return '';   // awal jadwal melewati batas tahun 2100 (hftGeser = '')
  const st = new Date(stamp), p2 = n => String(n).padStart(2, '0'), ds = d0.replace(/-/g, '');
  const utc = '' + st.getUTCFullYear() + p2(st.getUTCMonth() + 1) + p2(st.getUTCDate()) + 'T' + p2(st.getUTCHours()) + p2(st.getUTCMinutes()) + p2(st.getUTCSeconds()) + 'Z';
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Daily Log//Pengingat hafalan//ID', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT', 'UID:dailylog-hafalan@dailylog.local', 'DTSTAMP:' + utc,
    'DTSTART:' + ds + 'T' + p.jam.replace(':', '') + '00', 'DURATION:PT15M', 'RRULE:FREQ=WEEKLY;BYDAY=' + p.hari.map(x => HFI_HR[x]).join(','),
    'SUMMARY:Ominia: waktunya hafalan', 'DESCRIPTION:Buka tab Hafalan di Sinaps untuk ulangan hari ini.',
    'BEGIN:VALARM', 'TRIGGER:PT0M', 'ACTION:DISPLAY', 'DESCRIPTION:Waktunya hafalan', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n');
}
window.DL = Object.freeze(Object.assign({}, window.DL, { oth6h6a: Object.freeze({ jam: hfiMenit, hari: hfiHari, bersih: hfiBersih, jatuh: hfiJatuh, isi: hfiIsi, notif: hfiNotif, lihat: hfiLihat, sembunyi: hfiSembunyi, ubah: hfiUbah, ics: hfiIcs, jam0: HFI_JAM0 }) }));
/* ===== OTH-6h6a-end ===== */
/* ===== OTH-6h6b-begin (26 Nov 2026): Sinaps > Hafalan, H6-2a = TEMPAT SIMPAN pengingat harian `dailylog:hafalan-ing:v1` (pola OTH-6h5b; TANPA tampilan; cadangan/impor/sinkron = H6-2b). Bentuk { v:1, pref:{ on, jam, hari, nt, lihat, sembunyi }, u } (isi `pref` = hfiBersih, H6-1). Satu rekaman: tiap perubahan (pengaturan, catatan notifikasi terkirim, kartu disembunyikan) menaikkan `u` toko; saat digabung, `u` yang lebih besar menang utuh (H6-2b). Data dari versi lebih baru = DIBLOK (tidak ditulis). Muat yang kehabisan waktu = BELUM siap (bukan dianggap kosong, supaya pengaturan tersimpan tidak tertimpa). `u` yang baru selalu lebih besar daripada `u` lama walau jam perangkat mundur. Tanpa perubahan isi = tidak menulis. "Hapus semua data" ikut mengembalikan ke bawaan (mati). Membalik: hapus blok ini (dan blok OTH-6h6c bila ada). ===== */
const HIS_KEY = 'dailylog:hafalan-ing:v1', HIS_V = 1, HIS_WAIT = 4000;
const hisObj = x => x !== null && typeof x === 'object' && !Array.isArray(x);
function hisClean(raw) {   // MURNI: masukan apa pun -> { data:{v,pref,u}, buang, catatan } beku; tidak melempar, tidak mengubah masukan; buang = isian yang ada tetapi tidak sah (pref bukan objek = 1)
  const o = hisObj(raw) ? raw : null, catatan = [];
  if (raw !== null && raw !== undefined && !o) catatan.push('bukan_objek');
  if (o && typeof o.v === 'number' && o.v > HIS_V) catatan.push('versi_baru');
  const p = o && hisObj(o.pref) ? o.pref : null; let buang = o && o.pref !== undefined && o.pref !== null && !p ? 1 : 0;
  if (p) {
    if (p.on !== undefined && typeof p.on !== 'boolean') buang++;
    if (p.nt !== undefined && typeof p.nt !== 'boolean') buang++;
    if (p.jam !== undefined && hfiMenit(p.jam) < 0) buang++;
    if (p.hari !== undefined && (!Array.isArray(p.hari) || p.hari.some(d => !Number.isInteger(d) || d < 0 || d > 6))) buang++;
    if (p.lihat !== undefined && p.lihat !== '' && !hftTgl(p.lihat)) buang++;
    if (p.sembunyi !== undefined && p.sembunyi !== '' && !hftTgl(p.sembunyi)) buang++;
  }
  return Object.freeze({ data: Object.freeze({ v: HIS_V, pref: hfiBersih(p), u: o && hctWaktuSah(o.u) ? o.u : 0 }), buang, catatan: Object.freeze(catatan) });
}
const HIS = { ready: false, loading: false, p: null, gen: 0, blocked: false, catatan: [], data: hisClean(null).data };   // gen naik tiap "Hapus semua data": hasil muat yang datang terlambat dibuang
STORES.hafalanIng = { key: HIS_KEY, get: () => HIS.data }; dirty.hafalanIng = false;
function hisLoad0() {
  const g = HIS.gen; HIS.loading = true;
  const lama = new Promise(r => setTimeout(() => r(undefined), HIS_WAIT));
  return Promise.race([store.load(HIS_KEY), lama]).then(raw => {
    if (g !== HIS.gen) return;
    if (raw === undefined) { HIS.p = null; return; }   // waktu habis: BELUM siap
    const r = hisClean(raw); HIS.data = r.data; HIS.catatan = r.catatan.slice(); HIS.blocked = r.catatan.indexOf('versi_baru') >= 0; HIS.ready = true;
  }).catch(() => { if (g === HIS.gen) HIS.p = null; }).then(() => { if (g === HIS.gen) HIS.loading = false; });
}
function hisLoad() { if (!HIS.p) HIS.p = hisLoad0(); return HIS.p; }
function hisPasang(pref, w) { HIS.data = Object.freeze({ v: HIS_V, pref, u: Math.min(HCT_WAKTU, Math.max(w, HIS.data.u + 1)) }); dirty.hafalanIng = true; queueSave('hafalanIng'); }
async function hisKerja(kerja, now) {   // -> { ok:true, ubah, pref } atau { ok:false, kode: belum_siap | versi_baru | waktu_tak_sah | kode dari kerja }; menulis HANYA bila isi berubah
  await hisLoad();
  const gagal = kode => Object.freeze({ ok: false, kode });
  if (!HIS.ready) return gagal('belum_siap');
  if (HIS.blocked) return gagal('versi_baru');
  const w = now === undefined ? Date.now() : now;
  if (!hctWaktuSah(w)) return gagal('waktu_tak_sah');
  const r = kerja(HIS.data.pref);
  if (r.ok && r.ubah) hisPasang(r.pref, w);
  return r;
}
function hisUbah(kunci, nilai, now) { return hisKerja(p => hfiUbah(p, kunci, nilai), now); }
function hisTanda(fn, tgl, now) { return hisKerja(p => { if (!hftTgl(tgl)) return Object.freeze({ ok: false, kode: 'tanggal_tak_sah' }); const n = fn(p, tgl); return Object.freeze({ ok: true, ubah: JSON.stringify(n) !== JSON.stringify(p), pref: n }); }, now); }
function hisLihat(tgl, now) { return hisTanda(hfiLihat, tgl, now); }
function hisSembunyi(tgl, now) { return hisTanda(hfiSembunyi, tgl, now); }
function hisState() { return Object.freeze({ ready: HIS.ready, loading: HIS.loading, blocked: HIS.blocked, dirty: dirty.hafalanIng, catatan: HIS.catatan.slice(), u: HIS.data.u, on: HIS.data.pref.on }); }
function hisWipe() { HIS.gen++; HIS.data = hisClean(null).data; HIS.blocked = false; HIS.catatan = []; HIS.ready = true; HIS.loading = false; HIS.p = Promise.resolve(); }   // dipanggil "Hapus semua data": sesudahnya flush menulis data bawaan
{ const baseHisWipe = odWipe; odWipe = function () { hisWipe(); return baseHisWipe.apply(this, arguments); }; }
window.DL = Object.freeze(Object.assign({}, window.DL, { oth6h6b: Object.freeze({ key: HIS_KEY, clean: hisClean, load: hisLoad, get: () => HIS.data, ubah: hisUbah, lihat: hisLihat, sembunyi: hisSembunyi, state: hisState }) }));
/* ===== OTH-6h6b-end ===== */
/* ===== OTH-6h6c-begin (26 Nov 2026): Sinaps > Hafalan, H6-2b = pengaturan PENGINGAT harian (H6-2a, `dailylog:hafalan-ing:v1`) IKUT cadangan JSON dan impor (`extra.hafalanIng`) dan jalur SINKRON yang sama (pola OTH-6h4c/6h5c). hisSnap = salinan bersih beku untuk cadangan, atau null bila pengaturan belum pernah diubah (`u` = 0). hisMergeIn = gabung MURNI untuk SATU rekaman: rekaman dengan `u` lebih besar menang SELURUHNYA (tidak digabung per isian); `u` sama dan isi beda = isi yang teksnya lebih besar menang (supaya dua perangkat konvergen dan hasilnya sama di kedua arah); rekaman file tanpa `u` (0) tidak pernah menang. Pengaturan lokal dari versi lebih baru (`HIS.blocked`) tidak diekspor dan tidak ditimpa. exMergeIng dipanggil exMerge (apply=false hanya menghitung). Toko ini ikut `exReady`/`exEnsure` (impor menunggu sampai pengaturan selesai dimuat). Membalik: hapus blok ini dan sambungannya di app/001 (patch_oth6h6c.py). ===== */
function hisSnap(data) { const d = hisClean(data).data; return d.u > 0 ? d : null; }   // MURNI: data apa pun -> { v, pref, u } bersih beku, atau null bila belum pernah diubah
function hisMergeIn(cur, raw) {   // MURNI: -> { data, pakai, tak, baru, ubah } beku; pakai = 1 bila isi file dipakai menggantikan isi lokal (isi beda); tak = isian file tidak sah (diganti bawaan); baru = file dari versi lebih baru (isian sah tetap dibaca); ubah = data hasil berbeda dari lokal (termasuk hanya `u` yang maju)
  const c = hisClean(cur).data, inc = hisClean(raw), m = inc.data, jc = JSON.stringify(c.pref), jm = JSON.stringify(m.pref);
  const menang = m.u > 0 && (m.u > c.u || (m.u === c.u && jm > jc));
  const data = menang ? m : c;
  return Object.freeze({ data, pakai: menang && jm !== jc ? 1 : 0, tak: inc.buang, baru: inc.catatan.indexOf('versi_baru') >= 0, ubah: menang });
}
function hisSnapOut() { return HIS.blocked ? null : hisSnap(HIS.data); }   // pengaturan lokal dari versi lebih baru: tidak diekspor
function exMergeIng(src, r, apply) {   // dipanggil exMerge
  r.exAdded = r.exAdded || 0; r.exSame = r.exSame || 0;
  if (!src || typeof src !== 'object' || !src.hafalanIng) return;
  if (HIS.blocked) { r.hiBlok = 1; return; }   // pengaturan lokal dari versi lebih baru: tidak ditimpa
  const m = hisMergeIn(HIS.data, src.hafalanIng);
  if (m.pakai) { r.hiPakai = (r.hiPakai || 0) + 1; r.hiTak = (r.hiTak || 0) + m.tak; r.exAdded++; } else r.exSame++;
  if (apply && m.ubah) { HIS.data = m.data; dirty.hafalanIng = true; queueSave('hafalanIng'); }   // `u` ikut maju walau isi sama, supaya dua perangkat konvergen
}
window.DL = Object.freeze(Object.assign({}, window.DL, { oth6h6c: Object.freeze({ snap: hisSnap, mergeIn: hisMergeIn, snapOut: hisSnapOut, exMerge: exMergeIng }) }));
/* ===== OTH-6h6c-end ===== */
/* ===== OTH-6h6d-begin (26 Nov 2026): Sinaps > Hafalan, H6-3-1 = TAMPILAN kartu PENGATURAN pengingat harian (H6-1 logika + H6-2 simpanan). Kartu SENDIRI (`#hpgBody`) tepat DI BAWAH kartu "Ulangan hari ini" dan di atas Ruang hafal: sakelar aktif/mati, isian jam, tujuh tombol hari (Senin dulu), satu kalimat ringkasan. HANYA aktif/jam/hari; notifikasi, kartu jatuh tempo, dan berkas kalender = H6-3-2 dan H6-3-3. KEPUTUSAN PEMILIK (26 Nov 2026): TIDAK ada kartu pengingat di Beranda. Kartu TIDAK tampil bila pengaturan belum siap atau berasal dari versi lebih baru. Menulis HANYA lewat DL.oth6h6b.ubah (H6-2a). Membalik: hapus blok ini dan blok CSS OTH-6h6d-css. ===== */
const HPG_NM = Object.freeze(['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu']), HPG_SG = Object.freeze(['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab']), HPG_URUT = Object.freeze([1, 2, 3, 4, 5, 6, 0]);
function hpgRingkas(pref) {   // MURNI: pengaturan apa pun -> satu kalimat ringkas (hanya menyebut pengaturan, bukan perilaku)
  const p = hfiBersih(pref), jam = p.jam.replace(':', '.');
  if (!p.on) return 'Mati. Nyalakan untuk memilih jam dan hari.';
  if (!p.hari.length) return 'Belum ada hari terpilih.';
  if (p.hari.length === 7) return 'Setiap hari pukul ' + jam + '.';
  const n = HPG_URUT.filter(d => p.hari.includes(d)).map(d => HPG_NM[d]);
  return (n.length > 1 ? n.slice(0, -1).join(', ') + ' dan ' + n[n.length - 1] : n[0]) + ' pukul ' + jam + '.';
}
function hpgHtml(pref) {   // MURNI: pengaturan apa pun -> teks kartu (selalu kartu sah; semua teks lewat esc())
  const p = hfiBersih(pref);
  let x = '<div class="hpg-set"><span id="hpgOnL">Nyalakan pengingat</span><button class="hpg-sw" type="button" role="switch" aria-checked="' + p.on + '" aria-labelledby="hpgOnL" data-q="hpgOn" data-fk="hpg-on"></button></div>';
  if (p.on) {
    x += '<div class="hpg-set"><label for="hpgJam">Jam</label><input class="txt hpg-jam" type="time" id="hpgJam" data-fk="hpg-jam" required value="' + esc(p.jam) + '"></div>';
    x += '<div class="hpg-hr" role="group" aria-label="Hari pengingat">' + HPG_URUT.map(d => '<button class="hpg-hd" type="button" data-q="hpgHari" data-d="' + d + '" data-fk="hpg-d' + d + '" aria-pressed="' + p.hari.includes(d) + '" aria-label="' + HPG_NM[d] + '">' + HPG_SG[d] + '</button>').join('') + '</div>';
  }
  x += '<p class="nw-fine" id="hpgRk">' + esc(hpgRingkas(p)) + '</p>';
  return '<section class="nw-card hfv-card hpg-card" id="hpgBody" aria-label="Pengingat harian"><div class="nw-hd"><h3>Pengingat harian</h3></div>' + x + '</section>';
}
const HPG = { sig: '', muat: false };   // sig = teks kartu yang terakhir dipasang
function hpgSiap() { return HIS.ready && !HIS.blocked; }
function hpgOrder() {   // kartu pengaturan selalu SESUDAH kartu "Ulangan hari ini" (yang bisa terpasang belakangan, sesudah catatan dimuat)
  const w = $('#hfwBody'), o = $('#hpgBody');
  if (w && o && (w.compareDocumentPosition(o) & Node.DOCUMENT_POSITION_PRECEDING)) w.insertAdjacentElement('afterend', o);
}
function hpgApply(paksa) {   // pasang/perbarui/buang kartu di tempat; hanya di tab Hafalan dan bila kartu Ruang hafal ada; tidak melempar; fokus tombol dipulihkan
  try {
    if (!hfvOn()) return;
    const o = $('#hpgBody'), r = $('#hfrBody'); if (!r) return;
    if (!hpgSiap()) { if (o) o.remove(); HPG.sig = ''; return; }
    const h = hpgHtml(HIS.data.pref);
    if (o && HPG.sig === h && !paksa) { hpgOrder(); return; }
    const ae = document.activeElement, fk = o && ae && o.contains(ae) && ae.dataset ? ae.dataset.fk : null;
    HPG.sig = h; if (o) o.outerHTML = h; else r.insertAdjacentHTML('beforebegin', h);
    hpgOrder();
    if (fk) { const e = [...document.querySelectorAll('#hpgBody [data-fk]')].find(x => x.dataset.fk === fk); if (e) e.focus(); }
  } catch (e) { /* abaikan */ }
}
function hpgMuat() {   // pengaturan belum siap: muat lalu pasang (sekali per pemasangan; waktu habis = tidak ada kartu)
  if (HPG.muat || HIS.ready) return; HPG.muat = true;
  hisLoad().then(() => { HPG.muat = false; hpgApply(); }, () => { HPG.muat = false; });
}
async function hpgUbah(kunci, nilai) {   // tulis lewat H6-2a; gagal = pesan singkat; kartu digambar ulang dari simpanan (isian yang tak sah kembali ke nilai tersimpan)
  let r; try { r = await hisUbah(kunci, nilai); } catch (e) { r = { ok: false, kode: 'galat' }; }
  if (!r.ok) toast(r.kode === 'jam_tak_sah' ? 'Jam tidak sah. Isi jam dan menit.' : 'Pengaturan pengingat belum bisa disimpan.');
  hpgApply(true);
}
QACT.hpgOn = () => { if (hpgSiap()) hpgUbah('on', !HIS.data.pref.on); };
QACT.hpgHari = el => { const d = Number(el && el.dataset ? el.dataset.d : NaN); if (hpgSiap() && Number.isInteger(d)) hpgUbah('hari', d); };
document.addEventListener('change', ev => { const t = ev.target; if (t && t.id === 'hpgJam' && hpgSiap()) hpgUbah('jam', t.value); });
{ const b = hfwApply; hfwApply = function () { b.apply(this, arguments); hpgOrder(); }; }
{ const b = hfrMount; hfrMount = function () { const r = b.apply(this, arguments); try { document.querySelectorAll('#hpgBody').forEach(x => x.remove()); HPG.sig = ''; hpgApply(); hpgMuat(); } catch (e) { /* abaikan */ } return r; }; }
{ const b = hfrDraw; hfrDraw = function () { b.apply(this, arguments); hpgApply(); }; }
window.DL = Object.freeze(Object.assign({}, window.DL, { oth6h6d: Object.freeze({ ringkas: hpgRingkas, html: hpgHtml, apply: hpgApply, urut: HPG_URUT }) }));
/* ===== OTH-6h6d-end ===== */
/* ===== OTH-6h6e-begin (26 Nov 2026): Sinaps > Hafalan, H6-3-2 = kartu JATUH TEMPO + sakelar NOTIFIKASI (nt) + pemeriksa per menit. Kartu `#hpjBody` (judul + isi dari hfiIsi, tombol "Sembunyikan hari ini") tampil DI ATAS kartu "Ulangan hari ini" HANYA di tab Hafalan dan HANYA bila hfiJatuh = due (pengingat aktif, hari terpilih, jam lewat, tidak disembunyikan, belum ada setoran hari ini; catatan hafal/tanggal harus sudah siap). Sakelar "Notifikasi saat aplikasi terbuka" (hanya bila pengingat aktif) meminta izin SAAT diketuk; izin tidak diberikan = sakelar tetap mati. Pemeriksa: 2,5 dtk sesudah aplikasi dibuka memuat pengaturan, lalu tiap 60 dtk dan saat aplikasi kembali tampak; bila due + nt + izin granted + belum dikirim hari itu: LEBIH DULU mencatat `lihat` lewat hisLihat (satu-satunya yang menang bila dua pemeriksaan bersamaan), BARU mengirim (service worker dulu, lalu new Notification: pola ibxRmNotify). Kirim gagal = tidak diulang hari itu (tidak ada putaran spam). TIDAK ada kartu di Beranda (keputusan pemilik). Aplikasi tertutup = tidak ada bunyi (alarm sungguhan = berkas kalender, H6-3-3). Membalik: hapus blok ini dan blok CSS OTH-6h6e-css. ===== */
const HPJ = { sig: '', tmr: 0, muat: false };
function hpnIzin() { return typeof Notification === 'undefined' ? 'unsupported' : String(Notification.permission || 'default'); }
function hpjSkr(now) { const t = Number.isFinite(now) ? now : Date.now(), d = new Date(t); return { t, tgl: ymd(d), menit: d.getHours() * 60 + d.getMinutes() }; }
function hpjHitung(now) {   // pengaturan + catatan sudah siap -> { due, alasan, pola }; belum siap atau versi lebih baru = due false, alasan belum_siap
  const s = hpjSkr(now);
  if (!hpgSiap() || !HFN.ready || !HTS.ready || HFN.blocked || HTS.blocked) return Object.freeze({ due: false, alasan: 'belum_siap', pola: null });
  const pola = hftPola(HFN.data.hafal, HTS.data.tgl, s.tgl); if (!pola) return Object.freeze({ due: false, alasan: 'belum_siap', pola: null });
  const j = hfiJatuh(HIS.data.pref, s.tgl, s.menit, pola);
  return Object.freeze({ due: j.due, alasan: j.alasan, pola });
}
function hpjHtml(pola) {   // MURNI: pola (atau apa pun) -> teks kartu jatuh tempo; semua teks lewat esc()
  const s = hfiIsi(pola);
  return '<section class="nw-card hfv-card hpj-card" id="hpjBody" aria-label="Pengingat hafalan"><div class="nw-hd"><h3>' + esc(s.judul) + '</h3></div><p class="nw-p">' + esc(s.isi) + '</p><button class="btn sm" type="button" data-q="hpjSembunyi" data-fk="hpj-sb">Sembunyikan hari ini</button></section>';
}
function hpjOrder() {   // kartu jatuh tempo selalu yang PERTAMA di antara kartu Ulangan / Pengaturan / Ruang hafal
  const j = $('#hpjBody'), f = $('#hfwBody') || $('#hpgBody') || $('#hfrBody');
  if (j && f && (j.compareDocumentPosition(f) & Node.DOCUMENT_POSITION_PRECEDING)) f.insertAdjacentElement('beforebegin', j);
}
function hpjApply(now) {   // pasang/perbarui/buang kartu di tempat; hanya di tab Hafalan dan bila kartu Ruang hafal ada; tidak melempar
  try {
    if (!hfvOn()) return;
    const o = $('#hpjBody'), r = $('#hfrBody'); if (!r) return;
    const h = hpjHitung(now);
    if (!h.due) { if (o) o.remove(); HPJ.sig = ''; return; }
    const x = hpjHtml(h.pola);
    if (o && HPJ.sig === x) { hpjOrder(); return; }
    HPJ.sig = x; if (o) o.outerHTML = x; else r.insertAdjacentHTML('beforebegin', x);
    hpjOrder();
  } catch (e) { /* abaikan */ }
}
function hpjKirim(judul, isi, tag) {   // service worker dulu (peramban HP menolak new Notification), lalu new Notification; tidak melempar
  const fb = () => { try { new Notification(judul, { body: isi, tag }); } catch (e) { /* abaikan */ } };
  try {
    if (navigator.serviceWorker && navigator.serviceWorker.getRegistration) { navigator.serviceWorker.getRegistration().then(r => { if (r && r.showNotification) return r.showNotification(judul, { body: isi, tag }); fb(); }).catch(fb); return; }
  } catch (e) { /* lanjut */ }
  fb();
}
async function hpjCek(now) {   // dipanggil pemeriksa, saat aplikasi kembali tampak, dan sesudah pengaturan berubah; hanya memuat catatan bila pengingat aktif
  try {
    if (!hpgSiap()) return;
    if (HIS.data.pref.on && (!HFN.ready || !HTS.ready) && !HPJ.muat) { HPJ.muat = true; try { await Promise.all([hfnLoad(), htsLoad()]); } finally { HPJ.muat = false; } }
    hpjApply(now);
    const h = hpjHitung(now); if (!h.due) return;
    const s = hpjSkr(now);
    if (!hfiNotif(HIS.data.pref, hpnIzin(), s.tgl, true)) return;
    const r = await hisLihat(s.tgl);   // catat DULU: hanya pemanggil yang benar-benar mengubah catatan yang mengirim
    if (!r.ok || !r.ubah) return;
    const i = hfiIsi(h.pola); hpjKirim(i.judul, i.isi, 'hafalan-' + s.tgl);
  } catch (e) { /* abaikan */ }
}
function hpjMulai() { if (HPJ.tmr) return; HPJ.tmr = setInterval(() => { hpjCek(); }, 60000); }
QACT.hpjSembunyi = async () => { let r; try { r = await hisSembunyi(hpjSkr().tgl); } catch (e) { r = { ok: false }; } if (!r.ok) toast('Belum bisa disembunyikan.'); hpjApply(); };
QACT.hpgNt = async () => {   // nyalakan = minta izin SAAT diketuk; izin tidak diberikan / tidak didukung = tetap mati
  if (!hpgSiap()) return;
  const mau = !HIS.data.pref.nt;
  if (mau) {
    let iz = hpnIzin();
    if (iz === 'unsupported') { toast('Peramban ini tidak mendukung notifikasi.'); hpgApply(true); return; }
    if (iz !== 'granted') { try { iz = String(await Notification.requestPermission()); } catch (e) { iz = 'denied'; } }
    if (iz !== 'granted') { toast('Izin notifikasi tidak diberikan.'); hpgApply(true); return; }
  }
  hpgUbah('nt', mau);
};
{ const b = hpgHtml; hpgHtml = function (pref) {   // tambah baris sakelar notifikasi di kartu pengaturan hanya bila pengingat aktif
  const h = b.apply(this, arguments), p = hfiBersih(pref); if (!p.on) return h;
  const iz = hpnIzin(), cat = iz === 'unsupported' ? 'Peramban ini tidak mendukung notifikasi.' : iz === 'denied' ? 'Izin notifikasi diblokir di pengaturan peramban.' : '';
  const row = '<div class="hpg-set"><span id="hpgNtL">Notifikasi saat aplikasi terbuka</span><button class="hpg-sw" type="button" role="switch" aria-checked="' + (p.nt && iz === 'granted') + '" aria-labelledby="hpgNtL" data-q="hpgNt" data-fk="hpg-nt"></button></div>' + (cat ? '<p class="nw-fine">' + cat + '</p>' : '');
  const M = '<p class="nw-fine" id="hpgRk">'; const i = h.indexOf(M); return i < 0 ? h : h.slice(0, i) + row + h.slice(i);
}; }
{ const b = hpgApply; hpgApply = function () { b.apply(this, arguments); hpjApply(); }; }
{ const b = hpgOrder; hpgOrder = function () { b.apply(this, arguments); hpjOrder(); }; }
{ const b = hpgUbah; hpgUbah = async function () { await b.apply(this, arguments); hpjCek(); }; }
{ const b = hfrMount; hfrMount = function () { const r = b.apply(this, arguments); try { document.querySelectorAll('#hpjBody').forEach(x => x.remove()); HPJ.sig = ''; hpjApply(); } catch (e) { /* abaikan */ } return r; }; }
document.addEventListener('visibilitychange', () => { if (!document.hidden) hpjCek(); });
setTimeout(() => { hisLoad().then(() => { hpjMulai(); hpjCek(); }, () => {}); }, 2500);
window.DL = Object.freeze(Object.assign({}, window.DL, { oth6h6e: Object.freeze({ hitung: hpjHitung, html: hpjHtml, apply: hpjApply, cek: hpjCek, izin: hpnIzin }) }));
/* ===== OTH-6h6e-end ===== */
/* ===== OTH-6h6f-begin (27 Nov 2026): Sinaps > Hafalan, H6-3-3 = tombol UNDUH BERKAS KALENDER (.ics) di kartu Pengingat harian. Tombol tampil HANYA bila pengingat aktif DAN ada hari terpilih; isi berkas = hfiIcs (H6-1) mulai tanggal lokal hari ini; unduh lewat download() yang sudah dipakai kalender Ibadah dan jam istirahat. Tidak menulis simpanan apa pun. BATAS: aplikasi tidak tahu apakah berkas dibuka atau diimpor, dan tidak mengubah acara lama di kalender (karena itu teksnya menyuruh menghapus acara lama sebelum mengimpor ulang). Membalik: hapus blok ini dan blok CSS OTH-6h6f-css. ===== */
const HPK_NAMA = 'pengingat-hafalan.ics';
function hpkBerkas(pref, now) {   // MURNI: aturan + waktu (ms UTC) -> { nama, teks } beku, atau null (mati, tanpa hari, waktu tak sah); tidak melempar
  const p = hfiBersih(pref);
  if (!p.on || !Number.isFinite(now) || now < 0 || now > 4102444800000) return null;
  const t = Math.floor(now), teks = hfiIcs(p, ymd(new Date(t)), t);
  return teks ? Object.freeze({ nama: HPK_NAMA, teks }) : null;
}
QACT.hpgIcs = () => {
  const b = hpgSiap() ? hpkBerkas(HIS.data.pref, Date.now()) : null;
  if (!b) { toast('Berkas kalender belum bisa dibuat.'); return; }
  download(b.nama, b.teks, 'text/calendar;charset=utf-8');   // bukan cadangan: tidak memanggil markBackup
};
{ const b = hpgHtml; hpgHtml = function (pref) {   // tombol + satu keterangan di bawah ringkasan, hanya bila ada yang bisa dijadwalkan
  const h = b.apply(this, arguments), p = hfiBersih(pref); if (!p.on || !p.hari.length) return h;
  const x = '<div class="hpg-ics"><button class="btn sm" type="button" data-q="hpgIcs" data-fk="hpg-ics">Unduh pengingat kalender (.ics)</button><p class="nw-fine">Untuk alarm saat aplikasi tertutup: buka berkas ini dengan aplikasi Kalender, lalu pastikan pengingat acaranya aktif. Bila jam atau hari diubah, hapus acara lama dan unduh lagi.</p></div>';
  const M = '</section>', i = h.lastIndexOf(M); return i < 0 ? h : h.slice(0, i) + x + h.slice(i);
}; }
window.DL = Object.freeze(Object.assign({}, window.DL, { oth6h6f: Object.freeze({ berkas: hpkBerkas, html: p => hpgHtml(p), nama: HPK_NAMA }) }));
/* ===== OTH-6h6f-end ===== */
/* ===== OTH-6h7a-begin (27 Nov 2026): Sinaps > Hafalan, H7b-1 = TAJWID, LOGIKA MURNI (TANPA tampilan, TANPA tombol, TANPA pemuatan data ke build; data dan tampilan = H7b-2). Bentuk data RINGKAS (dibuat `alat/h7_ringkas.py` dari cpfair/quran-tajweed): `{ rules:[nama aturan], h:"7 karakter basis-36 per ayat = hash FNV-1a 32 bit teks ayat TANPA basmalah", a:"anotasi per ayat dipisah |; tiap anotasi aturan,selisihMulai,panjang (basis-36; selisihMulai dihitung dari AKHIR anotasi sebelumnya dan boleh negatif)" }` untuk 6236 ayat urutan mushaf; indeks anotasi SUDAH digeser ke teks tanpa basmalah oleh pembuat data (anotasi di dalam basmalah dibuang). Isi: b36, fnv, hash, urai (data ringkas -> ayat + anotasi beku, ditolak seluruhnya bila ada yang rusak), no (surah, ayat -> indeks), segmen (panjang teks + anotasi tumpang tindih -> ruas berurutan tanpa celah dan tanpa tumpang tindih), aman (PENGAMAN: ruas HANYA bila teks yang diberikan sama dengan teks acuan menurut hash dan tak ada rentang melewati teks; selain itu ok:false + kode, artinya TANPA warna). Fungsi menerima masukan berbentuk JSON atau sampah JSON tanpa melempar; masukan MUSUH di luar JSON (Proxy atau getter yang melempar) BISA melempar, tidak terjangkau dari aplikasi (koreksi H7b-2 atas temuan H7b-1b); tidak mengubah masukan; mengembalikan objek beku. Hash dihitung atas unit UTF-16 teks apa adanya (tanpa normalisasi). Membalik: hapus blok ini. ===== */
const TJW_AYAT = 6236, TJW_PANJANG = 4000, TJW_ATURAN = 64, TJW_ANOT = 100000;
const tjwCum = (() => { const c = [0]; for (let i = 0; i < 114; i++) c.push(c[i] + QR_SURAH[i][2]); return c; })();   // jumlah ayat sebelum surah k+1
function tjwB36(s) {   // MURNI: basis-36 huruf kecil, minus opsional, 1 sampai 6 karakter -> bilangan bulat, selain itu null
  if (typeof s !== 'string' || !/^-?[0-9a-z]{1,6}$/.test(s)) return null;
  const n = parseInt(s, 36);
  return Number.isInteger(n) ? (n === 0 ? 0 : n) : null;
}
function tjwFnv(s) {   // MURNI: FNV-1a 32 bit atas unit UTF-16 -> 0..4294967295; bukan teks = -1
  if (typeof s !== 'string') return -1;
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return h >>> 0;
}
function tjwHash(s) { const h = tjwFnv(s); return h < 0 ? '' : h.toString(36).padStart(7, '0'); }   // MURNI: bentuk 7 karakter yang dipakai di data
function tjwUrai(data) {   // MURNI: data ringkas -> { ok:true, aturan, ayat:[{h, an:[[aturan,mulai,akhir)]}], jumlah, anotasi } beku; ada satu saja yang rusak = { ok:false, kode }
  const gagal = kode => Object.freeze({ ok: false, kode });
  if (data === null || typeof data !== 'object' || Array.isArray(data)) return gagal('data_bukan_objek');
  const ar = data.rules, hs = data.h, as = data.a;
  if (!Array.isArray(ar) || ar.length < 1 || ar.length > TJW_ATURAN) return gagal('aturan_tak_sah');
  const ada = new Set();
  for (const x of ar) { if (typeof x !== 'string' || !/^[a-z][a-z0-9_]{0,39}$/.test(x) || ada.has(x)) return gagal('aturan_tak_sah'); ada.add(x); }
  if (typeof hs !== 'string' || hs.length !== TJW_AYAT * 7 || !/^[0-9a-z]+$/.test(hs)) return gagal('hash_tak_sah');
  if (typeof as !== 'string') return gagal('anotasi_tak_sah');
  const baris = as.split('|');
  if (baris.length !== TJW_AYAT) return gagal('jumlah_ayat');
  const ayat = []; let total = 0;
  for (let i = 0; i < TJW_AYAT; i++) {
    const h = parseInt(hs.substr(i * 7, 7), 36), an = [];
    if (!(h >= 0 && h <= 0xffffffff)) return gagal('hash_tak_sah');
    if (baris[i] !== '') {
      let prev = 0;
      for (const tk of baris[i].split(';')) {
        const p = tk.split(',');
        if (p.length !== 3) return gagal('anotasi_tak_sah');
        const r = tjwB36(p[0]), ds = tjwB36(p[1]), ln = tjwB36(p[2]);
        if (r === null || ds === null || ln === null || r < 0 || r >= ar.length || ln < 1) return gagal('anotasi_tak_sah');
        const s = prev + ds, e = s + ln;
        if (s < 0 || e > TJW_PANJANG) return gagal('rentang_tak_sah');
        an.push(Object.freeze([r, s, e])); prev = e;
        if (++total > TJW_ANOT) return gagal('terlalu_banyak');
      }
    }
    ayat.push(Object.freeze({ h, an: Object.freeze(an) }));
  }
  return Object.freeze({ ok: true, aturan: Object.freeze(ar.slice()), ayat: Object.freeze(ayat), jumlah: TJW_AYAT, anotasi: total });
}
function tjwNo(n, a) {   // MURNI: (surah, ayat) -> indeks 0..6235 menurut urutan mushaf, selain itu -1
  const k = hfzNo(n), v = hfhAyat(n, a);
  return k && v ? tjwCum[k - 1] + v - 1 : -1;
}
function tjwSegmen(len, an) {   // MURNI: panjang teks + anotasi [aturan,mulai,akhir) -> ruas {s,e,r} berurutan yang menutup 0..len tanpa celah dan tanpa tumpang tindih; r = aturan yang aktif di ruas itu (naik, tanpa ganda, kosong bila tak ada); ruas bersebelahan dengan r sama digabung; rentang dipotong ke 0..len, rentang kosong atau rusak diabaikan
  const L = Number.isInteger(len) && len > 0 && len <= TJW_PANJANG ? len : 0;
  if (!L) return Object.freeze([]);
  const R = [], B = new Set([0, L]);
  (Array.isArray(an) ? an : []).forEach(x => {
    if (!Array.isArray(x) || !Number.isInteger(x[0]) || x[0] < 0 || !Number.isInteger(x[1]) || !Number.isInteger(x[2])) return;
    const s = Math.max(0, x[1]), e = Math.min(L, x[2]);
    if (s < e) { R.push([x[0], s, e]); B.add(s); B.add(e); }
  });
  const P = Array.from(B).sort((x, y) => x - y), out = [];
  for (let i = 0; i + 1 < P.length; i++) {
    const s = P[i], e = P[i + 1], r = [];
    R.forEach(x => { if (x[1] <= s && x[2] >= e && r.indexOf(x[0]) < 0) r.push(x[0]); });
    r.sort((x, y) => x - y);
    const l = out[out.length - 1];
    if (l && l.r.join() === r.join()) out[out.length - 1] = Object.freeze({ s: l.s, e, r: l.r });
    else out.push(Object.freeze({ s, e, r: Object.freeze(r) }));
  }
  return Object.freeze(out);
}
function tjwAman(n, a, teks, ur) {   // MURNI: PENGAMAN pewarnaan: { ok:true, ruas, n } hanya bila data sah, ayat sah, teks = teks acuan (hash FNV-1a) dan tak ada rentang melewati teks; selain itu { ok:false, kode } = TANPA warna
  const gagal = kode => Object.freeze({ ok: false, kode });
  if (!ur || ur.ok !== true || !Array.isArray(ur.ayat) || ur.ayat.length !== TJW_AYAT) return gagal('data_tak_sah');
  const i = tjwNo(n, a);
  if (i < 0) return gagal('ayat_tak_sah');
  if (typeof teks !== 'string') return gagal('teks_bukan_teks');
  if (!teks) return gagal('teks_kosong');
  if (teks.length > TJW_PANJANG) return gagal('teks_terlalu_panjang');
  const e = ur.ayat[i];
  if (!e || !Array.isArray(e.an) || tjwFnv(teks) !== e.h) return gagal('teks_beda');
  if (e.an.some(x => x[2] > teks.length)) return gagal('rentang_lewat');
  return Object.freeze({ ok: true, ruas: tjwSegmen(teks.length, e.an), n: e.an.length });
}
window.DL = Object.freeze(Object.assign({}, window.DL, { oth6h7a: Object.freeze({ b36: tjwB36, fnv: tjwFnv, hash: tjwHash, urai: tjwUrai, no: tjwNo, segmen: tjwSegmen, aman: tjwAman, maks: Object.freeze({ ayat: TJW_AYAT, panjang: TJW_PANJANG, aturan: TJW_ATURAN, anotasi: TJW_ANOT }) }) }));
/* ===== OTH-6h7a-end ===== */
/* ===== OTH-6h7b-begin (27 Nov 2026): Sinaps > Hafalan, Ruang hafal, H7b-2 = TAJWID DI LAYAR (pilihan A: teks acuan Tanzil 1.0.2 DIBUNDEL, warna dari cpfair/quran-tajweed; keduanya satu pasangan, diperiksa saat dimuat). Data = berkas `data-tajwid.js` (tiga potongan di bawah): TJW_LIC (blok hak cipta Tanzil apa adanya), TJW_RINGKAS (bentuk ringkas H7b-1 + checksum `c`), TJW_TEKS (6236 teks ayat tanpa basmalah). Satu berkas daily-log.html: data tertanam, siap saat boot; dist: data TIDAK dimuat saat boot, `<script src=\"data-tajwid.js\">` dimuat sekali saat tombol tajwid pertama kali diketuk (pola TKPI 3d-1a); gagal jaringan = pesan jujur dan boleh dicoba lagi paling cepat 5 dtk kemudian; data RUSAK (checksum, bentuk, atau hash teks salah) = ditolak seluruhnya dan tidak diulang. Pemuatan MEMERIKSA: checksum data, bentuk (tjwUrai), jumlah teks, dan hash FNV-1a tiap teks = hash data (6236 dari 6236). Tampilan: satu ikon (44 px) di baris nomor ayat, sesudah ikon catatan; mengetuknya membuka lembar `openSheet` berisi ayat berwarna, legenda aturan yang ADA di ayat itu, dan sumber + lisensi (CC BY 3.0 Tanzil, CC BY 4.0 cpfair). Ayat berwarna HANYA lewat tjwAman (pengaman H7b-1). Ruas dengan dua aturan: warna utama menurut urutan prioritas TJW_PRIO + garis bawah berwarna aturan kedua bila rona-nya beda (pilihan saya, keputusan terbuka C). Tidak menulis simpanan apa pun. Awalan pengenal `tjw`/`TJW`. Membalik: hapus blok ini, tiga potongan data, dan CSS OTH-6h7b-css. ===== */
/* data-tajwid.js potongan 0 (Tahap 3b): dipindah ke berkas sendiri, dimuat sebelum app.js */
/* data-tajwid.js potongan 1 (Tahap 3b): dipindah ke berkas sendiri, dimuat sebelum app.js */
/* data-tajwid.js potongan 2 (Tahap 3b): dipindah ke berkas sendiri, dimuat sebelum app.js */
const TJW_RUPA = Object.freeze({   // aturan (nama cpfair) -> { n: nama tampil, h: rona (kelas warna) }
  ghunnah: { n: 'Ghunnah', h: 'hijau' }, idghaam_ghunnah: { n: 'Idgham bighunnah', h: 'hijau' }, idghaam_shafawi: { n: 'Idgham syafawi', h: 'hijau' },
  ikhfa: { n: 'Ikhfa', h: 'jingga' }, ikhfa_shafawi: { n: 'Ikhfa syafawi', h: 'jingga' },
  iqlab: { n: 'Iqlab', h: 'ungu' },
  idghaam_no_ghunnah: { n: 'Idgham bilaghunnah', h: 'biru' }, idghaam_mutajanisayn: { n: 'Idgham mutajanisain', h: 'biru' }, idghaam_mutaqaribayn: { n: 'Idgham mutaqaribain', h: 'biru' },
  qalqalah: { n: 'Qalqalah', h: 'magenta' },
  madd_6: { n: 'Mad 6 harakat', h: 'marun' }, madd_muttasil: { n: 'Mad muttasil', h: 'merah' }, madd_munfasil: { n: 'Mad munfasil', h: 'merah' }, madd_246: { n: 'Mad 2, 4, atau 6 harakat', h: 'merah' },
  madd_2: { n: 'Mad 2 harakat', h: 'emas' },
  lam_shamsiyyah: { n: 'Lam syamsiyah', h: 'abu' }, hamzat_wasl: { n: 'Hamzah wasal', h: 'abu' }, silent: { n: 'Huruf tidak dibaca', h: 'abu' }
});
const TJW_PRIO = Object.freeze(['iqlab', 'idghaam_ghunnah', 'idghaam_no_ghunnah', 'idghaam_shafawi', 'idghaam_mutajanisayn', 'idghaam_mutaqaribayn', 'ikhfa_shafawi', 'ikhfa', 'ghunnah', 'qalqalah', 'madd_6', 'madd_muttasil', 'madd_munfasil', 'madd_246', 'madd_2', 'lam_shamsiyyah', 'hamzat_wasl', 'silent']);
const TJW = { st: 'idle', n: 0, t: 0, kode: '', ur: null, teks: null, q: [] };   // st: idle | busy | ok | fail; kode galat terakhir ('muat' = jaringan)
function tjwCk(d) {   // MURNI: data ringkas -> checksum 7 karakter (FNV-1a atas aturan + h + a), '' bila bentuknya salah
  if (d === null || typeof d !== 'object' || !Array.isArray(d.rules) || typeof d.h !== 'string' || typeof d.a !== 'string') return '';
  return tjwHash(d.rules.join(',') + '\n' + d.h + '\n' + d.a);
}
function tjwSah(d, teks) {   // MURNI: data ringkas + larik teks acuan -> { ok:true, ur, teks } atau { ok:false, kode }; SATU saja yang salah = ditolak seluruhnya
  const gagal = kode => Object.freeze({ ok: false, kode });
  if (d === null || typeof d !== 'object') return gagal('data_bukan_objek');
  const c = tjwCk(d);
  if (!c || d.c !== c) return gagal('ck_beda');
  const ur = tjwUrai(d);
  if (!ur.ok) return gagal(ur.kode);
  if (!Array.isArray(teks) || teks.length !== TJW_AYAT) return gagal('teks_jumlah');
  for (let i = 0; i < TJW_AYAT; i++) { const t = teks[i]; if (typeof t !== 'string' || t.length < 1 || t.length > TJW_PANJANG || tjwFnv(t) !== ur.ayat[i].h) return gagal('teks_beda'); }
  return Object.freeze({ ok: true, ur, teks });
}
function tjwPesan(kode) {   // MURNI: kode galat -> kalimat; kode tak dikenal = kalimat umum
  const m = { muat: 'Data tajwid belum termuat (mungkin offline). Coba lagi nanti.', ck_beda: 'Data tajwid rusak, jadi tidak ditampilkan.', teks_beda: 'Data tajwid rusak, jadi tidak ditampilkan.', teks_jumlah: 'Data tajwid rusak, jadi tidak ditampilkan.', ayat_tak_sah: 'Ayat tidak dikenal.' };
  return typeof kode === 'string' && Object.prototype.hasOwnProperty.call(m, kode) ? m[kode] : 'Data tajwid tidak bisa dipakai di perangkat ini.';
}
function tjwPilih(nama) {   // MURNI: daftar nama aturan aktif di satu ruas -> { u: aturan utama (menurut TJW_PRIO), k: aturan kedua dengan rona BEDA dari utama, atau null }; tanpa aturan dikenal = { u: null, k: null }
  const ada = (Array.isArray(nama) ? nama : []).filter(x => typeof x === 'string' && Object.prototype.hasOwnProperty.call(TJW_RUPA, x));
  const urut = TJW_PRIO.filter(x => ada.indexOf(x) >= 0);
  const u = urut.length ? urut[0] : null;
  const k = u ? urut.slice(1).find(x => TJW_RUPA[x].h !== TJW_RUPA[u].h) || null : null;
  return Object.freeze({ u, k });
}
function tjwHtml(teks, ruas, aturan) {   // MURNI: teks + ruas (tjwSegmen) + nama aturan (urutan indeks data) -> HTML ayat berwarna; ruas tanpa aturan = teks biasa; teks selalu di-esc
  const T = typeof teks === 'string' ? teks : '', A = Array.isArray(aturan) ? aturan : [];
  if (!Array.isArray(ruas) && !(ruas && typeof ruas.length === 'number')) return esc(T);
  let h = '';
  for (const x of ruas) {
    if (x === null || typeof x !== 'object') continue;
    const p = T.slice(x.s, x.e), nm = (Array.isArray(x.r) ? x.r : []).map(i => A[i]);
    const c = tjwPilih(nm);
    if (!c.u) { h += esc(p); continue; }
    const hu = TJW_RUPA[c.u].h, hk = c.k ? TJW_RUPA[c.k].h : '';
    h += '<span class="tj tj-' + hu + (hk ? ' tj-u-' + hk : '') + '" data-r="' + esc(nm.join(' ')) + '" title="' + esc(nm.map(z => typeof z === 'string' && Object.prototype.hasOwnProperty.call(TJW_RUPA, z) ? TJW_RUPA[z].n : String(z)).join(' + ')) + '">' + esc(p) + '</span>';
  }
  return h;
}
function tjwLegenda(ruas, aturan) {   // MURNI: ruas + nama aturan -> HTML daftar legenda, HANYA aturan yang ada di ayat, urut kemunculan pertama; tanpa aturan = ''
  const lihat = [], A = Array.isArray(aturan) ? aturan : [];
  (Array.isArray(ruas) ? ruas : []).forEach(x => (x && Array.isArray(x.r) ? x.r : []).forEach(i => { const z = A[i]; if (typeof z === 'string' && Object.prototype.hasOwnProperty.call(TJW_RUPA, z) && lihat.indexOf(z) < 0) lihat.push(z); }));
  if (!lihat.length) return '';
  return '<ul class="tjw-lg" aria-label="Keterangan warna">' + lihat.map(z => '<li><span class="tj-sw tj-' + TJW_RUPA[z].h + '" aria-hidden="true"></span><span>' + esc(TJW_RUPA[z].n) + '</span></li>').join('') + '</ul>';
}
function tjwIsi() {   // true bila data sudah ada dan sah (mengisi TJW); false bila belum ada (belum dimuat) atau rusak (TJW.st = 'fail' dan TJW.kode)
  if (TJW.st === 'ok') return true;
  if (typeof TJW_RINGKAS === 'undefined' || typeof TJW_TEKS === 'undefined') return false;
  const r = tjwSah(TJW_RINGKAS, TJW_TEKS);
  if (!r.ok) { TJW.st = 'fail'; TJW.kode = r.kode; return false; }
  TJW.ur = r.ur; TJW.teks = r.teks; TJW.st = 'ok'; TJW.kode = ''; return true;
}
function tjwMuat() {   // Promise<boolean>: data siap dipakai. Satu berkas: tertanam. dist: skrip dimuat sekali; jaringan gagal = dicoba lagi paling cepat 5 dtk kemudian; data rusak = tidak diulang
  return new Promise(res => {
    if (tjwIsi()) { res(true); return; }
    if (TJW.st === 'fail' && TJW.kode !== 'muat') { res(false); return; }
    if (TJW.st === 'busy') { TJW.q.push(res); return; }
    if (TJW.st === 'fail' && Date.now() - TJW.t < 5000) { res(false); return; }
    if (!document.head) { TJW.st = 'fail'; TJW.kode = 'muat'; res(false); return; }
    TJW.st = 'busy'; TJW.n++; TJW.t = Date.now(); TJW.q = [res];
    const sc = document.createElement('script'); sc.src = 'data-tajwid.js';
    const selesai = ok => { const q = TJW.q; TJW.q = []; q.forEach(f => f(ok)); };
    const batas = setTimeout(() => { if (TJW.st === 'busy') { TJW.st = 'fail'; TJW.kode = 'muat'; TJW.t = Date.now(); selesai(false); } }, 20000);
    sc.onload = () => { clearTimeout(batas); const ok = tjwIsi(); if (!ok && TJW.st !== 'fail') { TJW.st = 'fail'; TJW.kode = 'muat'; TJW.t = Date.now(); } selesai(ok); };
    sc.onerror = () => { clearTimeout(batas); sc.remove(); TJW.st = 'fail'; TJW.kode = 'muat'; TJW.t = Date.now(); selesai(false); };
    document.head.appendChild(sc);
  });
}
function tjwIsiLembar(n, a) {   // MURNI atas TJW siap: (surah, ayat) -> { ok:true, html, adaWarna } atau { ok:false, kode }; ayat tanpa warna sah (teks biasa)
  if (TJW.st !== 'ok') return Object.freeze({ ok: false, kode: 'muat' });
  const i = tjwNo(n, a);
  if (i < 0) return Object.freeze({ ok: false, kode: 'ayat_tak_sah' });
  const z = tjwAman(n, a, TJW.teks[i], TJW.ur);
  if (!z.ok) return Object.freeze({ ok: true, html: '<div class="smb-ay"><span class="hfr-nn" aria-label="Ayat ' + esc(a) + '">' + esc(a) + '</span><p class="hfr-arab tjw-ar" lang="ar" dir="rtl">' + esc(TJW.teks[i]) + '</p></div>', adaWarna: false, kode: z.kode });
  const ar = TJW.ur.aturan;
  return Object.freeze({ ok: true, adaWarna: z.n > 0, kode: '', html: '<div class="smb-ay"><span class="hfr-nn" aria-label="Ayat ' + esc(a) + '">' + esc(a) + '</span><p class="hfr-arab tjw-ar" lang="ar" dir="rtl">' + tjwHtml(TJW.teks[i], z.ruas, ar) + '</p></div>' + (z.n > 0 ? tjwLegenda(z.ruas, ar) : '<p class="tjw-nol">Ayat ini tidak punya hukum bacaan yang diwarnai.</p>') });
}
function tjwSumber() {   // MURNI: blok sumber dan lisensi (wajib: atribusi Tanzil + tautan, CC BY, blok hak cipta Tanzil ikut)
  return '<div class="tjw-at"><p>Teks Arab: Mushaf Utsmani dari <a href="https://tanzil.net" target="_blank" rel="noopener">Tanzil.net</a> (versi 1.0.2, lisensi CC BY 3.0, salinan tanpa diubah). Warna hukum bacaan: <a href="https://github.com/cpfair/quran-tajweed" target="_blank" rel="noopener">cpfair/quran-tajweed</a> (CC BY 4.0). Ejaan di sini mengikuti Tanzil dan bisa berbeda dari teks di daftar ayat.</p><details><summary>Pemberitahuan hak cipta Tanzil</summary><pre class="tjw-lic">' + esc(typeof TJW_LIC === 'string' ? TJW_LIC : '') + '</pre></details></div>';
}
window.DL = Object.freeze(Object.assign({}, window.DL, { oth6h7b: Object.freeze({ ck: tjwCk, sah: tjwSah, pesan: tjwPesan, pilih: tjwPilih, html: tjwHtml, legenda: tjwLegenda, muat: tjwMuat, isi: tjwIsi, lembar: tjwIsiLembar, sumber: tjwSumber, rupa: TJW_RUPA, prio: TJW_PRIO, state: () => ({ st: TJW.st, n: TJW.n, kode: TJW.kode }) }) }));
/* ===== OTH-6h7b-end ===== */
/* ===== OTH-6h7c-begin (27 Nov 2026): Sinaps > Hafalan, Ruang hafal, H7b-3 = PILIHAN SUMBER TEKS ARAB: "Equran" (teks biasa, bawaan, seperti sebelumnya) atau "Tanzil + tajwid" (huruf langsung berwarna di daftar ayat, keterangan warna SEKALI di atas daftar, atribusi di bawah). Menggantikan ikon dan lembar per ayat (H7b-2a, dihapus). Pilihan diingat di perangkat (kunci sendiri, bukan data hafalan). Data tajwid dimuat saat Tanzil dipilih; gagal = teks Equran + pesan. */
const TJW_KUNCI = 'dailylog:hafalan-teks:v1';
const TJM = { busy: false, pesan: '', ruas: [] };   // busy: sedang memuat; pesan: galat muat terakhir ('' = tidak ada); ruas: ruas semua ayat yang digambar terakhir (untuk keterangan warna)
function tjwPrefBaca() { try { return localStorage.getItem(TJW_KUNCI) === 't' ? 't' : 'q'; } catch (e) { return 'q'; } }   // 'q' = Equran (bawaan), 't' = Tanzil + tajwid
function tjwPrefTulis(v) { try { localStorage.setItem(TJW_KUNCI, v === 't' ? 't' : 'q'); return true; } catch (e) { return false; } }
function tjwAktif() { return tjwPrefBaca() === 't' && TJW.st === 'ok'; }   // MURNI atas penyimpanan + TJW: warna hanya bila dipilih DAN data sah sudah ada
function tjwArab(n, a) {   // MURNI atas TJW siap: (surah, ayat) -> { html, ruas } (teks Tanzil, berwarna bila lolos tjwAman), atau null bila data belum siap atau ayat tak sah
  if (TJW.st !== 'ok') return null;
  const i = tjwNo(n, a); if (i < 0) return null;
  const z = tjwAman(n, a, TJW.teks[i], TJW.ur);
  return z.ok ? Object.freeze({ html: tjwHtml(TJW.teks[i], z.ruas, TJW.ur.aturan), ruas: z.ruas }) : Object.freeze({ html: esc(TJW.teks[i]), ruas: [] });
}
function tjwKontrol(v) {   // MURNI: kontrol dua segmen; v = 'q' atau 't' (selain itu dianggap 'q')
  const t = v === 't';
  return '<p class="hfr-tkl" id="hfr-tkl">Teks Arab</p><div class="hfr-tk" role="group" aria-labelledby="hfr-tkl">' +
    '<button type="button" data-q="tjwTeks" data-v="q" data-fk="hfr-tk-q" aria-pressed="' + (t ? 'false' : 'true') + '">Equran</button>' +
    '<button type="button" data-q="tjwTeks" data-v="t" data-fk="hfr-tk-t" aria-pressed="' + (t ? 'true' : 'false') + '">Tanzil + tajwid</button></div>';
}
{ const b = hfrAyat; hfrAyat = function (s) {   // mode Tanzil aktif: ganti isi baris Arab tiap ayat dengan teks Tanzil berwarna; selain itu keluaran lama UTUH
  TJM.ruas = [];
  const h = b.apply(this, arguments);
  if (!tjwAktif() || !HFR.n) return h;
  const n = HFR.n, ruas = [];
  const x = h.replace(/(<li class="hfr-a" id="hfr-a-(\d+)">[\s\S]*?<p class="hfr-arab" lang="ar" dir="rtl">)[\s\S]*?(<\/p>)/g, (m, p1, a, p3) => { const r = tjwArab(n, Number(a)); if (!r) return m; r.ruas.forEach(q => ruas.push(q)); return p1 + r.html + p3; });
  TJM.ruas = ruas; return x;
}; }
{ const b = hfrHtml; hfrHtml = function () {   // sisipkan kontrol di bawah judul surah; mode Tanzil: keterangan warna di atas daftar + atribusi di bawah
  const h = b.apply(this, arguments);
  if (!HFR.n) return h;
  const v = tjwPrefBaca(), ok = HFR.st === 'ok' && HFR.s;
  let ekstra = tjwKontrol(v);
  if (v === 't' && TJW.st !== 'ok') ekstra += TJM.pesan && !TJM.busy ? '<p class="hfr-tkp" role="alert">' + esc(TJM.pesan) + ' Menampilkan teks Equran.</p>' : '<p class="hfr-tkp" role="status">Memuat data tajwid…</p>';
  const m = /<div class="hfr-jd">[\s\S]*?<\/div>/.exec(h); if (!m) return h;
  let x = h.slice(0, m.index + m[0].length) + ekstra + h.slice(m.index + m[0].length);
  if (v === 't' && ok && TJW.st === 'ok') {   // keterangan warna SEKALI, tepat di atas daftar ayat (bukan di atas tombol lain); atribusi di akhir kartu
    const lg = TJM.ruas.length ? tjwLegenda(TJM.ruas, TJW.ur.aturan) : '<p class="hfr-tkp">Surah ini tidak punya hukum bacaan yang diwarnai.</p>';
    x = x.replace('<ol class="hfr-ay">', () => lg + '<ol class="hfr-ay">').replace(/<\/section>$/, tjwSumber() + '</section>');
  }
  return x;
}; }
async function tjwSiap() {   // memuat data tajwid bila Tanzil dipilih dan data belum ada; menggambar ulang sesudahnya; gagal = pesan, bukan layar rusak
  if (tjwPrefBaca() !== 't' || TJW.st === 'ok' || TJM.busy || !HFR.n) return;
  const n = HFR.n; TJM.busy = true; TJM.pesan = '';
  let ok = false; try { ok = await tjwMuat(); } catch (e) { ok = false; }
  TJM.busy = false;
  if (!ok) TJM.pesan = tjwPesan(TJW.kode || 'muat');
  if (HFR.n === n) hfrDraw();
}
QACT.tjwTeks = el => {
  if (!hfvOn()) return;
  const v = el && el.dataset && el.dataset.v === 't' ? 't' : 'q';
  tjwPrefTulis(v); TJM.pesan = '';
  hfrDraw('hfr-tk-' + v);
  if (v === 't') tjwSiap();
};
{ const b = QACT.hfrBuka; QACT.hfrBuka = function () { const r = b.apply(this, arguments); tjwSiap(); return r; }; }
window.DL = Object.freeze(Object.assign({}, window.DL, { oth6h7c: Object.freeze({ baca: tjwPrefBaca, tulis: tjwPrefTulis, aktif: tjwAktif, arab: tjwArab, kontrol: tjwKontrol, siap: tjwSiap, pilih: QACT.tjwTeks, kunci: TJW_KUNCI, state: () => ({ busy: TJM.busy, pesan: TJM.pesan, ruas: TJM.ruas.length }) }) }));
/* ===== OTH-6h7c-end ===== */
/* ===== OTH-6h7d-begin (27 Nov 2026): Sinaps > Hafalan, H7b-5 = huruf Arab mengikuti pilihan "Jenis huruf Arab" di Ibadah (ibdb.pref.af). Huruf web dimuat dari internet saat Hafalan dipakai (sama dengan Ibadah; tanpa internet = huruf bawaan perangkat). */
function hfrAfSiap() {   // memuat huruf pilihan Ibadah bila belum dicoba; tidak melempar; af 'sys' = tidak melakukan apa pun
  try { const af = ibxAfVal(); if (IBX_AF_URL[af] && ibxAfSt[af] == null) ibxAfLoad(af); } catch (e) { /* abaikan */ }
}
{ const b = hfrHtml; hfrHtml = function () { hfrAfSiap(); return b.apply(this, arguments); }; }
window.DL = Object.freeze(Object.assign({}, window.DL, { oth6h7d: Object.freeze({ siap: hfrAfSiap }) }));
/* ===== OTH-6h7d-end ===== */
/* ===== OTH-6h8a-begin (27 Nov 2026): Sinaps > Hafalan, H8a = WARNA LATIN PERKIRAAN: di mode "Tanzil + tajwid", tulisan Latin tiap ayat juga diberi warna dari EJAANNYA (huruf panjang = mad, nn/mm = ghunnah, q/ṭ/b/j/d mati = qalqalah), dengan warna dan nama hukum yang sama seperti Arab. BUKAN data tajwid (tebakan dari ejaan, bisa keliru); layar memberi tahu. Ikut filter hukum H7c lewat data-r. Mode Equran: Latin tidak berubah. ===== */
const LT_VOK = 'aiueoāīūēōâîû';
const LT_NAMA = Object.freeze({ madd_2: 'huruf panjang (mad)', ghunnah: 'dengung (ghunnah)', qalqalah: 'pantulan (qalqalah)' });
const LTM = { n: 0 };   // jumlah ruas Latin berwarna pada gambar ayat terakhir
/* ===== OTH-6h8b-begin (27 Nov 2026): H8b = warna Latin adalah PILIHAN, BAWAAN MATI (permintaan pemilik 27 Nov: "Warna Latin dijadikan pilihan yang bisa dimatikan (bawaan mati)"). Sakelar tampil di bawah pilihan teks Arab hanya saat "Tanzil + tajwid" dipilih. Disimpan di perangkat (kunci sendiri; preferensi tampilan, bukan data hafalan, sama seperti pilihan sumber teks). */
const LAT_KUNCI = 'dailylog:hafalan-lat:v1';
function latPrefBaca() { try { return localStorage.getItem(LAT_KUNCI) === '1'; } catch (e) { return false; } }   // hanya nilai '1' = hidup; selain itu (kosong, sampah, penyimpanan gagal) = MATI
function latPrefTulis(v) { try { localStorage.setItem(LAT_KUNCI, v === true ? '1' : '0'); return true; } catch (e) { return false; } }
function latAktif() { return tjwAktif() && latPrefBaca(); }   // MURNI atas penyimpanan + TJW: Latin berwarna hanya bila Tanzil aktif DAN sakelar hidup
function latSakelar(on) {   // MURNI: baris sakelar; on === true = hidup, selain itu mati
  const a = on === true;
  return '<div class="hfr-lsw"><span id="hfrLatL">Warna di tulisan Latin (perkiraan)</span><button class="hfr-sw" type="button" role="switch" aria-checked="' + a + '" aria-labelledby="hfrLatL" data-q="latWarna" data-fk="hfr-lat-sw"></button></div>';
}
/* ===== OTH-6h8b-end ===== */
function latDekode(t) { return String(t).replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&'); }
function latWarna(teks) {   // MURNI: teks Latin -> { html, n } (teks di-NFC dan di-esc; ruas berwarna tidak tumpang tindih; masukan bukan teks = kosong)
  const T = typeof teks === 'string' ? teks.normalize('NFC') : '';
  const C = Array.from(T), L = C.map(c => { const l = c.toLowerCase(); return Array.from(l).length === 1 ? l : c; });
  let h = '', n = 0, i = 0, buf = '';
  const ruas = (a, z, r) => { h += esc(buf); buf = ''; n++; h += '<span class="tj tj-' + TJW_RUPA[r].h + '" data-r="' + r + '" title="Perkiraan dari ejaan: ' + LT_NAMA[r] + '">' + esc(C.slice(a, z).join('')) + '</span>'; };
  while (i < C.length) {
    const c = L[i], d = L[i + 1];
    if ('āīūâîû'.indexOf(c) >= 0) { ruas(i, i + 1, 'madd_2'); i += 1; }
    else if ((c === 'a' || c === 'i' || c === 'u') && d === c) { ruas(i, i + 2, 'madd_2'); i += 2; }
    else if ((c === 'n' || c === 'm') && d === c) { ruas(i, i + 2, 'ghunnah'); i += 2; }
    else if ('qṭbjd'.indexOf(c) >= 0 && d !== c && !(c === 'd' && (d === 'h' || d === 'z'))) {
      const huruf = d !== undefined && /\p{L}/u.test(d), mati = d === undefined || (!huruf && /[\s.,;:!?)"”]/.test(d)) || (huruf && LT_VOK.indexOf(d) < 0);
      if (mati) { ruas(i, i + 1, 'qalqalah'); } else { buf += C[i]; }
      i += 1;
    } else { buf += C[i]; i += 1; }
  }
  return Object.freeze({ html: h + esc(buf), n });
}
{ const b = hfrAyat; hfrAyat = function () {   // sesudah pembungkus H7b-3 dan sebelum filter H7c: Latin berwarna ikut disaring
  LTM.n = 0;
  const h = b.apply(this, arguments);
  if (!latAktif() || !HFR.n) return h;
  return h.replace(/(<p class="hfr-lat">)([\s\S]*?)(<\/p>)/g, (m, p1, t, p3) => { const r = latWarna(latDekode(t)); LTM.n += r.n; return p1 + r.html + p3; });
}; }
{ const b = hfrHtml; hfrHtml = function () {   // catatan sekali di atas daftar bila ada Latin berwarna
  let h = b.apply(this, arguments);
  if (!HFR.n || tjwPrefBaca() !== 't') return h;
  h = h.replace(/Tanzil \+ tajwid<\/button><\/div>/, m => m + latSakelar(latPrefBaca()));
  if (!tjwAktif() || !LTM.n) return h;
  return h.replace('<ol class="hfr-ay">', () => '<p class="hfr-tkp">Warna di tulisan Latin hanya perkiraan dari ejaan (huruf panjang, dengung, pantulan), bukan data tajwid, jadi bisa keliru.</p><ol class="hfr-ay">');
}; }
QACT.latWarna = () => { if (!hfvOn()) return; latPrefTulis(!latPrefBaca()); hfrDraw('hfr-lat-sw'); };
window.DL = Object.freeze(Object.assign({}, window.DL, { oth6h8a: Object.freeze({ warna: latWarna, dekode: latDekode, jumlah: () => LTM.n, baca: latPrefBaca, tulis: latPrefTulis, aktif: latAktif, sakelar: latSakelar, pilih: QACT.latWarna, kunci: LAT_KUNCI }) }));
/* ===== OTH-6h8a-end ===== */
/* ===== OTH-6h7e-begin (27 Nov 2026): Sinaps > Hafalan, H7c = FILTER HUKUM TAJWID: di mode "Tanzil + tajwid", tiap item keterangan warna jadi tombol; ketuk satu hukum = hanya hukum itu yang tetap berwarna di daftar ayat, ruas lain jadi teks biasa; ketuk lagi = semua warna. Hanya di memori (tidak disimpan), reset saat surah dibuka atau sumber teks diganti. ===== */
const TJF = { r: '' };   // hukum yang disorot ('' = semua berwarna)
function tjwAda(ruas, aturan, r) {   // MURNI: apakah hukum r ada di salah satu ruas (r harus hukum sah)
  if (typeof r !== 'string' || !Object.prototype.hasOwnProperty.call(TJW_RUPA, r)) return false;
  const A = Array.isArray(aturan) ? aturan : [];
  return (Array.isArray(ruas) ? ruas : []).some(x => !!x && Array.isArray(x.r) && x.r.some(i => A[i] === r));
}
function tjwSaring(html, r) {   // MURNI: html ayat (keluaran tjwHtml) + nama hukum -> ruas yang TIDAK memuat hukum itu diberi kelas tj-off; r bukan hukum sah = html tanpa ubah
  const h = typeof html === 'string' ? html : '';
  if (typeof r !== 'string' || !Object.prototype.hasOwnProperty.call(TJW_RUPA, r)) return h;
  return h.replace(/<span class="tj ([^"]*)" data-r="([^"]*)"/g, (m, k, d) => d.split(' ').indexOf(r) >= 0 ? m : '<span class="tj ' + k + ' tj-off" data-r="' + d + '"');
}
function tjwLegendaSaring(ruas, aturan, r) {   // MURNI: seperti tjwLegenda, tetapi tiap hukum = tombol (aria-pressed); bila r aktif: baris status dengan jumlah tempat
  const lihat = [], A = Array.isArray(aturan) ? aturan : [], R = Array.isArray(ruas) ? ruas : [];
  R.forEach(x => (x && Array.isArray(x.r) ? x.r : []).forEach(i => { const z = A[i]; if (typeof z === 'string' && Object.prototype.hasOwnProperty.call(TJW_RUPA, z) && lihat.indexOf(z) < 0) lihat.push(z); }));
  if (!lihat.length) return '';
  const on = lihat.indexOf(r) >= 0 ? r : '';
  let n = 0; if (on) R.forEach(x => { if (x && Array.isArray(x.r) && x.r.some(i => A[i] === on)) n++; });
  return '<ul class="tjw-lg" aria-label="Keterangan warna; ketuk satu hukum untuk menyorotnya">' + lihat.map(z => '<li><button type="button" class="tjw-sr" data-q="tjwSaring" data-v="' + z + '" data-fk="hfr-sr-' + z + '" aria-pressed="' + (z === on ? 'true' : 'false') + '"><span class="tj-sw tj-' + TJW_RUPA[z].h + '" aria-hidden="true"></span><span>' + esc(TJW_RUPA[z].n) + '</span></button></li>').join('') + '</ul>' +
    (on ? '<p class="hfr-tkp" role="status">Menyorot ' + esc(TJW_RUPA[on].n) + ': ' + n + ' tempat di surah ini. Ketuk lagi untuk menampilkan semua warna.</p>' : '');
}
{ const b = hfrAyat; hfrAyat = function () {   // sesudah pembungkus H7b-3 (TJM.ruas sudah terisi): sorot hanya bila hukumnya ada di surah ini
  const h = b.apply(this, arguments);
  return tjwAktif() && TJF.r && tjwAda(TJM.ruas, TJW.ur.aturan, TJF.r) ? tjwSaring(h, TJF.r) : h;
}; }
{ const b = hfrHtml; hfrHtml = function () {   // ganti keterangan warna biasa dengan versi tombol
  const h = b.apply(this, arguments);
  if (!HFR.n || !tjwAktif() || !TJM.ruas.length) return h;
  const lg = tjwLegendaSaring(TJM.ruas, TJW.ur.aturan, TJF.r);
  return lg ? h.replace(/<ul class="tjw-lg" aria-label="Keterangan warna">[\s\S]*?<\/ul>/, () => lg) : h;
}; }
QACT.tjwSaring = el => {
  if (!hfvOn()) return;
  const v = el && el.dataset ? el.dataset.v : '';
  if (typeof v !== 'string' || !Object.prototype.hasOwnProperty.call(TJW_RUPA, v)) return;
  TJF.r = TJF.r === v ? '' : v;
  hfrDraw('hfr-sr-' + v);
};
{ const b = QACT.hfrBuka; QACT.hfrBuka = function () { TJF.r = ''; return b.apply(this, arguments); }; }
{ const b = QACT.tjwTeks; QACT.tjwTeks = function () { TJF.r = ''; return b.apply(this, arguments); }; }
window.DL = Object.freeze(Object.assign({}, window.DL, { oth6h7e: Object.freeze({ ada: tjwAda, saring: tjwSaring, legenda: tjwLegendaSaring, pilih: QACT.tjwSaring, state: () => TJF.r }) }));
/* ===== OTH-6h7e-end ===== */
/* ===== OTH-6h11a-begin (28 Nov 2026): Sinaps > Hafalan, H11-1 = RUANG HAFAL DOA. Keputusan pemilik 28 Nov: "bentuk deck doa dihapus, diganti seperti Qur'an saja; tidak perlu deck; samakan bentuk font dll". Kartu baru "Ruang hafal doa" tepat DI BAWAH kartu Ruang hafal surah: daftar doa per kategori (chip kategori + cari), lalu pembaca satu doa dengan kelas yang SAMA dengan ayat (hfr-arab = font Arab pilihan Ibadah, 28 px x --fs; hfr-lat; hfr-id), pilihan "Tampilan doa: Baca | Tutup Arab | Tutup semua" + tombol "Buka doa" (pola 5c-1), keutamaan, sumber, peringatan v:0, tombol Sebelumnya/Berikutnya dalam kategori. Data = IBX_DOA + IBX_CAT (Ibadah) urutan penyusun. HANYA BACA: TIDAK menulis ke penyimpanan apa pun (tanda hafal doa = H11-2). Kartu "Deck Doa & dzikir" (OTH-2c2) tidak lagi dipasang (hfdMount diganti); data jadwal kartu ib.* yang sudah tersimpan TIDAK dihapus (kartu itu masih tampil di "Ulasan hari ini" sampai H11-2/3). Membalik: hapus blok ini dan CSS OTH-6h11a-css. ===== */
const HDA = { id: '', cari: '', kat: '' };   // id = doa yang dibuka ('' = daftar); kat = chip kategori ('' = semua)
const HDAT = { m: 'baca', buka: false };     // tampilan doa (pola HFT 5c-1): hidup selama halaman terbuka saja
const HDA_LAIN = 'lain';                      // id chip kategori asing (bukan id IBX_CAT)
const hdaTeks = v => (typeof v === 'string' ? v.replace(/\r\n?/g, '\n').trim() : '');
const hdaNorm = t => String(t == null ? '' : t).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, '');
function hdaBangun(doa, cats) {   // MURNI, tidak melempar: -> { doa: [entri beku], kat: [{ id, nama, jml }] }; urutan kategori = cats, di dalamnya urutan penyusun; id kembar = yang pertama; tanpa id sah, judul, atau Arab = dibuang
  const C = (Array.isArray(cats) ? cats : []).filter(c => Array.isArray(c) && typeof c[0] === 'string' && c[0] !== '' && c[0] !== HDA_LAIN && typeof c[1] === 'string' && c[1] !== '');
  const nama = new Map(C.map(c => [c[0], c[1]])), seen = new Set(), L = [];
  (Array.isArray(doa) ? doa : []).forEach(d => {
    if (!d || typeof d !== 'object' || typeof d.id !== 'string' || !/^[A-Za-z0-9_-]{1,40}$/.test(d.id) || seen.has(d.id)) return;
    const t = hdaTeks(d.t), ar = hdaTeks(d.ar); if (!t || !ar) return;
    seen.add(d.id);
    const kat = nama.has(d.c) ? d.c : HDA_LAIN;
    L.push(Object.freeze({ id: d.id, kat, katNama: kat === HDA_LAIN ? 'Lainnya' : nama.get(kat), t, ar, lat: hdaTeks(d.lat), tr: hdaTeks(d.tr), f: hdaTeks(d.f), s: hdaTeks(d.s), g: hdaTeks(d.g),
      n: Number.isInteger(d.n) && d.n > 1 && d.n <= 1000 ? d.n : 0, v: d.v === 0 ? 0 : 1, k: hdaTeks(d.k) }));
  });
  const urut = C.map(c => c[0]).concat([HDA_LAIN]), out = [];
  urut.forEach(k => L.forEach(d => { if (d.kat === k) out.push(d); }));
  const kat = urut.map(k => ({ id: k, nama: k === HDA_LAIN ? 'Lainnya' : nama.get(k), jml: out.filter(d => d.kat === k).length })).filter(c => c.jml > 0).map(c => Object.freeze(c));
  return Object.freeze({ doa: Object.freeze(out), kat: Object.freeze(kat) });
}
function hdaCocok(d, cari) {   // MURNI: semua kata pencarian harus ada di judul, kata kunci, nama kategori, atau Latin (tanpa beda huruf besar, tanda, dan spasi)
  const q = String(cari == null ? '' : cari).split(/\s+/).map(hdaNorm).filter(Boolean); if (!q.length) return true;
  const h = hdaNorm([d.t, d.k, d.katNama, d.lat].join(' '));
  return q.every(w => h.indexOf(w) >= 0);
}
function hdaDaftar(B, cari, kat) {   // MURNI: -> kelompok [{ id, nama, doa: [entri] }] yang tampil; cari mengabaikan chip kategori; kategori tak dikenal = semua
  const K = B && Array.isArray(B.kat) ? B.kat : [], D = B && Array.isArray(B.doa) ? B.doa : [], q = String(cari == null ? '' : cari).trim();
  const pilih = !q && K.some(c => c.id === kat) ? kat : '';
  return K.filter(c => !pilih || c.id === pilih).map(c => ({ id: c.id, nama: c.nama, doa: D.filter(d => d.kat === c.id && hdaCocok(d, q)) })).filter(g => g.doa.length);
}
function hdaCari(B, id) { const D = B && Array.isArray(B.doa) ? B.doa : []; return typeof id === 'string' ? D.find(d => d.id === id) || null : null; }
function hdaTetangga(B, id) {   // MURNI: doa sebelum dan sesudah dalam KATEGORI yang sama (urutan penyusun); -> { prev, next } (id atau '')
  const d = hdaCari(B, id); if (!d) return { prev: '', next: '' };
  const L = B.doa.filter(x => x.kat === d.kat), i = L.indexOf(d);
  return { prev: i > 0 ? L[i - 1].id : '', next: i < L.length - 1 ? L[i + 1].id : '' };
}
const hdaMeta = d => esc(d.katNama) + (d.n ? ' · Dibaca ' + d.n + ' kali' : '');
const hdaMetaHf = (d, on) => hdaMeta(d) + (on ? ' · <span class="hda-hf-t">Hafal</span>' : '');   // OTH-6h11b: tanda Hafal
function hdaItems(B, cari, kat, hf) {   // MURNI: isi daftar (kelompok + baris tombol); semua teks dari luar lewat esc()
  const G = hdaDaftar(B, cari, kat), ok = id => !!hf && hf.indexOf(id) >= 0;   // hf = larik id hafal atau null (OTH-6h11b)
  if (!G.length) return '<p class="hfr-none">Tidak ada doa yang cocok.</p>';
  return G.map(g => '<h4 class="hda-gh"><span>' + esc(g.nama) + '</span><span>' + g.doa.length + ' doa</span></h4><ul class="hfr-list">' +
    g.doa.map((d, i) => '<li><button class="hfr-row" type="button" data-q="hdaBuka" data-id="' + esc(d.id) + '" data-fk="hda-r-' + esc(d.id) + '"><span class="hfr-no">' + (i + 1) + '</span><span class="hfr-nm"><b>' + esc(d.t) + '</b><i>' + hdaMetaHf(d, ok(d.id)) + '</i></span></button></li>').join('') + '</ul>').join('');
}
function hdaChips(B, kat, sembunyi) {
  const K = B && Array.isArray(B.kat) ? B.kat : [], pilih = K.some(c => c.id === kat) ? kat : '';
  const chip = (v, t) => '<button class="hfr-chip" type="button" data-q="hdaKat" data-v="' + esc(v) + '" data-fk="hda-k-' + esc(v || 'semua') + '" aria-pressed="' + (v === pilih ? 'true' : 'false') + '">' + esc(t) + '</button>';
  return '<div class="hfr-chips hda-kt" id="hdaKt" role="group" aria-label="Kategori doa"' + (sembunyi ? ' hidden' : '') + '>' + chip('', 'Semua') + K.map(c => chip(c.id, c.nama)).join('') + '</div>';
}
function hdaTtCtl(mode) {   // MURNI: baris pilihan tampilan doa (kelas sama dengan "Tampilan ayat")
  const chip = (v, t) => '<button class="hfr-chip" type="button" data-q="hdaTt" data-v="' + v + '" data-fk="hdaTt-' + v + '" aria-pressed="' + (v === mode ? 'true' : 'false') + '">' + t + '</button>';
  return '<div class="hfr-grp hfr-tt"><span class="hfr-lb" id="hdaLbT">Tampilan doa</span><div class="hfr-chips" role="group" aria-labelledby="hdaLbT">' + chip('baca', 'Baca') + chip('arab', 'Tutup Arab') + chip('semua', 'Tutup semua') + '</div></div>';
}
function hdaHtml(B, st, tt, hf) {   // MURNI: (data, keadaan { id, cari, kat }, tampilan { m, buka }) -> teks kartu
  const head = '<section class="nw-card hfv-card hfr-card hda-card" id="hdaBody" data-tt="' + (HFT_MODE.indexOf(tt && tt.m) >= 0 ? tt.m : 'baca') + '" aria-label="Ruang hafal doa">';
  const D = B && Array.isArray(B.doa) ? B.doa : [];
  if (!D.length) return head + '<div class="nw-hd"><h3>Ruang hafal doa</h3></div><p class="nw-p">Data doa belum tersedia di aplikasi ini.</p></section>';
  const d = st && st.id ? hdaCari(B, st.id) : null;
  if (!d) {
    const cari = st && typeof st.cari === 'string' ? st.cari : '';
    return head + '<div class="nw-hd"><h3>Ruang hafal doa</h3></div><p class="nw-p">Pilih doa untuk melihat Arab, Latin, dan artinya.</p>' + hdaProgHtml(B, hf) +
      '<label class="hfr-sr" for="hdaCari">Cari doa</label><input id="hdaCari" class="hfr-cari" type="search" inputmode="search" autocomplete="off" enterkeyhint="search" placeholder="Cari judul atau kata kunci doa" value="' + esc(cari) + '">' +
      hdaChips(B, st ? st.kat : '', !!cari.trim()) + '<div id="hdaList">' + hdaItems(B, cari, st ? st.kat : '', hf && hf.siap && !hf.blok ? hf.ids : null) + '</div>' +
      '<p class="nw-fine">Teks sama dengan Ibadah &gt; Doa &amp; dzikir. Tersedia tanpa internet.</p></section>';
  }
  const o = !!(tt && tt.buka), tg = hdaTetangga(B, d.id);
  return head + '<div class="hfr-top"><button class="btn sm" type="button" data-q="hdaTutup" data-fk="hda-back">← Semua doa</button></div>' +
    '<div class="hfr-jd"><h3>' + esc(d.t) + '</h3><p class="hfr-meta">' + hdaMetaHf(d, !!hf && hf.siap && !hf.blok && hf.ids.indexOf(d.id) >= 0) + '</p></div>' + hdaTtCtl(tt ? tt.m : 'baca') +
    '<ol class="hfr-ay"><li class="hfr-a' + (o ? ' buka' : '') + '" id="hda-a"><p class="hfr-arab" lang="ar" dir="rtl">' + esc(d.ar).replace(/\u06DD/g, '<span class="hfr-ak" aria-hidden="true">\u06DD</span>') + '</p>' + (d.lat ? '<p class="hfr-lat">' + esc(d.lat) + '</p>' : '') + (d.tr ? '<p class="hfr-id">' + esc(d.tr) + '</p>' : '') +
    '<button class="hfr-bk" type="button" data-q="hdaBk" data-fk="hda-bk" aria-expanded="' + (o ? 'true' : 'false') + '">' + (o ? 'Tutup lagi' : 'Buka doa') + '</button></li></ol>' + (hf ? hdaHfTombol(d.id, hf.siap && !hf.blok && hf.ids.indexOf(d.id) >= 0, !hf.siap || hf.blok) : '') +
    (d.f ? '<p class="nw-fine hda-f"><b>Keutamaan / catatan.</b> ' + esc(d.f) + '</p>' : '') +
    (d.s ? '<p class="nw-fine">Sumber: ' + esc(d.s) + (d.g ? ' · ' + esc(d.g) : '') + '</p>' : '') +
    (d.v === 0 ? '<p class="nw-fine">Teks ini ditulis penyusun dan belum dicocokkan dengan rujukan cetak.</p>' : '') +
    '<div class="snh-act hda-nav"><button class="btn sm" type="button" data-q="hdaGeser" data-id="' + esc(tg.prev) + '" data-fk="hda-prev"' + (tg.prev ? '' : ' disabled') + '>← Sebelumnya</button><button class="btn sm" type="button" data-q="hdaGeser" data-id="' + esc(tg.next) + '" data-fk="hda-next"' + (tg.next ? '' : ' disabled') + '>Berikutnya →</button></div></section>';
}
let HDA_B = null;
function hdaB() { if (!HDA_B) { let d = [], c = []; try { d = typeof IBX_DOA !== 'undefined' ? IBX_DOA : []; c = typeof IBX_CAT !== 'undefined' ? IBX_CAT : []; } catch (e) { /* abaikan */ } HDA_B = hdaBangun(d, c); } return HDA_B; }
function hdaFokus(fk) {
  const root = $('#hdaBody'); if (!root) return;
  const el = fk === '#hdaBody' ? root : [...root.querySelectorAll('[data-fk]')].find(x => x.dataset.fk === fk && !x.disabled), t = el || root;
  if (t === root) root.setAttribute('tabindex', '-1');
  try { t.focus({ preventScroll: true }); } catch (e) { /* abaikan */ }
}
function hdaMount() {   // pasang kartu tepat DI BAWAH Ruang hafal surah (atau di atas kartu ulasan bila Ruang hafal tidak ada); tidak menggandakan, tidak melempar
  try {
    const root = $('#nwSinapsBody'); if (!root) return null;
    root.querySelectorAll('#hdaBody').forEach(x => x.remove());
    const a = root.querySelector('#hfrBody'), w = a || root.querySelector('#hfvWrap'); if (!w) return null;
    w.insertAdjacentHTML(a ? 'afterend' : 'beforebegin', hdaHtml(hdaB(), HDA, HDAT, hdaHfKini()));
    return root.querySelector('#hdaBody');
  } catch (e) { return null; }
}
function hdaDraw(fk) {   // fk undefined = pertahankan fokus; null = tanpa fokus; teks = pindah fokus ke sana
  if (!hfvOn()) return;
  const old = $('#hdaBody'); if (!old) { nwRender('sinaps'); return; }
  const ae = document.activeElement, keep = fk === undefined ? (ae === old ? '#hdaBody' : (old.contains(ae) && ae.dataset && ae.dataset.fk ? ae.dataset.fk : null)) : fk;
  old.outerHTML = hdaHtml(hdaB(), HDA, HDAT, hdaHfKini());
  if (keep) hdaFokus(keep);
}
function hdaGulir() { const r = $('#hdaBody'); try { if (r && r.scrollIntoView) r.scrollIntoView({ block: 'start' }); } catch (e) { /* abaikan */ } }
function hdaTtApply() {   // keadaan tampilan ke kartu yang ada, tanpa gambar ulang
  const r = $('#hdaBody'); if (!r) return;
  r.setAttribute('data-tt', HDAT.m);
  r.querySelectorAll('[data-q=hdaTt]').forEach(x => x.setAttribute('aria-pressed', x.dataset.v === HDAT.m ? 'true' : 'false'));
  const li = r.querySelector('#hda-a'); if (li) li.classList.toggle('buka', HDAT.buka);
  const k = r.querySelector('.hfr-bk'); if (k) { k.setAttribute('aria-expanded', HDAT.buka ? 'true' : 'false'); k.textContent = HDAT.buka ? 'Tutup lagi' : 'Buka doa'; }
}
QACT.hdaBuka = el => {
  if (!hfvOn()) return;
  const id = el && el.dataset ? el.dataset.id : '';
  if (!hdaCari(hdaB(), id)) { hdaDraw(null); return; }   // tombol basi: gambar ulang, diam
  HDA.id = id; HDAT.buka = false; hdaDraw('#hdaBody'); hdaGulir();
};
QACT.hdaTutup = () => { if (!hfvOn() || !HDA.id) return; const id = HDA.id; HDA.id = ''; HDAT.buka = false; hdaDraw('hda-r-' + id); hdaGulir(); };
QACT.hdaGeser = el => {
  if (!hfvOn() || !HDA.id) return;
  const id = el && el.dataset ? el.dataset.id : '', tg = hdaTetangga(hdaB(), HDA.id);
  if (!id || (id !== tg.prev && id !== tg.next)) return;   // tombol basi atau mati: diam
  HDA.id = id; HDAT.buka = false; hdaDraw(id === tg.next ? 'hda-next' : 'hda-prev');
};
QACT.hdaKat = el => {
  if (!hfvOn() || HDA.id) return;
  const v = el && el.dataset ? String(el.dataset.v || '') : '';
  if (v && !hdaB().kat.some(c => c.id === v)) return;
  HDA.kat = v; hdaDraw('hda-k-' + (v || 'semua'));
};
QACT.hdaTt = el => {
  if (!hfvOn()) return;
  const v = el && el.dataset ? el.dataset.v : ''; if (HFT_MODE.indexOf(v) < 0 || v === HDAT.m) return;
  HDAT.m = v; HDAT.buka = false; hdaTtApply();
};
QACT.hdaBk = () => { if (!hfvOn() || !HDA.id || HDAT.m === 'baca') return; HDAT.buka = !HDAT.buka; hdaTtApply(); };
document.addEventListener('input', ev => {   // ketikan di kolom cari: hanya daftar dan chip yang diganti (fokus dan papan ketik tetap)
  const el = ev.target; if (!el || el.id !== 'hdaCari' || HDA.id) return;
  HDA.cari = String(el.value).slice(0, 40);
  const B = hdaB(), ls = $('#hdaList'); if (ls) ls.innerHTML = hdaItems(B, HDA.cari, HDA.kat, hdaHfIds());
  const kt = $('#hdaKt'); if (kt) kt.hidden = !!HDA.cari.trim();
});
hfdMount = function () {   // deck doa DIHAPUS dari tab (keputusan pemilik 28 Nov); data jadwal tidak disentuh
  try { const r = $('#nwSinapsBody'); if (r) r.querySelectorAll('#hfdBody').forEach(x => x.remove()); } catch (e) { /* abaikan */ }
  return null;
};
{ const baseNwOth6h11a = nwRender; nwRender = function (key) {
  const root = key === 'sinaps' ? $('#nwSinapsBody') : null, ae = document.activeElement, inR = !!(root && ae && root.contains(ae) && ae.closest && ae.closest('#hdaBody'));
  const cs = inR && ae.id === 'hdaCari' ? { a: ae.selectionStart, b: ae.selectionEnd } : null, fk = inR && !cs ? (ae.id === 'hdaBody' ? '#hdaBody' : (ae.dataset && typeof ae.dataset.fk === 'string' ? ae.dataset.fk : null)) : null;
  baseNwOth6h11a.apply(this, arguments);
  if (key === 'sinaps' && nwTab.sinaps === 'hafalan') {
    hdaMount();
    if (cs) { const t = $('#hdaCari'); if (t) { try { t.focus({ preventScroll: true }); t.setSelectionRange(cs.a, cs.b); } catch (e) { /* abaikan */ } } } else if (fk) hdaFokus(fk);
  }
}; }
window.DL = Object.freeze(Object.assign({}, window.DL, { oth6h11a: Object.freeze({ bangun: hdaBangun, cocok: hdaCocok, daftar: hdaDaftar, tetangga: hdaTetangga, html: hdaHtml, items: hdaItems, b: hdaB, mount: hdaMount, st: () => ({ id: HDA.id, cari: HDA.cari, kat: HDA.kat, m: HDAT.m, buka: HDAT.buka }), aksi: (nama, data) => { const f = /^hda(Buka|Tutup|Geser|Kat|Tt|Bk)$/.test(String(nama)) ? QACT[nama] : null; if (f) f({ dataset: Object.assign({}, data) }); }, ulang: () => nwRender('sinaps') }) }));
/* ===== OTH-6h11a-end ===== */
/* ===== OTH-6h11b-begin (28 Nov 2026): Sinaps > Hafalan, H11-2a = TANDA HAFAL PER DOA (Ruang hafal doa, H11-1). TEMPAT SIMPAN `dailylog:hafalan-doa:v1` lewat antrean simpan yang ada (pola OTH-5c2b/6h5b). Bentuk { v:1, hafal:[id doa terurut], u }. Data dari versi lebih baru = DIBLOK (tidak ditulis); muat yang kehabisan waktu = BELUM siap (bukan dianggap kosong, supaya tanda tersimpan tidak tertimpa). Menulis HANYA bila isi berubah. Ikut "Hapus semua data". Tombol "Hafal" (kelas hfr-hf yang SAMA dengan tombol Hafal ayat) di pembaca doa + progres "N dari 56 doa" di kartu + tanda "Hafal" di baris daftar. BELUM ikut cadangan/impor/sinkron (H11-2b) dan kartu ib.* BELUM keluar dari "Ulasan hari ini" (H11-2c). Id yang tidak ada di data doa tetap disimpan tetapi tidak dihitung (data bisa berasal dari versi aplikasi lain). Membalik: hapus blok ini, blok CSS OTH-6h11b-css, dan kembalikan 12 sambungan kecil di blok OTH-6h11a (lihat patch_oth6h11b.py). ===== */
const HDH_KEY = 'dailylog:hafalan-doa:v1', HDH_V = 1, HDH_WAIT = 4000, HDH_UMAX = 4102444800000, HDH_MAX = 500;
const hdpIdSah = id => typeof id === 'string' && /^[A-Za-z0-9_-]{1,40}$/.test(id);
function hdpClean(raw) {   // MURNI: masukan apa pun -> { data:{v,hafal,u}, buang, catatan } beku; hafal = id sah, unik, terurut, paling banyak HDH_MAX; buang = butir yang tidak ikut; tidak melempar, tidak mengubah masukan
  const o = raw !== null && typeof raw === 'object' && !Array.isArray(raw) ? raw : null, catatan = [];
  if (raw !== null && raw !== undefined && !o) catatan.push('bukan_objek');
  if (o && typeof o.v === 'number' && o.v > HDH_V) catatan.push('versi_baru');
  const a = o && Array.isArray(o.hafal) ? o.hafal : null, rusak = o && o.hafal !== undefined && o.hafal !== null && !a ? 1 : 0;
  const set = new Set(); (a || []).forEach(x => { if (hdpIdSah(x)) set.add(x); });
  const urut = [...set].sort((p, q) => (p < q ? -1 : (p > q ? 1 : 0))), simpan = urut.slice(0, HDH_MAX);
  const u = o && Number.isSafeInteger(o.u) && o.u >= 0 && o.u <= HDH_UMAX ? o.u : 0;   // waktu = bilangan bulat (ms)
  return Object.freeze({ data: Object.freeze({ v: HDH_V, hafal: Object.freeze(simpan), u }), buang: ((a ? a.length : 0) - simpan.length) + rusak, catatan: Object.freeze(catatan) });
}
const hdpAda = (list, id) => Array.isArray(list) && hdpIdSah(id) && list.indexOf(id) >= 0;
function hdpTandai(list, id) {   // MURNI: -> { ok, ubah, data } | { ok:false, kode: id_tak_sah | penuh }; tidak mengubah masukan
  if (!hdpIdSah(id)) return Object.freeze({ ok: false, kode: 'id_tak_sah' });
  const L = hdpClean({ hafal: list }).data.hafal;
  if (L.indexOf(id) >= 0) return Object.freeze({ ok: true, ubah: false, data: L });
  if (L.length >= HDH_MAX) return Object.freeze({ ok: false, kode: 'penuh' });
  return Object.freeze({ ok: true, ubah: true, data: hdpClean({ hafal: L.concat([id]) }).data.hafal });
}
function hdpLepas(list, id) {
  if (!hdpIdSah(id)) return Object.freeze({ ok: false, kode: 'id_tak_sah' });
  const L = hdpClean({ hafal: list }).data.hafal;
  if (L.indexOf(id) < 0) return Object.freeze({ ok: true, ubah: false, data: L });
  return Object.freeze({ ok: true, ubah: true, data: Object.freeze(L.filter(x => x !== id)) });
}
const hdpBalik = (list, id) => (hdpAda(list, id) ? hdpLepas(list, id) : hdpTandai(list, id));
function hdpHitung(list, B) {   // MURNI: (daftar id hafal, data doa dari hdaBangun) -> { hafal, total, persen, penuh } beku; hanya id yang ADA di data yang dihitung
  const D = B && Array.isArray(B.doa) ? B.doa : [], L = hdpClean({ hafal: list }).data.hafal, h = D.filter(d => L.indexOf(d.id) >= 0).length;
  return Object.freeze({ hafal: h, total: D.length, persen: hfhPersen(h, D.length), penuh: D.length > 0 && h === D.length });
}
function hdhProgTeks(pr, siap, blok) {   // MURNI: -> { m, teks, persen }; m = muat | blok | kosong | jalan | penuh | '' (data doa kosong)
  if (!siap) return { m: 'muat', teks: 'Memuat tanda hafal…', persen: 0 };
  if (blok) return { m: 'blok', teks: 'Catatan hafal doa dari versi aplikasi lebih baru, jadi tidak ditampilkan di sini.', persen: 0 };
  if (!pr || !Number.isInteger(pr.total) || pr.total < 1) return { m: '', teks: '', persen: 0 };
  if (pr.hafal <= 0) return { m: 'kosong', teks: 'Belum ada doa yang dihafal', persen: 0 };
  if (pr.penuh) return { m: 'penuh', teks: 'Hafal semua ' + pr.total + ' doa', persen: 100 };
  return { m: 'jalan', teks: pr.hafal + ' dari ' + pr.total + ' doa · ' + pr.persen + '%', persen: Math.max(0, Math.min(99, pr.persen | 0)) };
}
function hdaProgHtml(B, hf) {   // MURNI: hf = { siap, blok, ids } (undefined = tanpa baris progres)
  if (!hf || typeof hf !== 'object') return '';
  const x = hdhProgTeks(hdpHitung(hf.ids, B), !!hf.siap, !!hf.blok); if (!x.m) return '';
  return '<div class="hfr-prog hda-prog" id="hdaProg" data-m="' + x.m + '">' + hfrProgIsi(x) + '</div>';
}
function hdaHfTombol(id, on, mati) {   // MURNI: tombol "Hafal" doa; id tak sah = teks kosong; kelas hfr-hf SAMA dengan tombol Hafal ayat
  if (!hdpIdSah(id)) return '';
  return '<div class="hda-hfrow"><button class="hfr-hf hda-hf' + (mati ? ' mati' : '') + '" type="button" data-q="hdaHf" data-id="' + esc(id) + '" data-fk="hda-hf" aria-pressed="' + (on ? 'true' : 'false') + '"' + (mati ? ' aria-disabled="true"' : '') + '>' + HFH_IC + '<span>Hafal<span class="hfr-sr"> doa ini</span></span></button></div>';
}
function hdhPesan(kode) {   // MURNI: kode kegagalan -> kalimat toast
  if (kode === 'belum_siap') return 'Catatan hafal doa belum siap. Coba lagi sebentar.';
  if (kode === 'versi_baru') return 'Catatan hafal doa ini dari versi aplikasi yang lebih baru, jadi tidak diubah di sini.';
  if (kode === 'waktu') return 'Tanda hafal doa belum bisa disimpan: jam perangkat tidak wajar.';
  if (kode === 'penuh') return 'Tanda hafal doa sudah penuh (maksimum ' + HDH_MAX + ').';
  return 'Tanda hafal doa belum bisa disimpan.';
}
const HDH = { ready: false, loading: false, p: null, gen: 0, blocked: false, catatan: [], data: hdpClean(null).data };   // gen naik tiap "Hapus semua data": hasil muat yang datang terlambat dibuang
STORES.hafalanDoa = { key: HDH_KEY, get: () => HDH.data }; dirty.hafalanDoa = false;   // khusus perangkat sampai H11-2b (ekspor/impor)
function hdhLoad0() {
  const g = HDH.gen; HDH.loading = true;
  const lama = new Promise(r => setTimeout(() => r(undefined), HDH_WAIT));
  return Promise.race([store.load(HDH_KEY), lama]).then(raw => {
    if (g !== HDH.gen) return;
    if (raw === undefined) { HDH.p = null; return; }   // waktu habis: BELUM siap
    const r = hdpClean(raw); HDH.data = r.data; HDH.catatan = r.catatan.slice(); HDH.blocked = r.catatan.indexOf('versi_baru') >= 0; HDH.ready = true;
  }).catch(() => { if (g === HDH.gen) HDH.p = null; }).then(() => { if (g === HDH.gen) HDH.loading = false; });
}
function hdhLoad() { if (!HDH.p) HDH.p = hdhLoad0(); return HDH.p; }
async function hdhJalan(fn, now) {   // satu pintu tulis: muat dulu, jaga belum_siap/versi_baru/waktu, jalankan fn(hafal) -> hasil hdp*; tulis HANYA bila ok dan ubah
  await hdhLoad();
  const fail = kode => Object.freeze({ ok: false, kode });
  if (!HDH.ready) return fail('belum_siap');
  if (HDH.blocked) return fail('versi_baru');
  const w = now === undefined ? Date.now() : now;
  if (!(Number.isSafeInteger(w) && w >= 0 && w <= HDH_UMAX)) return fail('waktu');
  const r = fn(HDH.data.hafal); if (!r.ok || !r.ubah) return r;
  HDH.data = Object.freeze({ v: HDH_V, hafal: r.data, u: Math.max(w, HDH.data.u + 1) }); dirty.hafalanDoa = true; queueSave('hafalanDoa');
  return r;
}
const hdhTandai = (id, now) => hdhJalan(h => hdpTandai(h, id), now);   // -> { ok, ubah, data } | { ok:false, kode } (id_tak_sah, penuh, belum_siap, versi_baru, waktu)
const hdhLepas = (id, now) => hdhJalan(h => hdpLepas(h, id), now);
const hdhBalik = (id, now) => hdhJalan(h => hdpBalik(h, id), now);
function hdhState() { return Object.freeze({ ready: HDH.ready, loading: HDH.loading, blocked: HDH.blocked, dirty: dirty.hafalanDoa, catatan: HDH.catatan.slice(), jumlah: HDH.data.hafal.length, u: HDH.data.u }); }
function hdhWipe() { HDH.gen++; HDH.data = hdpClean(null).data; HDH.blocked = false; HDH.catatan = []; HDH.ready = true; HDH.loading = false; HDH.p = Promise.resolve(); }   // dipanggil "Hapus semua data": sesudahnya flush menulis data kosong
{ const baseHdhWipe = odWipe; odWipe = function () { hdhWipe(); return baseHdhWipe.apply(this, arguments); }; }
function hdaHfKini() { return { siap: HDH.ready, blok: HDH.blocked, ids: HDH.ready ? HDH.data.hafal : [] }; }
function hdaHfIds() { return HDH.ready && !HDH.blocked ? HDH.data.hafal : null; }
function hdaHfApply() {   // pasang keadaan tersimpan ke kartu yang ada, tanpa gambar ulang (kolom cari dan fokus tidak terganggu)
  try {
    const r = $('#hdaBody'); if (!r) return;
    const hf = hdaHfKini(), B = hdaB();
    if (!HDA.id) {
      const pg = r.querySelector('#hdaProg'), h = hdaProgHtml(B, hf);
      if (pg && h) pg.outerHTML = h; else if (pg && !h) pg.remove();
      const ls = r.querySelector('#hdaList'); if (ls) ls.innerHTML = hdaItems(B, HDA.cari, HDA.kat, hdaHfIds());
      return;
    }
    const d = hdaCari(B, HDA.id), k = r.querySelector('.hda-hf'); if (!d || !k) return;
    const on = hf.siap && !hf.blok && hf.ids.indexOf(d.id) >= 0, mati = !hf.siap || hf.blok;
    k.setAttribute('aria-pressed', on ? 'true' : 'false'); k.classList.toggle('mati', mati);
    if (mati) k.setAttribute('aria-disabled', 'true'); else k.removeAttribute('aria-disabled');
    const m = r.querySelector('.hfr-meta'); if (m) m.innerHTML = hdaMetaHf(d, on);
  } catch (e) { /* abaikan */ }
}
QACT.hdaHf = el => {
  if (!hfvOn() || !HDA.id) return;
  const id = el && el.dataset ? el.dataset.id : '';
  if (id !== HDA.id || !hdaCari(hdaB(), id)) return;   // tombol basi atau doa tak ada: diam
  if (!HDH.ready) { toast(hdhPesan('belum_siap')); hdhLoad().then(hdaHfApply); return; }
  if (HDH.blocked) { toast(hdhPesan('versi_baru')); return; }
  hdhBalik(id).then(r => { if (!r || !r.ok) toast(hdhPesan(r && r.kode)); hdaHfApply(); }, () => { toast(hdhPesan('')); hdaHfApply(); });
};
{ const baseHdaMount = hdaMount; hdaMount = function () { const r = baseHdaMount.apply(this, arguments); if (r && !HDH.ready) hdhLoad().then(hdaHfApply); return r; }; }   // muat tanda hafal sejak kartu terpasang, lalu aktifkan tombol
window.DL = Object.freeze(Object.assign({}, window.DL, { oth6h11b: Object.freeze({ key: HDH_KEY, clean: hdpClean, ada: hdpAda, tandaiMurni: hdpTandai, lepasMurni: hdpLepas, balikMurni: hdpBalik, hitung: hdpHitung, progTeks: hdhProgTeks, progHtml: hdaProgHtml, tombol: hdaHfTombol, pesan: hdhPesan, load: hdhLoad, get: () => HDH.data, tandai: hdhTandai, lepas: hdhLepas, balik: hdhBalik, state: hdhState, apply: hdaHfApply, aksi: data => QACT.hdaHf({ dataset: Object.assign({}, data) }), maks: HDH_MAX }) }));
/* ===== OTH-6h11b-end ===== */
/* ===== OTH-6h11c-begin (28 Nov 2026): Sinaps > Hafalan, H11-2c = kartu "Ulasan hari ini" dan kartu "Kartu buatan sendiri" DIBUANG dari tab (keputusan pemilik 28 Nov: "ulasan hari ini dan kartu buatan sendiri yang ada di tab hafalan buang saja"). Pola sama dengan H11-1 (deck doa): hanya TAMPILAN yang dibuang. Data jadwal (`dailylog:hafalan:v1`) dan kartu buatan (`dailylog:hafalan-buatan:v1`) TIDAK dihapus dan TIDAK ditulis; keduanya tetap ikut cadangan, impor, dan "Hapus semua data". `#hfvWrap` tetap ada sebagai elemen KOSONG TERSEMBUNYI karena Ruang hafal (hfrMount) memakainya sebagai tempat pasang. Menggantikan rencana lama H11-2c (kartu ib.* keluar dari Ulasan). Membalik: hapus blok ini. ===== */
hfvMount = function () {   // kerangka tab diganti jangkar kosong tersembunyi (bukan kartu Ulasan); -> elemen jangkar, atau null; tidak melempar
  try {
    const root = $('#nwSinapsBody'), card = root && root.querySelector('.nw-card'); if (!card) return null;
    const w = document.createElement('div'); w.id = 'hfvWrap'; w.hidden = true; w.setAttribute('aria-hidden', 'true');
    card.replaceWith(w); return w;
  } catch (e) { return null; }
};
hfkMount = function () {   // kartu "Kartu buatan sendiri" tidak dipasang lagi; sisa kartu (bila ada) dibuang; data tidak disentuh
  try { const r = $('#nwSinapsBody'); if (r) r.querySelectorAll('#hfkBody').forEach(x => x.remove()); } catch (e) { /* abaikan */ }
  return null;
};
window.DL = Object.freeze(Object.assign({}, window.DL, { oth6h11c: Object.freeze({ hfv: hfvMount, hfk: hfkMount }) }));
/* ===== OTH-6h11c-end ===== */
/* ===== OTH-6h11d-begin (28 Nov 2026): Sinaps > Hafalan, H11-2b = tanda hafal DOA (H11-2a, `dailylog:hafalan-doa:v1`) IKUT cadangan JSON dan impor (`extra.hafalanDoa`) dan jalur SINKRON yang sama (pola OTH-6h4c). hdhSnap = salinan bersih beku untuk cadangan, atau null bila belum ada doa yang ditandai. hdhMergeIn = gabung MURNI = UNION id doa (komutatif, asosiatif, idempoten; hasil SAMA di kedua arah selama jumlahnya di bawah batas HDH_MAX; di batas, id lokal TIDAK pernah dibuang dan id file ditambah berurutan sampai penuh, sehingga dua perangkat yang sama-sama penuh dengan isi berbeda tidak konvergen: batas jujur, tidak terjangkau dengan 56 doa); `u` = yang terbesar dari dua sisi. KEPUTUSAN (sama dengan tanda hafal ayat): union TIDAK membawa "lepas tanda" antar perangkat; doa yang dilepas di satu perangkat bisa muncul lagi dari perangkat lain. Data lokal dari versi lebih baru (`HDH.blocked`) tidak diekspor dan tidak ditimpa. Toko ikut `exReady`/`exEnsure` (impor menunggu sampai tanda hafal doa selesai dimuat, supaya tidak ditimpa pemuatan). Membalik: hapus blok ini dan sambungan di app/001 (lihat patch_oth6h11d.py). ===== */
function hdhSnap(data) {   // MURNI: data apa pun -> { v, hafal, u } bersih beku, atau null bila tidak ada doa yang ditandai
  const d = hdpClean(data).data;
  if (!d.hafal.length) return null;
  return Object.freeze({ v: HDH_V, hafal: d.hafal, u: d.u });
}
function hdhMergeIn(cur, raw) {   // MURNI: -> { data, add, same, penuh, tak, baru } beku; add = id BARU di sini; same = id file yang sudah ada di sini; penuh = id file baru yang tidak muat karena batas HDH_MAX (id LOKAL tidak pernah dibuang; id file ditambah berurutan sampai penuh); tak = isian file dibuang karena tidak sah; baru = file dari versi lebih baru (isian sah tetap dibaca)
  const c = hdpClean(cur).data, inc = hdpClean(raw), ada = new Set(c.hafal);
  const baru = inc.data.hafal.filter(x => !ada.has(x)), ambil = baru.slice(0, Math.max(0, HDH_MAX - c.hafal.length));
  return Object.freeze({
    data: Object.freeze({ v: HDH_V, hafal: hdpClean({ hafal: c.hafal.concat(ambil) }).data.hafal, u: Math.max(c.u, inc.data.u) }),
    add: ambil.length, same: inc.data.hafal.length - baru.length, penuh: baru.length - ambil.length,
    tak: inc.buang, baru: inc.catatan.indexOf('versi_baru') >= 0
  });
}
function hdhSnapOut() { return HDH.blocked ? null : hdhSnap(HDH.data); }   // data lokal dari versi lebih baru: tidak diekspor
function exMergeDoa(src, r, apply) {   // dipanggil exMerge
  r.exAdded = r.exAdded || 0; r.exSame = r.exSame || 0;
  if (!src || typeof src !== 'object' || !src.hafalanDoa) return;
  if (HDH.blocked) { r.hdBlok = 1; return; }   // data lokal dari versi lebih baru: tidak ditimpa
  const m = hdhMergeIn(HDH.data, src.hafalanDoa);
  r.hdAdd = (r.hdAdd || 0) + m.add; r.hdTak = (r.hdTak || 0) + m.tak; r.hdPenuh = (r.hdPenuh || 0) + m.penuh;
  if (m.add) r.exAdded += m.add; else r.exSame++;
  if (apply && (m.add || m.data.u !== HDH.data.u)) { HDH.data = m.data; dirty.hafalanDoa = true; queueSave('hafalanDoa'); hdaHfApply(); }   // `u` ikut maju walau isi sama, supaya dua perangkat konvergen; kartu yang terbuka ikut diperbarui
}
window.DL = Object.freeze(Object.assign({}, window.DL, { oth6h11d: Object.freeze({ snap: hdhSnap, mergeIn: hdhMergeIn, snapOut: hdhSnapOut, exMerge: exMergeDoa }) }));
/* ===== OTH-6h11d-end ===== */
/* ---------- aksi ---------- */
const ibxRmSet = fn => { const rm = ibdb.pref.rm; fn(rm); rm.last = Date.now(); ibxSave(); ibxRender(); };   // mengubah apa pun: pengingat yang sudah lewat tidak ikut berbunyi
QACT.ibxRmTg = b => {
  const id = b.dataset.id; if (!IBX_RM_IDS.includes(id)) return;
  ibxRmSet(rm => { const i = rm.on.indexOf(id); if (i >= 0) rm.on.splice(i, 1); else rm.on.push(id); });
};
QACT.ibxRmLead = b => { const n = parseInt(b.dataset.v, 10); if (!IBX_RM_LEADS.includes(n)) return; ibxRmSet(rm => { rm.lead = n; }); };
QACT.ibxRmDis = b => { const i = parseInt(b.dataset.v, 10); if (!(i >= 0 && i < ibxRmFeed.length)) return; ibxRmFeed.splice(i, 1); ibxRmFeedPaint(); };
QACT.ibxRmNt = b => {
  const rm = ibdb.pref.rm;
  if (b.dataset.v === "0") { rm.nt = false; ibxSave(); ibxRender(); return; }
  if (typeof Notification === "undefined") { toast("Peramban ini tidak mendukung notifikasi. Pengingat tetap tampil di dalam aplikasi"); return; }
  if (Notification.permission === "denied") { toast("Notifikasi diblokir di pengaturan peramban"); return; }
  const done = p => { rm.nt = p === "granted"; rm.last = Date.now(); ibxSave(); if (!rm.nt) toast("Izin notifikasi tidak diberikan"); ibxRender(); };
  if (Notification.permission === "granted") done("granted");
  else { try { Promise.resolve(Notification.requestPermission(done)).then(done).catch(() => done("denied")); } catch (e) { done("denied"); } }
};
QACT.ibxRmTest = () => {
  const ok = ibxRmPush({ k: "uji:" + Date.now(), t: "Uji pengingat", b: "Pengingat Ibadah bekerja. Ini hanya percobaan." }, Date.now());
  ibxRmFeedPaint();
  const st = $("#rmSt"); if (st) { /* status tetap */ }
  toast(ok ? "Pengingat uji dikirim" : "Pengingat uji tampil di aplikasi (notifikasi sistem belum aktif)");
};
QACT.ibxRmKahfi = () => QACT.qrOpen({ dataset: { n: "18", a: "0" } });
QACT.ibxRmGo = () => { ibxSrOpen = false; ibxQ = ""; ibxTab = "ingat"; ibxRender(); };
QACT.ibxRmIcs = () => {
  const r = ibxRmIcs();
  if (!r.n) { toast("Nyalakan minimal satu jenis pengingat dulu"); return; }
  download("pengingat-ibadah.ics", r.text, "text/calendar;charset=utf-8");
};
document.addEventListener("change", ev => {
  const t = ev.target; if (!t || (t.id !== "rmKahfi" && t.id !== "rmSk")) return;
  const k = t.id === "rmKahfi" ? "kahfiAt" : "skAt", rm = ibdb.pref.rm;
  if (!IBX_RM_TM.test(t.value)) { t.value = rm[k]; toast("Jam tidak valid"); return; }
  ibxRmSet(r => { r[k] = t.value; });
});
IBX_FRESH.push(() => { /* pengingat yang sudah dibaca tidak perlu bertahan antar kunjungan */ ibxRmFeed = []; });
/* ---------- berkas kalender (.ics) ---------- */
const ibxIcsEsc = s => String(s).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
const ibxIcsFold = l => { const o = []; while (l.length > 70) { o.push(l.slice(0, 70)); l = " " + l.slice(70); } o.push(l); return o.join("\r\n"); };
const ibxIcsUtc = ms => { const d = new Date(ms); return "" + d.getUTCFullYear() + pad(d.getUTCMonth() + 1) + pad(d.getUTCDate()) + "T" + pad(d.getUTCHours()) + pad(d.getUTCMinutes()) + pad(d.getUTCSeconds()) + "Z"; };
const ibxIcsLoc = ms => { const d = new Date(ms); return "" + d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + "T" + pad(d.getHours()) + pad(d.getMinutes()) + "00"; };
const IBX_ICS_WD = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"];
function ibxRmIcs() {
  const rm = ibdb.pref.rm, now = Date.now(), stamp = ibxIcsUtc(now), t0 = today(), ev = [];
  const add = (uid, start, end, sum, desc, alarm, rr) => {
    const L = ["BEGIN:VEVENT", "UID:" + uid + "@dailylog.local", "DTSTAMP:" + stamp, start, end];
    if (rr) L.push("RRULE:" + rr);
    L.push("SUMMARY:" + ibxIcsEsc(sum), "DESCRIPTION:" + ibxIcsEsc(desc), "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:" + ibxIcsEsc(sum), "TRIGGER:" + (alarm ? "-PT" + alarm + "M" : "PT0S"), "END:VALARM", "END:VEVENT");
    ev.push(L.map(ibxIcsFold).join("\r\n"));
  };
  const uidOf = k => "dl-ibx-" + k.replace(/[^A-Za-z0-9]+/g, "-");
  for (let i = 0; i < 30; i++) ibxRmOcc(addDays(t0, i), rm, ["adzan", "sepertiga"]).forEach(o => { if (o.due > now) add(uidOf(o.k), "DTSTART:" + ibxIcsUtc(o.due), "DTEND:" + ibxIcsUtc(o.due + 600000), o.sm, o.b, o.lead); });
  for (let i = 0; i < 400; i++) ibxRmOcc(addDays(t0, i), rm, ["bidh", "besar"]).forEach(o => { if (o.at > now) add(uidOf(o.k), "DTSTART:" + ibxIcsLoc(o.at), "DTEND:" + ibxIcsLoc(o.at + 600000), o.sm, o.b, 0); });
  const nextWd = (w, tm) => { const s = addDays(t0, (w - pd(t0).getDay() + 7) % 7); let a = ibxRmAtLocal(s, tm); if (a <= now) { a = ibxRmAtLocal(addDays(s, 7), tm); } return a; };
  if (rm.on.includes("kahfi")) { const a = nextWd(5, rm.kahfiAt); add("dl-ibx-kahfi-mingguan", "DTSTART:" + ibxIcsLoc(a), "DTEND:" + ibxIcsLoc(a + 600000), "Jumat: baca Surah Al-Kahfi", "Perbanyak shalawat juga hari ini.", 0, "FREQ=WEEKLY;BYDAY=FR"); }
  if (rm.on.includes("sk")) [[0, "Senin"], [3, "Kamis"]].forEach(x => { const a = nextWd(x[0], rm.skAt); add("dl-ibx-sk-" + x[1].toLowerCase(), "DTSTART:" + ibxIcsLoc(a), "DTEND:" + ibxIcsLoc(a + 600000), "Besok puasa sunnah " + x[1], "Siapkan niat dan sahur.", 0, "FREQ=WEEKLY;BYDAY=" + IBX_ICS_WD[x[0]]); });
  if (rm.on.includes("kajian")) ibdb.pref.kj.it.forEach(it => {
    const nd = ibxKjNextDate(it, t0); if (!nd) return;
    const tm = it.tm || "07:00", a = ibxRmAtLocal(nd, tm), ld = it.tm ? rm.lead : 0, dur = it.tm ? 3600000 : 600000;
    add("dl-ibx-kajian-" + it.id, "DTSTART:" + ibxIcsLoc(a), "DTEND:" + ibxIcsLoc(a + dur), "Kajian: " + it.t, [it.s, it.u, it.n].filter(Boolean).join(" | ") || "Jadwal dari Kajian saya.", ld, it.w === "sekali" ? "" : "FREQ=WEEKLY;BYDAY=" + IBX_ICS_WD[it.wd]);
  });
  if (!ev.length) return { text: "", n: 0 };
  return { n: ev.length, text: ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Daily Log//Pengingat Ibadah//ID", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", "X-WR-CALNAME:Pengingat Ibadah"].join("\r\n") + "\r\n" + ev.join("\r\n") + "\r\nEND:VCALENDAR\r\n" };
}
/* cari: "pengingat", "alarm", "notifikasi", "tahajud", "kahfi" ... */
IBX_SEARCH.push(function (n, toks) {
  const row = { t: ibxNorm("Pengingat ibadah"), k: ibxNorm("pengingat alarm notifikasi adzan azan sepertiga malam tahajud al kahfi jumat puasa senin kamis ayyamul bidh hari besar kajian kalender ics"), a: ibxNorm("alarm kalender hp notifikasi pengingat shalat"), l: "", r: "" }, s = ibxScoreOf(row, toks);
  if (!s) return [];
  const on = ibdb.pref.rm.on.length;
  return [{ s: s + 1, kind: "pengingat", id: "rm", h: '<div class="ibx-doa guide kj-sr"><div class="kj-srb"><span class="t">Pengingat ibadah</span><span class="c">' + on + " dari " + IBX_RM.length + ' jenis menyala</span></div><button class="ibx-mini" data-q="ibxRmGo"><span>Buka di Pengingat</span></button></div>' }];
});
window.DL = Object.freeze(Object.assign({}, window.DL, { b81d3: Object.freeze({ types: IBX_RM, occ: ibxRmOcc, between: ibxRmBetween, run: ibxRmRun, ics: ibxRmIcs, clean5: ibxCleanPref5, feed: () => ibxRmFeed, notify: ibxRmNotify, panel: ibxRmPanel, grace: IBX_RM_GRACE }) }));
/* ===== v81e: tema halaman Ibadah (otomatis siang/malam) + jenis huruf Arab. Dibatasi halaman Ibadah. Membalik: patch81e.py --reverse ===== */
const IBX_TH = [['app', 'Ikut aplikasi'], ['malam', 'Otomatis'], ['terang', 'Terang'], ['gelap', 'Gelap']];
const IBX_AF = [['sys', 'Bawaan'], ['amiri', 'Amiri Quran'], ['sch', 'Scheherazade']];
const IBX_AF_FAM = { amiri: 'Amiri Quran', sch: 'Scheherazade New' };
const IBX_AF_URL = { amiri: 'https://fonts.googleapis.com/css2?family=Amiri+Quran&display=swap', sch: 'https://fonts.googleapis.com/css2?family=Scheherazade+New:wght@400;500&display=swap' };
const ibxAfSt = {};   // id -> 'loading' | 'ok' | 'fail'
const ibxThVal = () => (ibdb && ibdb.pref && IBX_TH.some(x => x[0] === ibdb.pref.th)) ? ibdb.pref.th : 'app';
const ibxAfVal = () => (ibdb && ibdb.pref && IBX_AF.some(x => x[0] === ibdb.pref.af)) ? ibdb.pref.af : 'sys';
function ibxCleanPref6(p, b) {   // dipanggil ibxClean: tema halaman Ibadah dan jenis huruf Arab
  b.pref.th = IBX_TH.some(x => x[0] === p.th) ? p.th : 'app';
  b.pref.af = IBX_AF.some(x => x[0] === p.af) ? p.af : 'sys';
}
/* malam = dari Maghrib sampai Subuh di lokasi; tanpa lokasi (atau jadwal tak lengkap) pukul 18.00-05.00 waktu perangkat */
function ibxNightNow(now) {
  try {
    if (hxHas()) {
      const p = hxParts(now, ldb), d = hxDay(p.y, p.m, p.d, ldb), fj = d.items[0].at, mg = d.items[4].at;
      if (fj != null && mg != null) return now < fj || now >= mg;
    }
  } catch (e) { /* jatuh ke jam tetap */ }
  const x = new Date(now), h = x.getHours() + x.getMinutes() / 60;
  return h >= 18 || h < 5;
}
let ibxNightC = { at: -1e15, v: false }, ibxThApplied = null;
function ibxNightCached(now) {
  if (now < ibxNightC.at || now - ibxNightC.at > 15000) ibxNightC = { at: now, v: ibxNightNow(now) };
  return ibxNightC.v;
}
function ibxThWant(now) {   // 'light' | 'dark' | null (null = tidak mengubah tema aplikasi)
  if (curView !== 'ibadah') return null;
  const t = ibxThVal();
  if (t === 'terang') return 'light';
  if (t === 'gelap') return 'dark';
  if (t === 'malam') return ibxNightCached(now) ? 'dark' : 'light';
  return null;
}
function ibxThemeSync(now) {
  const r = document.documentElement, want = ibxThWant(now == null ? Date.now() : now);
  if (want) {
    if (ibxThApplied !== want || r.getAttribute('data-theme') !== want) {
      r.setAttribute('data-theme', want);
      $$('meta[name="theme-color"]').forEach(m => {
        if (m.dataset.m0 == null) m.dataset.m0 = m.getAttribute('media') || '';
        m.setAttribute('media', /dark/.test(m.dataset.m0) === (want === 'dark') ? 'all' : 'not all');
      });
    }
    ibxThApplied = want;
    const nt = $('#ibxThNote'); if (nt) nt.textContent = ibxThNote();   // catatan "Sekarang: siang/malam" ikut berganti
  } else if (ibxThApplied) {   // keluar dari Ibadah (atau kembali ke "Ikut aplikasi"): kembalikan tema aplikasi
    ibxThApplied = null;
    upApply();
  }
}
function ibxAfLoad(af) {
  const url = IBX_AF_URL[af];
  if (!url) return;
  const old = document.getElementById('ibxAf-' + af);
  if (old) old.remove();
  ibxAfSt[af] = 'loading';
  const l = document.createElement('link');
  l.id = 'ibxAf-' + af; l.rel = 'stylesheet'; l.href = url;
  const done = st => { ibxAfSt[af] = st; ibxAfNotePaint(); };
  l.onload = () => {
    const f = document.fonts && document.fonts.load ? document.fonts.load('32px "' + IBX_AF_FAM[af] + '"', '\u0628\u0650\u0633\u0652\u0645\u0650') : Promise.resolve([1]);
    f.then(fs => done(fs && fs.length ? 'ok' : 'fail')).catch(() => done('fail'));
  };
  l.onerror = () => done('fail');
  document.head.appendChild(l);
}
function ibxAfSync() {
  const af = ibxAfVal(), r = document.documentElement;
  if (af === 'sys') { if (r.hasAttribute('data-ibaf')) r.removeAttribute('data-ibaf'); }
  else if (r.getAttribute('data-ibaf') !== af) r.setAttribute('data-ibaf', af);
  if (curView === 'ibadah' && IBX_AF_URL[af] && ibxAfSt[af] == null) ibxAfLoad(af);
}
function ibxThNote() {
  const t = ibxThVal();
  if (t === 'app') return 'Mengikuti tema aplikasi (Pengaturan, Tema).';
  if (t === 'terang') return 'Halaman Ibadah selalu terang. Halaman lain tetap mengikuti tema aplikasi.';
  if (t === 'gelap') return 'Halaman Ibadah selalu gelap. Halaman lain tetap mengikuti tema aplikasi.';
  try {
    if (hxHas()) {
      const now = Date.now(), p = hxParts(now, ldb), d = hxDay(p.y, p.m, p.d, ldb), fj = d.items[0].at, mg = d.items[4].at;
      if (fj != null && mg != null) return 'Terang di siang hari, gelap dari Maghrib (' + hxHM(mg, d.tz) + ') sampai Subuh (' + hxHM(fj, d.tz) + '). Sekarang: ' + (ibxNightNow(now) ? 'malam' : 'siang') + '.';
    }
  } catch (e) { /* abaikan */ }
  return 'Terang di siang hari, gelap pukul 18.00-05.00. Atur lokasi agar mengikuti Maghrib dan Subuh.';
}
function ibxAfNoteText() {
  const af = ibxAfVal(), st = ibxAfSt[af];
  if (af === 'sys') return 'Memakai huruf Naskh bawaan perangkat. Gaya IndoPak belum tersedia.';
  if (st === 'loading') return 'Memuat huruf dari internet...';
  if (st === 'ok') return 'Huruf siap dipakai.';
  if (st === 'fail') return 'Tidak bisa dimuat (butuh internet). Sementara memakai huruf bawaan perangkat. Pilih lagi untuk mencoba ulang.';
  return 'Huruf dimuat dari internet saat dipakai; tanpa internet memakai huruf bawaan perangkat.';
}
function ibxAfNotePaint() { const el = $('#ibxAfNote'); if (el) el.textContent = ibxAfNoteText(); }
function ibxLookHtml() {
  const chips = (act, items, cur, fk) => '<div class="ibx-chips" role="group" aria-label="' + (act === 'ibxTh' ? 'Tema halaman Ibadah' : 'Jenis huruf Arab') + '">' + items.map(i => '<button class="ibx-chip" data-q="' + act + '" data-v="' + i[0] + '" data-fk="' + fk + i[0] + '" aria-pressed="' + (cur === i[0]) + '">' + esc(i[1]) + '</button>').join('') + '</div>';
  return '<div class="ibx-look"><p class="ibx-sub">Tema halaman Ibadah</p>' + chips('ibxTh', IBX_TH, ibxThVal(), 'th-') + '<p class="ibx-fine" id="ibxThNote">' + esc(ibxThNote()) + '</p>' +
    '<p class="ibx-sub">Jenis huruf Arab</p>' + chips('ibxAf', IBX_AF, ibxAfVal(), 'af-') + '<p class="ibx-fine" id="ibxAfNote" role="status">' + esc(ibxAfNoteText()) + '</p>' +
    '<p class="ibx-ar ibx-lookS" lang="ar" dir="rtl" style="--ibar:' + IBX_AR[ibdb.pref.ar] + 'px">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</p></div>';
}
QACT.ibxTh = b => { const v = b.dataset.v; if (!IBX_TH.some(x => x[0] === v)) return; ibdb.pref.th = v; ibxSave(); ibxNightC = { at: -1e15, v: false }; ibxThemeSync(); ibxRender(); };
QACT.ibxAf = b => {
  const v = b.dataset.v; if (!IBX_AF.some(x => x[0] === v)) return;
  ibdb.pref.af = v; ibxSave();
  if (IBX_AF_URL[v]) ibxAfLoad(v);
  ibxAfSync(); ibxRender();
};
{
  const baseShowLook = showView;
  showView = function (v) { const r = baseShowLook(v); try { ibxThemeSync(); ibxAfSync(); } catch (e) { /* abaikan */ } return r; };
}
setInterval(() => { try { ibxThemeSync(); ibxAfSync(); } catch (e) { /* jangan ganggu aplikasi */ } }, 1000);
window.DL = Object.freeze(Object.assign({}, window.DL, { b81e: Object.freeze({ th: IBX_TH, af: IBX_AF, night: ibxNightNow, want: ibxThWant, sync: ibxThemeSync, afSt: ibxAfSt, afLoad: ibxAfLoad, clean6: ibxCleanPref6, look: ibxLookHtml, thNote: ibxThNote, afNote: ibxAfNoteText }) }));
/* ===== v81f: pemutar murottal global + timer tidur. Membalik: patch81f.py --reverse ===== */
const QS = { end: 0, m: 0, surah: false };   // timer tidur: tidak disimpan (hanya berlaku selama aplikasi terbuka)
const QS_OPT = [['0', 'Mati'], ['15', '15 menit'], ['30', '30 menit'], ['60', '60 menit'], ['end', 'Akhir surah']];
const qsCur = () => QS.surah ? 'end' : QS.end ? String(QS.m) : '0';
const qsLeftMin = now => QS.end ? Math.max(1, Math.ceil((QS.end - now) / 60000)) : 0;
function qsNote() {
  if (QS.surah) return 'Murottal berhenti sendiri di akhir surah yang sedang diputar.';
  if (QS.end) return 'Murottal dijeda otomatis sekitar ' + qsLeftMin(Date.now()) + ' menit lagi.';
  return 'Timer tidur: murottal dijeda sendiri (pemutar tidak ditutup). Hanya berlaku selama aplikasi terbuka.';
}
function qsClear() { QS.end = 0; QS.m = 0; QS.surah = false; }
function qsChips() {   // chip Timer tidur selalu cocok dengan keadaan sebenarnya (timer habis / pemutar ditutup tanpa menggambar ulang halaman)
  const cur = qsCur();
  document.querySelectorAll('[data-q=qrSleep]').forEach(b => { const p = String(b.dataset.v === cur); if (b.getAttribute('aria-pressed') !== p) b.setAttribute('aria-pressed', p); });
}
function qsSet(v) {
  const m = /^\d+$/.test(String(v)) ? parseInt(v, 10) : 0;
  if (v === 'end') { QS.surah = true; QS.end = 0; QS.m = 0; }
  else if (m === 15 || m === 30 || m === 60) { QS.surah = false; QS.m = m; QS.end = Date.now() + m * 60000; }
  else qsClear();
}
function qsFire() {   // waktu timer habis: jeda, jangan tutup pemutar
  qsClear();
  try { QA.pause(); } catch (e) { /* abaikan */ }
  qa.on = false; qaPaintBar(); qaMark(false);
  toast('Timer tidur selesai: murottal dijeda.');
  if (curView === 'ibadah') ibxRender();
}
function qsEnded() {   // dipanggil saat satu audio selesai; true = jangan lanjut ke ayat berikutnya
  if (!QS.surah || !qa.n) return false;
  const last = qa.mode === 'full' || qa.a >= qrCnt(qa.n);
  if (!last) return false;
  qsClear(); qa.on = false; qaPaintBar(); qaMark(false);
  toast('Murottal berhenti di akhir surah.');
  if (curView === 'ibadah') ibxRender();
  return true;
}
QACT.qrSleep = b => { qsSet(b.dataset.v); ibxRender(); };
function qgEl() {
  let el = $('#qaGlob');
  if (el) return el;
  el = document.createElement('div');
  el.id = 'qaGlob'; el.className = 'qg'; el.hidden = true;
  el.setAttribute('role', 'region'); el.setAttribute('aria-label', 'Pemutar murottal');
  el.innerHTML = '<button class="qg-t" data-q="qgOpen" aria-label="Buka pemutar di halaman Ibadah"><b></b><span></span></button>' +
    '<button data-q="qrPrev" aria-label="Sebelumnya">' + QI.prev + '</button>' +
    '<button data-q="qrPP" aria-pressed="false" aria-label="Putar">' + QI.play + QI.pause + '</button>' +
    '<button data-q="qrNext" aria-label="Berikutnya">' + QI.next + '</button>' +
    '<button data-q="qrStop" aria-label="Tutup pemutar">' + QI.stop + '</button>';
  document.body.appendChild(el);
  return el;
}
function qgSync() {
  const show = !!qa.n && curView !== 'ibadah';
  const el = show ? qgEl() : $('#qaGlob');
  document.body.classList.toggle('qg-on', show);
  if (!el) return;
  el.hidden = !show;
  if (!show) return;
  const nm = qrName(qa.n);
  const sub = (qa.mode === 'ayat' ? 'Ayat ' + qa.a + ' dari ' + qrCnt(qa.n) : 'Surah penuh') + (QS.end ? ' · tidur ' + qsLeftMin(Date.now()) + ' m' : QS.surah ? ' · tidur: akhir surah' : '') + ' · ' + qaQari(qa.q);   // info timer di depan supaya tidak terpotong elipsis
  const b = $('.qg-t b', el), s = $('.qg-t span', el);
  if (b.textContent !== nm) b.textContent = nm;
  if (s.textContent !== sub) s.textContent = sub;
  const pp = $('[data-q=qrPP]', el), lb = qa.on ? 'Jeda' : 'Putar';
  if (pp.getAttribute('aria-pressed') !== String(qa.on)) pp.setAttribute('aria-pressed', String(qa.on));
  if (pp.getAttribute('aria-label') !== lb) pp.setAttribute('aria-label', lb);
  let top = window.innerHeight;   // letak: tepat di atas bilah tab (dan di atas bilah timer latihan bila ada)
  [$('.tabs'), document.body.classList.contains('tm') ? $('.tmbar') : null].forEach(x => { if (!x) return; const r = x.getBoundingClientRect(); if (r.height > 0 && r.top < top) top = r.top; });
  const bt = Math.max(0, Math.round(window.innerHeight - top + 6)) + 'px';
  if (el.style.bottom !== bt) el.style.bottom = bt;
}
QACT.qgOpen = () => {
  if (!qa.n) return;
  showView('ibadah');
  ibxTab = 'quran'; ibxSrOpen = false; ibxQ = '';
  qr.n = qa.n; qr.shown = Math.min(qrCnt(qa.n), Math.max(QR_PAGE, qa.mode === 'ayat' ? qa.a + 10 : 0)); qr.fa = qa.mode === 'ayat' ? qa.a : 0; qr.tf = new Set(); qr.setOpen = false;
  ibxRender();
};
{
  const baseShowQg = showView;
  showView = function (v) { const r = baseShowQg(v); try { qgSync(); } catch (e) { /* abaikan */ } return r; };
}
window.addEventListener('resize', () => { try { qgSync(); } catch (e) { /* abaikan */ } });
setInterval(() => {
  try {
    if (QS.end && Date.now() >= QS.end) qsFire();
    const nt = $('#qsNote'); if (nt) { const t = qsNote(); if (nt.textContent !== t) nt.textContent = t; }
    qsChips();
    qgSync();
  } catch (e) { /* jangan ganggu aplikasi */ }
}, 1000);
window.DL = Object.freeze(Object.assign({}, window.DL, { b81f: Object.freeze({ qs: QS, opt: QS_OPT, cur: qsCur, set: qsSet, note: qsNote, fire: qsFire, ended: qsEnded, sync: qgSync, chips: qsChips }) }));

/* v82a-begin */
/* ===== v82a: halaman Self Care (Lainnya > Self Care): kerangka 4 tab + tab "Hari ini" (skor glow, hidrasi, tugas harian, streak). Membalik: patch82.py --reverse ===== */
// Data baru disimpan di kunci dailylog:selfcare:v1 (STORES.sc) dan ikut cadangan JSON (kunci `selfcare`).
// Air putih, tidur, dan junkfood DIBACA dari Jurnal (satu sumber); air putih bisa ditambah dari sini dan ditulis ke Jurnal.
const SC_KEY = 'dailylog:selfcare:v1';
const SC_TASKS = [   // m = dicentang manual; a = otomatis dari Jurnal; w = bobot skor (jumlah 100)
  { id: 'hy', t: 'Air putih cukup', s: 'Mencapai target hari ini (dari Jurnal)', w: 20, a: 1 },
  { id: 'sl', t: 'Tidur 7 jam atau lebih', s: 'Dari isian tidur di Jurnal', w: 20, a: 1 },
  { id: 'jk', t: 'Tanpa junkfood dan manis', s: 'Dari isian Jurnal: bersih', w: 10, a: 1 },
  { id: 'skam', t: 'Skincare pagi', s: 'Cuci muka, pelembap, tabir surya', w: 10, m: 1 },
  { id: 'skpm', t: 'Skincare malam', s: 'Bersihkan, perawatan, pelembap', w: 10, m: 1 },
  { id: 'supp', t: 'Vitamin dan suplemen', s: 'Sesuai jadwal tumpukan Anda', w: 10, m: 1 },
  { id: 'pt', t: 'Peregangan postur', s: 'Leher, bahu, punggung', w: 5, m: 1 },
  { id: 'br', t: 'Latihan napas', s: 'Box breathing atau 4-7-8', w: 5, m: 1 },
  { id: 'sn', t: 'Cahaya matahari pagi', s: 'Sekitar 10 menit di luar ruangan', w: 5, m: 1 },
  { id: 'scr', t: 'Layar mati 1 jam sebelum tidur', s: 'Ponsel dan layar lain', w: 5, m: 1 }
];
const SC_MAN = SC_TASKS.filter(x => x.m).map(x => x.id);
const SC_SKIN = [['', 'Belum dipilih'], ['normal', 'Normal'], ['kering', 'Kering'], ['berminyak', 'Berminyak'], ['kombinasi', 'Kombinasi'], ['sensitif', 'Sensitif']];
const scBlank = () => ({ v: 1, days: {}, pref: { skin: '', hid: [] }, u: 0 });
let scdb = scBlank();
function scNumIn(v, lo, hi) { const n = Number(v); return v != null && v !== '' && Number.isFinite(n) && n >= lo && n <= hi ? n : null; }
function scCleanDay(r) {
  const o = { ck: [], u: 0 };
  if (!r || typeof r !== 'object' || Array.isArray(r)) return o;
  o.ck = (Array.isArray(r.ck) ? r.ck : []).filter((x, i, a) => SC_MAN.includes(x) && a.indexOf(x) === i);
  const u = Number(r.u); o.u = Number.isFinite(u) && u > 0 ? u : 0;
  if (typeof scCleanDay2 === 'function') scCleanDay2(r, o);   // v82d+
  return o;
}
function scClean(raw) {
  const b = scBlank();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return b;
  if (raw.days && typeof raw.days === 'object' && !Array.isArray(raw.days)) {
    Object.keys(raw.days).forEach(d => { if (DATE_RE.test(d) && d <= addDays(today(), 1)) { const x = scCleanDay(raw.days[d]); if (x.ck.length || x.u || scDayHas(x)) b.days[d] = x; } });
  }
  const p = raw.pref && typeof raw.pref === 'object' ? raw.pref : {};
  b.pref.skin = SC_SKIN.some(x => x[0] === p.skin) ? p.skin : '';
  b.pref.hid = (Array.isArray(p.hid) ? p.hid : []).filter((x, i, a) => SC_MAN.includes(x) && a.indexOf(x) === i);
  if (typeof scCleanPref2 === 'function') scCleanPref2(p, b.pref);   // v82b+
  const u = Number(raw.u); b.u = Number.isFinite(u) && u > 0 ? u : 0;
  return b;
}
function scDayHas(x) { return !!(x && (x.ck.length || (typeof scDayHas2 === 'function' && scDayHas2(x)))); }
STORES.sc = { key: SC_KEY, get: () => scdb }; dirty.sc = false;   // ikut ekspor JSON (kunci `selfcare`)
const scSave = () => { scdb.u = Date.now(); queueSave('sc'); };
const scDay = d => scdb.days[d] || { ck: [], u: 0 };
function scEdit(d, fn) { const x = scdb.days[d] || (scdb.days[d] = { ck: [], u: 0 }); fn(x); x.u = Date.now(); scSave(); }
function scMergeIn(raw, r, apply, eff) {   // impor: per tanggal, versi dengan u lebih besar menang
  r.scAdded = 0; r.scApplied = 0; r.scSame = 0;
  if (!raw) return;
  const ii = scClean(raw);
  Object.keys(ii.days).forEach(d => {
    const inc = ii.days[d], loc = scdb.days[d];
    if (!loc || inc.u > loc.u) { if (apply) { scdb.days[d] = inc; r.scApplied++; } if (eff !== false) r.scAdded++; } else r.scSame++;
  });
  if (raw.pref && ii.u > scdb.u) { if (apply) { scdb.pref = ii.pref; scdb.u = ii.u; r.scApplied++; } }
}
/* ---------- skor dan streak ---------- */
function scWaterT(d) { let w = 3; try { const x = tgBase(d).water; if (Number.isFinite(x) && x > 0) w = x; } catch (e) { /* bawaan 3 L */ } return w; }
function scJ(d) { return db[d] || null; }
function scSleepH(d) { const e = scJ(d); return e ? num(e.sleep) : null; }
function scWaterV(d) { const e = scJ(d); return e ? num(e.water) : null; }
function scFrac(id, d) {   // 0..1 untuk satu tugas pada tanggal d (null = belum ada data)
  const e = scJ(d);
  if (id === 'hy') { const w = scWaterV(d); return w == null ? null : Math.min(1, w / scWaterT(d)); }
  if (id === 'sl') { const h = scSleepH(d); return h == null ? null : (h > 9 ? 0.9 : Math.min(1, h / 7)); }
  if (id === 'jk') return !e || !e.junk ? null : (e.junk === 'bersih' ? 1 : 0);
  return scDay(d).ck.includes(id) ? 1 : 0;
}
function scDone(id, d) {
  if (id === 'hy') { const f = scFrac(id, d); return f != null && f >= 1; }
  if (id === 'sl') { const h = scSleepH(d); return h != null && h >= 7; }
  if (id === 'jk') return scFrac(id, d) === 1;
  return scDay(d).ck.includes(id);
}
function scScore(d) {
  const parts = SC_TASKS.map(t => { const f = scFrac(t.id, d), got = f == null ? 0 : f * t.w; return { id: t.id, t: t.t, w: t.w, f, got }; });
  const pts = parts.reduce((a, p) => a + p.got, 0), any = parts.some(p => p.f != null && (p.f > 0 || SC_TASKS.find(t => t.id === p.id).a));
  return { pts: Math.round(pts), pct: Math.max(0, Math.min(1, pts / 100)), parts, any: parts.some(p => p.f != null && (SC_MAN.includes(p.id) ? p.f > 0 : true)) };
}
function scStreak(id) {
  const t = today(); let d = t, n = 0;
  if (!scDone(id, d)) d = addDays(d, -1);
  while (n < 400 && scDone(id, d)) { n++; d = addDays(d, -1); }
  return n;
}
function scBand(sc) {
  if (!sc.any) return 'Belum ada catatan hari ini';
  const p = sc.pts; return p >= 85 ? 'Prima hari ini' : p >= 70 ? 'Bagus, pertahankan' : p >= 50 ? 'Cukup, masih bisa naik' : 'Mulai dari yang kecil';
}
function scRing(pct, num_, label) {
  const R = 52, C = 2 * Math.PI * R, off = C * (1 - Math.max(0, Math.min(1, pct)));
  return '<svg class="sc-ring" viewBox="0 0 120 120" role="img" aria-label="' + esc(label) + '"><circle class="bg" cx="60" cy="60" r="' + R + '"/><circle class="fg" cx="60" cy="60" r="' + R + '" stroke-dasharray="' + C.toFixed(2) + '" stroke-dashoffset="' + off.toFixed(2) + '" transform="rotate(-90 60 60)"/><text x="60" y="64" text-anchor="middle" class="n">' + num_ + '</text><text x="60" y="82" text-anchor="middle" class="u">dari 100</text></svg>';
}
const SC_CHK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
/* ---------- tab Hari ini ---------- */
function scHero(t) {
  const sc = scScore(t), lab = 'Skor glow hari ini ' + sc.pts + ' dari 100';
  const wv = scWaterV(t), sh = scSleepH(t);
  const days7 = [0, 1, 2, 3, 4, 5, 6].map(i => addDays(t, -i)), rec = days7.filter(d => scScore(d).any), av = rec.length ? Math.round(rec.reduce((a, d) => a + scScore(d).pts, 0) / rec.length) : null;
  return '<section class="sc-card sc-hero" aria-label="Skor glow"><div class="sc-hr">' + scRing(sc.pct, sc.pts, lab) + '<div class="sc-ht"><small>Glow hari ini</small><b>' + esc(scBand(sc)) + '</b>' +
    '<span>' + (wv == null ? 'Air putih belum dicatat' : fmt(wv, 2) + ' L air') + ' · ' + (sh == null ? 'tidur belum dicatat' : fmt(sh, 1) + ' jam tidur') + '</span>' +
    '<span>' + (av == null ? 'Rata-rata 7 hari: belum ada' : 'Rata-rata 7 hari: ' + av) + '</span></div></div></section>';
}
function scWaterCard(t) {
  const w = scWaterV(t), tg = scWaterT(t), f = w == null ? 0 : Math.min(1, w / tg), left = w == null ? tg : Math.max(0, tg - w);
  const btn = (v, l) => '<button class="sc-btn" data-q="scWater" data-v="' + v + '" data-fk="w' + v + '" aria-label="' + (v > 0 ? 'Tambah ' : 'Kurangi ') + Math.abs(v) + ' liter air">' + l + '</button>';
  return '<section class="sc-card"><h3>Hidrasi</h3><div class="sc-bar" role="progressbar" aria-valuemin="0" aria-valuemax="' + fmt(tg, 1) + '" aria-valuenow="' + (w == null ? 0 : fmt(w, 2)) + '" aria-label="Air putih hari ini"><i style="width:' + Math.round(f * 100) + '%"></i></div>' +
    '<p class="sc-sub"><b>' + (w == null ? '0' : fmt(w, 2)) + '</b> dari ' + fmt(tg, 1) + ' L' + (left > 0 ? ' · sisa ' + fmt(left, 2) + ' L' : ' · target tercapai') + '</p>' +
    '<div class="sc-row">' + btn(-0.25, '−0,25') + btn(0.25, '+0,25 L') + btn(0.5, '+0,5 L') + '</div><p class="sc-fine">Tersimpan ke isian air putih di Jurnal.</p></section>';
}
function scTaskRow(x, t) {
  const done = scDone(x.id, t), n = scStreak(x.id), sk = n ? '<em class="sc-sk" title="Beruntun">' + n + ' hari</em>' : '';
  if (x.a) return '<div class="sc-task auto' + (done ? ' on' : '') + '"><span class="sc-box" aria-hidden="true">' + SC_CHK + '</span><span class="t"><b>' + esc(x.t) + '</b><small>' + esc(x.s) + '</small></span>' + sk + '<span class="sc-tag">' + (done ? 'Tercapai' : 'Otomatis') + '</span></div>';
  return '<button class="sc-task' + (done ? ' on' : '') + '" role="checkbox" aria-checked="' + done + '" data-q="scTg" data-id="' + x.id + '" data-fk="tg-' + x.id + '"><span class="sc-box" aria-hidden="true">' + SC_CHK + '</span><span class="t"><b>' + esc(x.t) + '</b><small>' + esc(x.s) + '</small></span>' + sk + '</button>';
}
function scTasks(t) {
  const vis = SC_TASKS.filter(x => x.a || !scdb.pref.hid.includes(x.id)), got = vis.filter(x => scDone(x.id, t)).length;
  return '<section class="sc-card"><h3>Tugas hari ini</h3><p class="sc-sub">' + got + ' dari ' + vis.length + ' tercapai. Angka "hari" = beruntun berturut-turut.</p>' + vis.map(x => scTaskRow(x, t)).join('') + '</section>';
}
function scWeek(t) {
  const ds = [6, 5, 4, 3, 2, 1, 0].map(i => addDays(t, -i)), sc = ds.map(scScore);
  const bars = ds.map((d, i) => '<div class="sc-b' + (d === t ? ' now' : '') + '"><i style="height:' + (sc[i].any ? Math.max(6, Math.round(sc[i].pct * 100)) : 0) + '%" class="' + (!sc[i].any ? 'nil' : sc[i].pts >= 70 ? 'hi' : sc[i].pts >= 40 ? 'mid' : 'lo') + '"></i><span>' + HARI[pd(d).getDay()].slice(0, 1) + '</span><b>' + (sc[i].any ? sc[i].pts : '–') + '</b></div>').join('');
  const rec = sc.filter(x => x.any);
  return '<section class="sc-card"><h3>7 hari terakhir</h3><div class="sc-chart" role="img" aria-label="Skor glow tujuh hari terakhir: ' + sc.map((x, i) => HARI[pd(ds[i]).getDay()] + ' ' + (x.any ? x.pts : 'kosong')).join(', ') + '">' + bars + '</div><p class="sc-fine">' + (rec.length ? 'Rata-rata ' + Math.round(rec.reduce((a, x) => a + x.pts, 0) / rec.length) + ' dari ' + rec.length + ' hari tercatat.' : 'Belum ada hari tercatat.') + ' Hijau 70 ke atas, kuning 40 ke atas.</p></section>';
}
function scPulse() {
  const t = today();
  return scHero(t) + scWaterCard(t) + scTasks(t) + scWeek(t) +
    '<button class="sc-link" data-goto="today">Isi tidur, junkfood, dan catatan lain di Jurnal &rsaquo;</button>' +
    '<p class="sc-fine">Panduan umum untuk kebiasaan sehat, bukan pengganti saran dokter. Keluhan kulit atau kesehatan yang menetap perlu diperiksakan.</p>';
}
/* ---------- kerangka ---------- */
const SC_TABS = [['pulse', 'Hari ini'], ['gizi', 'Gizi'], ['vit', 'Vitamin'], ['glow', 'Glow-Up']];
const SC_PANEL = { pulse: scPulse }, SC_READY = { pulse: true };
let scTab = 'pulse';
function scRender() {
  const root = $('#scBody'); if (!root) return;
  const ae = document.activeElement, fk = ae && ae.dataset && root.contains(ae) ? ae.dataset.fk : null, keep = window.scrollY;
  if (!SC_READY[scTab] || !SC_PANEL[scTab]) scTab = 'pulse';
  const tabs = SC_TABS.filter(x => SC_READY[x[0]]);
  root.innerHTML = (tabs.length > 1 ? '<div class="sc-tabs" role="group" aria-label="Bagian Self Care">' + tabs.map(x => '<button class="sc-tab" data-q="scTab" data-v="' + x[0] + '" data-fk="tab-' + x[0] + '" aria-pressed="' + (scTab === x[0]) + '">' + esc(x[1]) + '</button>').join('') + '</div>' : '') + '<div id="scPanel">' + SC_PANEL[scTab]() + '</div>';
  if (fk) { const el = root.querySelector('[data-fk="' + fk + '"]'); if (el) { try { el.focus({ preventScroll: true }); } catch (e) { /* abaikan */ } } }
  void keep;
}
RENDER.selfcare = scRender;
QACT.scTab = b => { const v = b.dataset.v; if (!SC_READY[v]) return; scTab = v; scRender(); try { window.scrollTo(0, 0); } catch (e) { /* abaikan */ } };
QACT.scTg = b => {
  const id = b.dataset.id; if (!SC_MAN.includes(id)) return; const t = today();
  scEdit(t, x => { const i = x.ck.indexOf(id); if (i >= 0) x.ck.splice(i, 1); else x.ck.push(id); });
  scRender();
};
QACT.scWater = b => {
  const dv = Number(b.dataset.v); if (!Number.isFinite(dv) || Math.abs(dv) > 1) return;
  const t = today(), e = db[t] || (db[t] = blank()), w = num(e.water) || 0, nw = Math.max(0, Math.min(15, Math.round((w + dv) * 100) / 100));
  if (nw === w && w === 0 && e.water === '') { scRender(); return; }
  e.water = String(nw); e.updated = Date.now(); queueSave();
  try { derived(); if (cur === t) populate(); } catch (x) { /* abaikan */ }
  scRender();
};
{
  const baseShowSc = showView;
  showView = function (v) { if (v === 'selfcare' && curView !== 'selfcare') scTab = 'pulse'; return baseShowSc(v); };
}
window.DL = Object.freeze(Object.assign({}, window.DL, { b82a: Object.freeze({
  state: () => scdb, clean: scClean, key: SC_KEY, tasks: SC_TASKS, score: scScore, streak: scStreak, done: scDone, merge: scMergeIn, render: scRender, tab: () => scTab, waterT: scWaterT,
  t: Object.freeze({ set: (d, fn) => scEdit(d, fn), blank: scBlank, reset: () => { scdb = scBlank(); } })
}) }));
/* v82a-end */
/* v82b-begin */
/* ===== v82b: Self Care > tab GIZI: kalkulator kalori + makro, piring ideal, matriks makanan anti-inflamasi/kolagen, Clean Plate (wajib vs hindari). Membalik: patch82.py --reverse ===== */
// Isian kalkulator diambil dari profil + berat terbaru yang sudah ada (pfState, latestBw); perubahan di sini disimpan di pengaturan Self Care, TIDAK menimpa profil.
const SC_ACT = [
  ['1', 'Sangat ringan', 1.2, 'Duduk hampir seharian, jarang olahraga'],
  ['2', 'Ringan', 1.375, 'Olahraga ringan 1-3 hari per pekan'],
  ['3', 'Sedang', 1.55, 'Olahraga 3-5 hari per pekan'],
  ['4', 'Berat', 1.725, 'Olahraga berat 6-7 hari per pekan'],
  ['5', 'Sangat berat', 1.9, 'Latihan dua kali sehari atau kerja fisik berat']
];
const SC_GOAL = [   // adj = penyesuaian kalori terhadap maintenance, pk = protein g per kg berat badan
  ['defisit', 'Turun lemak', -0.2, 2.0, 'Defisit sekitar 20%'],
  ['ringan', 'Turun pelan', -0.1, 1.8, 'Defisit sekitar 10%'],
  ['jaga', 'Jaga berat', 0, 1.6, 'Sama dengan maintenance'],
  ['naik', 'Tambah massa', 0.1, 1.8, 'Surplus sekitar 10%']
];
const SC_CALC0 = () => ({ jk: '', age: '', h: '', kg: '', act: '3', goal: 'jaga' });
function scCalcClean(c) {
  const o = SC_CALC0(); if (!c || typeof c !== 'object') return o;
  o.jk = c.jk === 'L' || c.jk === 'P' ? c.jk : '';
  const a = scNumIn(c.age, 15, 90), h = scNumIn(c.h, 120, 230), k = scNumIn(c.kg, 30, 300);
  o.age = a == null ? '' : String(Math.round(a)); o.h = h == null ? '' : String(Math.round(h * 10) / 10); o.kg = k == null ? '' : String(Math.round(k * 10) / 10);
  o.act = SC_ACT.some(x => x[0] === String(c.act)) ? String(c.act) : '3';
  o.goal = SC_GOAL.some(x => x[0] === c.goal) ? c.goal : 'jaga';
  return o;
}
function scCleanPref2(p, out) { out.calc = scCalcClean(p.calc); }
const scCalcP = () => scdb.pref.calc || (scdb.pref.calc = SC_CALC0());
function scCalcVals() {   // nilai efektif: isian sendiri, kalau kosong ambil dari profil / berat terbaru
  const c = scCalcP(), v = { jk: c.jk, age: num(c.age), h: num(c.h), kg: num(c.kg), act: c.act, goal: c.goal, from: {} };
  let pf = null; try { pf = pfd(); } catch (e) { /* belum ada */ }
  if (!v.jk && pf && (pf.jk === 'L' || pf.jk === 'P')) { v.jk = pf.jk; v.from.jk = 1; }
  if (v.age == null && pf && num(pf.usia) != null) { v.age = num(pf.usia); v.from.age = 1; }
  if (v.h == null && pf && num(pf.tinggi) != null) { v.h = num(pf.tinggi); v.from.h = 1; }
  if (v.kg == null) { let bw = null; try { bw = latestBw(); } catch (e) { /* belum ada */ } if (bw && bw.v != null) { v.kg = bw.v; v.from.kg = 1; } }
  return v;
}
function scCalc(v) {
  const miss = [];
  if (v.jk !== 'L' && v.jk !== 'P') miss.push('jenis kelamin');
  if (v.age == null || v.age < 15 || v.age > 90) miss.push('usia 15-90');
  if (v.h == null || v.h < 120 || v.h > 230) miss.push('tinggi 120-230 cm');
  if (v.kg == null || v.kg < 30 || v.kg > 300) miss.push('berat 30-300 kg');
  if (miss.length) return { ok: false, miss };
  const bmr = 10 * v.kg + 6.25 * v.h - 5 * v.age + (v.jk === 'L' ? 5 : -161);
  const ac = SC_ACT.find(x => x[0] === v.act) || SC_ACT[2], gl = SC_GOAL.find(x => x[0] === v.goal) || SC_GOAL[2];
  const tdee = bmr * ac[2], target = Math.round(tdee * (1 + gl[2]));
  const pg = Math.round(gl[3] * v.kg), pk = pg * 4;
  let fk = Math.round(target * 0.25), fg = Math.round(fk / 9); const fmin = Math.round(0.6 * v.kg);
  if (fg < fmin) { fg = fmin; fk = fg * 9; }
  let ck = target - pk - fk, cg = Math.round(ck / 4); const low = ck < 0;
  if (cg < 0) { cg = 0; ck = 0; }
  const tot = pk + fk + ck || 1;
  return { ok: true, bmr: Math.round(bmr), tdee: Math.round(tdee), target, below: target < bmr, act: ac, goal: gl,
    P: { g: pg, k: pk, p: Math.round(pk / tot * 100) }, F: { g: fg, k: fk, p: Math.round(fk / tot * 100) }, C: { g: cg, k: ck, p: Math.round(ck / tot * 100) }, low };
}
function scChips(act, items, cur, lab) {
  return '<div class="sc-chips" role="group" aria-label="' + esc(lab) + '">' + items.map(i => '<button class="sc-chip" data-q="' + act + '" data-v="' + esc(i[0]) + '" data-fk="' + act + '-' + esc(i[0]) + '" aria-pressed="' + (String(cur) === String(i[0])) + '">' + esc(i[1]) + '</button>').join('') + '</div>';
}
function scCalcCard() {
  const v = scCalcVals(), r = scCalc(v), f = k => v.from[k] ? ' <em class="sc-from">dari profil</em>' : '';
  const inp = (k, lab, val, ph, mode) => '<label class="sc-fl"><span>' + lab + f(k) + '</span><input class="sc-in" data-sck="' + k + '" data-fk="in-' + k + '" type="text" inputmode="' + mode + '" autocomplete="off" placeholder="' + ph + '" value="' + (val == null ? '' : esc(String(val))) + '"></label>';
  let h = '<section class="sc-card"><h3>Kalkulator kalori dan makro</h3><p class="sc-sub">Perkiraan kebutuhan harian (rumus Mifflin-St Jeor). Isian awal diambil dari profil dan berat terbaru Anda.</p>' +
    scChips('scJk', [['L', 'Pria'], ['P', 'Wanita']], v.jk, 'Jenis kelamin') +
    '<div class="sc-grid3">' + inp('age', 'Usia', v.age, 'tahun', 'numeric') + inp('h', 'Tinggi (cm)', v.h, 'cm', 'decimal') + inp('kg', 'Berat (kg)', v.kg, 'kg', 'decimal') + '</div>' +
    '<p class="sc-lab">Aktivitas</p>' + scChips('scAct', SC_ACT.map(x => [x[0], x[1]]), v.act, 'Tingkat aktivitas') + '<p class="sc-fine" id="scActD">' + esc((SC_ACT.find(x => x[0] === v.act) || SC_ACT[2])[3]) + '</p>' +
    '<p class="sc-lab">Tujuan</p>' + scChips('scGoal', SC_GOAL.map(x => [x[0], x[1]]), v.goal, 'Tujuan') + '<p class="sc-fine">' + esc((SC_GOAL.find(x => x[0] === v.goal) || SC_GOAL[2])[4]) + '</p>';
  if (!r.ok) return h + '<div class="sc-res empty" role="status">Lengkapi dulu: ' + esc(r.miss.join(', ')) + '.</div></section>';
  const mac = (nm, o, cls) => '<div class="sc-mac ' + cls + '"><div class="sc-mh"><b>' + nm + '</b><span>' + o.g + ' g</span></div><div class="sc-mb" role="img" aria-label="' + nm + ' ' + o.p + ' persen kalori"><i style="width:' + Math.max(2, o.p) + '%"></i></div><small>' + o.p + '% · ' + o.k + ' kkal</small></div>';
  h += '<div class="sc-res" role="status"><div class="sc-big"><div><small>Maintenance</small><b>' + r.tdee + '</b><span>kkal per hari</span></div><div class="tg"><small>Target ' + esc(r.goal[1].toLowerCase()) + '</small><b>' + r.target + '</b><span>kkal per hari</span></div></div>' +
    mac('Protein', r.P, 'p') + mac('Lemak sehat', r.F, 'f') + mac('Karbohidrat kompleks', r.C, 'c') + '</div>';
  if (r.below) h += '<p class="sc-warn" role="alert">Target ini di bawah BMR (' + r.bmr + ' kkal). Defisit sedalam ini tidak disarankan tanpa pengawasan ahli gizi atau dokter; pilih tujuan yang lebih ringan.</p>';
  if (r.low) h += '<p class="sc-warn" role="alert">Kalori target terlalu kecil untuk protein dan lemak minimum, jadi karbohidrat dibulatkan ke 0 g. Pilih tujuan yang lebih ringan.</p>';
  return h + '<p class="sc-fine">BMR ' + r.bmr + ' kkal. Protein ' + r.goal[3] + ' g per kg berat; lemak sekitar 25% kalori (minimal 0,6 g per kg); sisanya karbohidrat. Ini perkiraan, galatnya bisa sekitar 10% per orang. Pantau berat 2-3 minggu lalu sesuaikan.</p></section>';
}
function scPlateCard() {
  const C = 2 * Math.PI * 40;
  const seg = (a, b, cls, t) => { const f = b - a; return '<circle class="' + cls + '" cx="60" cy="60" r="40" fill="none" stroke-width="34" stroke-dasharray="' + (C * f).toFixed(2) + ' ' + C.toFixed(2) + '" stroke-dashoffset="' + (-C * a).toFixed(2) + '" transform="rotate(-90 60 60)"><title>' + t + '</title></circle>'; };
  return '<section class="sc-card"><h3>Piring ideal</h3><p class="sc-sub">Patokan sederhana tiap kali makan besar.</p><div class="sc-plate"><svg viewBox="0 0 120 120" role="img" aria-label="Piring: setengah sayur dan buah, seperempat protein, seperempat karbohidrat kompleks">' +
    seg(0, 0.5, 'pv', 'Sayur dan buah 50%') + seg(0.5, 0.75, 'pp', 'Protein 25%') + seg(0.75, 1, 'pk', 'Karbohidrat kompleks 25%') + '</svg>' +
    '<ul><li><i class="pv"></i><span><b>½ sayur dan buah</b><small>Beragam warna: serat, vitamin C, antioksidan</small></span></li><li><i class="pp"></i><span><b>¼ protein</b><small>Ikan, telur, ayam, tahu, tempe</small></span></li><li><i class="pk"></i><span><b>¼ karbo kompleks</b><small>Nasi merah, oats, ubi, kentang rebus</small></span></li></ul></div>' +
    '<p class="sc-fine">Tambahkan satu ibu jari lemak sehat (alpukat, minyak zaitun, kacang). Minum air putih di sela makan.</p></section>';
}
const SC_FOODS = [   // t = nama, g = tag (kol kolagen/protein, inf anti-inflamasi, ant antioksidan, kul kulit), k = zat kunci, p = porsi, n = catatan
  { t: 'Ikan berlemak (salmon, tenggiri, kembung, lemuru)', g: ['inf', 'kul'], k: 'Omega-3 EPA/DHA', p: '2-3 kali sepekan, 100-150 g', n: 'Membantu menekan peradangan dan menjaga kelembapan kulit. Pilih dipanggang, dikukus, atau direbus.' },
  { t: 'Telur utuh', g: ['kol'], k: 'Protein lengkap, kolin, vitamin D', p: '1-3 butir per hari', n: 'Kuning telur memberi vitamin A, D, dan kolin; putihnya protein bermutu tinggi.' },
  { t: 'Dada ayam tanpa kulit', g: ['kol'], k: 'Protein tinggi (prolin, glisin)', p: '100-150 g per kali makan', n: 'Asam amino bahan baku kolagen dan pemulihan otot. Hindari digoreng berulang.' },
  { t: 'Tahu dan tempe', g: ['kol', 'inf'], k: 'Protein nabati, isoflavon', p: '100-150 g per hari', n: 'Tempe difermentasi sehingga lebih mudah dicerna. Pilih yang dikukus, dipanggang, atau ditumis ringan.' },
  { t: 'Kaldu tulang', g: ['kol'], k: 'Gelatin (glisin, prolin)', p: '1 mangkuk, beberapa kali sepekan', n: 'Sumber gelatin. Bukti manfaat langsungnya ke kulit masih terbatas; anggap pelengkap, bukan pengganti protein.' },
  { t: 'Jambu biji', g: ['ant', 'kul'], k: 'Vitamin C sangat tinggi', p: '1 buah sedang', n: 'Vitamin C diperlukan tubuh untuk membentuk kolagen. Seringkali lebih tinggi dari jeruk per buah.' },
  { t: 'Paprika merah', g: ['ant', 'kul'], k: 'Vitamin C, beta-karoten', p: '½-1 buah', n: 'Lebih kaya vitamin C bila dimakan mentah atau dimasak sebentar.' },
  { t: 'Jeruk dan jeruk nipis', g: ['ant'], k: 'Vitamin C, flavonoid', p: '1 buah atau perasan di air', n: 'Pilih buah utuh dibanding jus kemasan bergula.' },
  { t: 'Brokoli', g: ['inf', 'ant'], k: 'Sulforafan, vitamin C dan K', p: '1 mangkuk kecil', n: 'Kukus 3-5 menit agar zat bermanfaatnya tidak banyak hilang.' },
  { t: 'Bayam dan kangkung', g: ['ant'], k: 'Magnesium, folat, lutein', p: '1-2 genggam', n: 'Magnesium membantu relaksasi otot dan tidur lebih nyenyak.' },
  { t: 'Alpukat', g: ['inf', 'kul'], k: 'Lemak tak jenuh tunggal, vitamin E', p: '¼-½ buah', n: 'Membantu penyerapan vitamin larut lemak (A, D, E, K).' },
  { t: 'Almond dan kenari', g: ['inf', 'kul'], k: 'Vitamin E, lemak sehat (kenari: omega-3 ALA)', p: 'Segenggam kecil (±30 g)', n: 'Kalorinya padat; takar porsinya. Pilih yang tanpa garam dan tanpa gula.' },
  { t: 'Chia dan biji rami', g: ['inf'], k: 'Omega-3 ALA, serat', p: '1-2 sendok makan', n: 'Rendam dulu atau campur ke oats dan yogurt. Biji rami lebih baik digiling.' },
  { t: 'Ubi jalar', g: ['ant', 'kul'], k: 'Beta-karoten, karbohidrat kompleks', p: '1 buah sedang', n: 'Indeks glikemik lebih rendah bila direbus atau dikukus dibanding dipanggang.' },
  { t: 'Tomat masak', g: ['ant', 'kul'], k: 'Likopen', p: '1-2 buah atau saus tanpa gula', n: 'Likopen lebih mudah diserap saat dimasak dengan sedikit minyak. Bukan pengganti tabir surya.' },
  { t: 'Kunyit', g: ['inf'], k: 'Kurkumin', p: '½-1 sendok teh bubuk dalam masakan', n: 'Penyerapan naik bila bersama lada hitam dan lemak. Ragukan klaim "obat"; ini bumbu pendukung.' },
  { t: 'Jahe', g: ['inf'], k: 'Gingerol', p: '1-2 ruas jari dalam minuman atau masakan', n: 'Hangat dan menenangkan; baik sebagai pengganti minuman bergula.' },
  { t: 'Teh hijau tanpa gula', g: ['ant', 'inf'], k: 'Katekin (EGCG)', p: '1-3 cangkir, tidak mendekati jam tidur', n: 'Mengandung kafein; batasi sore dan malam. Hindari bersamaan dengan suplemen zat besi.' },
  { t: 'Pepaya', g: ['ant', 'kul'], k: 'Vitamin C dan A', p: '1 potong besar', n: 'Ringan di perut dan kaya serat.' },
  { t: 'Bawang putih', g: ['inf'], k: 'Senyawa sulfur (alisin)', p: '1-2 siung dalam masakan', n: 'Cincang dan diamkan 10 menit sebelum dimasak agar senyawanya terbentuk.' },
  { t: 'Buah beri (stroberi, blueberry)', g: ['ant'], k: 'Antosianin, vitamin C', p: '1 mangkuk kecil', n: 'Beku pun baik dan sering lebih murah.' },
  { t: 'Oats dan nasi merah', g: ['inf'], k: 'Serat, karbohidrat kompleks', p: '½-1 cangkir matang', n: 'Pelepasan gula lebih lambat sehingga lonjakan insulin lebih ringan.' },
  { t: 'Biji labu dan kacang mete', g: ['kul'], k: 'Zink', p: 'Segenggam kecil', n: 'Zink membantu penyembuhan luka dan pengaturan minyak kulit.' },
  { t: 'Yogurt tanpa gula', g: ['inf'], k: 'Probiotik, protein', p: '½-1 cangkir', n: 'Pilih yang plain; tambah buah sendiri.' }
];
const SC_FTAGS = [['all', 'Semua'], ['kol', 'Kolagen dan protein'], ['inf', 'Anti-inflamasi'], ['ant', 'Antioksidan'], ['kul', 'Kulit']];
let scFTag = 'all', scFQ = '';
const scNorm = s => String(s == null ? '' : s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
function scFoodList() {
  const q = scNorm(scFQ), tk = q ? q.split(' ') : [];
  return SC_FOODS.filter(x => (scFTag === 'all' || x.g.includes(scFTag)) && (!tk.length || tk.every(w => scNorm(x.t + ' ' + x.k + ' ' + x.n).includes(w))));
}
function scFoodRows() {
  const l = scFoodList();
  return l.length ? l.map(x => '<details class="sc-fd"><summary><span class="t">' + esc(x.t) + '</span><span class="c">' + esc(x.k) + '</span></summary><div class="sc-db"><p><b>Porsi.</b> ' + esc(x.p) + '</p><p>' + esc(x.n) + '</p><div class="sc-tg">' + x.g.map(g => '<i>' + esc((SC_FTAGS.find(z => z[0] === g) || [0, g])[1]) + '</i>').join('') + '</div></div></details>').join('') : '<p class="sc-empty">Tidak ada makanan yang cocok. Coba kata lain atau pilih "Semua".</p>';
}
function scMatrixCard() {
  return '<section class="sc-card"><h3>Matriks makanan</h3><p class="sc-sub">Makanan yang membantu regenerasi kulit dan sendi serta menekan peradangan. Ketuk untuk melihat porsi.</p>' +
    '<input class="sc-in sc-q" id="scFQ" data-fk="fq" type="search" inputmode="search" autocomplete="off" placeholder="Cari makanan atau zat, mis. vitamin C" aria-label="Cari makanan" value="' + esc(scFQ) + '">' +
    scChips('scFTag', SC_FTAGS, scFTag, 'Saring makanan') + '<p class="sc-fine" id="scFCnt" role="status">' + scFoodList().length + ' dari ' + SC_FOODS.length + ' makanan</p><div id="scFRows">' + scFoodRows() + '</div></section>';
}
const SC_PLATE = [   // dari blueprint: wajib dimakan vs wajib dihindari + alasan ilmiah
  { t: 'Protein', ok: 'Dada ayam, ikan berlemak (salmon/tenggiri), telur utuh, tahu/tempe, whey isolate.', no: 'Daging olahan tinggi pengawet (sosis, nugget pabrikan) dan daging tinggi lemak jenuh.', why: 'Protein menyediakan asam amino (prolin dan glisin) sebagai bahan baku utama pembentukan kolagen dan pemulihan otot.' },
  { t: 'Karbohidrat', ok: 'Nasi merah/hitam, oats, ubi jalar, kentang rebus, quinoa, biji-bijian utuh.', no: 'Gula rafinasi, tepung terigu putih, kue manis kemasan, minuman bersoda dan boba.', why: 'Mencegah lonjakan insulin drastis (glikemik tinggi) yang memicu peradangan kulit; glikasi merusak elastisitas kulit.' },
  { t: 'Lemak sehat', ok: 'Alpukat, minyak zaitun extra virgin, almond/kenari, chia.', no: 'Minyak goreng curah yang dipakai berulang (lemak trans) dan margarin padat.', why: 'Menjaga keseimbangan hormon, pelumasan sendi, dan penyerapan vitamin larut lemak (A, D, E, K).' },
  { t: 'Hidrasi', ok: 'Air putih, air infus lemon, teh hijau tanpa gula.', no: 'Minuman energi tinggi kafein dan gula, alkohol, jus kemasan dengan pemanis tambahan.', why: 'Mendukung kerja ginjal, menjaga turgor (kekenyalan) kulit, dan mencegah kelesuan metabolik.' }
];
let scPlOpen = 'Protein';
function scCleanCard() {
  return '<section class="sc-card"><h3>Clean Plate: makan ini, hindari itu</h3><p class="sc-sub">Ketuk kategori untuk melihat perbandingan dan alasannya.</p>' + SC_PLATE.map(x => {
    const on = scPlOpen === x.t;
    return '<div class="sc-cp' + (on ? ' on' : '') + '"><button class="sc-cph" data-q="scPl" data-v="' + esc(x.t) + '" data-fk="pl-' + esc(x.t) + '" aria-expanded="' + on + '"><b>' + esc(x.t) + '</b><span aria-hidden="true">' + (on ? '−' : '+') + '</span></button>' +
      (on ? '<div class="sc-cpb"><div class="ok"><small>Target optimal</small><p>' + esc(x.ok) + '</p></div><div class="no"><small>Zona merah</small><p>' + esc(x.no) + '</p></div><p class="why"><b>Alasan ilmiah.</b> ' + esc(x.why) + '</p></div>' : '') + '</div>';
  }).join('') + '</section>';
}
function scGizi() {
  return scCalcCard() + scPlateCard() + scMatrixCard() + scCleanCard() +
    '<button class="sc-link" data-goto="nutrition">Rencana menu mingguan dan daftar belanja &rsaquo;</button>' +
    '<p class="sc-fine">Panduan gizi umum, bukan pengganti ahli gizi atau dokter. Bila punya penyakit kronis, hamil, atau alergi makanan, konsultasikan dulu.</p>';
}
SC_PANEL.gizi = scGizi; SC_READY.gizi = true;
QACT.scJk = b => { scCalcP().jk = b.dataset.v === 'P' ? 'P' : 'L'; scSave(); scRender(); };
QACT.scAct = b => { if (SC_ACT.some(x => x[0] === b.dataset.v)) { scCalcP().act = b.dataset.v; scSave(); scRender(); } };
QACT.scGoal = b => { if (SC_GOAL.some(x => x[0] === b.dataset.v)) { scCalcP().goal = b.dataset.v; scSave(); scRender(); } };
QACT.scFTag = b => { if (SC_FTAGS.some(x => x[0] === b.dataset.v)) { scFTag = b.dataset.v; scRender(); } };
QACT.scPl = b => { scPlOpen = scPlOpen === b.dataset.v ? '' : b.dataset.v; scRender(); };
document.addEventListener('change', ev => {
  const el = ev.target, k = el && el.dataset && el.dataset.sck; if (!k || !['age', 'h', 'kg'].includes(k)) return;
  const raw = String(el.value).replace(',', '.').trim(), c = scCalcP();
  if (raw === '') c[k] = ''; else { const lim = { age: [15, 90], h: [120, 230], kg: [30, 300] }[k], n = scNumIn(raw, lim[0], lim[1]); if (n == null) { toast('Isi angka ' + lim[0] + ' sampai ' + lim[1]); scRender(); return; } c[k] = String(k === 'age' ? Math.round(n) : Math.round(n * 10) / 10); }
  scSave(); scRender();
});
document.addEventListener('input', ev => {
  const el = ev.target; if (!el || el.id !== 'scFQ') return;
  scFQ = el.value; const r = $('#scFRows'), c = $('#scFCnt'); if (r) r.innerHTML = scFoodRows(); if (c) c.textContent = scFoodList().length + ' dari ' + SC_FOODS.length + ' makanan';
});
window.DL = Object.freeze(Object.assign({}, window.DL, { b82b: Object.freeze({ calc: scCalc, vals: scCalcVals, foods: SC_FOODS, list: scFoodList, plate: SC_PLATE, clean: scCalcClean, act: SC_ACT, goal: SC_GOAL, setQ: q => { scFQ = q; }, setTag: t => { scFTag = t; } }) }));
/* v82b-end */
/* v82c-begin */
/* ===== v82c: Self Care > tab VITAMIN: jadwal vitamin hari ini (+ beruntun), perencana tumpukan (waktu serap + bentrok), cek gejala kekurangan, panduan mikronutrien. Membalik: patch82x.py c --reverse ===== */
// Data baru: days[d].sp = id suplemen yang sudah diminum hari itu; pref.stack = {id: waktu} tumpukan pilihan; pref.sym = id gejala yang dicentang.
// Semua ikut cadangan JSON, impor, hapus-semua lewat scClean (kunci `selfcare`). Tugas "Vitamin dan suplemen" di Dashboard otomatis tercentang bila semua tumpukan hari ini diminum.
const SC_SLOTS = [['pagi', 'Pagi', 'Setelah sarapan'], ['siang', 'Siang', 'Bersama makan siang'], ['mlm', 'Malam', 'Bersama makan malam'], ['tidur', 'Sebelum tidur', '30 menit sebelum tidur']];
const SC_SUPS = [   // slot = waktu bawaan; fat = larut lemak (sebaiknya bersama makan)
  { id: 'vc', t: 'Vitamin C', slot: 'pagi', q: 'Setelah makan', fat: 0, how: 'Pagi hari, setelah makan. Larut air, jadi kelebihannya dibuang lewat urin; dosis besar sebaiknya dibagi.', fn: 'Kofaktor utama sintesis kolagen, mencerahkan kulit, antioksidan penangkal radikal bebas.', src: 'Jambu biji, paprika merah, jeruk, brokoli.', note: 'Dosis di atas 1 g sekali minum bisa memicu mual atau diare. Batas atas aman dewasa 2.000 mg per hari.' },
  { id: 'd3k2', t: 'Vitamin D3 + K2', slot: 'siang', q: 'Dengan lemak sehat', fat: 1, how: 'Siang hari, bersama makanan yang mengandung lemak sehat (larut lemak).', fn: 'Memperkuat imunitas, kesehatan tulang, penyerapan kalsium, dan regulasi mood.', src: 'Paparan matahari pagi, kuning telur, ikan berlemak.', note: 'Vitamin K berinteraksi dengan obat pengencer darah (mis. warfarin): tanya dokter lebih dulu. Batas atas vitamin D dewasa 100 mcg (4.000 IU) per hari.' },
  { id: 'om3', t: 'Omega-3 (EPA/DHA)', slot: 'siang', q: 'Bersama makan', fat: 1, how: 'Bersama makan siang atau makan malam.', fn: 'Menjaga kelembapan alami kulit dari dalam, mengurangi peradangan sendi dan jerawat meradang.', src: 'Ikan salmon, lemuru, tenggiri, suplemen minyak ikan berkualitas.', note: 'Dosis tinggi (di atas sekitar 3 g EPA+DHA per hari) dapat memperlambat pembekuan darah. Bila memakai pengencer darah atau akan operasi, tanyakan dokter.' },
  { id: 'zn', t: 'Zink (Zinc picolinate)', slot: 'mlm', q: 'Jauh dari kalsium dan susu', fat: 0, how: 'Malam hari. Hindari bersamaan dengan kalsium atau susu agar penyerapan maksimal. Bila perut mual, minum bersama makanan kecil.', fn: 'Mempercepat penyembuhan luka dan jerawat, mengatur produksi sebum, sintesis protein.', src: 'Daging merah, biji labu, kacang mete, kerang.', note: 'Di atas 40 mg per hari dalam jangka panjang dapat menurunkan kadar tembaga tubuh.' },
  { id: 'mg', t: 'Magnesium (glisinat/malat)', slot: 'tidur', q: '30 menit sebelum tidur', fat: 0, how: '30 menit sebelum tidur malam. Bentuk glisinat atau malat umumnya lebih lembut di perut.', fn: 'Relaksasi otot, memperbaiki kualitas tidur dalam, meredakan stres kronis.', src: 'Bayam, cokelat hitam murni, alpukat, almond.', note: 'Dari suplemen, batas atas dewasa 350 mg per hari; berlebihan memicu diare. Penderita gangguan ginjal perlu bertanya ke dokter.' },
  { id: 'ca', t: 'Kalsium', slot: 'siang', q: 'Bersama makan, jauh dari zink', fat: 0, how: 'Bersama makan, dosis sekali minum tidak lebih dari sekitar 500 mg. Beri jarak minimal 2 jam dari zink dan zat besi.', fn: 'Menjaga tulang dan gigi, membantu kontraksi otot dan saraf.', src: 'Susu, yogurt, ikan teri, tahu, sayur hijau.', note: 'Utamakan dari makanan. Batas atas dewasa 2.500 mg per hari (2.000 mg setelah usia 50 tahun).' },
  { id: 'fe', t: 'Zat besi', slot: 'pagi', q: 'Dengan vitamin C, jauh dari teh dan kopi', fat: 0, how: 'Paling baik saat perut kosong atau bersama vitamin C; jauhkan dari teh, kopi, susu, dan kalsium. Bila perut tidak nyaman, minum bersama makanan.', fn: 'Pembentukan hemoglobin, energi, kesehatan rambut dan kuku.', src: 'Daging merah, hati ayam, kerang, bayam, tempe.', note: 'Minum HANYA bila terbukti kurang (hasil lab) atau dianjurkan dokter: kelebihan zat besi berbahaya. Batas atas dewasa 45 mg per hari.' }
];
const SC_SUP_IDS = SC_SUPS.map(x => x.id), SC_SLOT_IDS = SC_SLOTS.map(x => x[0]);
const SC_CONF = [['zn', 'ca', 'keduanya bersaing diserap'], ['zn', 'fe', 'keduanya bersaing diserap'], ['ca', 'fe', 'kalsium menghambat penyerapan zat besi']];
const SC_NUT = {   // zat yang bisa muncul di hasil cek gejala
  vc: { t: 'Vitamin C', src: 'Jambu biji, paprika merah, jeruk, brokoli, pepaya.', lab: '', n: '' },
  vd: { t: 'Vitamin D', src: 'Sinar matahari pagi, kuning telur, ikan berlemak (salmon, sarden).', lab: 'Kadar vitamin D (25-OH) dalam darah.', n: 'Banyak orang kurang vitamin D walau tinggal di negara tropis karena sedikit terkena matahari.' },
  om3: { t: 'Omega-3', src: 'Salmon, tenggiri, lemuru, kenari, chia.', lab: '', n: '' },
  zn: { t: 'Zink', src: 'Daging merah, kerang, biji labu, kacang mete, tahu dan tempe.', lab: 'Kadar zink serum, bila dokter menilai perlu.', n: '' },
  mg: { t: 'Magnesium', src: 'Bayam, cokelat hitam, alpukat, almond, kacang-kacangan.', lab: '', n: 'Kram dan susah tidur juga sering karena kurang cairan, kurang tidur, atau stres.' },
  fe: { t: 'Zat besi', src: 'Daging merah, hati ayam, kerang, bayam, tempe; makan bersama sumber vitamin C.', lab: 'Hemoglobin dan feritin (cadangan zat besi).', n: 'Jangan minum suplemen zat besi tanpa hasil lab atau saran dokter.' },
  b12: { t: 'Vitamin B12', src: 'Daging, ikan, telur, susu dan olahannya (sumber utama hewani).', lab: 'Kadar vitamin B12 dalam darah.', n: 'Lebih berisiko pada yang vegetarian ketat atau lansia.' },
  bio: { t: 'Biotin (B7)', src: 'Telur matang, kacang-kacangan, alpukat, ubi jalar, ikan.', lab: '', n: 'Kekurangan nyata jarang. Kuku rapuh lebih sering karena kulit kuku kering, sering terkena air dan deterjen, atau kurang protein dan zat besi.' },
  va: { t: 'Vitamin A', src: 'Wortel, ubi jalar, bayam, hati ayam, telur, pepaya.', lab: '', n: 'Jangan dosis berlebih, terutama saat hamil.' }
};
const SC_NUT_ORDER = Object.keys(SC_NUT);
const SC_SYM = [   // h = [zat, bobot 1-3]; dr = sebaiknya diperiksakan ke dokter
  { id: 'kuku', t: 'Kuku rapuh atau mudah patah', h: [['zn', 2], ['bio', 2], ['fe', 1]] },
  { id: 'kusam', t: 'Kulit kusam, tidak bercahaya', h: [['vc', 2], ['om3', 1], ['fe', 1]] },
  { id: 'gusi', t: 'Gusi mudah berdarah atau luka lambat sembuh', h: [['vc', 3], ['zn', 2]] },
  { id: 'jerawat', t: 'Jerawat meradang yang sulit sembuh', h: [['zn', 2], ['om3', 1], ['vd', 1]] },
  { id: 'kering', t: 'Kulit kering, kasar, sering gatal', h: [['om3', 2], ['va', 1]] },
  { id: 'rontok', t: 'Rambut rontok lebih banyak dari biasa', h: [['fe', 2], ['zn', 2], ['bio', 1], ['vd', 1]] },
  { id: 'lelah', t: 'Mudah lelah, pucat, jantung berdebar', h: [['fe', 3], ['b12', 2]], dr: 1 },
  { id: 'tidur', t: 'Sulit tidur nyenyak, gelisah', h: [['mg', 2]] },
  { id: 'kram', t: 'Otot kram atau berkedut', h: [['mg', 3]] },
  { id: 'sakit', t: 'Sering sakit (flu, batuk berulang)', h: [['vd', 2], ['zn', 2], ['vc', 1]] },
  { id: 'mood', t: 'Mood turun, kurang semangat', h: [['vd', 2], ['om3', 1], ['b12', 1], ['mg', 1]] },
  { id: 'tulang', t: 'Nyeri tulang atau otot terasa lemah', h: [['vd', 3], ['mg', 1]], dr: 1 },
  { id: 'sendi', t: 'Sendi kaku atau nyeri', h: [['om3', 2], ['vd', 1]] },
  { id: 'bibir', t: 'Bibir pecah, sudut mulut sobek', h: [['fe', 1], ['b12', 1], ['zn', 1]] },
  { id: 'semut', t: 'Kesemutan di tangan atau kaki', h: [['b12', 3], ['mg', 1]], dr: 1 },
  { id: 'mata', t: 'Mata kering atau perih', h: [['om3', 2], ['va', 2]] },
  { id: 'fokus', t: 'Sulit fokus, otak terasa berkabut', h: [['b12', 2], ['om3', 1], ['fe', 1], ['vd', 1]] }
];
const SC_SYM_IDS = SC_SYM.map(x => x.id);
/* ---------- data: bersih, tumpukan, hari ---------- */
const SC_DAYX = [];   // pembersih tambahan per hari (tahap lanjutan menambah di sini): { clean(r, o), has(x) }
function scCleanDay2(r, o) { SC_DAYX.forEach(h => h.clean(r, o)); }
function scDayHas2(x) { return SC_DAYX.some(h => h.has(x)); }
SC_DAYX.push({
  clean: (r, o) => { o.sp = (Array.isArray(r.sp) ? r.sp : []).filter((x, i, a) => SC_SUP_IDS.includes(x) && a.indexOf(x) === i); },
  has: x => !!(x.sp && x.sp.length)
});
{
  const baseP = scCleanPref2;
  scCleanPref2 = function (p, out) {
    baseP(p, out);
    out.stack = {};
    if (p.stack && typeof p.stack === 'object' && !Array.isArray(p.stack)) SC_SUPS.forEach(x => { const s = p.stack[x.id]; if (SC_SLOT_IDS.includes(s)) out.stack[x.id] = s; });
    out.sym = (Array.isArray(p.sym) ? p.sym : []).filter((x, i, a) => SC_SYM_IDS.includes(x) && a.indexOf(x) === i);
  };
}
const scStackMap = () => scdb.pref.stack || (scdb.pref.stack = {});
const scStackIds = () => SC_SUPS.filter(x => scStackMap()[x.id]).map(x => x.id);
const scSupSlot = id => scStackMap()[id] || (SC_SUPS.find(x => x.id === id) || {}).slot;
const scSymSel = () => scdb.pref.sym || (scdb.pref.sym = []);
const scSupName = id => (SC_SUPS.find(x => x.id === id) || { t: id }).t;
const scSlotName = s => (SC_SLOTS.find(x => x[0] === s) || [0, s])[1];
function scSupTaken(d) { const sp = scDay(d).sp || []; return scStackIds().filter(id => sp.includes(id)); }
function scSupAllDone(d) { const st = scStackIds(); return st.length > 0 && scSupTaken(d).length === st.length; }
function scSupStreak() {
  let d = today(), n = 0; if (!scSupAllDone(d)) d = addDays(d, -1);
  while (n < 400 && scSupAllDone(d)) { n++; d = addDays(d, -1); }
  return n;
}
function scSupFix(x) {   // selaraskan tugas Dashboard "supp" dengan tumpukan; true bila ada perubahan
  const st = scStackIds(); if (!st.length) return false;
  const sp = x.sp || [], all = st.every(i => sp.includes(i)), k = x.ck.indexOf('supp');
  if (all && k < 0) { x.ck.push('supp'); return true; }
  if (!all && k >= 0) { x.ck.splice(k, 1); return true; }
  return false;
}
function scSupCheck(map) {   // map = {id: waktu}; hasil: warn (bentrok / kurang pas), tip (cocok)
  const ids = SC_SUPS.filter(x => map[x.id]).map(x => x.id), warn = [], tip = [];
  const near = (a, b) => map[a] === map[b] || (['mlm', 'tidur'].includes(map[a]) && ['mlm', 'tidur'].includes(map[b]));
  SC_CONF.forEach(c => {
    if (ids.includes(c[0]) && ids.includes(c[1]) && near(c[0], c[1])) warn.push(scSupName(c[0]) + ' dan ' + scSupName(c[1]) + ' diminum berdekatan (' + scSlotName(map[c[0]]) + '): ' + c[2] + '. Beri jarak minimal 2 jam, mis. pindahkan salah satunya.');
  });
  SC_SUPS.forEach(x => { if (x.fat && map[x.id] === 'tidur') warn.push(x.t + ' larut lemak: lebih baik bersama makan, bukan menjelang tidur.'); });
  if (ids.includes('vc') && ids.includes('fe') && map.vc === map.fe) tip.push('Vitamin C dan zat besi di waktu yang sama: vitamin C membantu penyerapan zat besi.');
  if (ids.includes('d3k2') && ids.includes('ca') && map.d3k2 === map.ca) tip.push('Vitamin D membantu tubuh menyerap kalsium: pas diminum bersama.');
  if (ids.includes('mg') && map.mg === 'tidur') tip.push('Magnesium sebelum tidur adalah waktu yang disarankan untuk tidur lebih nyenyak.');
  return { warn, tip };
}
function scSymRes(sel) {   // petunjuk zat dari gejala yang dicentang, urut skor
  const acc = {};
  SC_SYM.filter(s => sel.includes(s.id)).forEach(s => s.h.forEach(h => { const a = acc[h[0]] || (acc[h[0]] = { id: h[0], score: 0, syms: [] }); a.score += h[1]; a.syms.push(s.t); }));
  return Object.keys(acc).map(k => acc[k]).sort((a, b) => b.score - a.score || SC_NUT_ORDER.indexOf(a.id) - SC_NUT_ORDER.indexOf(b.id))
    .map(x => Object.assign({}, x, { level: x.score >= 5 ? 'kuat' : x.score >= 3 ? 'sedang' : 'awal', n: SC_NUT[x.id] }));
}
/* ---------- tampilan ---------- */
function scSupRow(id, on) {
  const s = SC_SUPS.find(x => x.id === id);
  return '<button class="sc-task' + (on ? ' on' : '') + '" role="checkbox" aria-checked="' + on + '" data-q="scSupTake" data-id="' + id + '" data-fk="sp-' + id + '"><span class="sc-box" aria-hidden="true">' + SC_CHK + '</span><span class="t"><b>' + esc(s.t) + '</b><small>' + esc(s.q) + '</small></span></button>';
}
function scSupToday() {
  const t = today(), st = scStackIds();
  if (!st.length) return '<section class="sc-card"><h3>Jadwal vitamin hari ini</h3><div class="sc-res empty" role="status">Belum ada tumpukan. Pilih vitamin yang Anda minum di "Atur tumpukan" di bawah; jadwal waktu terbaiknya muncul di sini.</div></section>';
  const tk = scSupTaken(t), n = scSupStreak(), f = tk.length / st.length;
  const groups = SC_SLOTS.map(sl => { const items = st.filter(id => scSupSlot(id) === sl[0]); return items.length ? '<p class="sc-lab">' + esc(sl[1]) + ' · ' + esc(sl[2]) + '</p>' + items.map(id => scSupRow(id, tk.includes(id))).join('') : ''; }).join('');
  const ds = [6, 5, 4, 3, 2, 1, 0].map(i => addDays(t, -i)), fr = ds.map(d => scSupTaken(d).length / st.length);
  const bars = ds.map((d, i) => '<div class="sc-b' + (d === t ? ' now' : '') + '"><i style="height:' + (fr[i] > 0 ? Math.max(6, Math.round(fr[i] * 100)) : 0) + '%" class="' + (fr[i] >= 1 ? 'hi' : fr[i] >= 0.5 ? 'mid' : fr[i] > 0 ? 'lo' : 'nil') + '"></i><span>' + HARI[pd(d).getDay()].slice(0, 1) + '</span><b>' + (fr[i] > 0 ? scSupTaken(d).length + '/' + st.length : '–') + '</b></div>').join('');
  return '<section class="sc-card"><h3>Jadwal vitamin hari ini</h3><p class="sc-sub"><b>' + tk.length + ' dari ' + st.length + '</b> sudah diminum' + (n ? ' · beruntun ' + n + ' hari' : '') + '</p>' +
    '<div class="sc-bar" role="progressbar" aria-valuemin="0" aria-valuemax="' + st.length + '" aria-valuenow="' + tk.length + '" aria-label="Vitamin diminum hari ini"><i style="width:' + Math.round(f * 100) + '%"></i></div>' + groups +
    (tk.length < st.length ? '<div class="sc-row" style="margin-top:10px"><button class="sc-btn" data-q="scSupAll" data-fk="sp-all">Tandai semua sudah diminum</button></div>' : '<p class="sc-tipok">Semua vitamin hari ini sudah diminum. Tugas "Vitamin dan suplemen" di Hari ini ikut tercentang.</p>') +
    '<p class="sc-lab">7 hari terakhir</p><div class="sc-chart" role="img" aria-label="Vitamin diminum tujuh hari terakhir: ' + ds.map((d, i) => HARI[pd(d).getDay()] + ' ' + scSupTaken(d).length + ' dari ' + st.length).join(', ') + '">' + bars + '</div>' +
    '<p class="sc-fine">Dihitung terhadap tumpukan Anda saat ini. Hijau = semua diminum.</p></section>';
}
function scSupPlan() {
  const m = scStackMap(), ids = scStackIds(), chk = scSupCheck(m);
  const chips = '<div class="sc-chips" role="group" aria-label="Vitamin yang Anda minum">' + SC_SUPS.map(x => '<button class="sc-chip" data-q="scSupTog" data-v="' + x.id + '" data-fk="st-' + x.id + '" aria-pressed="' + !!m[x.id] + '">' + esc(x.t.replace(/ \(.*\)$/, '')) + '</button>').join('') + '</div>';
  const rows = ids.map(id => {
    const s = SC_SUPS.find(x => x.id === id);
    return '<div class="sc-sp"><b>' + esc(s.t) + '</b><small>' + esc(s.how) + '</small><div class="sc-chips" role="group" aria-label="Waktu minum ' + esc(s.t) + '">' +
      SC_SLOTS.map(sl => '<button class="sc-chip" data-q="scSupSlot" data-id="' + id + '" data-v="' + sl[0] + '" data-fk="sl-' + id + '-' + sl[0] + '" aria-pressed="' + (m[id] === sl[0]) + '">' + esc(sl[1]) + '</button>').join('') + '</div>' +
      (m[id] !== s.slot ? '<small>Waktu yang disarankan: ' + esc(scSlotName(s.slot)) + '.</small>' : '') + '</div>';
  }).join('');
  return '<section class="sc-card"><h3>Atur tumpukan vitamin</h3><p class="sc-sub">Pilih yang Anda minum. Waktu terbaik penyerapan terisi otomatis; ubah bila jadwal Anda berbeda.</p>' + chips +
    (ids.length ? rows : '<p class="sc-empty">Belum ada yang dipilih.</p>') +
    chk.warn.map(w => '<p class="sc-warn" role="alert">' + esc(w) + '</p>').join('') + chk.tip.map(w => '<p class="sc-tipok">' + esc(w) + '</p>').join('') +
    (ids.length && !chk.warn.length ? '<p class="sc-fine">Tidak ada bentrok penyerapan pada jadwal ini.</p>' : '') + '</section>';
}
function scSymCard() {
  const sel = scSymSel(), res = scSymRes(sel), dr = SC_SYM.filter(s => s.dr && sel.includes(s.id));
  const rows = SC_SYM.map(s => { const on = sel.includes(s.id); return '<button class="sc-task sym' + (on ? ' on' : '') + '" role="checkbox" aria-checked="' + on + '" data-q="scSym" data-id="' + s.id + '" data-fk="sy-' + s.id + '"><span class="sc-box" aria-hidden="true">' + SC_CHK + '</span><span class="t"><b>' + esc(s.t) + '</b></span></button>'; }).join('');
  let out;
  if (!sel.length) out = '<div class="sc-res empty" role="status">Pilih satu gejala atau lebih untuk melihat zat yang mungkin terkait.</div>';
  else out = '<div class="sc-res" role="status"><b>Petunjuk dari ' + sel.length + ' gejala</b>' + res.slice(0, 5).map(r => '<div class="sc-sr"><div class="sc-sh"><b>' + esc(r.n.t) + '</b><em class="sc-lv ' + r.level + '">Petunjuk ' + r.level + '</em></div><small>Dari gejala: ' + esc(r.syms.join('; ')) + '</small><p><b>Makanan:</b> ' + esc(r.n.src) + '</p>' +
    (r.n.lab ? '<p><b>Bisa dicek:</b> ' + esc(r.n.lab) + '</p>' : '') + (r.n.n ? '<p class="sc-fine">' + esc(r.n.n) + '</p>' : '') + '</div>').join('') + '</div>';
  const urgent = dr.length ? '<p class="sc-warn" role="alert">' + esc(dr.map(s => s.t).join('; ')) + ': sebaiknya diperiksakan ke dokter (mis. tes darah), jangan hanya menebak lewat suplemen.</p>' : '';
  const many = sel.length >= 4 ? '<p class="sc-warn" role="alert">Banyak gejala sekaligus (' + sel.length + '). Periksakan ke dokter untuk mencari penyebab yang tepat.</p>' : '';
  return '<section class="sc-card"><h3>Cek gejala kekurangan</h3><p class="sc-sub">Centang gejala yang Anda alami belakangan ini. Hasilnya hanya petunjuk awal, bukan diagnosis.</p>' + rows +
    (sel.length ? '<div class="sc-row" style="margin-top:10px"><button class="sc-btn" data-q="scSymClr" data-fk="sy-clr">Hapus semua pilihan</button></div>' : '') + out + urgent + many +
    '<p class="sc-fine">Gejala yang sama bisa juga karena kurang tidur, kurang minum, stres, atau kurang protein dan kalori. Mulailah dari makanan dan pola hidup; suplemen setelah hasil lab atau saran dokter. Bila gejala menetap lebih dari 2-4 minggu, periksa ke dokter.</p></section>';
}
let scVOpen = '';
function scSupGuide() {
  return '<section class="sc-card"><h3>Panduan mikronutrien</h3><p class="sc-sub">Fungsi, waktu minum, dan sumber alami. Ketuk untuk melihat detail.</p>' + SC_SUPS.map(s => {
    const on = scVOpen === s.id;
    return '<div class="sc-cp' + (on ? ' on' : '') + '"><button class="sc-cph" data-q="scVG" data-v="' + s.id + '" data-fk="vg-' + s.id + '" aria-expanded="' + on + '"><b>' + esc(s.t) + '</b><span aria-hidden="true">' + (on ? '−' : '+') + '</span></button>' +
      (on ? '<div class="sc-vgb"><p><b>Fungsi.</b> ' + esc(s.fn) + '</p><p><b>Waktu dan cara.</b> ' + esc(s.how) + '</p><p><b>Sumber alami.</b> ' + esc(s.src) + '</p><p class="why"><b>Perhatian.</b> ' + esc(s.note) + '</p></div>' : '') + '</div>';
  }).join('') + '</section>';
}
function scVit() {
  return scSupToday() + scSupPlan() + scSymCard() + scSupGuide() +
    '<p class="sc-fine">Panduan umum, bukan resep. Angka batas atas mengacu pada rujukan umum untuk orang dewasa sehat dan bisa berbeda untuk Anda. Bila hamil, menyusui, punya penyakit kronis, atau minum obat rutin, konsultasikan dulu dengan dokter atau apoteker.</p>';
}
SC_PANEL.vit = scVit; SC_READY.vit = true;
QACT.scSupTog = b => {
  const id = b.dataset.v; if (!SC_SUP_IDS.includes(id)) return;
  const m = scStackMap(), t = today();
  if (m[id]) delete m[id]; else m[id] = SC_SUPS.find(x => x.id === id).slot;
  const d = scDay(t), probe = { ck: d.ck.slice(), sp: (d.sp || []).slice() };
  if (scSupFix(probe)) scEdit(t, x => { scSupFix(x); }); else scSave();
  scRender();
};
QACT.scSupSlot = b => {
  const id = b.dataset.id, s = b.dataset.v, m = scStackMap();
  if (!SC_SUP_IDS.includes(id) || !m[id] || !SC_SLOT_IDS.includes(s)) return;
  m[id] = s; scSave(); scRender();
};
QACT.scSupTake = b => {
  const id = b.dataset.id; if (!SC_SUP_IDS.includes(id) || !scStackMap()[id]) return;
  scEdit(today(), x => { const sp = x.sp || (x.sp = []), i = sp.indexOf(id); if (i >= 0) sp.splice(i, 1); else sp.push(id); scSupFix(x); });
  scRender();
};
QACT.scSupAll = () => {
  scEdit(today(), x => { const sp = x.sp || (x.sp = []); scStackIds().forEach(id => { if (!sp.includes(id)) sp.push(id); }); scSupFix(x); });
  scRender();
};
QACT.scSym = b => {
  const id = b.dataset.id; if (!SC_SYM_IDS.includes(id)) return;
  const s = scSymSel(), i = s.indexOf(id); if (i >= 0) s.splice(i, 1); else s.push(id);
  scSave(); scRender();
};
QACT.scSymClr = () => { scdb.pref.sym = []; scSave(); scRender(); };
QACT.scVG = b => { if (SC_SUP_IDS.includes(b.dataset.v)) { scVOpen = scVOpen === b.dataset.v ? '' : b.dataset.v; scRender(); } };
window.DL = Object.freeze(Object.assign({}, window.DL, { b82c: Object.freeze({
  sups: SC_SUPS, slots: SC_SLOTS, nut: SC_NUT, sym: SC_SYM, check: scSupCheck, res: scSymRes, stack: scStackIds, taken: scSupTaken, streak: scSupStreak, allDone: scSupAllDone, fix: scSupFix,
  setOpen: id => { scVOpen = id; }
}) }));
/* v82c-end */
/* v82d-begin */
/* ===== v82d: Self Care > tab GLOW-UP: skincare AM/PM per jenis kulit + rotasi bahan aktif (dengan jeda iritasi), audit postur dan peregangan harian, kebersihan tidur (skor, suhu, kalkulator siklus), napas terpandu (box, 4-7-8, physiological sigh) + stres. Membalik: patch82x.py d --reverse ===== */
// Data baru (semua lewat scClean, jadi ikut cadangan JSON, impor gabung, hapus-semua):
//   days[tgl]: sk (langkah skincare dicentang), ir (kulit iritasi), st (peregangan), sh (kebiasaan tidur), rt (suhu kamar C), sq (kualitas bangun 1-5), sr (stres 1-5), bw (sesi napas selesai)
//   pref: skin (sudah ada), act (tingkat toleransi bahan aktif), erg (audit meja), wake (jam bangun), bt (teknik napas terakhir)
// Tugas Dashboard yang disinkronkan: skam, skpm (langkah wajib skincare), pt (semua peregangan), br (sesi napas selesai). 'scr' dan 'sn' dipakai bersama (satu sumber).
const SC_GSUBS = [['kulit', 'Kulit'], ['postur', 'Postur'], ['tidur', 'Tidur'], ['napas', 'Napas']];
const SC_GSUB_IDS = SC_GSUBS.map(x => x[0]);
const SC_SKS = [   // w = am | pm; req = wajib untuk menandai tugas Dashboard
  { id: 'am-cl', w: 'am', k: 'cl', t: 'Pembersih (cleanser)', req: 1 },
  { id: 'am-to', w: 'am', k: 'to', t: 'Toner atau essence', req: 0 },
  { id: 'am-se', w: 'am', k: 'se', t: 'Serum antioksidan atau hidrasi', req: 0 },
  { id: 'am-mo', w: 'am', k: 'mo', t: 'Pelembap', req: 1 },
  { id: 'am-sp', w: 'am', k: 'sp', t: 'Tabir surya SPF 30 atau lebih', req: 1 },
  { id: 'pm-cl', w: 'pm', k: 'cl', t: 'Pembersih (double cleanse bila perlu)', req: 1 },
  { id: 'pm-to', w: 'pm', k: 'to', t: 'Toner atau essence', req: 0 },
  { id: 'pm-ac', w: 'pm', k: 'ac', t: 'Perawatan aktif malam ini', req: 0 },
  { id: 'pm-mo', w: 'pm', k: 'mo', t: 'Pelembap', req: 1 }
];
const SC_SK_IDS = SC_SKS.map(x => x.id);
const SC_SKT = {   // saran per jenis kulit untuk tiap langkah (panduan umum)
  normal: { cl: 'Pembersih berbusa lembut atau gel dengan pH sekitar 5,5; pijat 30 detik, bilas air suam-suam kuku.', to: 'Toner atau essence hidrasi (gliserin, hyaluronic acid); tepuk dengan tangan, tidak perlu kapas.', se: 'Serum vitamin C (antioksidan, mencerahkan) atau niacinamide; mulai dari konsentrasi rendah.', mo: 'Lotion atau gel-krim ringan yang melembapkan tanpa lengket.', sp: 'SPF 30 atau lebih, PA+++, sekitar dua ruas jari untuk wajah dan leher.' },
  kering: { cl: 'Pembersih krim atau susu yang tidak berbusa banyak dan bebas sabun keras; pagi cukup bilas air atau pembersih sangat lembut.', to: 'Essence hidrasi (hyaluronic acid, panthenol, gliserin); hindari toner beralkohol.', se: 'Serum hyaluronic acid atau ceramide; vitamin C turunan lembut bila tidak perih.', mo: 'Krim kaya dengan ceramide, squalane, atau shea butter; oleskan saat kulit masih lembap.', sp: 'Tabir surya berformula krim atau pelembap, SPF 30 atau lebih, PA+++.' },
  berminyak: { cl: 'Pembersih gel atau foaming lembut; boleh yang mengandung salisilat ringan, tetapi jangan mencuci muka lebih dari 2 kali sehari.', to: 'Toner ringan (niacinamide, zinc PCA, teh hijau) tanpa alkohol keras.', se: 'Niacinamide 4-5% untuk membantu mengontrol minyak dan tampilan pori.', mo: 'Gel atau lotion ringan non-komedogenik. Kulit berminyak tetap butuh pelembap.', sp: 'Tabir surya gel, fluid, atau matte non-komedogenik, SPF 30 atau lebih, PA+++.' },
  kombinasi: { cl: 'Pembersih gel lembut yang tidak mengeringkan area pipi.', to: 'Toner hidrasi ringan; area T (dahi, hidung, dagu) bisa ditambah niacinamide.', se: 'Niacinamide 4-5% atau vitamin C ringan; sesuaikan area yang kering dan berminyak.', mo: 'Gel-krim ringan; lebih tipis di area T dan lebih tebal di pipi bila perlu.', sp: 'Tabir surya fluid ringan, SPF 30 atau lebih, PA+++.' },
  sensitif: { cl: 'Pembersih krim atau gel sangat lembut tanpa pewangi, tanpa alkohol, tanpa sabun; bilas air suam.', to: 'Essence menenangkan (centella, panthenol, beta-glucan) tanpa pewangi; boleh dilewati.', se: 'Serum menenangkan (centella, panthenol); tambah bahan baru satu per satu setelah uji tempel.', mo: 'Krim pemulih sawar kulit (ceramide, kolesterol, asam lemak) tanpa pewangi.', sp: 'Tabir surya mineral (zinc oxide atau titanium dioxide), SPF 30 atau lebih; uji tempel lebih dulu.' }
};
const SC_SKT_IDS = Object.keys(SC_SKT);
const SC_ACTS = {
  ret: { t: 'Retinoid', ex: 'retinol, retinal, adapalene 0,1% (tretinoin hanya dengan resep dokter)', d: 'Membantu pembaruan sel kulit, jerawat, dan tanda penuaan. Hanya dipakai malam hari.', how: 'Sebesar sebutir kacang polong untuk seluruh wajah, pada kulit yang sudah kering sepenuhnya, lalu pelembap. Bila kulit mudah perih, oleskan pelembap tipis dulu (metode sandwich). Hindari area sudut mata dan hidung yang tipis.' },
  aha: { t: 'AHA', ex: 'asam laktat, asam mandelat, asam glikolat', d: 'Mengelupas lapisan permukaan: kulit kusam dan tekstur kasar.', how: 'Mulai dari konsentrasi rendah (mis. asam laktat sekitar 5%), 1 malam per pekan, ikuti lama kontak di kemasan, lalu pelembap.' },
  bha: { t: 'BHA', ex: 'asam salisilat 0,5-2%', d: 'Larut dalam minyak dan masuk ke pori: komedo dan jerawat ringan.', how: 'Mulai dari 0,5-1%, 1 malam per pekan, tambah bertahap bila kulit tidak perih; lalu pelembap.' },
  rest: { t: 'Malam pemulihan', ex: 'pembersih lembut + pelembap sawar kulit', d: 'Tanpa bahan aktif. Hari istirahat adalah bagian dari rencana, bukan hari yang terlewat.', how: 'Bersihkan lembut, lalu pelembap dengan ceramide atau panthenol. Niacinamide boleh tetap dipakai.' }
};
const SC_ACT_IDS = Object.keys(SC_ACTS);
const SC_LEVELS = [['p', 'Pemula', 'Baru mulai, atau kulit mudah bereaksi'], ['t', 'Terbiasa', 'Sudah 2-3 bulan memakai bahan aktif tanpa iritasi'], ['b', 'Berpengalaman', 'Kulit toleran dan lama memakai retinoid']];
const SC_LV_IDS = SC_LEVELS.map(x => x[0]);
const SC_DAYN = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
const SC_DAYFULL = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
const SC_RULES = [
  'Tambah satu bahan aktif baru setiap 2 minggu, dan uji tempel dulu di rahang atau belakang telinga selama 24 jam.',
  'Retinoid dan asam (AHA atau BHA) tidak dipakai di malam yang sama; jadwal di atas sudah memisahkannya.',
  'Tabir surya wajib setiap pagi: retinoid dan asam membuat kulit lebih peka terhadap sinar matahari.',
  'Kulit perih, merah, atau mengelupas: tandai "Kulit iritasi hari ini". Bahan aktif dijeda 3 hari, cukup pembersih lembut dan pelembap pemulih sawar kulit.',
  'Hamil, menyusui, atau merencanakan kehamilan: jangan memakai retinoid; tanyakan dokter.',
  'Jerawat kistik, eksim, atau rosacea: periksakan ke dokter kulit, jangan hanya mengandalkan produk.'
];
const SC_STR = [
  { id: 'dagu', t: 'Dagu ditarik (chin tuck)', s: '10 kali, tahan 3 detik', d: 'Duduk tegak, tarik dagu lurus ke belakang seperti membuat dagu ganda, pandangan tetap lurus. Mengurangi kepala condong ke depan.' },
  { id: 'leher', t: 'Miringkan leher ke samping', s: '30 detik per sisi', d: 'Telinga mendekati bahu pelan-pelan, bahu seberang tetap turun. Jangan menarik kepala dengan tangan terlalu kuat.' },
  { id: 'bahu', t: 'Putar bahu', s: '10 kali ke belakang', d: 'Angkat bahu ke telinga, putar ke belakang dan turunkan; rasakan tulang belikat merapat.' },
  { id: 'dada', t: 'Buka dada di kusen pintu', s: '30 detik', d: 'Siku 90° di kusen pintu, melangkah pelan sampai dada terasa teregang. Napas biasa, jangan melengkungkan pinggang.' },
  { id: 'kucing', t: 'Kucing-sapi (cat-cow)', s: '10 kali pelan', d: 'Merangkak, lengkungkan punggung ke atas saat buang napas dan turunkan perut saat tarik napas.' },
  { id: 'pinggul', t: 'Regangan pangkal paha (hip flexor)', s: '30 detik per sisi', d: 'Posisi setengah berlutut, dorong pinggul ke depan dengan perut dikencangkan. Lawan kebiasaan duduk lama.' }
];
const SC_STR_IDS = SC_STR.map(x => x.id);
const SC_ERG = [
  { id: 'layar', t: 'Tepi atas layar sejajar mata', s: 'Jarak sekitar sepanjang lengan. Laptop: pakai penyangga dan keyboard terpisah.' },
  { id: 'punggung', t: 'Punggung bersandar, pinggang tertopang', s: 'Bantal kecil di lekuk pinggang; hindari membungkuk ke depan.' },
  { id: 'kaki', t: 'Kaki menapak lantai, lutut sekitar 90°', s: 'Pakai pijakan kaki bila kaki menggantung.' },
  { id: 'siku', t: 'Siku sekitar 90°, bahu rileks', s: 'Pergelangan tangan lurus saat mengetik, bahu tidak terangkat.' },
  { id: 'hp', t: 'Ponsel diangkat sejajar mata', s: 'Menunduk lama membebani leher; angkat ponsel atau istirahatkan tiap beberapa menit.' },
  { id: 'cahaya', t: 'Cahaya cukup, layar tanpa silau', s: 'Hindari lampu atau jendela tepat di belakang layar.' },
  { id: 'jeda', t: 'Berdiri dan bergerak tiap 30-45 menit', s: 'Pasang alarm; berjalan 2-3 menit sudah membantu.' },
  { id: 'mata', t: 'Aturan 20-20-20 untuk mata', s: 'Tiap 20 menit, lihat benda sekitar 6 meter selama 20 detik.' }
];
const SC_ERG_IDS = SC_ERG.map(x => x.id);
const SC_SHY = [
  { id: 'gelap', t: 'Kamar gelap dan tenang', s: 'Tutup tirai, matikan lampu kecil, pakai penutup mata bila perlu' },
  { id: 'kafein', t: 'Tanpa kafein 8 jam sebelum tidur', s: 'Kopi, teh pekat, minuman energi (mis. setelah pukul 14.00)' },
  { id: 'jadwal', t: 'Jam tidur dan bangun konsisten', s: 'Selisih tidak lebih dari sekitar 1 jam' },
  { id: 'makan', t: 'Tanpa makan berat 2-3 jam sebelum tidur', s: 'Camilan ringan boleh' }
];
const SC_SHY_IDS = SC_SHY.map(x => x.id);
const SC_BR = {   // ph = [label, detik, kelas, skala awal, skala akhir]; cy = jumlah putaran satu sesi
  box: { t: 'Box breathing', sub: '4-4-4-4', cy: 5, d: 'Menenangkan dan menstabilkan fokus. Cocok sebelum rapat atau saat tegang.', ph: [['Tarik napas', 4, 'in', 0.45, 1], ['Tahan', 4, 'hold', 1, 1], ['Buang napas', 4, 'out', 1, 0.45], ['Tahan', 4, 'hold', 0.45, 0.45]] },
  b478: { t: '4-7-8', sub: 'Tarik 4, tahan 7, buang 8', cy: 4, d: 'Buang napas yang panjang membantu tubuh rileks; cocok menjelang tidur. Bila pusing, kembali bernapas biasa.', ph: [['Tarik napas lewat hidung', 4, 'in', 0.45, 1], ['Tahan', 7, 'hold', 1, 1], ['Buang napas lewat mulut', 8, 'out', 1, 0.45]] },
  sigh: { t: 'Physiological sigh', sub: 'Dua tarikan, satu buangan panjang', cy: 6, d: 'Dua kali tarik napas lewat hidung (yang kedua pendek), lalu buang panjang lewat mulut. Cepat meredakan tegang.', ph: [['Tarik napas dalam lewat hidung', 2, 'in', 0.45, 0.85], ['Tarik sedikit lagi', 1, 'in', 0.85, 1], ['Buang napas panjang lewat mulut', 6, 'out', 1, 0.45]] }
};
const SC_BR_IDS = Object.keys(SC_BR);
/* ---------- data: bersih ---------- */
SC_DAYX.push({
  clean: (r, o) => {
    const pick = (a, ids) => (Array.isArray(a) ? a : []).filter((x, i, z) => ids.includes(x) && z.indexOf(x) === i);
    o.sk = pick(r.sk, SC_SK_IDS); o.st = pick(r.st, SC_STR_IDS); o.sh = pick(r.sh, SC_SHY_IDS);
    o.ir = r.ir === 1 || r.ir === true ? 1 : 0;
    o.rt = scNumIn(r.rt, 10, 40); if (o.rt != null) o.rt = Math.round(o.rt * 10) / 10;
    const q = Math.round(Number(r.sq)), s = Math.round(Number(r.sr)), b = Math.round(Number(r.bw));
    o.sq = q >= 1 && q <= 5 ? q : 0; o.sr = s >= 1 && s <= 5 ? s : 0; o.bw = b >= 1 && b <= 99 ? b : 0;
  },
  has: x => !!((x.sk && x.sk.length) || (x.st && x.st.length) || (x.sh && x.sh.length) || x.ir || x.rt != null || x.sq || x.sr || x.bw)
});
{
  const baseP2 = scCleanPref2;
  scCleanPref2 = function (p, out) {
    baseP2(p, out);
    out.act = SC_LV_IDS.includes(p.act) ? p.act : 'p';
    out.erg = (Array.isArray(p.erg) ? p.erg : []).filter((x, i, a) => SC_ERG_IDS.includes(x) && a.indexOf(x) === i);
    out.wake = typeof p.wake === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(p.wake) ? p.wake : '';
    out.bt = SC_BR_IDS.includes(p.bt) ? p.bt : 'box';
  };
}
const scLevel = () => (SC_LV_IDS.includes(scdb.pref.act) ? scdb.pref.act : 'p');
const scErgSel = () => scdb.pref.erg || (scdb.pref.erg = []);
const scBtech = () => (SC_BR_IDS.includes(scdb.pref.bt) ? scdb.pref.bt : 'box');
const scDayList = (d, k) => scDay(d)[k] || [];
const scWdx = d => (pd(d).getDay() + 6) % 7;   // 0 = Senin
/* ---------- logika murni ---------- */
function scExfT(skin, i) { return ({ berminyak: ['bha', 'bha'], kombinasi: ['bha', 'aha'], kering: ['aha', 'aha'] }[skin] || ['aha', 'bha'])[i]; }
function scRotation(level, skin) {   // 7 malam, indeks 0 = Senin; isi: ret | aha | bha | rest
  const sk = SC_SKT_IDS.includes(skin) ? skin : 'normal', lv = SC_LV_IDS.includes(level) ? level : 'p', r = ['rest', 'rest', 'rest', 'rest', 'rest', 'rest', 'rest'];
  if (sk === 'sensitif') { r[1] = 'ret'; r[5] = 'ret'; return r; }   // sensitif: retinoid 2 malam, tanpa asam
  if (lv === 'p') { r[1] = 'ret'; r[4] = 'ret'; r[6] = scExfT(sk, 0); }
  else if (lv === 't') { r[0] = 'ret'; r[2] = 'ret'; r[4] = 'ret'; r[5] = scExfT(sk, 0); }
  else { r[0] = 'ret'; r[2] = 'ret'; r[4] = 'ret'; r[1] = scExfT(sk, 0); r[5] = scExfT(sk, 1); }
  return r;
}
function scIrrLast(d) { for (let i = 0; i < 3; i++) { const e = addDays(d, -i); if (scDay(e).ir) return e; } return null; }
function scTonight(d) {   // {id, paused, resume}: jeda 3 hari (hari iritasi + 2 hari sesudahnya)
  const li = scIrrLast(d);
  if (li) return { id: 'rest', paused: true, resume: addDays(li, 3) };
  return { id: scRotation(scLevel(), scdb.pref.skin)[scWdx(d)], paused: false, resume: null };
}
function scSkAll(x, w) { const sk = x.sk || []; return SC_SKS.filter(s => s.w === w && s.req).every(s => sk.includes(s.id)); }
function scStAll(x) { const st = x.st || []; return SC_STR_IDS.every(i => st.includes(i)); }
function scSyncTask(x, tid, before, after) {   // true bila ada perubahan: lengkap -> centang; lengkap lalu tidak lengkap -> cabut
  const k = x.ck.indexOf(tid);
  if (after && k < 0) { x.ck.push(tid); return true; }
  if (before && !after && k >= 0) { x.ck.splice(k, 1); return true; }
  return false;
}
function scSleepScore(d) {   // 50 poin durasi (Jurnal) + 50 poin dari 7 kebiasaan
  const h = scSleepH(d), x = scDay(d), n = (x.sh || []).length + (scDone('scr', d) ? 1 : 0) + (scDone('sn', d) ? 1 : 0) + (x.rt != null && x.rt >= 18 && x.rt <= 24 ? 1 : 0);
  const dur = h == null ? 0 : (h >= 7 && h <= 9 ? 50 : h > 9 ? 45 : Math.round(50 * h / 7)), hyg = Math.round(50 * n / 7);
  return { pts: dur + hyg, dur, hyg, n, of: 7, h, any: h != null || n > 0 };
}
function scBedTimes(wake) {   // jam tidur supaya bangun di akhir siklus 90 menit (+15 menit untuk terlelap)
  const m = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(wake || ''); if (!m) return [];
  const w = Number(m[1]) * 60 + Number(m[2]), p2 = n => String(n).padStart(2, '0');
  return [6, 5, 4].map(c => { const b = (((w - (c * 90 + 15)) % 1440) + 1440) % 1440; return { cycles: c, hours: c * 1.5, bed: p2(Math.floor(b / 60)) + ':' + p2(b % 60) }; });
}
function scBrTotal(id) { const b = SC_BR[id]; return b.ph.reduce((a, p) => a + p[1], 0) * b.cy; }
function scBrAt(id, sec) {   // keadaan napas pada detik ke-sec sejak mulai
  if (!SC_BR_IDS.includes(id)) return null;
  const b = SC_BR[id], cyc = b.ph.reduce((a, p) => a + p[1], 0), total = cyc * b.cy;
  if (sec >= total) return { done: true, total, cycle: b.cy, label: 'Selesai', remain: 0, scale: 0.45, phase: -1 };
  const s = Math.max(0, sec), ci = Math.floor(s / cyc); let r = s - ci * cyc, i = 0;
  while (r >= b.ph[i][1]) { r -= b.ph[i][1]; i++; }
  const p = b.ph[i], f = r / p[1];
  return { done: false, total, cycle: ci + 1, label: p[0], remain: Math.ceil(p[1] - r), scale: p[3] + (p[4] - p[3]) * f, phase: i, kind: p[2] };
}
function scSkinTxt(skin, k) { return (SC_SKT[SC_SKT_IDS.includes(skin) ? skin : 'normal'] || {})[k] || ''; }
/* ---------- tampilan: umum ---------- */
function scGRow(q, id, on, title, sub, fk, extra) {
  return '<button class="sc-task' + (on ? ' on' : '') + '" role="checkbox" aria-checked="' + on + '" data-q="' + q + '" data-id="' + id + '" data-fk="' + fk + '"><span class="sc-box" aria-hidden="true">' + SC_CHK + '</span><span class="t"><b>' + esc(title) + '</b><small>' + esc(sub) + '</small></span>' + (extra || '') + '</button>';
}
function scMini(ds, valFn, clsFn, lab) {   // grafik 7 hari generik (valFn -> 0..1 atau null)
  const bars = ds.map(d => { const v = valFn(d); return '<div class="sc-b' + (d === today() ? ' now' : '') + '"><i style="height:' + (v == null ? 0 : Math.max(6, Math.round(v * 100))) + '%" class="' + (v == null ? 'nil' : clsFn(v)) + '"></i><span>' + HARI[pd(d).getDay()].slice(0, 1) + '</span><b>' + (v == null ? '–' : Math.round(v * 100)) + '</b></div>'; }).join('');
  return '<div class="sc-chart" role="img" aria-label="' + esc(lab) + ': ' + ds.map(d => HARI[pd(d).getDay()] + ' ' + (valFn(d) == null ? 'kosong' : Math.round(valFn(d) * 100))).join(', ') + '">' + bars + '</div>';
}
const scDays7 = () => [6, 5, 4, 3, 2, 1, 0].map(i => addDays(today(), -i));
const scClsHi = v => (v >= 0.7 ? 'hi' : v >= 0.4 ? 'mid' : 'lo');
/* ---------- sub-tab Kulit ---------- */
let scGSub = 'kulit', scGWhen = 'am';
function scSkinPick() {
  const sk = scdb.pref.skin;
  return '<section class="sc-card"><h3>Jenis kulit</h3><p class="sc-sub">Pilih yang paling sesuai; saran produk di rutinitas mengikuti pilihan ini.</p><div class="sc-chips" role="group" aria-label="Jenis kulit">' +
    SC_SKIN.filter(x => x[0]).map(x => '<button class="sc-chip" data-q="scSkin" data-v="' + x[0] + '" data-fk="sk-' + x[0] + '" aria-pressed="' + (sk === x[0]) + '">' + esc(x[1]) + '</button>').join('') + '</div>' +
    (sk ? '' : '<p class="sc-fine">Belum dipilih: saran di bawah memakai kulit normal. Tidak yakin? Kulit sensitif bila mudah perih atau merah; berminyak bila mengilap dalam 2-3 jam setelah cuci muka; kering bila terasa tertarik.</p>') + '</section>';
}
function scSkinRoutine() {
  const t = today(), w = scGWhen === 'pm' ? 'pm' : 'am', steps = SC_SKS.filter(s => s.w === w), x = scDay(t), sk = x.sk || [], tn = scTonight(t);
  const rq = steps.filter(s => s.req), got = rq.filter(s => sk.includes(s.id)).length, tid = w === 'am' ? 'skam' : 'skpm', n = scStreak(tid);
  const rows = steps.map(s => {
    let sub = scSkinTxt(scdb.pref.skin, s.k);
    if (s.k === 'cl' && w === 'pm') sub = 'Malam: bila memakai tabir surya tebal atau makeup, bersihkan dulu dengan balm atau minyak pembersih sekitar 1 menit, lalu ' + sub.charAt(0).toLowerCase() + sub.slice(1);
    if (s.k === 'mo' && w === 'pm') sub += ' Malam boleh memakai versi yang lebih kaya.';
    if (s.k === 'ac') { const a = SC_ACTS[tn.id]; sub = tn.paused ? 'Kulit sedang dijeda dari bahan aktif: cukup pembersih lembut dan pelembap pemulih sawar kulit.' : tn.id === 'rest' ? 'Malam ini tanpa bahan aktif: lewati langkah ini atau pakai serum menenangkan.' : a.t + ' (' + a.ex + '). ' + a.how; }
    return scGRow('scSkTake', s.id, sk.includes(s.id), s.t, sub, 'sk-' + s.id, '<span class="sc-tag">' + (s.req ? 'Wajib' : 'Opsional') + '</span>');
  }).join('');
  return '<section class="sc-card"><h3>Rutinitas hari ini</h3><div class="sc-chips" role="group" aria-label="Waktu rutinitas"><button class="sc-chip" data-q="scGWhen" data-v="am" data-fk="gw-am" aria-pressed="' + (w === 'am') + '">Pagi</button><button class="sc-chip" data-q="scGWhen" data-v="pm" data-fk="gw-pm" aria-pressed="' + (w === 'pm') + '">Malam</button></div>' +
    '<p class="sc-sub"><b>' + got + ' dari ' + rq.length + '</b> langkah wajib selesai' + (n ? ' · beruntun ' + n + ' hari' : '') + '</p>' + rows +
    (got === rq.length ? '<p class="sc-tipok">Langkah wajib ' + (w === 'am' ? 'pagi' : 'malam') + ' selesai. Tugas "Skincare ' + (w === 'am' ? 'pagi' : 'malam') + '" di Hari ini ikut tercentang.</p>' : '') +
    '<p class="sc-fine">Urutan dari paling encer ke paling kental: pembersih, toner, serum, pelembap, lalu tabir surya (pagi). Tunggu sekitar 1 menit antar produk bila kulit mudah perih.</p></section>';
}
function scSkinRot() {
  const t = today(), lv = scLevel(), rot = scRotation(lv, scdb.pref.skin), tn = scTonight(t), a = SC_ACTS[tn.id], ix = scWdx(t), ir = !!scDay(t).ir;
  const short = { ret: 'RET', aha: 'AHA', bha: 'BHA', rest: '–' };
  const grid = '<div class="sc-rot" role="list" aria-label="Rotasi bahan aktif satu pekan">' + rot.map((k, i) => '<div class="sc-rd ' + k + (i === ix ? ' now' : '') + '" role="listitem" aria-label="' + SC_DAYFULL[i] + ': ' + esc(SC_ACTS[k].t) + (i === ix ? ' (hari ini)' : '') + '"><span>' + SC_DAYN[i] + '</span><b>' + short[k] + '</b></div>').join('') + '</div>';
  const info = scdb.pref.skin === 'sensitif' ? '<p class="sc-warn" role="note">Kulit sensitif: jadwal dibatasi retinoid 2 malam per pekan tanpa asam (AHA atau BHA), apa pun tingkat Anda. Mulai dengan konsentrasi paling rendah.</p>' : '';
  let now;
  if (tn.paused) { const r = tn.resume; now = '<div class="sc-res" role="status"><b>Malam ini: ' + esc(a.t) + '</b><p>Kulit sedang dijeda dari bahan aktif karena Anda menandai iritasi. Dilanjutkan lagi mulai ' + HARI[pd(r).getDay()] + ' tanggal ' + pd(r).getDate() + '. Cukup pembersih lembut dan pelembap pemulih sawar kulit.</p></div>'; }
  else now = '<div class="sc-res" role="status"><b>Malam ini: ' + esc(a.t) + '</b><p>' + esc(a.d) + '</p><p class="sc-fine">Contoh: ' + esc(a.ex) + '. ' + esc(a.how) + '</p></div>';
  return '<section class="sc-card"><h3>Rotasi bahan aktif</h3><p class="sc-sub">Naikkan bertahap sesuai toleransi kulit. Pilih tingkat Anda:</p><div class="sc-chips" role="group" aria-label="Tingkat toleransi">' +
    SC_LEVELS.map(x => '<button class="sc-chip" data-q="scLevel" data-v="' + x[0] + '" data-fk="lv-' + x[0] + '" aria-pressed="' + (lv === x[0]) + '">' + esc(x[1]) + '</button>').join('') + '</div><p class="sc-fine">' + esc(SC_LEVELS.find(x => x[0] === lv)[2]) + '. Satu pekan, Senin sampai Minggu (RET retinoid, AHA/BHA asam, – pemulihan):</p>' + grid + info + now +
    '<div class="sc-row" style="margin-top:10px"><button class="sc-btn' + (ir ? ' on' : '') + '" data-q="scIrr" data-fk="irr" aria-pressed="' + ir + '">' + (ir ? 'Iritasi ditandai (ketuk untuk batal)' : 'Kulit iritasi hari ini') + '</button></div>' +
    '<p class="sc-lab">Niacinamide</p><p class="sc-fine" style="margin-top:4px">Niacinamide 4-5% cocok dipakai tiap hari, pagi atau malam, bersama bahan lain: membantu sawar kulit, minyak berlebih, dan tampilan pori.</p>' +
    '<p class="sc-lab">Aturan aman</p><ul class="sc-ul">' + SC_RULES.map(r => '<li>' + esc(r) + '</li>').join('') + '</ul></section>';
}
function scSkinAll() { return scSkinPick() + scSkinRoutine() + scSkinRot(); }
/* ---------- sub-tab Postur ---------- */
function scPostAll() {
  const t = today(), er = scErgSel(), st = scDayList(t, 'st'), n = scStreak('pt'), score = er.length;
  const ergRows = SC_ERG.map(x => scGRow('scErg', x.id, er.includes(x.id), x.t, x.s, 'eg-' + x.id)).join('');
  const strRows = SC_STR.map(x => scGRow('scStTake', x.id, st.includes(x.id), x.t + ' · ' + x.s, x.d, 'st-' + x.id)).join('');
  return '<section class="sc-card"><h3>Audit meja dan postur</h3><p class="sc-sub"><b>' + score + ' dari ' + SC_ERG.length + '</b> sudah sesuai' + (score === SC_ERG.length ? ' · meja kerja Anda sudah ergonomis' : '') + '</p>' +
    '<div class="sc-bar" role="progressbar" aria-valuemin="0" aria-valuemax="' + SC_ERG.length + '" aria-valuenow="' + score + '" aria-label="Skor ergonomi"><i style="width:' + Math.round(100 * score / SC_ERG.length) + '%"></i></div>' + ergRows +
    '<p class="sc-fine">Centang yang sudah sesuai; audit disimpan, ulangi bila pindah meja atau pekerjaan. Yang belum dicentang adalah bahan perbaikan berikutnya.</p></section>' +
    '<section class="sc-card"><h3>Peregangan harian</h3><p class="sc-sub"><b>' + st.length + ' dari ' + SC_STR.length + '</b> selesai hari ini' + (n ? ' · beruntun ' + n + ' hari' : '') + '</p>' + strRows +
    (st.length === SC_STR.length ? '<p class="sc-tipok">Semua peregangan selesai. Tugas "Peregangan postur" di Hari ini ikut tercentang.</p>' : '') +
    '<p class="sc-fine">Gerakan pelan, tanpa menghentak, sampai terasa teregang (bukan nyeri). Berhenti bila ada nyeri tajam, kesemutan, atau mati rasa, dan periksakan ke dokter bila menetap.</p></section>';
}
/* ---------- sub-tab Tidur ---------- */
function scSleepAll() {
  const t = today(), x = scDay(t), sc = scSleepScore(t), h = scSleepH(t), sh = x.sh || [], wake = scdb.pref.wake || '06:00', bt = scBedTimes(wake);
  const hy = SC_SHY.map(i => scGRow('scShTake', i.id, sh.includes(i.id), i.t, i.s, 'sh-' + i.id)).join('') + scTaskRow(SC_TASKS.find(z => z.id === 'scr'), t) + scTaskRow(SC_TASKS.find(z => z.id === 'sn'), t);
  const tmp = x.rt == null ? '' : x.rt >= 18 && x.rt <= 24 ? 'Suhu nyaman untuk tidur.' : x.rt > 24 ? 'Agak panas: kipas atau AC membantu tubuh menurunkan suhu inti.' : 'Agak dingin: pakai selimut tipis.';
  const sqs = [1, 2, 3, 4, 5], sq = x.sq || 0;
  const week = scDays7(), rec = week.filter(d => scDay(d).sq);
  return '<section class="sc-card"><h3>Skor tidur hari ini</h3><div class="sc-hr">' + scRing(sc.pts / 100, sc.pts, 'Skor tidur ' + sc.pts + ' dari 100') + '<div class="sc-ht"><small>Tidur dan kebiasaan</small><b>' + (sc.any ? sc.pts + ' dari 100' : 'Belum ada catatan') + '</b><span>' + (h == null ? 'Durasi tidur belum dicatat di Jurnal' : fmt(h, 1) + ' jam tidur (' + sc.dur + ' dari 50)') + '</span><span>Kebiasaan ' + sc.n + ' dari ' + sc.of + ' (' + sc.hyg + ' dari 50)</span></div></div>' +
    '<p class="sc-fine">Durasi diambil dari isian tidur di Jurnal (7-9 jam = nilai penuh). Kebiasaan tidur di bawah menambah sisa poin.</p></section>' +
    '<section class="sc-card"><h3>Kebiasaan tidur hari ini</h3>' + hy +
    '<label class="sc-fl" style="margin-top:12px"><span>Suhu kamar (°C), mis. 23</span><input class="sc-in" data-sg="rt" data-fk="rt" type="text" inputmode="decimal" autocomplete="off" placeholder="18-24 dianggap nyaman" value="' + (x.rt == null ? '' : esc(String(x.rt).replace('.', ','))) + '"></label>' + (tmp ? '<p class="sc-fine">' + esc(tmp) + '</p>' : '') + '</section>' +
    '<section class="sc-card"><h3>Kualitas bangun</h3><p class="sc-sub">Seberapa segar bangun pagi ini? (1 = sangat lelah, 5 = sangat segar)</p><div class="sc-chips" role="group" aria-label="Kualitas bangun">' + sqs.map(v => '<button class="sc-chip" data-q="scSq" data-v="' + v + '" data-fk="sq-' + v + '" aria-pressed="' + (sq === v) + '">' + v + '</button>').join('') + '</div>' +
    '<p class="sc-fine">' + (rec.length ? 'Rata-rata 7 hari: ' + fmt(rec.reduce((a, d) => a + scDay(d).sq, 0) / rec.length, 1) + ' dari ' + rec.length + ' hari tercatat.' : 'Belum ada catatan 7 hari terakhir.') + '</p></section>' +
    '<section class="sc-card"><h3>Skor tidur 7 hari</h3>' + scMini(week, d => { const s = scSleepScore(d); return s.any ? s.pts / 100 : null; }, scClsHi, 'Skor tidur tujuh hari terakhir') + '<p class="sc-fine">Hijau = 70 atau lebih.</p></section>' +
    '<section class="sc-card"><h3>Jam tidur ideal</h3><p class="sc-sub">Satu siklus tidur sekitar 90 menit. Bangun di akhir siklus terasa lebih segar. Masukkan jam bangun:</p><label class="sc-fl"><span>Jam bangun</span><input class="sc-in" data-sg="wake" data-fk="wake" type="time" value="' + esc(wake) + '"></label>' +
    '<div class="sc-bt" role="list">' + bt.map(b => '<div role="listitem"><b>' + b.bed + '</b><small>' + b.cycles + ' siklus · ' + fmt(b.hours, 1) + ' jam</small></div>').join('') + '</div><p class="sc-fine">Sudah termasuk sekitar 15 menit untuk terlelap. Sasaran orang dewasa 7-9 jam (5-6 siklus).</p></section>' +
    '<section class="sc-card"><h3>Cahaya pagi dan suhu</h3><p class="sc-fine" style="margin-top:0">Cahaya luar ruang pagi hari bisa 10.000 lux atau lebih, sedangkan di dalam ruangan hanya 100-500 lux. Cahaya pagi membantu mengatur jam biologis: tubuh lebih mudah mengantuk di malam hari. Suhu kamar yang sejuk dan gelap membantu suhu inti tubuh turun saat tidur. Pelacakan fase tidur memerlukan alat khusus; di sini yang dicatat adalah durasi, kualitas bangun, dan kebiasaannya.</p></section>';
}
/* ---------- sub-tab Napas ---------- */
let scBrS = null;   // sesi berjalan: { id, t0, iv, lab }
function scBrStop() { if (scBrS && scBrS.iv) clearInterval(scBrS.iv); scBrS = null; }
function scBrView(sec) {
  const id = scBrS ? scBrS.id : scBtech(), s = scBrS ? scBrAt(id, sec) : null;
  if (!s) return { txt: 'Siap. Duduk tegak, bahu rileks.', scale: 0.45, sub: scBrTotal(id) + ' detik · ' + SC_BR[id].cy + ' putaran' };
  return { txt: s.label + ' ' + s.remain, scale: s.scale, sub: 'Putaran ' + s.cycle + ' dari ' + SC_BR[id].cy };
}
function scBrTick() {
  if (!scBrS) return;
  const box = document.getElementById('scBrBox');
  if (!box || box.offsetParent === null) { scBrStop(); return; }
  const sec = (Date.now() - scBrS.t0) / 1000, s = scBrAt(scBrS.id, sec);
  if (s.done) {
    scBrStop();
    scEdit(today(), x => { const b = x.ck.includes('br'); if (!b) x.ck.push('br'); x.bw = Math.min(99, (x.bw || 0) + 1); });
    try { toast('Sesi napas selesai'); } catch (e) { /* abaikan */ }
    scRender(); return;
  }
  const v = scBrView(sec), o = document.getElementById('scBrO'), tx = document.getElementById('scBrT'), sb = document.getElementById('scBrS'), lv = document.getElementById('scBrL');
  if (o) o.style.transform = 'scale(' + v.scale.toFixed(3) + ')';
  if (tx) tx.textContent = v.txt;
  if (sb) sb.textContent = v.sub;
  if (lv && scBrS.lab !== s.label + s.cycle) { scBrS.lab = s.label + s.cycle; lv.textContent = s.label; }
}
function scBreathAll() {
  const t = today(), id = scBrS ? scBrS.id : scBtech(), b = SC_BR[id], x = scDay(t), run = !!scBrS, v = scBrView(run ? (Date.now() - scBrS.t0) / 1000 : 0), n = scStreak('br'), sr = x.sr || 0, week = scDays7(), rec = week.filter(d => scDay(d).sr);
  return '<section class="sc-card"><h3>Napas terpandu</h3><p class="sc-sub">Napas yang diatur membantu menurunkan tegang dan hormon stres. Pilih teknik:</p><div class="sc-chips" role="group" aria-label="Teknik napas">' +
    SC_BR_IDS.map(k => '<button class="sc-chip" data-q="scBrTech" data-v="' + k + '" data-fk="bt-' + k + '" aria-pressed="' + (id === k) + '">' + esc(SC_BR[k].t) + '</button>').join('') + '</div>' +
    '<p class="sc-fine"><b>' + esc(b.t) + '</b> (' + esc(b.sub) + '). ' + esc(b.d) + '</p>' +
    '<div class="sc-brc" id="scBrBox"><div class="sc-bro" id="scBrO" style="transform:scale(' + v.scale.toFixed(3) + ')"></div></div><p class="sc-brt" id="scBrT">' + esc(v.txt) + '</p><p class="sc-fine" id="scBrS" style="text-align:center;margin-top:2px">' + esc(v.sub) + '</p><span class="sc-sr-only" id="scBrL" role="status" aria-live="polite"></span>' +
    '<div class="sc-row" style="margin-top:10px"><button class="sc-btn" data-q="scBrGo" data-fk="brgo">' + (run ? 'Berhenti' : 'Mulai sesi') + '</button></div>' +
    '<p class="sc-sub" style="margin-top:12px"><b>' + (x.bw || 0) + '</b> sesi selesai hari ini' + (n ? ' · beruntun ' + n + ' hari' : '') + '</p><p class="sc-fine">Selesai satu sesi penuh = tugas "Latihan napas" di Hari ini tercentang. Berhenti bila pusing; bernapaslah biasa. Bila ada penyakit paru atau jantung, tanyakan dokter lebih dulu.</p></section>' +
    '<section class="sc-card"><h3>Tingkat stres hari ini</h3><p class="sc-sub">1 = sangat tenang, 5 = sangat tegang.</p><div class="sc-chips" role="group" aria-label="Tingkat stres">' + [1, 2, 3, 4, 5].map(k => '<button class="sc-chip" data-q="scSr" data-v="' + k + '" data-fk="sr-' + k + '" aria-pressed="' + (sr === k) + '">' + k + '</button>').join('') + '</div>' +
    scMini(week, d => { const q = scDay(d).sr; return q ? q / 5 : null; }, v2 => (v2 <= 0.4 ? 'hi' : v2 <= 0.6 ? 'mid' : 'lo'), 'Tingkat stres tujuh hari terakhir (1 sampai 5, rendah lebih baik; angka = persen dari skala)') +
    '<p class="sc-fine">' + (rec.length ? 'Rata-rata 7 hari: ' + fmt(rec.reduce((a, d) => a + scDay(d).sr, 0) / rec.length, 1) + ' dari ' + rec.length + ' hari tercatat.' : 'Belum ada catatan 7 hari terakhir.') + ' Hijau = tenang.</p></section>' +
    '<section class="sc-card"><h3>Mengendalikan kortisol</h3><ul class="sc-ul"><li>Cahaya pagi dan jam bangun yang tetap membantu ritme kortisol harian.</li><li>Kafein secukupnya dan tidak terlalu sore; kafein berlebih menambah rasa tegang.</li><li>Jalan kaki 10-15 menit atau olahraga ringan menurunkan stres.</li><li>Tidur cukup: kurang tidur menaikkan kortisol dan memperburuk jerawat.</li><li>Stres kronis yang mengganggu hidup perlu ditangani dengan bantuan profesional.</li></ul></section>';
}
/* ---------- kerangka tab ---------- */
function scGlow() {
  return '<div class="sc-chips" role="group" aria-label="Bagian Glow-Up" style="margin-top:12px">' + SC_GSUBS.map(x => '<button class="sc-chip" data-q="scGSub" data-v="' + x[0] + '" data-fk="gs-' + x[0] + '" aria-pressed="' + (scGSub === x[0]) + '">' + esc(x[1]) + '</button>').join('') + '</div>' +
    ({ kulit: scSkinAll, postur: scPostAll, tidur: scSleepAll, napas: scBreathAll }[scGSub] || scSkinAll)() +
    '<p class="sc-fine">Panduan umum perawatan diri, bukan pengganti saran dokter. Keluhan kulit yang berat atau menetap, nyeri postur yang menjalar, atau gangguan tidur berkepanjangan perlu diperiksakan.</p>';
}
SC_PANEL.glow = scGlow; SC_READY.glow = true;
/* ---------- aksi ---------- */
QACT.scGSub = b => { const v = b.dataset.v; if (!SC_GSUB_IDS.includes(v)) return; if (v !== scGSub) scBrStop(); scGSub = v; scRender(); };
QACT.scGWhen = b => { scGWhen = b.dataset.v === 'pm' ? 'pm' : 'am'; scRender(); };
QACT.scSkin = b => { const v = b.dataset.v; if (!SC_SKT_IDS.includes(v)) return; scdb.pref.skin = scdb.pref.skin === v ? '' : v; scSave(); scRender(); };
QACT.scLevel = b => { const v = b.dataset.v; if (!SC_LV_IDS.includes(v)) return; scdb.pref.act = v; scSave(); scRender(); };
QACT.scIrr = () => { scEdit(today(), x => { x.ir = x.ir ? 0 : 1; }); scRender(); };
QACT.scSkTake = b => {
  const id = b.dataset.id, s = SC_SKS.find(z => z.id === id); if (!s) return;
  scEdit(today(), x => {
    const sk = x.sk || (x.sk = []), before = scSkAll(x, s.w), i = sk.indexOf(id); if (i >= 0) sk.splice(i, 1); else sk.push(id);
    scSyncTask(x, s.w === 'am' ? 'skam' : 'skpm', before, scSkAll(x, s.w));
  });
  scRender();
};
QACT.scErg = b => { const id = b.dataset.id; if (!SC_ERG_IDS.includes(id)) return; const e = scErgSel(), i = e.indexOf(id); if (i >= 0) e.splice(i, 1); else e.push(id); scSave(); scRender(); };
QACT.scStTake = b => {
  const id = b.dataset.id; if (!SC_STR_IDS.includes(id)) return;
  scEdit(today(), x => { const st = x.st || (x.st = []), before = scStAll(x), i = st.indexOf(id); if (i >= 0) st.splice(i, 1); else st.push(id); scSyncTask(x, 'pt', before, scStAll(x)); });
  scRender();
};
QACT.scShTake = b => {
  const id = b.dataset.id; if (!SC_SHY_IDS.includes(id)) return;
  scEdit(today(), x => { const sh = x.sh || (x.sh = []), i = sh.indexOf(id); if (i >= 0) sh.splice(i, 1); else sh.push(id); });
  scRender();
};
QACT.scSq = b => { const v = Number(b.dataset.v); if (!(v >= 1 && v <= 5)) return; scEdit(today(), x => { x.sq = x.sq === v ? 0 : v; }); scRender(); };
QACT.scSr = b => { const v = Number(b.dataset.v); if (!(v >= 1 && v <= 5)) return; scEdit(today(), x => { x.sr = x.sr === v ? 0 : v; }); scRender(); };
QACT.scBrTech = b => { const v = b.dataset.v; if (!SC_BR_IDS.includes(v)) return; scBrStop(); scdb.pref.bt = v; scSave(); scRender(); };
QACT.scBrGo = () => {
  if (scBrS) { scBrStop(); scRender(); return; }
  scBrS = { id: scBtech(), t0: Date.now(), iv: setInterval(scBrTick, 250), lab: '' };
  scRender(); scBrTick();
};
document.addEventListener('change', ev => {
  const el = ev.target, k = el && el.dataset && el.dataset.sg; if (!k) return;
  if (k === 'rt') {
    const raw = String(el.value).replace(',', '.').trim();
    if (raw === '') scEdit(today(), x => { x.rt = null; });
    else { const n = scNumIn(raw, 10, 40); if (n == null) { toast('Isi suhu 10 sampai 40 °C'); scRender(); return; } scEdit(today(), x => { x.rt = Math.round(n * 10) / 10; }); }
    scRender();
  } else if (k === 'wake') {
    const v = String(el.value); if (/^([01]\d|2[0-3]):[0-5]\d$/.test(v)) { scdb.pref.wake = v; scSave(); }
    scRender();
  }
});
window.DL = Object.freeze(Object.assign({}, window.DL, { b82d: Object.freeze({
  rot: scRotation, tonight: scTonight, sleep: scSleepScore, bed: scBedTimes, brAt: scBrAt, brTotal: scBrTotal, sks: SC_SKS, acts: SC_ACTS, str: SC_STR, erg: SC_ERG, shy: SC_SHY, br: SC_BR, skAll: scSkAll, stAll: scStAll, sync: scSyncTask,
  sub: () => scGSub, setSub: v => { scGSub = v; }, running: () => !!scBrS, stop: scBrStop
}) }));
/* v82d-end */
/* v82e-begin */
