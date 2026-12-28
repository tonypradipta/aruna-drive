/* ===== Isi yang sering berubah ===== */
// Nomor WhatsApp usaha, awali 62 tanpa 0, + atau spasi.
const NOMOR_WA = '6285923159636';
// Harga dalam ribuan rupiah. lepas: 0 berarti hanya dengan sopir.
const MOBIL = {
  innova: { nama: 'Innova Reborn', lepas: 550, sopir: 800, posisi: '50% 50%', besar: 'images/mobil-innova.jpg' },
  hrv: { nama: 'Honda HR-V', lepas: 500, sopir: 750, posisi: '50% 50%', besar: 'images/mobil-hrv.jpg' },
  rush: { nama: 'Toyota Rush', lepas: 400, sopir: 650, posisi: '50% 50%', besar: 'images/mobil-rush.jpg' },
  fortuner: { nama: 'Fortuner', lepas: 900, sopir: 1200, posisi: '85% 50%', besar: 'images/mobil-fortuner.jpg' },
  hiace: { nama: 'HiAce', lepas: 0, sopir: 1200, posisi: '50% 50%', besar: 'images/mobil-hiace.jpg' },
  alphard: { nama: 'Alphard', lepas: 0, sopir: 2000, posisi: '50% 50%', besar: 'images/mobil-alphard.jpg' },
};

/* ===== Hitungan ===== */
const rupiah = r => r >= 1000 ? `Rp${(r / 1000).toLocaleString('id-ID')} jt` : `Rp${r}rb`;
const hitung = ({ mobil, layanan, hari }) => { const m = MOBIL[mobil], sopir = layanan === 'Dengan sopir' || !m.lepas; const tarif = sopir ? m.sopir : m.lepas; return { sopir, tarif, total: tarif * hari }; };
const susunPesan = ({ nama, mobil, layanan, tujuan, tanggal, hari }) => {
  const m = MOBIL[mobil], l = m && !m.lepas && (!layanan || layanan === 'Lepas kunci') ? 'Dengan sopir' : layanan;
  // estimasi hanya untuk layanan yang tarifnya ada di MOBIL
  const biaya = m && hari && ['Lepas kunci', 'Dengan sopir'].includes(l) ? rupiah(hitung({ mobil, layanan: l, hari: +hari }).total) : '';
  return ['Yth. Admin ARUNA DRIVE,', '', 'Dengan hormat, saya bermaksud menyewa mobil dengan rincian sebagai berikut:', '',
    `Nama: ${nama || ''}`, `Mobil: ${m ? m.nama : mobil === '' ? 'Mohon rekomendasi' : ''}`, `Layanan: ${l || ''}`, `Tanggal mulai: ${tanggal || ''}`, `Lama sewa: ${hari ? hari + ' hari' : ''}`, `Tujuan: ${tujuan || ''}`, ...(biaya ? [`Estimasi biaya: ${biaya}`] : []),
    '', 'Mohon informasi mengenai ketersediaan unit dan total biayanya.', '', 'Atas perhatian dan bantuannya, saya ucapkan terima kasih.'].join('\n');
};
console.assert(hitung({ mobil: 'innova', layanan: 'Lepas kunci', hari: 3 }).total === 1650 && hitung({ mobil: 'hiace', layanan: 'Lepas kunci', hari: 2 }).total === 2400 && rupiah(1650) === 'Rp1,65 jt', 'hitungan biaya rusak');

/* ===== Halaman ===== */
const $ = (s, a = document) => a.querySelector(s), $$ = (s, a = document) => [...a.querySelectorAll(s)];
const tenang = matchMedia('(prefers-reduced-motion: reduce)').matches;
const pasang = (s, f) => $$(s).forEach(e => { try { f(e); } catch (x) { console.error(x); } });
const urlWa = t => `https://wa.me/${NOMOR_WA}?text=${encodeURIComponent(t)}`;
// data-wa: tombol pesan. data-mobil, data-layanan, data-tujuan, data-hari ikut masuk ke pesannya
const segarkan = () => pasang('a[data-wa]', a => { a.href = urlWa(a.dataset.wa || susunPesan(a.dataset)); a.target = '_blank'; a.rel = 'noopener'; });
segarkan();

/* kepala halaman: sembunyi saat turun, muncul saat naik */
// tombol bawah (HP): tampil setelah pembuka, kecuali di cara pesan dan formulir
const tutup = new Set(), aturBawah = () => $('.pesan-bawah').classList.toggle('tampil', scrollY > innerHeight * .8 && !tutup.size);
if ('IntersectionObserver' in window) { const o = new IntersectionObserver(e => { e.forEach(x => tutup[x.isIntersecting ? 'add' : 'delete'](x.target)); aturBawah(); }, { rootMargin: '-30% 0px -30% 0px' }); pasang('.cara, #kontak', x => o.observe(x)); }
{ let lama = scrollY; const kop = $('.kop'); addEventListener('scroll', () => { const y = scrollY; kop.classList.toggle('padat', y > innerHeight * .8); if (Math.abs(y - lama) > 4) { kop.classList.toggle('sembunyi', y > lama && y > 200); lama = y; } aturBawah(); }, { passive: true }); }

/* pembuka: bilah melebar bergantian sampai pengunjung memilih sendiri */
pasang('.bilah', wadah => {
  const b = $$('button', wadah), nama = $('#sorot-nama'), ket = $('#sorot-ket'); let i = 1, jeda = tenang;
  const buka = n => { i = n; b.forEach((x, k) => x.setAttribute('aria-pressed', String(k === n))); const m = MOBIL[b[n].dataset.mobil]; nama.textContent = m.nama; $$('.penanda i').forEach((x, k) => x.classList.toggle('on', k === n)); ket.textContent = `Mulai ${rupiah(m.lepas || m.sopir)} ${m.lepas ? 'per 24 jam' : 'dengan sopir'}`; };
  buka(i);
  b.forEach((x, k) => { x.addEventListener('click', () => { jeda = true; buka(k); }); x.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && jeda !== 'awal') { jeda = true; buka(k); } }); });
  setInterval(() => { if (!jeda && scrollY < innerHeight * .5 && !document.hidden) buka((i + 1) % b.length); }, 4200);
});

/* layanan: satu panel terbuka */
pasang('.panel', p => { const b = $$('button', p), wa = $('#wa-layanan'); const buka = x => { b.forEach(y => y.setAttribute('aria-expanded', String(y === x))); wa.dataset.layanan = x.dataset.layanan; $('#nama-layanan').textContent = x.dataset.layanan; segarkan(); }; b.forEach(x => { x.addEventListener('click', () => buka(x)); x.addEventListener('pointerenter', e => e.pointerType === 'mouse' && buka(x)); }); });

/* hitung biaya */
pasang('.hitung', h => {
  const f = $('form', h), foto = $('img', h), lepas = $('[value="Lepas kunci"]', f);
  const ubah = () => {
    const d = Object.fromEntries(new FormData(f)); d.layanan ||= 'Dengan sopir'; const m = MOBIL[d.mobil];
    lepas.disabled = !m.lepas; if (!m.lepas) $('[value="Dengan sopir"]', f).checked = true;
    const r = hitung({ ...d, hari: +d.hari }), rentang = f.elements.hari;
    $$('.ruas i', f).forEach((x, k) => x.classList.toggle('on', k < d.hari)); $('output', f).textContent = `${d.hari} hari`;
    $('#total').textContent = rupiah(r.total); $('#rincian').textContent = `${m.nama}, ${rupiah(r.tarif)} x ${d.hari} hari. ${r.sopir ? 'Termasuk sopir dan BBM, 12 jam per hari.' : 'Belum termasuk BBM.'}`;
    if (foto.dataset.kini !== d.mobil) { foto.dataset.kini = d.mobil; const baru = new Image(); baru.src = m.besar; baru.decode().catch(() => {}).then(() => { if (foto.dataset.kini !== d.mobil) return; foto.parentElement.style.background = `#17050c url("${foto.src}") ${foto.style.objectPosition} / cover`; foto.src = m.besar; foto.style.objectPosition = m.posisi; foto.alt = `Foto ${m.nama}`; if (!tenang) foto.animate([{ clipPath: 'inset(0 100% 0 0)', scale: 1.15 }, { clipPath: 'inset(0 0 0 0)', scale: 1 }], { duration: 900, easing: 'cubic-bezier(.65,0,.25,1)' }); }); }
    Object.assign($('#wa-hitung').dataset, { mobil: d.mobil, layanan: r.sopir ? 'Dengan sopir' : 'Lepas kunci', hari: d.hari }); segarkan();
  };
  f.addEventListener('input', ubah); f.addEventListener('submit', e => e.preventDefault()); ubah();
});

/* formulir ke WhatsApp */
pasang('.formulir', f => {
  const tgl = f.elements.tanggal; tgl.min = new Date().toLocaleDateString('sv');
  // input tanggal tidak mengenal placeholder: selama kosong, "mm/dd/yyyy" diganti tulisan "Pilih tanggal"
  const cekTgl = () => tgl.classList.toggle('kosong', !tgl.value && !tgl.validity.badInput); ['input', 'blur'].forEach(e => tgl.addEventListener(e, cekTgl)); cekTgl();
  f.addEventListener('submit', e => { e.preventDefault(); const d = Object.fromEntries(new FormData(f)); d.tanggal = new Date(d.tanggal + 'T00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }); open(urlWa(susunPesan(d)), '_blank', 'noopener'); });
});

/* ===== Gerak scroll (GSAP + Lenis). Tanpa keduanya halaman tetap lengkap. ===== */
if (window.gsap && window.ScrollTrigger && !tenang) {
  gsap.registerPlugin(ScrollTrigger); if (window.SplitText) gsap.registerPlugin(SplitText);
  ScrollTrigger.config({ ignoreMobileResize: true });
  if (window.Lenis) {
    const lenis = new Lenis({ lerp: .11 }); lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
    pasang('a[href^="#"]:not([data-wa])', a => a.addEventListener('click', e => { const t = $(a.getAttribute('href')); if (!t) return; e.preventDefault(); lenis.scrollTo(a.getAttribute('href') === '#atas' ? 0 : t, { duration: 1.4 }); }));
  }
  // Speed di satu baris langkah: rombongan chevron melesat dari kiri ke kanan, lalu lewat pelan selama langkahnya aktif.
  const buatSpeed = (wadah, { diam, aktif }) => {
    const el = document.createElement('div'); el.className = 'speed'; el.setAttribute('aria-hidden', 'true'); el.innerHTML = '<i></i>'; el.hidden = true; wadah.append(el);
    const lapis = el.firstChild, laju = { v: 0 }; let jarak = 0;
    const gambar = (t, dt) => {
      if (!aktif()) { el.hidden = true; return; }
      const v = laju.v; el.hidden = false; jarak = (jarak + dt * (.09 + v * 1.9)) % 1100;   // 1100 = lebar ubin di CSS
      lapis.style.transform = 'translateX(' + jarak + 'px)';
      el.style.opacity = 'calc(var(--terang-speed) * ' + (diam + v * (1 - diam)).toFixed(3) + ')';
    };
    const melesat = () => { jarak = 0; gsap.killTweensOf(laju); gsap.timeline().to(laju, { v: 1, duration: .18, ease: 'power2.out' }).to(laju, { v: 0, duration: 1.05, ease: 'power2.inOut' }); };
    melesat.lepas = () => { gsap.killTweensOf(laju); gsap.ticker.remove(gambar); el.remove(); };
    gsap.ticker.add(gambar);
    return melesat;
  };
  // Muncul saat digulir turun, mundur ke keadaan awal saat digulir naik. Mundurnya mulai 12% lebih awal dari tepi bawah, supaya sempat terlihat.
  const balik = a => ({ start: `top ${a}%`, end: `top ${a - 12}%`, toggleActions: 'play play reverse reverse' });
  // Tarik atau usap baris yang digeser oleh gulir. perPx: berapa px halaman bergulir untuk 1 px tarikan.
  const tarik = (baris, perPx) => {
    let asal = null, menarik = false; const batal = new AbortController(), o = { signal: batal.signal };
    baris.addEventListener('pointerdown', e => { menarik = false; if (e.isPrimary && e.button === 0) asal = { x: e.clientX, y: e.clientY, gulir: scrollY }; }, o);
    baris.addEventListener('pointermove', e => {
      if (!asal) return; const dx = e.clientX - asal.x;
      if (!menarik) { if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(e.clientY - asal.y)) return; menarik = true; baris.setPointerCapture(e.pointerId); }
      scrollTo({ top: asal.gulir + dx * perPx, behavior: 'instant' });
    }, o);
    ['pointerup', 'pointercancel'].forEach(n => baris.addEventListener(n, () => { asal = null; }, o));
    baris.addEventListener('click', e => { if (menarik) { e.preventDefault(); e.stopPropagation(); menarik = false; } }, { ...o, capture: true });   // tarikan yang berakhir di tautan tidak membukanya
    return () => batal.abort();
  };
  const mm = gsap.matchMedia(), lebar = '(min-width: 701px)';

  // pembuka: bilah meluncur masuk dari kiri, lalu bergeser ke kanan saat halaman digulir
  gsap.from('.bilah button', { xPercent: -260, duration: 1.5, ease: 'power4.out', stagger: { each: .09, from: 'end' } });
  gsap.from('.muka h1, .muka-aksi > *, .sorot', { x: -90, opacity: 0, duration: 1.2, ease: 'power3.out', stagger: .08, delay: .7 });
  gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.muka', start: 'top top', end: 'bottom top', scrub: .6 } })
    .to('.bilah', { yPercent: 16, scale: 1.08 }, 0).to('.bilah img', { '--gs': '7vw' }, 0).to('.muka-isi', { x: '14vw', opacity: 0 }, 0);

  const mulai = () => {
    // judul: tiap baris meluncur dari kiri, dari balik garisnya
    if (window.SplitText) pasang('[data-judul]', el => SplitText.create(el, { type: 'lines', mask: 'lines', linesClass: 'ln', autoSplit: true, onSplit: s => gsap.from(s.lines, { xPercent: -102, duration: 1.2, ease: 'power4.out', stagger: .1, scrollTrigger: { trigger: el, ...balik(88) } }) }));
    pasang('[data-muncul]', el => gsap.from(el, { x: -70, opacity: 0, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: el, ...balik(90) } }));
    // pernyataan: kata menyala satu per satu
    if (window.SplitText) { const s = SplitText.create('.kata > p', { type: 'words' }); gsap.fromTo(s.words, { opacity: .14 }, { opacity: 1, ease: 'none', stagger: .08, scrollTrigger: { trigger: '.kata > p', start: 'top 80%', end: 'bottom 52%', scrub: true } }); }
    gsap.from('.angka div', { x: -110, opacity: 0, duration: 1.1, ease: 'power3.out', stagger: .12, scrollTrigger: { trigger: '.angka', ...balik(90) } });

    // spesifikasi: ikon terisi satu per satu, saklar menyala dari kiri
    pasang('.spek', s => { const tl = gsap.timeline({ scrollTrigger: { trigger: s, ...balik(84) }, delay: .15 }); $$('.unit', s).forEach(u => tl.from(u.children, { opacity: .12, x: -14, duration: .4, ease: 'power2.out', stagger: .06 }, 0)); tl.from($$('.saklar b', s), { x: -46, opacity: 0, duration: .7, ease: 'power3.out', stagger: .12 }, .2); });

    // kartu: masuk dari kiri mengikuti gulir, fotonya terbuka dari kiri ke kanan. Kartu kedua dalam baris menyusul.
    mm.add({ lebar, sempit: '(max-width: 700px)' }, c => {
      // HP: begitu masuk layar, kartu langsung terbuka sampai penuh. Layar lebar: mengikuti gulir.
      const hp = !c.conditions.lebar, picu = gulir => hp ? { trigger: gulir.trigger, ...balik(94) } : { scrub: .7, invalidateOnRefresh: true, ...gulir };
      const jauh = c.conditions.lebar ? () => -innerWidth * .42 : () => -innerWidth * .7;
      const dariKiri = (el, urut = 0) => { const tl = gsap.timeline({ scrollTrigger: picu({ trigger: el.parentElement.matches('.daftar, .petak, .kutipan') ? el : el.parentElement, start: () => `top+=${el.dataset.tunda || 0} ${98 - urut * 7}%`, end: () => `top+=${el.dataset.tunda || 0} ${54 - urut * 7}%` }) }); tl.fromTo(el, { x: jauh, opacity: 0 }, { x: 0, opacity: 1, ease: 'power2.out', duration: 1 }, 0); const i = $('img', el); if (i) tl.fromTo(i, { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'power1.inOut', duration: .9 }, .1); };
      pasang('.mobil, .petak figure, .kutipan figure', el => dariKiri(el, c.conditions.lebar ? +(el.dataset.urut || 0) : 0));
      // panel layanan masuk bergantian
      gsap.from('.panel button', { x: () => -innerWidth * .6, opacity: 0, ease: 'power2.out', duration: hp ? .9 : .5, stagger: { each: .12, from: 'end' }, scrollTrigger: picu({ trigger: '.panel', start: 'top 92%', end: 'top 38%' }) });
      gsap.fromTo('.hitung', { x: () => -innerWidth * .3, opacity: 0 }, { x: 0, opacity: 1, ease: 'power2.out', duration: .9, scrollTrigger: picu({ trigger: '.biaya', start: 'top 60%', end: 'top 5%' }) });
      gsap.fromTo('.formulir', { x: () => -innerWidth * .25, opacity: 0 }, { x: 0, opacity: 1, ease: 'power2.out', duration: .9, scrollTrigger: picu({ trigger: '.kontak', start: 'top 62%', end: 'top 8%' }) });

      // cara pesan: layar ditahan, foto berganti dengan sapuan dari kiri ke kanan
      // cara pesan: speed hanya di baris langkah yang aktif. Melesat saat langkahnya terpilih, lalu tinggal samar.
      let langkahKini = 0;
      const speedLangkah = $$('.langkah li').map((x, i) => buatSpeed(x, { diam: .3, aktif: () => i === langkahKini && wilayah.isActive }));
      const tandai = () => $$('.langkah li').forEach((x, i) => x.classList.toggle('aktif', i === langkahKini)); tandai();
      const wilayah = ScrollTrigger.create({ trigger: '.cara', start: 'top 60%', end: () => '+=' + Math.round(innerHeight * 1.9), onEnter: () => speedLangkah[langkahKini](), onEnterBack: () => speedLangkah[langkahKini]() });

      const foto = $$('.layar img'), li = $$('.langkah li'), n = li.length;
      const daftar = $('.langkah ol'), kunciTinggi = () => { daftar.style.minHeight = ''; if (!hp) return; const t = li.map((_, i) => { li.forEach((x, k) => x.classList.toggle('aktif', k === i)); return daftar.offsetHeight; }); tandai(); daftar.style.minHeight = Math.max(...t) + 'px'; };
      kunciTinggi(); ScrollTrigger.addEventListener('refreshInit', kunciTinggi);
      gsap.set(foto.slice(1), { clipPath: 'inset(0% 100% 0% 0%)' });
      const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.cara', start: 'top top', end: () => '+=' + Math.round(innerHeight * .3 * (n - 1)), pin: true, scrub: .4, invalidateOnRefresh: true } });
      tl.eventCallback('onUpdate', () => { const k = Math.floor(tl.time() + .5); if (k !== langkahKini) { langkahKini = Math.min(k, n - 1); tandai(); speedLangkah[langkahKini](); } });
      li.forEach((x, i) => { if (!i) return; tl.to(foto[i], { clipPath: 'inset(0% 0% 0% 0%)', duration: .6, ease: 'power2.inOut' }, i - .7).fromTo(foto[i], { scale: 1.22 }, { scale: 1, duration: .8, ease: 'power2.out' }, i - .7).to(foto[i - 1], { xPercent: hp ? 0 : 12, duration: .6, ease: 'power2.inOut' }, i - .7); });
      tl.to({}, { duration: .35 });

      // tujuan: rel kartu bergerak selama layar ditahan. Layar lebar: masuk dari kiri. HP: mulai dari kartu pertama.
      const tujuan = $('.tujuan'), rel = $('.rel'); rel.scrollLeft = 0; tujuan.classList.add('tertahan');
      const sisa = () => Math.max(0, rel.scrollWidth - innerWidth), perPx = hp ? .5 : .8, jauhRel = { x: () => -sisa() };
      gsap.fromTo(rel, hp ? { x: 0 } : jauhRel, { ...(hp ? jauhRel : { x: 0 }), ease: 'none', scrollTrigger: { trigger: '.tujuan', start: 'top top', end: () => '+=' + sisa() * perPx, pin: true, scrub: .6, invalidateOnRefresh: true } });
      const lepasTarik = tarik(rel, hp ? -perPx : perPx);
      return () => { lepasTarik(); tujuan.classList.remove('tertahan'); speedLangkah.forEach(m => m.lepas()); ScrollTrigger.removeEventListener('refreshInit', kunciTinggi); };
    });
    // rangkaian motif: potongannya masuk dari kiri lalu mengunci rapat. Yang kanan lebih dulu, jadi tidak pernah saling menimpa.
    pasang('.rangkai', r => { const b = [...r.children]; gsap.from(b, { x: i => (i - b.length) * 46, opacity: 0, duration: .95, ease: 'power3.out', stagger: { each: .07, from: 'end' }, scrollTrigger: { trigger: r, ...balik(82) } }); });
    // pita bergeser ke kanan mengikuti gulir, ruas penanda terisi dari kiri
    gsap.fromTo('.pita div', { xPercent: -32 }, { xPercent: -4, ease: 'none', scrollTrigger: { trigger: '.pita', start: 'top bottom', end: 'bottom top', scrub: .5 } });
    pasang('.angka .deret', d => gsap.from(d.children, { x: -22, opacity: 0, duration: .5, ease: 'power2.out', stagger: .035, delay: .4, scrollTrigger: { trigger: '.angka', ...balik(88) } }));
    // foto latar bergeser pelan
    pasang('[data-paralaks]', i => { const a = +i.dataset.paralaks || 7; gsap.fromTo(i, { yPercent: -a, scale: 1 + a / 40 }, { yPercent: a, scale: 1 + a / 40, ease: 'none', scrollTrigger: { trigger: i.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } }); });
    gsap.from('.tanya details', { x: -120, opacity: 0, duration: 1, ease: 'power3.out', stagger: .07, scrollTrigger: { trigger: '.tanya-isi', ...balik(74) } });
    gsap.from('.merek', { xPercent: -45, opacity: 0, ease: 'power2.out', scrollTrigger: { trigger: '.merek', start: 'top 100%', end: 'clamp(top 45%)', scrub: .7 } });
    ScrollTrigger.sort(); ScrollTrigger.refresh();
  };
  Promise.race([document.fonts ? document.fonts.ready : 0, new Promise(r => setTimeout(r, 1500))]).then(mulai);
}
