// İlay Airlines — ops.js: career, flight planning, phases, passengers, events, scoring, saving. Headless (no DOM).
// Globals: OPS (functions), FLT (current flight or null), CAREER (saved career object).
'use strict';
let FLT = null, CAREER = null;
const OPS = (() => {
  const FPNM = 318.4;                       // feet per nautical mile on a 3° slope
  const num = v => Number.isFinite(v) ? v : 0;
  const clone = o => JSON.parse(JSON.stringify(o));
  const dirv = h => [Math.sin(h * D2R), -Math.cos(h * D2R)];
  const trk = (p, q) => GEO.brg(p[0], p[1], q[0], q[1]);
  const dnm = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]) / NM;
  /** short airport name for texts: the town */
  const AD = i => { const a = APTS[i]; return a ? a.kisa || a.sehir || a.ad : i; };
  let R = rng(20260501);                    // general random source, reseeded by OPS.seed
  const pick = (l, r = R) => l[Math.min(l.length - 1, Math.floor(r() * l.length))];
  const note = (txt, k = 'iyi') => BUS.emit('note', { txt, k });
  const wide = t => AC[t].aisles > 1;
  const tl = v => (v < 0 ? '−' : '') + nfmt(Math.abs(Math.round(v))) + ' ₺';
  const hhmm = h => { const m = Math.round(((h % 24) + 24) % 24 * 60) % 1440; return String(m / 60 | 0).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };

  // =============================================================== static tables
  // Per-airport flavour; an airport missing here gets the default (OPS works with any APTS).
  // talep: demand weight, tur: kind of traffic, wx: factors on the weather lottery
  const INFO = {
    LTFM: { talep: 3, tur: 'merkez', wx: { kapali: 1.3, yagmur: 1.2 } }, LTBA: { talep: 1, tur: 'merkez' }, LTFJ: { talep: 2, tur: 'merkez' },
    LTAC: { talep: 2, tur: 'is', wx: { sis: 1.6, kar: 1.4 } }, LTBJ: { talep: 1.8, tur: 'is', wx: { acik: 1.4 } },
    LTAI: { talep: 2, tur: 'tatil', wx: { acik: 1.8, kar: 0 } }, LTFE: { talep: 1.5, tur: 'tatil', wx: { acik: 1.8, kar: 0, yanruzgar: 1.6 } }, LTBS: { talep: 1.2, tur: 'tatil', wx: { acik: 1.8, kar: 0 } },
    LTCG: { talep: 1.5, tur: 'memleket', wx: { yagmur: 2, kapali: 1.8, firtina: 1.6 } }, LTCI: { talep: 1, tur: 'memleket', wx: { kar: 2.4, acik: 1.2 } },
    LTCE: { talep: 1, tur: 'kis', wx: { kar: 3 } }, LTAU: { talep: 1, tur: 'kis', wx: { kar: 1.6 } }, LTAZ: { talep: 1.1, tur: 'is' }, LTAN: { talep: .8, tur: 'is' }, LTAJ: { talep: 1.1, tur: 'is' }, LTCC: { talep: 1.2, tur: 'memleket' }, LTAF: { talep: 1.2, tur: 'is' }, LTDB: { talep: 1.2, tur: 'is' }, LTCN: { talep: .7, tur: 'memleket' }, LTFH: { talep: 1, tur: 'memleket', wx: { yagmur: 1.5 } }, LTFO: { talep: 1, tur: 'memleket', wx: { yagmur: 2.2 } }
  };
  const info = i => INFO[i] || { talep: 1, tur: 'is' };
  // Money in ₺, believable for 2026. d = narrow body, g = wide body.
  const TL = {
    yakit: 38, basla: 15e6, kira: { d: 2.5e6, g: 6e6 }, pesinat: { d: 9e6, g: 28e6 }, hatAc: 3e5, hatGun: 35000, merkezGun: 60000, ekipUcak: { d: 120000, g: 260000 },
    ekip: { d: [8000, 14000], g: [14000, 26000] }, yer: { d: 22000, g: 55000 }, inisTon: 260, yolcuHarc: 45, seyrusefer: { d: 28, g: 44 }, bakim: { d: [9000, 26000], g: [15000, 45000] },
    kiraUcus: { d: [42000, 18000], g: [70000, 30000] }, ikram: 85, muayene: { d: 180000, g: 420000 }, muafiyet: 2e6, kargoKg: 14
  };
  const RUTBE = [[0, 'Aday Pilot'], [300, 'İkinci Pilot'], [900, 'Kaptan'], [2200, 'Kıdemli Kaptan'], [5000, 'Baş Pilot']];
  const FUELB = { b738: 2350, a20n: 2050, b77w: 7600, a359: 5900 };      // kg/h in cruise
  const NEEDTO = { b738: 2100, a20n: 2000, b77w: 2600, a359: 2400 }, NEEDLD = { b738: 1800, a20n: 1700, b77w: 2200, a359: 2100 };
  const ASSIST = { tam: .2, kolay: .3, yardim: .4, orta: .7, normal: .7, gercek: 1, zor: 1 };     // factor for random trouble
  const assistK = () => { const a = FLT && FLT.assist; return ASSIST[a] === undefined ? .6 : ASSIST[a]; };
  const helped = () => { const a = FLT && FLT.assist; return a !== 'gercek' && a !== 'zor'; };

  const ERK = 'Ahmet Mehmet Mustafa Ali Hüseyin Hasan İbrahim İsmail Osman Yusuf Murat Ömer Ramazan Halil Süleyman Fatih Emre Burak Can Mert Kaan Barış Deniz Onur Serkan Volkan Tolga Selim Kerem Efe Arda Emir Yiğit Çınar Kuzey Rüzgâr Poyraz Cemal Kemal Orhan Erdal Tuncay Şükrü Temel Dursun İdris Cevat Nuri Bekir Uğur'.split(' ');
  const KAD = 'Fatma Ayşe Emine Hatice Zeynep Elif Meryem Şerife Zehra Sultan Hanife Merve Büşra Esra Kübra Selin Ece Derya Ebru Gamze Pınar Özge Tuğba Gül Nur Aslı Defne Nehir Ela Azra Eylül Duru Asya Melisa İrem Gizem Çiğdem Nermin Nurten Sevgi Songül Türkan Filiz Yasemin Şule Handan Perihan Leyla Sibel Ferda'.split(' ');
  const SOY = 'Yılmaz Kaya Demir Çelik Şahin Yıldız Yıldırım Öztürk Aydın Özdemir Arslan Doğan Kılıç Aslan Çetin Kara Koç Kurt Özkan Şimşek Polat Korkmaz Çakır Güneş Aksoy Bulut Keskin Turan Güler Avcı Taş Aktaş Uçar Ateş Işık Deniz Uysal Ünal Tekin Karaca Bozkurt Sönmez Acar Kaplan Balcı Gündüz Sezer Erol Toprak Duman Yavuz Ergin Özer Bilgin Coşkun Gökçe Yaman Dinç'.split(' ');
  const MIZ = ['sakin', 'sakin', 'neşeli', 'neşeli', 'uykucu', 'heyecanlı', 'korkak', 'huysuz', 'meraklı'];
  // Small stories: n = group size, need = what these people care about (zaman|inis|konfor), b = bonus factor, to/tur = only for these destinations, yas = age range
  const HIK = [
    { id: 'futbol', ad: 'Deplasman yolu', n: 24, need: 'zaman', txt: 'Bir futbol takımı deplasman maçına gidiyor. Isınmaya yetişmeleri gerek.', yas: [18, 33], c: 'e' },
    { id: 'gelin', ad: 'Gelin ve damat', n: 2, need: 'konfor', txt: 'Yeni evli bir çift balayına çıkıyor. Kabin ekibi küçük bir pasta hazırladı.', yas: [24, 32] },
    { id: 'ogrenci', ad: 'Bayram yolu', n: 30, need: 'inis', txt: 'Üniversiteli öğrenciler tatil için evlerine dönüyor.', yas: [18, 24] },
    { id: 'findik', ad: 'Fındık tüccarları', n: 9, need: 'zaman', to: ['LTCG', 'LTFO', 'LTCB'], txt: 'Fındık tüccarları hasat pazarlığına yetişecek.', yas: [38, 66], c: 'e' },
    { id: 'dede', ad: 'İlk uçuş', n: 2, need: 'konfor', txt: '78 yaşındaki bir dede hayatında ilk kez uçuyor; yanında torunu var.', yas: [9, 78] },
    { id: 'doktor', ad: 'Organ nakli ekibi', n: 4, need: 'zaman', b: 1.6, txt: 'Bir nakil ekibi hastaneye organ taşıyor. Her dakika önemli.', yas: [32, 52] },
    { id: 'koro', ad: 'Çocuk korosu', n: 28, need: 'konfor', txt: 'Bir çocuk korosu yarışmaya gidiyor. Kabinde şarkı sesleri var.', yas: [9, 14] },
    { id: 'kayak', ad: 'Kayakçılar', n: 18, need: 'inis', tur: 'kis', txt: 'Kayakçılar taze karı kaçırmak istemiyor.', yas: [20, 45] },
    { id: 'kahvalti', ad: 'Kahvaltı turu', n: 16, need: 'zaman', to: ['LTCI'], txt: 'Bir gezi grubu ünlü Van kahvaltısına gidiyor.', yas: [25, 60] },
    { id: 'kedi', ad: 'Kedi araştırmacıları', n: 5, need: 'konfor', to: ['LTCI'], txt: 'Bilim insanları iki göz rengi farklı Van kedilerini incelemeye gidiyor.', yas: [28, 55] },
    { id: 'tatil', ad: 'Denize kavuşma', n: 34, need: 'konfor', tur: 'tatil', txt: 'Uçak tatilcilerle dolu; şnorkeller el bagajında.', yas: [6, 58] },
    { id: 'dalis', ad: 'Dalış kulübü', n: 12, need: 'inis', tur: 'tatil', txt: 'Dalış kulübünün malzemeleri kırılgan: yumuşak iniş istiyorlar.', yas: [22, 48] },
    { id: 'kongre', ad: 'Tıp kongresi', n: 20, need: 'zaman', txt: 'Hekimler açılış konuşmasına yetişecek.', yas: [30, 64] },
    { id: 'halay', ad: 'Halk oyunları ekibi', n: 20, need: 'konfor', txt: 'Halk oyunları ekibi festivale gidiyor. Davul kargo bölümünde.', yas: [17, 35] },
    { id: 'dugun', ad: 'Düğün kafilesi', n: 26, need: 'zaman', txt: 'Bir düğün kafilesi akşamki kınaya yetişmeye çalışıyor.', yas: [5, 70] },
    { id: 'sef', ad: 'Mutfak yarışması', n: 6, need: 'inis', txt: 'Aşçılar yarışmaya kat kat baklava taşıyor. Sert iniş tatlıyı dağıtır.', yas: [24, 55] },
    { id: 'satranc', ad: 'Satranç takımı', n: 10, need: 'konfor', txt: 'Genç satranççılar yolda da oynuyor: taşlar devrilmesin.', yas: [10, 17] },
    { id: 'film', ad: 'Film ekibi', n: 15, need: 'zaman', txt: 'Film ekibi gün batımı sahnesi için ışığa yetişecek.', yas: [23, 50] },
    { id: 'emekli', ad: 'Emekli öğretmenler', n: 22, need: 'konfor', txt: 'Kırk yıl sonra buluşan emekli öğretmenler geziye çıkıyor.', yas: [60, 76] },
    { id: 'bebek', ad: 'Dedeyle tanışma', n: 3, need: 'konfor', txt: 'Bir yaşındaki bir bebek dedesiyle ilk kez tanışacak.', yas: [1, 34] },
    { id: 'cay', ad: 'Çay üreticileri', n: 8, need: 'inis', to: ['LTCG', 'LTFO'], txt: 'Çay üreticileri fuardan evlerine dönüyor.', yas: [35, 65] },
    { id: 'halk', ad: 'Sıradan bir gün', n: 0, need: '', txt: 'İş, aile, tatil: herkesin kendi hikâyesi var.', yas: [20, 60] }
  ];
  const WPN = 'ALBOR BERKA CENGO DAVRU EDREN FALOZ GERDA HARPU ILGAR KARVA KEMOL LADES LOMET MAVRI MERZU NARDI NEVRO OLTAN PALUR PERVA REVAN RUDAK SARBO SELVI SERPA TARDU TEVRO TILKO TURAB UZMEL VARDU VELKO YAREN YELPA ZERDO ZIMRA BADEM CEVIZ DOLUN EKSAR FERDU GOLEM HISAR INCIR KAMIL KOZAL LIMAN MANDA MISTO NIRVA ORMAN PELIN POYRA RADES ROTAN SAFIR SIMGE SOMAK TOROS TUNCA ULKER VADIR YAKUT YUNUS ZEYTN KIRAZ BULUT MARTI DALGA KUZEY GUNEY AKSAM SEHER LODOS MELTM KEKIK BOZOK DORUK ERGUV'.split(' ');

  const BASARIM = {
    ilk: ['İlk uçuş', 'Bir uçuşu tamamla'], kadife: ['Kadife iniş', '120 fpm altında teker koy'], tereyag: ['Tereyağı', '60 fpm altında teker koy'], bes: ['Beş yıldız', '5 yıldızlı bir uçuş yap'], ustust: ['Seri', 'Üst üste 3 uçuşta en az 4 yıldız'], merkez: ['Tam ortada', 'Orta çizgiden 1 metreden az sapmayla in'],
    gece: ['Gece kuşu', 'Gece iniş yap'], sis: ['Sis perdesi', 'Sisli havada in'], ruzgar: ['Yan yan', '20 knot üzeri yan rüzgârda in'], firtina: ['Fırtına kaptanı', 'Fırtınada güvenle in'], tekmotor: ['Tek motor yeter', 'Motor arızasıyla güvenle in'], planor: ['Planör', 'İki motor da susmuşken piste in'], su: ['Suya iniş', 'Suya, herkesi kurtaracak kadar yumuşak in'],
    boeing: ['Boeing sınıfı', 'İki Boeing tipiyle de uç'], airbus: ['Airbus sınıfı', 'İki Airbus tipiyle de uç'], genis: ['Dev kanatlar', 'Geniş gövdeli bir uçak indir'], kesif: ['Kâşif', '6 farklı havalimanına in'], tumyurt: ['Bütün yurt', 'Bütün havalimanlarına in'], yolcu1: ['Bin yolcu', '1.000 yolcu taşı'], yolcu2: ['On bin yolcu', '10.000 yolcu taşı'], filo: ['Filo sahibi', '3 uçağın olsun'], senaryo: ['Zor işler', 'Bütün zor senaryoları başar'], pasgec: ['Doğru karar', 'Pas geçtikten sonra güvenle in'], bas: ['Baş Pilot', 'En yüksek rütbeye ulaş']
  };

  // =============================================================== terrain and route planning
  let cellM = new Map(), cellD = null;
  const CELL = 2000;
  /** highest terrain (m) of the country raster in a 2 km cell, computed on first use */
  function cell(i, j) {
    if (cellD !== GEO.dem) { cellM = new Map(); cellD = GEO.dem; }
    const k = i * 100003 + j; let v = cellM.get(k); if (v !== undefined) return v;
    v = 0; if (GEO.dem) for (let a = 0; a <= 4; a++) for (let b = 0; b <= 4; b++) { const h = GEO.sample(GEO.dem, (i + a / 4) * CELL, (j + b / 4) * CELL); if (h > v) v = h; }
    cellM.set(k, v); return v;
  }
  /** highest terrain in feet within w NM left and right of a track point */
  function terrFt(x, z, crs, w = 2) {
    const [ux, uz] = dirv(crs + 90), n = Math.max(1, Math.round(w)); let m = 0;
    for (let k = -n; k <= n; k++) { const o = k / n * w * NM; m = Math.max(m, cell(Math.floor((x + ux * o) / CELL), Math.floor((z + uz * o) / CELL))); }
    return m / FT;
  }
  const fineFt = (x, z, crs, w) => { const [ux, uz] = dirv(crs + 90); let m = 0; for (const k of [-1, 0, 1]) m = Math.max(m, GEO.h(x + ux * k * w * NM, z + uz * k * w * NM)); return m / FT; };

  // Climb performance used for planning: [up to feet, feet per NM]
  const CL = [[10000, 380], [25000, 280], [45000, 170]];
  let clK = 1;      // climb gradient factor, reduced while planning with a failed engine
  const climbTo = (alt0, s) => { let h = alt0; for (const [top, g0] of CL) { const g = g0 * clK; if (h >= top) continue; const need = (top - h) / g; if (s <= need) return h + s * g; h = top; s -= need; } return h; };
  const climbDist = (a, b) => { let d = 0; for (const [top, g0] of CL) { const g = g0 * clK; if (a >= top) continue; const t = Math.min(top, b); if (t > a) { d += (t - a) / g; a = t; } } return d; };
  /** Planned descent: altitude (ft) g NM before the threshold. A = {el (ft), L (IF distance), hIf (IF altitude), dF (FAF distance)} */
  function descAt(A, g) {
    if (g <= A.dF) return A.el + 50 + FPNM * g; if (g <= A.L) return A.hIf;
    const h = A.hIf + (g - A.L) * FPNM; if (h <= 10000) return h;
    const at = A.hIf < 10000 ? (10000 - A.hIf) / FPNM + A.L : A.L, lv = A.hIf < 10000 ? 4 : 0;      // 4 NM level at 10 000 ft to slow down to 250 kt
    return g < at + lv ? Math.max(A.hIf, 10000) : h - lv * FPNM;
  }
  const descDist = (A, alt) => { let g = A.L; while (g < 260 && descAt(A, g) < alt) g += .5; return g; };

  const rwyEl = (a, r) => (r.el !== undefined ? r.el : a.el) / FT;
  /** wind components (kt) for a runway heading: {head, cross (+ from the right)} */
  function windOn(w, hdg) { const d = (w.wdir - hdg) * D2R; return { head: w.wind * Math.cos(d), cross: w.wind * Math.sin(d) }; }
  /** Runway directions ordered by preference: [{r, c (cost)}]; of parallel runways one is drawn by lot. */
  function runways(a, type, w, landing, rnd = R) {
    const need = (landing ? NEEDLD : NEEDTO)[type], out = [];
    for (const r of a.rwys) {
      const { head, cross } = windOn(w, r.hdg); let c = Math.abs(cross) * .3 + rnd() * 3;
      if (head < 0) c += -head * 5; if (head < -10) c += 300 - head * 10; if (r.len < need) c += 250 + (need - r.len) * .3; if (landing && !r.ils) c += w.vis < 3000 ? 300 : 20;
      const g = out.find(q => Math.abs(wrap180(q.r.hdg - r.hdg)) < 12); if (!g) out.push({ r, c }); else if (c < g.c) { g.r = r; g.c = c; }
    }
    return out.sort((p, q) => p.c - q.c);
  }

  /** Arrival candidates of one runway: tracks ending at the IF, checked against the terrain. mar = clearance in ft */
  function arrivals(a, r, mar) {
    const el = rwyEl(a, r), T = [r.x, r.z], back = dirv(r.hdg + 180), out = [];
    const leg = (p, crs, d) => { const u = dirv(crs + 180); return [p[0] + u[0] * d * NM, p[1] + u[1] * d * NM]; };
    for (const L of [11, 13.5, 10]) {
      const hIf = Math.ceil((el + 50 + FPNM * (L - 2.5)) / 100) * 100, dF = (hIf - el - 50) / FPNM, A = { el, L, hIf, dF };
      let bad = 0; for (let g = 1; g <= L; g += .5) { const h = descAt(A, g), t = fineFt(T[0] + back[0] * g * NM, T[1] + back[1] * g * NM, r.hdg, .35), agl = h - el; if (h - t < Math.min(g >= dF ? mar : 1100, agl * .42)) bad++; }
      if (bad > (mar < 1200 ? 3 : 0)) continue;
      const IF = [T[0] + back[0] * L * NM, T[1] + back[1] * L * NM];
      const add = (pts, crs, legs, len) => out.push({ A, pts, crs, len, turn: legs.reduce((p, l) => p + Math.abs(l), 0) });
      const ok = (p, q, crs, s0, d) => { for (let s = 0; s <= d; s++) if (descAt(A, L + s0 + s) - terrFt(lerp(p[0], q[0], s / d), lerp(p[1], q[1], s / d), crs, 1.5) < mar) return false; return true; };
      // walk backwards from the IF: base legs and downwinds on both sides
      for (const sd of [1, -1]) for (const a1 of [0, 38]) {
        if (!a1 && sd < 0) continue;
        const c1 = r.hdg + sd * a1, p1 = leg(IF, c1, 8); if (!ok(IF, p1, c1, 0, 8)) continue;
        add([p1, IF], c1, [a1], 8);
        for (const s2 of a1 ? [sd] : [1, -1]) for (const a2 of [45, 90]) {
          const c2 = c1 + s2 * a2, p2 = leg(p1, c2, 9); if (!ok(p1, p2, c2, 8, 9)) continue;
          add([p2, p1, IF], c2, [a1, a2], 17);
          for (const a3 of [50, 85]) { if (a1 + a2 + a3 > 215) continue; const c3 = c2 + s2 * a3, p3 = leg(p2, c3, 10); if (ok(p2, p3, c3, 17, 10)) add([p3, p2, p1, IF], c3, [a1, a2, a3], 27); }
        }
        if (a1) for (const a2 of [38, 80]) { const c2 = c1 - sd * a2, p2 = leg(p1, c2, 9); if (ok(p1, p2, c2, 8, 9)) add([p2, p1, IF], c2, [a1, a2], 17); }
      }
    }
    return out;
  }
  /** terrain under the first part of a climb: fine and narrow near the runway, wider later; s = NM from lift-off */
  const depTerr = (x, z, c, s) => s < 1.2 ? -1e6 : s < 6 ? fineFt(x, z, c, .4) : terrFt(x, z, c, s < 9 ? 1 : 1.5);
  /** Departure candidates from a point with course and altitude; d0s = lengths of the straight part in NM */
  function departures(P, crs, alt0, d0s, crz, mar) {
    const out = [], step = (p, c, d) => { const u = dirv(c); return [p[0] + u[0] * d * NM, p[1] + u[1] * d * NM]; };
    const ok = (p, c, s0, d) => { const u = dirv(c); for (let s = 0; s <= d; s++) { const s1 = s0 + s, h = Math.min(crz, climbTo(alt0, s1)), t = depTerr(p[0] + u[0] * s * NM, p[1] + u[1] * s * NM, c, s1); if (h - t < Math.min(mar, Math.max(-50, (h - alt0) * .42))) return false; } return true; };
    for (const d0 of d0s) {
      if (!ok(P, crs, 0, d0)) continue; const p1 = step(P, crs, d0); out.push({ pts: [p1], crs, len: d0, turn: 0 });
      for (const t1 of [40, -40, 85, -85]) { const c1 = crs + t1; if (!ok(p1, c1, d0, 8)) continue; const p2 = step(p1, c1, 8); out.push({ pts: [p1, p2], crs: c1, len: d0 + 8, turn: Math.abs(t1) }); for (const t2 of [45, 85]) { const c2 = c1 + Math.sign(t1) * t2; if (ok(p2, c2, d0 + 8, 9)) out.push({ pts: [p1, p2, step(p2, c2, 9)], crs: c2, len: d0 + 17, turn: Math.abs(t1) + t2 }); } }
    }
    return out;
  }
  /** distance (NM) used up by half a turn */
  const lead = turn => Math.tan(Math.min(110, Math.abs(turn)) / 2 * D2R) * 2.6;
  function samples(pts, stepNm, f) { let s = 0; for (let i = 1; i < pts.length; i++) { const d = dnm(pts[i - 1], pts[i]), c = trk(pts[i - 1], pts[i]), n = Math.max(1, Math.ceil(d / stepNm)); for (let k = i === 1 ? 0 : 1; k <= n; k++) f(lerp(pts[i - 1][0], pts[i][0], k / n), lerp(pts[i - 1][1], pts[i][1], k / n), s + d * k / n, c, i); s += d; } return s; }

  /**
   * Finds a flyable path. o: {type, to, start:[{x,z,crs,alt (ft),d0:[NM…],c,r}] (one per possible departure), ends:[{r,c}], air (already flying), rnd}
   * → {start, rwy, wps, crzFt, distNm, todNm (distance to go at top of descent), A, a0, mar, s0} or null
   */
  function route(o) {
    const rnd = o.rnd || R, a = APTS[o.to], ac = AC[o.type], cap = Math.min(ac.crzFL * 100, ac.ceil - 1000), est = Math.min(...o.start.map(s => dnm([s.x, s.z], [a.x, a.z]))) * 1.05 + 28;
    // first only runways without strong tailwind, down to 1100 ft clearance; then any runway
    const okS = o.start.filter(s => !(s.c >= 250)), okE = o.ends.filter(e => e.c < 250), S1 = okS.length ? okS : o.start, E1 = okE.length ? okE : o.ends, all = S1.length < o.start.length || E1.length < o.ends.length;
    for (const [mar, st1, en1] of [[1950, S1, E1], [1650, S1, E1], [1150, S1, E1], ...(all ? [[1950, o.start, o.ends], [1150, o.start, o.ends]] : []), [600, o.start, o.ends]]) {
      const deps = [], arrs = [], pairs = [];
      for (const st of st1) for (const d of departures([st.x, st.z], st.crs, st.alt, st.d0, Math.max(clamp(est * 145, 7000, cap), st.alt), mar)) deps.push(Object.assign(d, { st }));
      for (const e of en1) for (const q of arrivals(a, e.r, mar)) arrs.push(Object.assign(q, { e }));
      for (const d of deps) for (const q of arrs) {
        const D = d.pts[d.pts.length - 1], Q = q.pts[0], j = dnm(D, Q), c = trk(D, Q), t1 = Math.abs(wrap180(c - d.crs)), t2 = Math.abs(wrap180(q.crs - c));
        if (t1 > 100 || t2 > 100 || j < lead(t1) + lead(t2) + 1.5) continue;
        const len = d.len + j + q.len + q.A.L; let cost = len + (d.turn + q.turn + t1 + t2) * .05 + (d.st.c || 0) + q.e.c;
        if (o.air) cost += Math.max(0, d.st.alt - descAt(q.A, len)) * .02;            // too high for a short path: prefer a longer one
        pairs.push({ d, q, cost });
      }
      pairs.sort((p, q) => p.cost - q.cost);
      for (const P of pairs.slice(0, 50)) { const f = finish(P, o, mar, rnd); if (f) return f; }
    }
    return null;
  }
  /** Adds bends, cruise level and waypoint data to a departure/arrival pair; null when terrain is too close */
  function finish(P, o, mar, rnd) {
    const { d, q } = P, ac = AC[o.type], A = q.A, T = [q.e.r.x, q.e.r.z], S0 = [d.st.x, d.st.z], D = d.pts[d.pts.length - 1], Q = q.pts[0], j = dnm(D, Q), c = trk(D, Q), a0 = d.st.alt, cap = Math.min(ac.crzFL * 100, ac.ceil - 1000);
    for (let tr = 0; tr < 4; tr++) {
      const mid = [], nb = j > 260 ? 2 : j > 110 ? 1 : 0, amp = tr === 3 ? 0 : j * NM * (.02 + .035 * rnd()) * (rnd() < .5 ? -1 : 1), u = dirv(c), v = dirv(c + 90);
      for (let i = 1; i <= nb; i++) { const f = nb === 1 ? .42 + .16 * rnd() : i / 3 + .06 * (rnd() - .5), s = amp * (i === 2 ? (rnd() < .5 ? .6 : -.5) : 1); mid.push([D[0] + u[0] * j * f * NM + v[0] * s, D[1] + u[1] * j * f * NM + v[1] * s]); }
      const pts = [S0, ...d.pts, ...mid, ...q.pts, T]; let tot = 0; for (let i = 1; i < pts.length; i++) tot += dnm(pts[i - 1], pts[i]);
      // cruise level: the highest one (odd eastbound, even westbound) that leaves some level flight
      const odd = wrap360(trk(S0, T) + GEO.conv(S0[0], S0[1])) < 180; let crz = 0;
      if (o.air && a0 > 9000) crz = Math.min(cap, Math.round(a0 / 1000) * 1000);
      else for (let h = Math.floor(cap / 1000) * 1000; h >= 5000; h -= 1000) { if (h > 9000 && (h / 1000 % 2 === 1) !== odd) continue; if (climbDist(a0, h) + descDist(A, h) <= tot * .86 - (tot > 200 ? 12 : 2)) { crz = h; break; } }
      if (crz < A.hIf + 500) crz = Math.ceil((A.hIf + 1000) / 1000) * 1000;
      const alt = s => Math.min(crz, Math.max(a0, climbTo(a0, s)), descAt(A, tot - s)), legT = pts.map(() => 0); let low = 0;
      samples(pts, 1, (x, z, s, cr, i) => { if (tot - s <= A.L) return; const near = s <= d.len, t = near ? depTerr(x, z, cr, s) : terrFt(x, z, cr, 2), h = alt(s); legT[i] = Math.max(legT[i], t); if (h - t < (near ? Math.min(mar, Math.max(-50, (h - a0) * .42)) : mar)) low++; });
      if (low) { if (!nb) return null; continue; }
      // waypoints
      const used = new Set(), name = () => { let n; do n = pick(WPN, rnd); while (used.has(n)); used.add(n); return n; }, wps = [], big = ac.aisles > 1, nD = d.pts.length, tod = Math.min(tot, descDist(A, crz)); let s = 0, last = a0, down = false, vm = 999;
      for (let i = 1; i < pts.length; i++) {
        s += dnm(pts[i - 1], pts[i]); const g = tot - s, e = pts.length - 1 - i, w = { n: '', x: pts[i][0], z: pts[i][1], alt: 0, spd: 0, k: 'yol', msa: Math.ceil((legT[i] + 1000) / 100) * 100 };
        let h = alt(s); if (g < tod) h = Math.ceil(h / 100) * 100; else h = Math.floor(h / 100) * 100;
        if (g >= tod - .01 && !down) h = Math.max(h, Math.min(last, crz)); else { down = true; if (wps.length && last >= A.hIf) h = Math.min(h, Math.max(last, A.hIf)); }
        h = Math.min(h, crz);
        if (i <= nD) { w.k = 'dep'; w.spd = h < 10000 ? 250 : 0; } else if (g < tod) w.spd = h < 10000 ? 250 : 0;
        if (e === 2) { w.k = 'iaf'; w.spd = big ? 220 : 210; }
        if (e === 1) { w.k = 'if'; w.spd = big ? 190 : 180; h = A.hIf; w.msa = Math.min(w.msa, A.hIf); }
        if (e === 0) {                      // the FAF lies between the IF and the threshold
          const b = dirv(q.e.r.hdg + 180); wps.push({ n: 'FAF' + q.e.r.id.slice(0, 2), x: T[0] + b[0] * A.dF * NM, z: T[1] + b[1] * A.dF * NM, alt: A.hIf, spd: big ? 170 : 160, k: 'faf', msa: A.hIf });
          w.k = 'rwy'; w.n = 'RW' + q.e.r.id; h = Math.round(A.el + 50); w.spd = ac.vref + 5; w.msa = h;
        }
        w.alt = last = h; if (w.spd && g < tod) { vm = Math.min(vm, w.spd); w.spd = vm; }
        if (!w.n) w.n = name(); wps.push(w);
      }
      return { start: d.st, rwy: q.e.r, wps, crzFt: crz, distNm: tot, todNm: tod, A, a0, mar, s0: S0 };
    }
    return null;
  }
  const depStart = (r, el, c) => { const f = .65, k = r.len / NM * .35; return { x: lerp(r.x, r.x2, f), z: lerp(r.z, r.z2, f), crs: r.hdg, alt: el, d0: [k + 4, k + 6.5], c, r }; };
  /** Last resort: a plain straight-in path well above the terrain, so that a flight can always be created */
  function plainRoute(o) {
    const a = APTS[o.to], st = o.start[0], r = o.ends[0].r, el = rwyEl(a, r), hIf = Math.ceil((el + 50 + FPNM * 9.5) / 100) * 100, A = { el, L: 12, hIf, dF: (hIf - el - 50) / FPNM }, b = dirv(r.hdg + 180), u = dirv(st.crs), at = g => [r.x + b[0] * g * NM, r.z + b[1] * g * NM];
    const pts = [[st.x, st.z], [st.x + u[0] * st.d0[0] * NM, st.z + u[1] * st.d0[0] * NM], at(20), at(12), at(A.dF), at(0)]; let tot = 0; for (let i = 1; i < 6; i++) tot += dnm(pts[i - 1], pts[i]);
    let m = 0; samples(pts.slice(0, 4), 1, (x, z, s, c) => { m = Math.max(m, terrFt(x, z, c)); }); const crz = clamp(Math.ceil((m + 2000) / 1000) * 1000, Math.ceil((hIf + 1000) / 1000) * 1000, AC[o.type].ceil - 1000);
    const al = [0, Math.min(crz, climbTo(st.alt, st.d0[0])), Math.min(crz, descAt(A, 20)), hIf, hIf, el + 50].map(v => Math.round(v / 100) * 100), k = ['', 'dep', 'iaf', 'if', 'faf', 'rwy'], n = ['', 'ALBOR', 'KARVA', 'MERZU', 'FAF' + r.id.slice(0, 2), 'RW' + r.id], sp = [0, 250, 210, 180, 160, AC[o.type].vref + 5];
    return { start: st, rwy: r, wps: pts.map((p, i) => ({ n: n[i], x: p[0], z: p[1], alt: al[i], spd: sp[i], k: k[i], msa: i > 2 ? al[i] : crz })).slice(1), crzFt: crz, distNm: tot, todNm: descDist(A, crz), A, a0: st.alt, mar: 0, s0: pts[0], duz: true };
  }

  // =============================================================== weather
  const WK = ['acik', 'parcali', 'kapali', 'yagmur', 'firtina', 'sis', 'kar', 'yanruzgar'];
  /** Weather for an airport: a WX.set-ready object {id, …overrides} with cloud bases above the airport's own elevation. */
  function makeWx(icao, id, tod, doy, rnd = R, easy = 0) {
    const a = APTS[icao], winter = Math.cos((doy - 15) / 365 * 2 * Math.PI), f = info(icao).wx || {};
    if (!WX_PRESETS[id]) {
      const w = { acik: 4 - winter, parcali: 3.4, kapali: 1.4 + winter * .8, yagmur: .9 + winter * .4, firtina: .25, sis: winter > 0 && (tod < 9 || tod > 21) ? .5 : .1, kar: a.el > 700 ? Math.max(0, winter - .3) * 2 : winter > .85 ? .25 : 0, yanruzgar: .35 };
      let s = 0; for (const k of WK) { w[k] *= f[k] === undefined ? 1 : f[k]; if (easy && (k === 'firtina' || k === 'sis' || k === 'yanruzgar')) w[k] *= .15; s += w[k]; }
      let u = rnd() * s; id = 'acik'; for (const k of WK) { u -= w[k]; if (u <= 0) { id = k; break; } }
    }
    const p = clone(WX_PRESETS[id]), r0 = a.rwys[0], v = rnd(), o = { id, ad: p.ad };
    o.wind = Math.max(1, Math.round(p.wind * (.75 + .5 * rnd()))); o.gust = p.gust; o.turb = p.turb; o.vis = p.vis; o.rain = p.rain; o.snow = p.snow; o.th = p.th; o.qnh = p.qnh + Math.round((rnd() - .5) * 6);
    const side = rnd() < .5 ? 0 : 180; o.wdir = Math.round(wrap360(id === 'yanruzgar' ? r0.hdg + side + (rnd() < .5 ? 1 : -1) * (65 + 20 * rnd()) : r0.hdg + side + (v - .5) * 90));
    o.T = Math.round(p.T - winter * 7 - Math.max(0, a.el - 100) * .0055 - (tod < 7 || tod > 20 ? 4 : 0)); if (id === 'kar') o.T = Math.min(0, o.T); if (id === 'yagmur' || id === 'firtina') o.T = Math.max(2, o.T);
    o.cl = p.cl.map(c => c.base > 6000 ? c : Object.assign(c, { base: c.base + a.el, top: c.top + a.el })); o.el = a.el; return o;
  }
  const wxText = w => { const p = WX_PRESETS[w.id] || WX_PRESETS.acik; return `${p.ad}, ${Math.round(w.T)}°C, rüzgâr ${Math.round(w.wind)} knot${w.gust > 3 ? ' (hamle ' + Math.round(w.wind + w.gust) + ')' : ''}, görüş ${w.vis >= 10000 ? '10 km+' : w.vis >= 2000 ? nfmt(w.vis / 1000, 0) + ' km' : nfmt(Math.round(w.vis / 50) * 50) + ' m'}`; };
  let wxK = -1;
  function applyWx(w, tod, doy) { const o = clone(w); delete o.id; delete o.ad; delete o.el; o.doy = doy; if (tod !== undefined) o.tod = ((tod % 24) + 24) % 24; WX.set(w.id, o); wxK = -1; }
  /** Slow blend from departure to destination weather; also writes WX.turb (turbulence areas) */
  function blendWx() {
    const F = FLT; if (!F.wx0 || !F.wx1) return; const k = sstep(.3, .78, F.prog || 0), a = F.wx0, b = F.wx1, T = F.turbArea;
    WX.area = T ? 1 : 0; WX.turb = lerp(a.turb, b.turb, k) + (T ? T.g * sstep(0, 15, T.t) * sstep(0, 15, T.d - T.t) : 0);
    if (Math.abs(k - wxK) < .02 && !(k !== wxK && (k === 0 || k === 1))) return; const first = wxK < 0, was = WX.id; wxK = k;
    for (const n of ['wind', 'gust', 'rain', 'snow', 'T', 'qnh']) WX[n] = lerp(a[n], b[n], k); WX.vis = Math.exp(lerp(Math.log(a.vis), Math.log(b.vis), k));
    WX.wdir = wrap360(a.wdir + wrap180(b.wdir - a.wdir) * k); WX.th = k < .5 ? a.th : b.th; WX.wet = WX.rain > .1 ? 1 : 0;
    WX.cl = k <= 0 ? clone(a.cl) : k >= 1 ? clone(b.cl) : [...a.cl.map(c => Object.assign({}, c, { cov: c.cov * (1 - k) })), ...b.cl.map(c => Object.assign({}, c, { cov: c.cov * k }))].filter(c => c.cov > .02);
    WX.id = k < .5 ? a.id : b.id; if (!first || WX.id !== was) BUS.emit('wx', WX);
  }

  // =============================================================== stands, taxi, passengers, fuel
  function chooseStand(a, type, rnd, not) {
    const E = wide(type); let l = (a.stands || []).filter(s => s.id !== not); if (!l.length) l = a.stands || [];
    let c = l.filter(s => E ? s.size === 'E' : s.size !== 'E'); if (!c.length) c = l;
    const b = c.filter(s => s.k === 'kopru'); if (b.length && (E || rnd() < .85)) c = b;
    return c.length ? pick(c, rnd) : { id: '1', dx: 0, dz: 0, hdg: 0, k: 'acik', size: 'E' };
  }
  /** CG position of an aircraft parked on a stand (the stand point is the nose-wheel stop) */
  function standPos(a, s, type) { const u = dirv(s.hdg), d = -AC[type].zN; return { x: a.x + s.dx - u[0] * d, z: a.z + s.dz - u[1] * d, hdg: s.hdg }; }
  /** holding point of a runway direction, world [x,z] */
  function holdPt(a, r) { const h = a.hold && a.hold[r.id]; if (h) return [a.x + h[0], a.z + h[1]]; const u = dirv(r.hdg + 90); return [r.x + u[0] * 95, r.z + u[1] * 95]; }
  /** where the aircraft lines up: on the centreline just after the holding point → {x,z,hdg,s (m from the threshold)} */
  function lineup(a, r) { const h = holdPt(a, r), u = dirv(r.hdg), s = clamp((h[0] - r.x) * u[0] + (h[1] - r.z) * u[1], 20, r.len * .3) + 40; return { x: r.x + u[0] * s, z: r.z + u[1] * s, hdg: r.hdg, s }; }
  const safeTaxi = (a, p, q) => { try { return a.graph && a.graph.nodes.length ? GEO.taxi(a, p[0], p[1], q[0], q[1]) : [p, q]; } catch (e) { return [p, q]; } };
  const noDup = l => l.filter((q, i) => !i || Math.hypot(q[0] - l[i - 1][0], q[1] - l[i - 1][1]) > 1);
  function taxiOut(a, r, p) { const l = lineup(a, r), u = dirv(r.hdg); return noDup([...safeTaxi(a, p, holdPt(a, r)), [l.x - u[0] * 40, l.z - u[1] * 40], [l.x, l.z]]); }
  /** taxiway letters along a path, in order, without repeats: ['B','A'] */
  function taxiNames(a, pts) {
    const out = []; if (!a.twys) return out;
    for (let i = 1; i < pts.length; i++) {
      const mx = (pts[i][0] + pts[i - 1][0]) / 2 - a.x, mz = (pts[i][1] + pts[i - 1][1]) / 2 - a.z; let b = null, bd = 14;
      for (const w of a.twys) for (let k = 1; k < w.pts.length; k++) { const [x1, z1] = w.pts[k - 1], [x2, z2] = w.pts[k], dx = x2 - x1, dz = z2 - z1, t = clamp(((mx - x1) * dx + (mz - z1) * dz) / (dx * dx + dz * dz || 1), 0, 1), d = Math.hypot(mx - x1 - dx * t, mz - z1 - dz * t); if (d < bd) { bd = d; b = w.n; } }
      if (b && /^[A-Z]{1,2}\d{0,2}$/.test(b) && !out.includes(b)) out.push(b);
    }
    return out;
  }
  const SEATL = t => t === 'b77w' ? 'ABCDEFGHJK' : t === 'a359' ? 'ABCDEGHJK' : 'ABCDEF';
  /** up to 60 people: {id, ad, soyad, yas, c:'k'|'e', seat:'12A', sira, harf, miz (temperament), grup (story id), mem 0..100, durum, kemer} */
  function makePax(type, n, hik, rnd) {
    const m = Math.min(60, n), L = SEATL(type), rows = Math.floor(AC[type].seats / L.length), used = new Set(), out = [], g = Math.min(hik.n || 0, m), gr = 2 + Math.floor(rnd() * Math.max(1, rows - 2 - g / L.length));
    for (let i = 0; i < m; i++) {
      const inG = i < g; let k = 0, row, l; do { if (inG && k < 40) { row = gr + Math.floor((i + k) / L.length); l = L[(i + k) % L.length]; } else { row = 1 + Math.floor(rnd() * rows); l = L[Math.floor(rnd() * L.length)]; } k++; } while (used.has(row + l) || row > rows); used.add(row + l);
      const yas = inG ? Math.round(lerp(hik.yas[0], hik.yas[1], hik.n < 4 ? i / (hik.n - 1) : rnd())) : rnd() < .12 ? 2 + Math.floor(rnd() * 14) : 18 + Math.floor(Math.pow(rnd(), 1.3) * 62);
      const c = inG && hik.c ? hik.c : hik.id === 'gelin' && inG ? 'ke'[i] : rnd() < .5 ? 'k' : 'e', soy = pick(SOY, rnd);
      out.push({ id: i, ad: pick(c === 'k' ? KAD : ERK, rnd), soyad: inG && i && ['gelin', 'bebek', 'dede'].includes(hik.id) ? out[0].soyad : soy, yas, c, seat: row + l, sira: row, harf: l, miz: pick(MIZ, rnd), grup: inG ? hik.id : '', mem: 72 + Math.round(rnd() * 14), durum: 'sakin', kemer: 1 });
    }
    return out;
  }
  /** kg: {taksi, sefer, yedek (alternate), son (30 min), ek, toplam (block), birak (at landing), saat} */
  function fuelPlan(type, distNm, crzFt, altNm = 100) {
    const b = FUELB[type], g = wide(type), tas = 230 + clamp(crzFt / 350, 0, 105) * 2.2, saat = distNm / tas, low = 1 + clamp((30000 - crzFt) / 30000, 0, 1) * .25;
    const taksi = g ? 550 : 220, sefer = Math.round(saat * b * low + (g ? 3300 : 1050) * clamp(crzFt / 35000, .15, 1)), yedek = Math.round(altNm / 300 * b * 1.15), son = Math.round(b * .5), ek = Math.round(sefer * .05 + b * .12);
    const toplam = Math.min(AC[type].fuelMax, Math.ceil((taksi + sefer + yedek + son + ek) / 100) * 100), o = { taksi, sefer, yedek, son, ek, toplam, birak: toplam - taksi - sefer, saat };
    return Object.defineProperty(o, 'valueOf', { value: () => toplam });              // used as a plain number by the instruments and the briefing
  }
  const blockH = (type, distNm, crz) => fuelPlan(type, distNm, crz).saat + .12 + .26;      // climb and approach allowance + taxi

  // =============================================================== career
  const homeApt = () => APTS.LTFM ? 'LTFM' : Object.keys(APTS)[0];
  /** o: {type:'b738'|'a20n'|…, ad (captain's name), tohum (seed)} */
  function newCareer(o = {}) {
    CAREER = { v: 1, basladi: !!o.type, pilot: o.ad || 'Kaptan', para: TL.basla, borc: 0, itibar: 50, xp: 0, rutbe: RUTBE[0][1], yildiz: 3, gun: 1, doy0: 120, saat: 7.5, loc: homeApt(), tohum: (o.tohum || Math.floor(R() * 1e9)) >>> 0,
      sefer: 0, saatler: 0, sonTip: AC[o.type] ? o.type : 'b738', filo: [], hat: {}, defter: [], rekor: {}, basarim: {}, sc: {}, seri: 0, ist: { ucus: 0, yolcu: 0, saat: 0, nm: 0, kaza: 0, yakit: 0, gelir: 0, gider: 0, tip: {}, apt: {} }, gunluk: [], ayar: {} };
    addPlane(AC[o.type] ? o.type : 'b738', 'kira'); offers = null; return CAREER;
  }
  function addPlane(type, sahip) { let n = 0, reg; do { reg = 'TC-I' + 'LMNPRSTUVYZ'[n / 26 | 0] + String.fromCharCode(65 + n % 26); n++; } while (CAREER.filo.some(f => f.reg === reg)); const p = { type, reg, sahip, kondisyon: 100, saat: 0, inis: 0, ad: AC[type].ad }; CAREER.filo.push(p); return p; }
  /** Price list for the hangar screen: [{type, ad, kira (deposit), satin (down payment), var, sahip, gunlukGelir, koltuk}] */
  function market() { return Object.keys(AC).map(t => { const k = wide(t) ? 'g' : 'd', own = CAREER.filo.filter(f => f.type === t); return { type: t, ad: AC[t].ad, kira: TL.kira[k], satin: TL.pesinat[k], var: own.length, sahip: own.some(f => f.sahip === 'mal') ? 'mal' : own.length ? 'kira' : '', gunlukGelir: Math.round(TL.ekipUcak[k] * CAREER.itibar / 60), koltuk: AC[t].seats }; }); }
  function lease(type) { const c = TL.kira[wide(type) ? 'g' : 'd']; if (CAREER.para < c) return { ok: false, txt: `Depozito için ${tl(c)} gerekiyor. Serbest modlarda bu uçakla şimdi de uçabilirsin.` }; CAREER.para -= c; const p = addPlane(type, 'kira'); offers = null; checkAch(); return { ok: true, txt: `${AC[type].ad} (${p.reg}) filoya katıldı.`, ucak: p }; }
  function buy(type) {
    const k = wide(type) ? 'g' : 'd', c = TL.pesinat[k], old = CAREER.filo.find(f => f.type === type && f.sahip === 'kira'), pay = Math.max(0, c - (old ? TL.kira[k] : 0)); if (CAREER.para < pay) return { ok: false, txt: `Peşinat için ${tl(pay)} gerekiyor.` };
    CAREER.para -= pay; let p = old; if (old) old.sahip = 'mal'; else p = addPlane(type, 'mal'); offers = null; checkAch(); return { ok: true, txt: `${p.reg} artık senin. Uçuş başına kira yerine küçük bir taksit ödeyeceksin.`, ucak: p };
  }
  function giveBack(reg) { const i = CAREER.filo.findIndex(f => f.reg === reg); if (i < 0 || CAREER.filo.length < 2) return { ok: false, txt: 'Filoda en az bir uçak kalmalı.' }; const f = CAREER.filo[i], k = wide(f.type) ? 'g' : 'd', back = f.sahip === 'mal' ? TL.pesinat[k] * .8 : TL.kira[k] * .9; CAREER.filo.splice(i, 1); CAREER.para += back; offers = null; return { ok: true, txt: `${f.reg} iade edildi: +${tl(back)}` }; }
  function service(reg) { const f = CAREER.filo.find(q => q.reg === reg); if (!f) return { ok: false, txt: 'Uçak bulunamadı.' }; const c = Math.round((100 - f.kondisyon) * (wide(f.type) ? 9000 : 4000)); CAREER.para -= c; f.kondisyon = 100; bank(); return { ok: true, txt: `${f.reg} bakımdan çıktı: ${tl(-c)}` }; }
  const hatKey = (a, b) => a < b ? a + '-' + b : b + '-' + a;
  function openRoute(a, b) { if (!APTS[a] || !APTS[b] || a === b) return { ok: false, txt: 'Geçersiz hat.' }; const k = hatKey(a, b); if (CAREER.hat[k]) return { ok: false, txt: 'Bu hat zaten açık.' }; if (CAREER.para < TL.hatAc) return { ok: false, txt: `Hat açmak ${tl(TL.hatAc)}.` }; CAREER.para -= TL.hatAc; CAREER.hat[k] = { ucus: 0, gun: CAREER.gun }; offers = null; return { ok: true, txt: `${AD(a)} – ${AD(b)} hattı açıldı. Doluluk artar, her gün ${tl(TL.hatGun)} civarı kazandırır.` }; }
  function bank() { while (CAREER.para < 0) { CAREER.para += 5e6; CAREER.borc += 5e6; note('Kasa eksiye düştü; banka 5.000.000 ₺ kredi verdi. Uçmaya devam!', 'uyari'); } }
  /** Ends the day: income of the other crews and open routes, office cost. → {gun, kalem:[{ad,tl}], net} */
  function nextDay() {
    const C = CAREER, it = C.itibar / 60, kalem = [], rest = C.filo.slice(1), nh = Object.keys(C.hat).length;
    if (rest.length) kalem.push({ ad: `Diğer ekiplerin uçuşları (${rest.length} uçak)`, tl: Math.round(rest.reduce((s, f) => s + TL.ekipUcak[wide(f.type) ? 'g' : 'd'], 0) * it) }); if (nh) kalem.push({ ad: `Açık hatlar (${nh})`, tl: Math.round(Math.min(nh, 12) * TL.hatGun * it) });
    kalem.push({ ad: 'Merkez ofis ve reklam', tl: -TL.merkezGun }); if (C.borc > 0 && C.para > 4e6) { const p = Math.min(C.borc, 1e6); C.borc -= p; kalem.push({ ad: 'Kredi taksiti', tl: -p }); }
    const o = { gun: C.gun, kalem, net: kalem.reduce((s, k) => s + k.tl, 0) }; C.para += o.net; C.itibar += (50 - C.itibar) * .01; bank(); C.gunluk.unshift(o); C.gunluk.length = Math.min(14, C.gunluk.length); C.gun++; C.saat = 7; offers = null; return o;
  }
  const doyNow = () => (CAREER.doy0 + CAREER.gun - 1) % 365 + 1;

  // ---- offers
  let offers = null, offerKey = '', sefer0 = null;   // sefer0: the offer now being flown
  const fareOf = nm => 1400 + 3.3 * nm;
  function estimate(type, nm, nPax, fare, block, kargo, sahip, fuelKg) {
    const k = wide(type) ? 'g' : 'd', p = Math.round;
    return [{ ad: `Bilet (${nPax} yolcu × ${nfmt(fare)} ₺)`, tl: p(nPax * fare) }, { ad: `Kargo (${nfmt(kargo)} kg)`, tl: p(kargo * TL.kargoKg) }, { ad: `Yakıt (${nfmt(fuelKg)} kg)`, tl: -p(fuelKg * TL.yakit) }, { ad: 'Ekip', tl: -p(TL.ekip[k][0] + TL.ekip[k][1] * block) }, { ad: 'Yer hizmeti ve ikram', tl: -p(TL.yer[k] + nPax * TL.ikram) },
      { ad: 'İniş ve yolcu harcı', tl: -p(AC[type].mlw / 1000 * TL.inisTon + nPax * TL.yolcuHarc) }, { ad: 'Hava seyrüsefer', tl: -p(nm * TL.seyrusefer[k]) }, { ad: 'Bakım payı', tl: -p(TL.bakim[k][0] + TL.bakim[k][1] * block) }, { ad: sahip === 'mal' ? 'Uçak taksiti' : 'Uçak kirası', tl: -p((TL.kiraUcus[k][0] + TL.kiraUcus[k][1] * block) * (sahip === 'mal' ? .35 : 1)) }].filter(q => q.tl);
  }
  function wpick(ids, r) { let s = 0; for (const i of ids) s += info(i).talep; let u = r() * s; for (const i of ids) { u -= info(i).talep; if (u <= 0) return i; } return ids[ids.length - 1]; }
  /** Today's offered flights (about 10) sorted by departure time; stable until a flight is finished or the day ends. */
  function flights() {
    if (!CAREER) newCareer(); const C = CAREER, key = [C.tohum, C.gun, C.loc, C.filo.length, C.ist.ucus, C.basladi ? 1 : 0, C.yarim ? C.yarim.id + C.yarim.w : ''].join('/'); if (offers && offerKey === key) return offers;
    const r = rng((C.tohum ^ Math.imul(C.gun, 7919) ^ Math.imul(C.ist.ucus + 1, 104729)) >>> 0), ids = Object.keys(APTS), out = [], seen = new Set(), types = C.basladi ? [...new Set(C.filo.map(f => f.type))] : ['b738', 'a20n'], n = Math.min(10, ids.length * (ids.length - 1)); let guard = 0;
    while (out.length < n && guard++ < 400) {
      const from = out.length < 6 && APTS[C.loc] ? C.loc : wpick(ids, r), to = wpick(ids, r); if (to === from || seen.has(from + to) && guard < 200) continue; if (dist2(from, to) < 60 && r() < .9) continue;
      seen.add(from + to); let dep = Math.max(C.saat + .4, 6) + out.length * .9 * r() + r() * 1.5; if (r() < .15) dep = 20 + r() * 2.5; if (dep > 23.4) dep = 23.4 - r();
      out.push(offer({ from, to, type: out.length < types.length ? types[out.length] : C.basladi ? pick(types, r) : types[out.length % 2], dep: Math.round(dep * 12) / 12, rnd: r, kariyer: true }));
    }
    out.sort((a, b) => a.dep - b.dep); const y = C.yarim; if (y) {      // the flight left in the air comes first, whatever else the board shows
      const i = out.findIndex(f => f.id === y.id), h = i >= 0 ? out.splice(i, 1)[0] : y.o && APTS[y.o.from] && APTS[y.o.to] && AC[y.o.type] ? lazy(clone(y.o)) : null; if (h) { h.devam = y; h.stand = 'Havada'; out.unshift(h); }
    } offerKey = key; return offers = out;
  }
  /** One flight offer. o: {from,to,type,dep (h),doy,rnd,kariyer,wx0,wx1 (preset ids),hik (story id)} */
  function offer(o) {
    const r = o.rnd || R, C = CAREER, A = APTS[o.from], B = APTS[o.to], dir = dist2(o.from, o.to), type = AC[o.type] ? o.type : 'b738', nm = Math.round(dir * 1.06 + 26), ac = AC[type], doy = o.doy || (C ? doyNow() : 172), crz = clamp(nm * 140, 6000, ac.crzFL * 100), blk = blockH(type, nm, crz), dep = o.dep === undefined ? 10 : o.dep;
    const tb = info(o.to).tur, hs = HIK.filter(h => h.id !== 'halk' && (!h.to || h.to.includes(o.to)) && (!h.tur || h.tur === tb)), sp = hs.filter(h => h.to || h.tur), hik = HIK.find(h => h.id === o.hik) || (r() < .72 ? pick(sp.length && r() < .4 ? sp : hs, r) : HIK[HIK.length - 1]);
    const hat = C && C.hat[hatKey(o.from, o.to)], load = clamp(.58 + .34 * r() + (hat ? .07 : 0) + ((C ? C.itibar : 50) - 50) * .002 - (wide(type) ? .1 : 0), .35, 1), nPax = Math.max(hik.n + 6, Math.min(ac.seats, Math.round(ac.seats * load)));
    let fare = Math.round(fareOf(dir) * (.9 + .25 * r()) * (C ? .9 + C.itibar / 500 : 1) / 10) * 10, kargo = Math.round((wide(type) ? 5000 + 9000 * r() : 300 + 1500 * r()) / 50) * 50, easy = C && C.ist.ucus < 4;
    const wx0 = makeWx(o.from, o.wx0, dep, doy, r, easy), wx1 = makeWx(o.to, o.wx1, dep + blk, doy, r, easy), fp = fuelPlan(type, nm, crz), pl = C && C.filo.find(f => f.type === type), est = () => estimate(type, nm, nPax, fare, blk, kargo, pl ? pl.sahip : 'kira', fp.sefer + fp.taksi); let kal = est();
    const eksik = (wide(type) ? 60000 + 300 * nm : 12000 + 60 * nm) * (.85 + load * .3) - kal.reduce((s, k) => s + k.tl, 0); if (eksik > 0) { fare += Math.ceil(eksik / nPax / 10) * 10; kal = est(); }   // tickets are never sold below cost
    const hard = w => ({ firtina: 2.4, yanruzgar: 1.8, sis: 1.6, kar: 1.2, yagmur: .8, kapali: .3 })[w.id] || 0, ar = (dep + blk) % 24, no = 100 + Math.floor(r() * 880);
    const f = { id: 'f' + Math.floor(r() * 1e9).toString(36), no: 'IL ' + no, from: o.from, to: o.to, fromAd: AD(o.from), toAd: AD(o.to), type, tipAd: ac.ad, dep, arr: dep + blk, blokSaat: blk, distNm: nm, nPax, doluluk: nPax / ac.seats, fare, kargo, wx0, wx1, hava0: wxText(wx0), hava1: wxText(wx1), hik: { id: hik.id, ad: hik.ad, txt: hik.txt, n: hik.n, need: hik.need, b: hik.b || 1, yas: hik.yas, c: hik.c },
      tahmin: { kalem: kal, net: kal.reduce((s, k) => s + k.tl, 0) }, zorluk: clamp(Math.round(1 + hard(wx1) + hard(wx0) * .5 + (ar > 20 || ar < 6 ? .6 : 0) + (['LTCG', 'LTCI', 'LTFE'].includes(o.to) ? .6 : 0)), 1, 5), kariyer: !!o.kariyer, doy, tohum: Math.floor(r() * 1e9) };
    f.kazanc = f.tahmin.net; f.stand = chooseStand(A, type, r).id;
    return lazy(f);
  }
  /** the route of an offer is only computed when someone looks */
  function lazy(f) { for (const k of ['rwy', 'rwyTo', 'crzFt', 'fuelPlan']) Object.defineProperty(f, k, { enumerable: false, configurable: true, get: () => { const p = routeOf(f).p; return k === 'rwy' ? p.start.r.id : k === 'rwyTo' ? p.rwy.id : k === 'crzFt' ? p.crzFt : fuelPlan(f.type, p.distNm, p.crzFt); } }); return f; }
  /** route of an offer, cached on the offer unless runways are forced → {p, r (random source after planning)} */
  function routeOf(f, o = {}) {
    const free = !o.rwy && !o.rwyTo; if (free && f._p && f._p.w0 === f.wx0.wdir && f._p.w1 === f.wx1.wdir) return f._p;
    const r = rng(f.tohum), A = APTS[f.from], B = APTS[f.to], type = f.type, fD = o.rwy && GEO.rwy(A, o.rwy), fE = o.rwyTo && GEO.rwy(B, o.rwyTo);
    const deps = fD ? [{ r: fD, c: 0 }] : runways(A, type, f.wx0, false, r), ends = fE ? [{ r: fE, c: 0 }] : runways(B, type, f.wx1, true, r), ro = { type, to: f.to, ends, rnd: r, start: deps.map(d => depStart(d.r, rwyEl(A, d.r), d.c)) }, res = { p: route(ro) || plainRoute(ro), w0: f.wx0.wdir, w1: f.wx1.wdir };
    if (free) Object.defineProperty(f, '_p', { value: res, enumerable: false, configurable: true, writable: true }); return res;
  }

  // =============================================================== flight creation
  const DIG = ['sıfır', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz'], spell = s => String(s).split('').map(d => /\d/.test(d) ? DIG[+d] : d).join(' ');
  const REG = { b738: 'TC-ILA', a20n: 'TC-ILB', b77w: 'TC-ILC', a359: 'TC-ILD' };
  /** Builds an FLT object from an offer (or from {from,to,type,…}); does not place the aircraft or change S. */
  function plan(f, o = {}) {
    if (!f.wx0 || !f.wx0.cl) f = offer(Object.assign({ rnd: rng((R() * 1e9) >>> 0) }, f));
    if (AC[o.type] && o.type !== f.type) f = offer({ from: f.from, to: f.to, type: o.type, dep: f.dep, kariyer: f.kariyer, hik: f.hik.id, rnd: rng(f.tohum), doy: f.doy, wx0: f.wx0.id, wx1: f.wx1.id });
    const r = rng(f.tohum ^ 0x5bd1), A = APTS[f.from], B = APTS[f.to], type = f.type, ac = AC[type], wx0 = clone(f.wx0), wx1 = clone(f.wx1), p = routeOf(f, o).p, rw = p.start.r;
    const st = A.stands.find(s => s.id === (o.stand || f.stand)) || chooseStand(A, type, r), stTo = chooseStand(B, type, r, f.from === f.to ? st.id : null), sp = standPos(A, st, type), sp2 = standPos(B, stTo, type), fp = fuelPlan(type, p.distNm, p.crzFt), no = +f.no.replace(/\D/g, ''), plane = f.kariyer && CAREER && CAREER.filo.find(q => q.type === type), taxiPts = taxiOut(A, rw, [sp.x, sp.z]);
    let zfw = Math.min(ac.mzfw, ac.oew + f.nPax * 95 + f.kargo); if (zfw + fp.birak > ac.mlw) zfw = ac.mlw - fp.birak; if (zfw + fp.toplam > ac.mtow) zfw = ac.mtow - fp.toplam;
    return { no: f.no, cs: 'İlay ' + spell(no), num: no, from: f.from, to: f.to, type, reg: plane ? plane.reg : REG[type], stand: st.id, standTo: stTo.id, rwy: rw.id, rwyTo: p.rwy.id, wps: clone(p.wps), crzFt: p.crzFt, distNm: Math.round(p.distNm), todNm: p.todNm, pax: makePax(type, f.nPax, f.hik, r), nPax: f.nPax, kargo: f.kargo, bag: f.nPax * 14 + f.kargo, fare: f.fare, fuelPlan: fp, dep: f.dep, arr: f.dep + blockH(type, p.distNm, p.crzFt), ph: 'biniş', wx0, wx1, mode: 'tam', assist: o.assist || (CAREER && CAREER.ayar.assist) || 'yardim', log: [], sat: 78, done: false,
      // extras beyond SPEC.md
      hik: f.hik, kariyer: !!f.kariyer && o.kariyer !== false, doy: f.doy, ofr: f.id, t: 0, phT: 0, board: 0, prog: 0, dtg: p.distNm, seg: 1, xt: 0, plan: { A: p.A, a0: p.a0, s0: p.s0, dist: p.distNm, mar: p.mar, duz: !!p.duz }, zfw, fuel0: fp.toplam, sp, sp2, lineup: lineup(A, rw), taxiPts, taxi: taxiPts, taxiVia: taxiNames(A, taxiPts), taxi2Pts: null, taxi2Via: [],
      kim: { sen: 0, oto: 0, cop: 0, kalkis: '', inis: '', ra: 1e9, son: '' }, konf: { skor: 100, gMax: 1, gMin: 1, bank: 0, turbT: 0, turbKemersiz: 0, puruz: 0, ikram: 0, anons: 0 }, maxVals: { taksi: 0, ias: 0 }, skipped: [], ihlal: {}, chk: {}, ev: [], yorum: [], ga: 0, tahmin: f.tahmin };
  }
  const engAll = on => { for (const e of S.eng) { e.on = on; if (!on) { e.n1 = 0; e.n2 = 0; e.run = 0; } } };
  function load0() { S.zfw = FLT.zfw; S.fuel = FLT.fuel0; S.mass = S.zfw + S.fuel; }
  function begin(F) { S = newState(F.type); FLT = F; last = {}; score = null; choice = null; cl10 = 0; satAcc = 0; pbk = null; slow = slow2 = 0; evInit(); load0(); applyWx(F.wx0, F.dep - .12, F.doy); return F; }
  /** Prepares a flight and puts the aircraft at the gate. f: offer from OPS.flights() or {from,to,type,dep,wx0,wx1}; o: {assist,type,rwy,rwyTo,stand,kariyer} */
  function start(f, o = {}) {
    const C = CAREER, ilk = C && f.kariyer && !C.basladi; if (ilk) { C.basladi = true; if (C.filo.length === 1 && f.type !== C.filo[0].type) Object.assign(C.filo[0], { type: f.type, ad: AC[f.type].ad }); C.sonTip = f.type; } if (C && f.kariyer) C.yarim = null; const devam = f.devam; delete f.devam; sefer0 = f;
    const F = begin(plan(f, o)); put({ x: F.sp.x, z: F.sp.z, hdg: F.sp.hdg, ias: 0, flap: 0, gear: 1, onGround: true, cold: true }); load0(); engAll(0); S.apu = 1; S.door = 1; S.push = 0; S.belts = 1; S.ctl.park = 1; S.ctl.flap = 0; S.ctl.thr.fill(0);
    Object.assign(S.lt, { beacon: 0, nav: 1, strobe: 0, land: 0, taxi: 0, logo: 1, cabin: 1 }); presetAp(1); log(`${F.no} ${AD(F.from)} – ${AD(F.to)}, ${AC[F.type].ad}`); BUS.emit('newflight', FLT); if (ilk) note(`İlk uçağın filonda: ${AC[F.type].ad}, ${F.reg}.`, 'iyi');
    if (devam) { const w = [devam.w, 'seyir', 'yaklasma', 'final'].find(q => canSkip(q)); if (w && skip(w)) { F.skipped.length = 0; F.sat = clamp(num(devam.sat) || F.sat, 0, 100); note('Yarım kalan uçuşuna devam ediyorsun.', 'iyi'); } } return FLT;
  }
  function presetAp(i) { const F = FLT, r = GEO.rwy(APTS[F.from], F.rwy); Object.assign(S.ap, { selAlt: F.crzFt, selHdg: Math.round(r ? GEO.mag(r.x, r.z, r.hdg) : 0), selSpd: Math.round(vs().v2 + 15), wp: i - 1 }); }

  // ---- placing
  const hasFdm = () => typeof FDM !== 'undefined' && FDM;
  function put(o) {
    if (hasFdm() && FDM.place) FDM.place(o); else {       // simple stand-in so that the logic works without the flight model
      const y = o.onGround ? GEO.h(o.x, o.z) + S.ac.yG : o.y, a = WX.at(y), tas = o.ias * KT * Math.sqrt(1.225 / a.rho), u = dirv(o.hdg), h = -o.hdg * D2R / 2;
      Object.assign(S, { x: o.x, y, z: o.z, hdg: wrap360(o.hdg), pit: o.onGround ? 0 : 2, rol: 0, ias: o.ias, tas: tas / KT, vs: o.vsFpm || 0, gnd: !!o.onGround, nz: 1, q: { x: 0, y: Math.sin(h), z: 0, w: Math.cos(h) } });
      S.vx = u[0] * tas + (o.onGround ? 0 : a.wx); S.vz = u[1] * tas + (o.onGround ? 0 : a.wz); S.vy = S.vs * FT / 60; S.gs = Math.hypot(S.vx, S.vz) / KT; S.trk = S.gs > 1 ? wrap360(Math.atan2(S.vx, -S.vz) * R2D) : S.hdg; S.alt = y / FT; S.ra = Math.max(0, (y - S.ac.yG - GEO.h(o.x, o.z)) / FT); S.mach = tas / a.a;
      S.ctl.flap = o.flap || 0; S.ctl.gear = S.gearPos = o.gear === undefined ? 1 : o.gear; S.flapPos = S.ac.flaps[S.ctl.flap]; S.wow = o.onGround ? [1, 1, 1] : [0, 0, 0]; S.mag = GEO.mag(o.x, o.z, S.hdg);
      if (!o.onGround) S.eng.forEach((e, i) => { e.on = 1; e.n1 = 60; S.ctl.thr[i] = .45; });
    }
    last = {};
  }
  const casOf = (M, y) => { const a = WX.at(y), qc = a.p * (Math.pow(1 + .2 * M * M, 3.5) - 1); return 340.294 * Math.sqrt(5 * (Math.pow(qc / 101325 + 1, 2 / 7) - 1)) / KT; };
  /** Places the aircraft in the air so that its track over the ground is crs; slope in degrees, + down */
  function putAir(x, z, altFt, crs, ias, flap, gear, slope) {
    const y = altFt * FT, a = WX.at(y), tas = ias * KT * Math.sqrt(1.225 / a.rho), c = Math.cos(crs * D2R), s = Math.sin(crs * D2R), crab = -Math.asin(clamp((a.wx * c + a.wz * s) / tas, -.6, .6)) * R2D, gs = tas * Math.cos(crab * D2R) + a.wx * s - a.wz * c, bad = S.eng.map(e => e.fail);
    put({ x, y, z, hdg: wrap360(crs + crab), ias, flap, gear, vsFpm: slope ? -Math.tan(slope * D2R) * gs / FT * 60 : 0, onGround: false });
    S.eng.forEach((e, i) => { e.on = bad[i] ? 0 : 1; e.fail = bad[i]; e.fire = 0; }); S.door = 0; S.push = 0; S.apu = 0; S.belts = 1; Object.assign(S.ctl, { park: 0, brk: 0, rev: 0, spd: 0 }); Object.assign(S.lt, { beacon: 1, nav: 1, strobe: 1, land: altFt < 10000 ? 1 : 0, taxi: 0, logo: altFt < 10000 ? 1 : 0, cabin: 1 }); S.td = null; S.crash = null; if (!FLT.liftT) FLT.liftT = FLT.t || .1;
  }
  function onRunway() { const F = FLT, L = F.lineup; put({ x: L.x, z: L.z, hdg: L.hdg, ias: 0, flap: S.ac.toFlap, gear: 1, onGround: true }); for (const e of S.eng) e.on = 1; S.apu = 0; S.door = 0; S.push = 0; S.belts = 1; S.ctl.park = 1; S.ctl.flap = S.ac.toFlap; Object.assign(S.lt, { beacon: 1, nav: 1, strobe: 1, land: 1, taxi: 1, logo: 1, cabin: 1 }); presetAp(1); F.board = 1; F.rto = 0; setPh('kalkış'); }
  /** V-speeds (kt); from FDM when present, otherwise scaled from the AC table */
  function vs() {
    const ac = S.ac, vref = Math.round(ac.vref * Math.sqrt(S.mass / ac.mlw)), vr = Math.round(ac.vr * Math.sqrt(S.mass / (ac.mtow * .92))), d = { v1: vr - 4, vr, v2: vr + 7, vref, vapp: vref + 5, vls: vref, vmax: ac.vmo, green: Math.round(vref * 1.5) }; let v = null;
    if (hasFdm() && FDM.vspeeds) { try { v = FDM.vspeeds(S); } catch (e) { v = null; } } if (v) for (const k in v) if (v[k] !== undefined && !(typeof v[k] === 'number' && !Number.isFinite(v[k]))) d[k] = v[k]; return d;
  }

  // ---- route geometry in flight
  const pathPts = () => [FLT.plan.s0, ...FLT.wps.map(w => [w.x, w.z])];
  /** Point on the planned path g NM before the landing threshold → {x,z,crs,i (index of the next waypoint in FLT.wps)} */
  function pointAt(g) { const p = pathPts(); let s = 0; for (let i = p.length - 1; i > 0; i--) { const d = dnm(p[i - 1], p[i]); if (s + d >= g || i === 1) { const k = clamp((g - s) / (d || 1), 0, 1); return { x: lerp(p[i][0], p[i - 1][0], k), z: lerp(p[i][1], p[i - 1][1], k), crs: trk(p[i - 1], p[i]), i: i - 1 }; } s += d; } }
  /** Planned altitude (ft) g NM before the threshold */
  function profAlt(g) { const P = FLT.plan; return Math.min(FLT.crzFt, Math.max(P.a0, climbTo(P.a0, P.dist - g)), descAt(P.A, g)); }
  /** updates FLT.seg (path segment), dtg (NM to go), xt (cross-track NM), prog 0..1 */
  function track() {
    const F = FLT, p = pathPts(); let b = 1, bd = 1e18, bt = 0; const from = clamp(F.seg || 1, 1, p.length - 1), to = Math.min(p.length - 1, from + 2);
    for (let i = from; i <= to; i++) { const [x1, z1] = p[i - 1], [x2, z2] = p[i], dx = x2 - x1, dz = z2 - z1, t = clamp(((S.x - x1) * dx + (S.z - z1) * dz) / (dx * dx + dz * dz || 1), 0, 1), d = Math.hypot(S.x - x1 - dx * t, S.z - z1 - dz * t) + (i - from) * 200; if (d < bd) { bd = d; b = i; bt = t; } }
    F.seg = b; F.xt = bd / NM; let g = dnm(p[b - 1], p[b]) * (1 - bt); for (let i = b + 1; i < p.length; i++) g += dnm(p[i - 1], p[i]); F.dtg = g; F.prog = F.mode === 'inis' ? 1 : Math.max(F.prog, clamp(1 - g / (F.plan.dist || 1), 0, 1));
  }
  /** Position relative to the landing runway: {r, d (NM before the threshold, along the centreline), off (m, + right), gs (ft above the 3° slope), el (ft), dist (NM)} */
  function final() { const a = APTS[FLT.to], r = a && GEO.rwy(a, FLT.rwyTo); if (!r) return null; const u = dirv(r.hdg), dx = S.x - r.x, dz = S.z - r.z, al = -(dx * u[0] + dz * u[1]), el = rwyEl(a, r); return { r, d: al / NM, off: dx * -u[1] + dz * u[0], gs: S.alt - S.ac.yG / FT - (el + 50 + FPNM * Math.max(0, al / NM)), el, dist: Math.hypot(dx, dz) / NM }; }
  function onRwy(r) { const u = dirv(r.hdg), dx = S.x - r.x, dz = S.z - r.z; return { s: dx * u[0] + dz * u[1], o: dx * -u[1] + dz * u[0] }; }
  function landedAt() { const a = GEO.near(S.x, S.z, 8000); if (!a) return null; for (const r of a.rwys) { const { s, o } = onRwy(r); if (s > -150 && s < r.len + 100 && Math.abs(o) < r.w / 2 + 12 && Math.abs(wrap180(S.trk - r.hdg)) < 60) return { a, r, dist: s, off: o }; } return { a, r: null, dist: 0, off: 0 }; }

  // =============================================================== quick modes and skipping
  /** o: {mode:'kalkis'|'inis'|'serbest'|'senaryo', apt, rwy, type, wx (preset id or weather object), tod (h), doy, nm or dist (NM on final, any), to, ev (event to trigger), assist, id (scenario), hava (free flight: start in the air)} */
  function quick(o = {}) {
    const mode = o.mode || 'inis'; if (mode === 'senaryo' || o.senaryo) return scenario(o.id || o.senaryo, o);
    const ids = Object.keys(APTS), type = AC[o.type] ? o.type : 'b738', apt = APTS[o.apt] ? o.apt : homeApt(), rnd = rng((R() * 1e9) >>> 0), tod = o.tod === undefined ? 11 : o.tod, wi = o.wx && typeof o.wx === 'object' ? o.wx : null, wid = wi ? wi.id : o.wx || 'acik';
    const other = o.to && APTS[o.to] && o.to !== apt ? o.to : pick(ids.filter(i => i !== apt).sort((p, q) => dist2(p, apt) - dist2(q, apt)).slice(0, 4), rnd) || apt, fRw = o.rwy && GEO.rwy(APTS[apt], o.rwy);
    const f = offer({ from: mode === 'inis' ? other : apt, to: mode === 'kalkis' ? other : apt, type, dep: tod, doy: o.doy, rnd, wx0: wid, wx1: wid }); if (f.from === f.to) f.wx1 = clone(f.wx0);
    if (wi) for (const w of [f.wx0, f.wx1]) Object.assign(w, clone(wi)); else if (fRw && wid !== 'yanruzgar') for (const w of mode === 'inis' ? [f.wx1] : mode === 'serbest' ? [f.wx0, f.wx1] : [f.wx0]) w.wdir = Math.round(wrap360(fRw.hdg + (rnd() - .5) * 50));
    const F = begin(plan(f, { rwy: mode === 'inis' ? undefined : o.rwy, rwyTo: mode === 'kalkis' ? undefined : o.rwy, assist: o.assist, kariyer: false })), blk = F.arr - F.dep; F.mode = mode; evPlan = [];
    if (mode === 'inis') { F.arr = tod + .2; F.dep = F.arr - blk; F.wx0 = clone(F.wx1); F.prog = 1; applyWx(F.wx1, tod, F.doy); toFinal(+(o.nm || o.dist) || 10); } else { F.dep = tod - .2; F.arr = F.dep + blk; applyWx(F.wx0, tod, F.doy); S.fuel = F.fuel0 - F.fuelPlan.taksi; S.mass = S.zfw + S.fuel; if (mode === 'serbest' && o.hava) climbOut(); else onRunway(); F.fuel0 = S.fuel; }
    if (o.ev) evPlan.push({ k: o.ev, i: 0, if: () => o.ev === 'hasta' ? FLT.phT > 15 : mode === 'inis' ? FLT.phT > 20 : !S.gnd && S.ra > 1200 });
    jumped(mode); BUS.emit('newflight', FLT); BUS.emit('placed', { yer: mode }); return FLT;
  }
  /** nm NM on the final: > 5 = level just below the glide path with approach flaps, ≤ 5 = fully configured on the glide path */
  function toFinal(nm) {
    if (nm > FLT.plan.A.L) { const f0 = FLT; S.zfw = f0.zfw; S.fuel = Math.min(f0.fuel0, f0.fuelPlan.birak + FUELB[f0.type] / 60 * nm / 4); S.mass = S.zfw + S.fuel; f0.board = 1; onPath(Math.min(nm, f0.plan.dist - 6), profAlt(nm), cleanSpd() - 10, 0); S.ctl.arm = 1; S.ctl.abrk = 2; setPh('yaklaşma'); return; }
    const F = FLT, a = APTS[F.to], r = GEO.rwy(a, F.rwyTo), el = rwyEl(a, r), b = dirv(r.hdg + 180), x = r.x + b[0] * nm * NM, z = r.z + b[1] * nm * NM, gsAlt = el + 50 + FPNM * nm + S.ac.yG / FT, short = nm <= 5; S.zfw = F.zfw; S.fuel = Math.min(F.fuel0, F.fuelPlan.birak + FUELB[F.type] / 60 * nm / 2.6); S.mass = S.zfw + S.fuel;
    const V = vs(), fl = short ? S.ac.ldFlap : 2, low = !short && gsAlt - 250 - fineFt(x, z, r.hdg, .5) > 900, ias = short ? Math.round(V.vref + 5 + Math.min(10, WX.gust * .5)) : Math.min(Math.round((V.vref + 38) / 5) * 5, S.ac.vfe[fl] - 8);
    putAir(x, z, low ? gsAlt - 250 : gsAlt, r.hdg, ias, fl, short ? 1 : 0, low ? 0 : 3); S.ctl.arm = 1; S.ctl.abrk = 2; F.board = 1; F.seg = F.wps.length - (nm > F.plan.A.dF ? 1 : 0); track(); Object.assign(S.ap, { selAlt: F.plan.A.hIf, selHdg: Math.round(GEO.mag(x, z, r.hdg)), selSpd: ias, wp: F.seg - 1 }); setPh('yaklaşma');
  }
  function climbOut() { const F = FLT, g = F.plan.dist - 5, p = pointAt(g), V = vs(), alt = Math.max(profAlt(g), GEO.h(p.x, p.z) / FT + 1500); F.board = 1; putAir(p.x, p.z, alt, p.crs, clamp(V.green || 220, 210, 250), 0, 0, -3); F.seg = p.i + 1; presetAp(p.i + 1); S.ap.selSpd = 250; S.ap.selHdg = Math.round(GEO.mag(p.x, p.z, p.crs)); track(); setPh('tırmanış'); }
  function onPath(g, alt, ias, slope) { const p = pointAt(g); putAir(p.x, p.z, alt, p.crs, ias, 0, 0, slope); FLT.seg = p.i + 1; Object.assign(S.ap, { selAlt: FLT.plan.A.hIf, selHdg: Math.round(GEO.mag(p.x, p.z, p.crs)), selSpd: Math.round(ias), wp: p.i }); track(); }
  /** tells autopilot and co-pilot that the aircraft was moved; far from the runway the autopilot flies on along the route */
  function jumped(where) {
    FLT.spdSet = 0; FLT.spdEl = 0; FLT.kim.ra = 1e9; hwK = ''; hwT = 0;
    if (S.pil) S.pil.stage = ''; const x = S.apx; if (x) { x.dto = S.ap.wp; x.dtoP = [S.x, S.z]; x.desc = 0; x.g = null; } if (S.gnd || typeof AP === 'undefined' || !AP.engage) return;
    try { if (['tirmanis', 'seyir', 'yaklasma'].includes(where)) { AP.mode('NAV', 'VNAV'); AP.force = true; AP.engage(true); AP.force = false; S.ap.selAlt = where === 'yaklasma' ? FLT.plan.A.hIf : FLT.crzFt; } else if (where === 'final' && S.ap.on) AP.app(); } catch (e) { console.error('AP', e); }
  }
  const cleanSpd = () => clamp(Math.round((vs().green || 215) + 8), 210, 245);
  /** Moves the clock by h hours without simulating */
  function warp(h) { if (h > 0) { WX.tod = (WX.tod + h) % 24; WX.tick(0, S.x, S.y, S.z); FLT.t += h * 3600; } }
  /** on the take-off runway but too far down for another take-off */
  const farDown = () => { const l = lined(APTS[FLT.from]); return !!FLT.rto || !!l && onRwy(l).s > l.len * .4; };
  /** can OPS.skip(where) work now? */
  function canSkip(w) {
    const F = FLT; if (!F || F.done || S.crash) return false; const g = ['biniş', 'hazır', 'pushback', 'taksi', 'bekleme'].includes(F.ph); if (w === 'park') return ['iniş', 'taksi2'].includes(F.ph) && S.gs < 60; if (w === 'tirmanis' && !S.gnd && S.ra > 900) return false; if (w === 'kalkis') return g || F.ph === 'kalkış' && S.gnd && S.gs < 45 && farDown();
    const now = g || S.gnd ? F.plan.dist : F.dtg, t = { tirmanis: F.plan.dist - 5, seyir: F.todNm + 8, yaklasma: 25, final: 10, kisa: 4 }[w]; if (t === undefined || F.mode === 'serbest' && w === 'seyir') return false; return (g || F.ph === 'kalkış' || ['tırmanış', 'seyir', 'alçalma', 'yaklaşma'].includes(F.ph)) && now > t + 1.5;
  }
  /** Jump ahead. where: 'kalkis' (lined up) | 'tirmanis' (after take-off) | 'seyir' (shortly before top of descent) | 'yaklasma' (25 NM) | 'final' (10 NM) | 'kisa' (4 NM) | 'park' (after landing: at the stand). → true when done */
  function skip(where) {
    const F = FLT; if (!F || F.done || S.crash) return false; const air = !S.gnd && ['kalkış', 'tırmanış', 'seyir', 'alçalma', 'yaklaşma'].includes(F.ph), ground = ['biniş', 'hazır', 'pushback', 'taksi', 'bekleme'].includes(F.ph), D = F.plan.dist;
    if (where === 'park') {
      if (!['iniş', 'taksi2'].includes(F.ph) || S.gs > 60) return false; const p = F.sp2, fu = S.fuel; put({ x: p.x, z: p.z, hdg: p.hdg, ias: 0, flap: 0, gear: 1, onGround: true }); S.fuel = Math.max(0, fu - (wide(F.type) ? 260 : 100)); S.mass = S.zfw + S.fuel; Object.assign(S.ctl, { park: 1, flap: 0, spd: 0, arm: 0, rev: 0 }); S.ctl.thr.fill(0); S.lt.land = S.lt.strobe = S.lt.taxi = 0; if (F.ph === 'iniş') setPh('taksi2'); warp(5 / 60); F.skipped.push('park'); setPh('park'); jumped('park'); BUS.emit('placed', { yer: 'park' }); return true;
    }
    const toRwy = () => { pbk = null; WX.tod = (F.dep + .2 + (F.gecikme || 0) / 60) % 24; WX.tick(0, S.x, S.y, S.z); F.t += 720; S.fuel = Math.max(500, F.fuel0 - F.fuelPlan.taksi); S.mass = S.zfw + S.fuel; F.board = 1; F.slot = F.wait = 0; F.skipped.push('kalkis'); };
    if (where === 'kalkis') { if (!ground && !canSkip('kalkis')) return false; if (ground) toRwy(); onRunway(); jumped('kalkis'); BUS.emit('placed', { yer: 'kalkis' }); return true; }
    let g = { tirmanis: D - 5, seyir: F.todNm + 8, yaklasma: 25, final: 10, kisa: 4 }[where]; if (g === undefined || !(air || ground || F.ph === 'kalkış')) return false; if (where === 'seyir' && g > D - climbDist(F.plan.a0, F.crzFt)) g = F.todNm + .5; const now = air ? F.dtg : D; if (!canSkip(where)) return false;
    if (ground) toRwy(); const h = (now - g) / (240 + clamp(F.crzFt / 350, 0, 105) * 2.1), fu = Math.max(300, Math.min(S.fuel, Math.max(S.fuel - h * FUELB[F.type] * 1.12 - (air && F.ph !== 'tırmanış' ? 0 : wide(F.type) ? 2400 : 750), F.fuel0 - F.fuelPlan.taksi - F.fuelPlan.sefer * (1 - .9 * g / D))));   // a skipped part never burns more than planned
    warp(h); F.dtg = g; F.turbArea = null; if (where !== 'tirmanis') { F.goAround = false; if (h > .1 && !F.konf.ikram) { F.konf.ikram = 1; F.sat = Math.min(100, F.sat + 3); } }
    F.prog = Math.max(F.prog, 1 - g / D); wxK = -1; blendWx(); S.fuel = fu; S.mass = S.zfw + fu; const cs = cleanSpd();
    if (where === 'tirmanis') climbOut(); else if (where === 'final' || where === 'kisa') toFinal(g); else if (where === 'seyir') { onPath(g, F.crzFt, F.crzFt < 10000 ? 250 : Math.min(casOf(S.ac.crzM, F.crzFt * FT), 300, S.ac.vmo - 20), 0); S.ap.selAlt = F.crzFt; setPh('seyir'); } else { onPath(g, profAlt(g), cs, profAlt(g + 1) > profAlt(g) ? 2.2 : 0); setPh('yaklaşma'); }
    S.fuel = fu; S.mass = S.zfw + fu; F.board = 1; F.skipped.push(where); jumped(where); if (S.ap.on && !copilot() && guid() && (where === 'final' || where === 'kisa')) { appGo(); if (S.ap.lat !== 'LOC' || where === 'kisa') { guid().mode('LOC', where === 'kisa' ? 'GS' : 'ALT'); if (where === 'final') { S.ap.armGs = 1; } } } BUS.emit('placed', { yer: where }); return true;
  }

  // =============================================================== scenarios
  const SC = [
    { id: 'gece', ic: 'land', ad: 'Bodrum’da gece inişi', zorluk: 2, apt: 'LTFE', type: 'b738', txt: 'Karanlık deniz, tepeler ve ışıl ışıl bir pist.' },
    { id: 'sis', ic: 'fog', ad: 'Siste otomatik iniş', zorluk: 2, apt: 'LTFM', type: 'a359', txt: 'Görüş 300 metre. Otopilot ve APPR pisti bulur; sen göstergeleri izle.' },
    { id: 'capraz', ic: 'wind', ad: 'Sert yan rüzgâr', zorluk: 3, apt: 'LTFM', type: 'b738', txt: '26 knot yan rüzgâr. Burun rüzgâra dönük gelir; teker koyarken düzelt.' },
    { id: 'kar', ic: 'snow', ad: 'Karlı pist', zorluk: 3, apt: 'LTCE', alt: ['LTCI', 'LTAU', 'LTAC'], type: 'b738', txt: 'Kar yağışı ve kaygan pist. Ters itki ve otomatik fren yardımcın.' },
    { id: 'saglik', ic: 'heart', ad: 'Acil hasta', zorluk: 3, apt: 'LTAC', type: 'b738', txt: 'Bir yolcunun kalbi tekliyor. En yakın meydana hızlı ama güvenli in.' },
    { id: 'yakit', ic: 'warn', ad: 'Yakıt azaldı', zorluk: 3, apt: 'LTBJ', type: 'a20n', txt: 'Tanklarda yaklaşık 25 dakikalık yakıt var. İlk denemede in.' },
    { id: 'firtina', ic: 'bolt', ad: 'Trabzon’da fırtına', zorluk: 4, apt: 'LTCG', type: 'b738', txt: 'Karadeniz’de gök gürültüsü, hamleli rüzgâr ve ıslak pist. Pas geçmek ayıp değil.' },
    { id: 'v1', ic: 'motor', ad: 'V1’de motor arızası', zorluk: 4, apt: 'LTAI', type: 'a20n', txt: 'Karar hızında bir motor duruyor. Kalkışa devam et, tırman ve geri dön.' },
    { id: 'kus', ic: 'bird', ad: 'Kuş sürüsü: iki motor da sustu', zorluk: 5, apt: 'LTAI', type: 'a20n', txt: 'Kalkıştan hemen sonra iki motor da gücünü yitiriyor. Piste dön ya da denize in.' }
  ];
  const scApt = s => [s.apt, ...(s.alt || []), homeApt()].find(i => APTS[i]);
  const scenarios = () => SC.map(s => ({ id: s.id, ad: s.ad, txt: s.txt, zorluk: s.zorluk, zor: s.zorluk > 3 ? 3 : s.zorluk > 2 ? 2 : 1, ic: s.ic, o: { mode: 'senaryo', id: s.id, apt: scApt(s), type: s.type }, type: s.type, apt: scApt(s), aptAd: APTS[scApt(s)].ad, yildiz: CAREER && CAREER.sc[s.id] || 0 }));
  function scenario(id, o = {}) {
    const s = SC.find(q => q.id === id) || SC[0], apt = scApt(s), a = APTS[apt], type = AC[o.type] ? o.type : s.type, q = m => quick(Object.assign({ apt, type, assist: o.assist, tod: 14, doy: 130 }, m)); let F; id = s.id;
    if (id === 'capraz') { const r = longest(a), w = makeWx(apt, 'yanruzgar', 14, 100, rng(5)); w.wdir = Math.round(wrap360(r.hdg + 80)); w.wind = 26; F = q({ mode: 'inis', rwy: r.id, wx: w }); }
    else if (id === 'sis') { const w = makeWx(apt, 'sis', 8, 20, rng(5)); w.vis = 300; F = q({ mode: 'inis', wx: w, tod: 8.5, doy: 20 }); }
    else if (id === 'v1') F = q({ mode: 'kalkis', to: nearestTo(apt, 90), wx: 'parcali' });
    else if (id === 'kus') F = q({ mode: 'kalkis', to: nearestTo(apt, 60), wx: 'acik', tod: 16, rwy: (APTS[apt].rwys.find(r => r.id === '18R') || {}).id });
    else if (id === 'saglik') {
      const ids = Object.keys(APTS); let b = [ids[0], ids[1], 0]; for (const i of ids) for (const j of ids) if (i !== j) { const m = [(APTS[i].x + APTS[j].x) / 2, (APTS[i].z + APTS[j].z) / 2], c = dist2(i, j) - 3 * Math.abs(dnm(m, [a.x, a.z]) - 60); if (i !== apt && j !== apt && c > b[2]) b = [i, j, c]; }
      F = begin(plan(offer({ from: b[0], to: b[1], type, dep: 13, doy: 130, rnd: rng(11), wx0: 'parcali', wx1: 'acik' }), { assist: o.assist, kariyer: false })); evPlan = []; F.board = 1; S.fuel = F.fuel0 * .7; S.mass = S.zfw + S.fuel; const g = Math.max(F.todNm + 5, F.plan.dist * .55); warp(F.plan.dist * .45 / 420 + .2); F.wx0 = clone(F.wx0); onPath(g, F.crzFt, Math.min(300, casOf(S.ac.crzM, F.crzFt * FT)), 0); S.ap.selAlt = F.crzFt; setPh('seyir'); jumped('seyir'); BUS.emit('newflight', FLT); BUS.emit('placed', { yer: 'seyir' });
    } else if (id === 'firtina') F = q({ mode: 'inis', wx: 'firtina', tod: 17.5, doy: 300 });
    else if (id === 'yakit') { F = q({ mode: 'inis', wx: 'kapali' }); onPath(Math.min(24, F.plan.dist - 6), profAlt(24), cleanSpd(), 0); setPh('yaklaşma'); S.fuel = FUELB[type] * .55; S.mass = S.zfw + S.fuel; F.fuel0 = S.fuel; jumped('yaklasma'); BUS.emit('placed', { yer: 'yaklasma' }); }
    else if (id === 'gece') F = q({ mode: 'inis', wx: 'acik', tod: 22.5 });
    else F = q({ mode: 'inis', wx: 'kar', tod: 10, doy: 25 });
    F.mode = id === 'v1' || id === 'kus' ? 'kalkis' : 'inis'; F.sc = id; F.scAd = s.ad; F.scTxt = s.txt; evPlan = [];
    if (id === 'v1') evPlan.push({ k: 'motor', if: () => FLT.ph === 'kalkış' && S.ias >= vs().v1, i: 0 }); if (id === 'kus') evPlan.push({ k: 'ikimotor', if: () => !S.gnd && S.ra > 5200 }); if (id === 'saglik') evPlan.push({ k: 'hasta', if: () => FLT.phT > 20, agir: 1 });
    log('Senaryo: ' + s.ad); return F;
  }
  const longest = a => a.rwys.reduce((b, r) => r.len > b.len ? r : b), dist2 = (i, j) => dnm([APTS[i].x, APTS[i].z], [APTS[j].x, APTS[j].z]), nearestTo = (i, min) => Object.keys(APTS).filter(k => k !== i && dist2(k, i) > min).sort((p, q) => dist2(p, i) - dist2(q, i))[0];

  // =============================================================== events
  let evPlan = [], choice = null, evT = 0;
  function evInit() {
    evPlan = []; evT = 0; const F = FLT; if (!F || F.mode !== 'tam') return; const r = rng((R() * 1e9) >>> 0), k = assistK() * (F.kariyer && CAREER && CAREER.ist.ucus < 3 ? .25 : 1), at = .35 + .35 * r(), late = r() < .5, i = r() < .5 ? 0 : 1, fire = r() < .25;
    const add = (p, e) => { if (r() < p) evPlan.push(e); };
    add(.25 * k + .04, { k: 'bagaj', if: () => F.ph === 'biniş' && F.board > .7 }); add(.2 * k, { k: 'slot', if: () => F.ph === 'hazır' });
    add(.35 + .3 * k, { k: 'turb', if: () => (F.ph === 'seyir' || F.ph === 'alçalma') && F.prog > at * .8, g: .35 + .5 * r() * (.5 + k), d: 80 + 140 * r() });
    add(.16 * k + .03, { k: 'hasta', if: () => F.ph === 'seyir' && F.prog > at }); add(.1 * k, { k: 'kus', if: () => !S.gnd && S.ra > 200 && S.ra < 2500 && F.ph === (late ? 'yaklaşma' : 'tırmanış') });
    add(.07 * k, { k: fire ? 'yangin' : 'motor', i, if: () => (F.ph === 'tırmanış' && S.alt > 9000 || F.ph === 'seyir') && F.prog > at * .7 }); add(.18 * k + .05, { k: 'hava', if: () => F.ph === 'seyir' && F.prog > .4 });
    add(.1 * k + .02, { k: 'pasgec', if: () => { const f = F.ph === 'yaklaşma' && !F.ga && !F.acil && final(); return f && f.d < 4.5 && f.d > 2.5 && Math.abs(f.off) < 300; } });
  }
  const log = (txt, k = 'bilgi') => { if (FLT) { FLT.log.push({ t: Math.round(FLT.t), h: hhmm(WX.tod), txt, k }); if (FLT.log.length > 120) FLT.log.splice(5, 1); } };
  /** Triggers an event by hand: 'turb'|'hasta'|'kus'|'motor'|'yangin'|'ikimotor'|'pasgec'|'bagaj'|'slot'|'hava'. o: {i (engine), agir, g, d, id (weather)} */
  function fire(k, o = {}) {
    const F = FLT; if (!F) return; F.ev.push(k); const d = { k: k === 'ikimotor' ? 'kus' : k };
    if (k === 'turb') { F.turbArea = { g: o.g || .5, d: o.d || 120, t: 0 }; log('Türbülans bölgesi', 'uyari'); note(S.belts ? 'İleride türbülans var. Kemer ışığı açık, güzel.' : 'İleride türbülans var: kemer ışığını yak!', 'uyari'); }
    else if (k === 'hasta') {
      const p = pick(F.pax) || { ad: 'Bir', soyad: 'yolcu', yas: 60, seat: '12A' }, n = nearestDiv(), g = !!o.agir || R() < .35; F.hasta = { p, agir: g, t: 0 }; d.txt = `${p.seat} koltuğunda ${p.ad} ${p.soyad} (${p.yas}) rahatsızlandı.`; log(d.txt, 'uyari'); note(d.txt, 'uyari');
      if (n && !S.gnd) choice = { k: 'hasta', n, txt: d.txt + (g ? ' Durumu ağır görünüyor.' : ' Bilinci açık.'), sec: [{ k: 'doktor', ad: 'Doktor var mı diye sor' }, { k: 'divert', ad: n === F.to ? `Hemen in: ${AD(n)}` : `En yakına in: ${AD(n)}` }, { k: 'devam', ad: 'Rotaya devam' }] };
    }
    else if (k === 'kus') { if (o.agir || R() < .3) { log('Kuş çarpması: motor hasarlı', 'kotu'); failEng(o.i || 0); } else { log('Kuş çarpması', 'uyari'); note('Kuş çarptı! Motorlar normal, göstergeleri izle.', 'uyari'); F.konf.skor -= 3; } }
    else if (k === 'motor') { log('Motor arızası', 'kotu'); failEng(o.i || 0); }
    else if (k === 'yangin') { log('Motor yangını', 'kotu'); failEng(o.i || 0, 1); }
    else if (k === 'ikimotor') { log('Kuş sürüsü: iki motor da güç kaybetti', 'kotu'); S.eng.forEach(e => { e.fail = 1; }); F.acil = 1; note('Kuş sürüsü! İki motor da sustu. Burnu hafif indir, süzülüş hızını koru.', 'kotu'); }
    else if (k === 'pasgec') { F.gaOrder = { t: 0 }; log('Kule pas geçme emri verdi', 'uyari'); note('Pistte araç var: pas geç! Tam gaz ver, burnu kaldır.', 'uyari'); }
    else if (k === 'bagaj') { F.board = Math.min(F.board, .8); F.wait = 25; F.gecikme = (F.gecikme || 0) + 4; warp(4 / 60); log('Geciken bagaj bekleniyor'); note('Bir yolcunun bagajı geç kaldı. Biraz bekliyoruz.', 'uyari'); }
    else if (k === 'slot') { F.slot = 20; F.gecikme = (F.gecikme || 0) + 5; warp(5 / 60); log('Slot gecikmesi: 5 dakika'); note('Yoğun trafik: kalkış saatimiz beş dakika ileri alındı.', 'uyari'); }
    else if (k === 'hava') { const n = makeWx(F.to, o.id || pick(F.wx1.id === 'acik' ? ['parcali', 'kapali'] : F.wx1.id === 'parcali' ? ['yagmur', 'kapali', 'acik'] : ['parcali', 'yagmur']), WX.tod, F.doy); n.wdir = Math.round(wrap360(F.wx1.wdir + (R() - .5) * 40)); F.wx1 = n; wxK = -1; d.txt = `${AD(F.to)} havası değişti: ${wxText(n)}`; log(d.txt); note(d.txt, 'uyari'); }
    if (!['bagaj', 'slot', 'hava'].includes(k)) slowT(); BUS.emit('event', d);
  }
  function failEng(i, fire) {
    const e = S.eng[i] || S.eng[0]; if (!e) return; e.fail = 1; if (fire) e.fire = 1; FLT.acil = 1; note(`${i + 1} numaralı motor ${fire ? 'yanıyor! Yangın kolunu çek' : 'durdu'}. Dümenle burnu düz tut, tek motorla uçabilirsin.`, 'kotu');
    const n = S.gnd ? null : nearestDiv(); if (n && n !== FLT.to && !FLT.sc && S.ra > 1500) choice = { k: 'motor', n, txt: 'Bir motor durdu. Uçak tek motorla güvenle uçar.', sec: [{ k: 'divert', ad: `En yakına in: ${AD(n)}` }, { k: 'devam', ad: 'Rotaya devam' }] };
  }
  /** Pulls the fire handle of engine i: fuel off, extinguisher */
  function fireHandle(i = 0) { const e = S.eng[i]; if (!e) return false; e.on = 0; if (e.fire) { e.fire = 0; note('Yangın söndü.', 'iyi'); log('Motor yangını söndürüldü'); } return true; }
  /** nearest airport with a long enough runway that can still be reached with a normal descent (icao or null) */
  function nearestDiv() { const F = FLT; let b = null, bd = 1e9; for (const i in APTS) { if (longest(APTS[i]).len < NEEDLD[F.type]) continue; const dd = dnm([S.x, S.z], [APTS[i].x, APTS[i].z]), d = Math.max(dd, S.alt / 330) + dd * .1 - (i === F.to ? 8 : 0); if (d < bd) { bd = d; b = i; } } return b; }
  /** Open decision: null or {k, txt, sec:[{k, ad}]} */
  const choices = () => choice;
  function choose(k) {
    const F = FLT, c = choice; if (!c) return false; choice = null;
    if (k === 'divert') divert(c.n, c.k === 'hasta' ? 'sağlık' : 'arıza');
    else if (k === 'doktor') {
      const ok = R() < (F.hasta && F.hasta.agir ? .35 : .8), p = F.pax.find(q => q.yas > 28 && q.yas < 65 && q !== (F.hasta && F.hasta.p)) || F.pax[0];
      if (ok) { note(`Dr. ${p.ad} ${p.soyad} yardım etti, hasta iyi.`, 'iyi'); F.sat = Math.min(100, F.sat + 3); F.hasta = null; log('Yolcu doktor hastaya baktı, durum iyi'); }
      else { note('Doktor, hastanın hastaneye yetişmesi gerektiğini söylüyor.', 'uyari'); F.hasta.agir = true; choice = { k: 'hasta', n: c.n, txt: 'Hastanın durumu ağır.', sec: c.sec.slice(1) }; }
    } else if (F.hasta && F.hasta.agir) { F.hasta.risk = 1; log('Ağır hastayla rotaya devam edildi', 'uyari'); }
    return true;
  }
  /** Re-plans from the present position to another airport. neden: 'istek'|'sağlık'|'arıza' */
  function divert(icao, neden = 'istek') {
    const F = FLT; if (!F || !APTS[icao] || S.gnd) return false; if (icao !== F.to) { F.asil = F.asil || F.to; F.to = icao; F.wx1 = makeWx(icao, neden === 'istek' ? undefined : 'parcali', WX.tod, F.doy); wxK = -1; } F.divert = neden; replan();
    const st = chooseStand(APTS[icao], F.type, R); F.standTo = st.id; F.sp2 = standPos(APTS[icao], st, F.type); log(`Yeni varış: ${AD(icao)}`); note(`Yeni rota: ${AD(icao)}, pist ${F.rwyTo}.`, 'iyi'); BUS.emit('rota', FLT); return true;
  }
  /** New path from here to FLT.to; keepRwy: same runway (go-around) */
  function replan(keepRwy) {
    const F = FLT, a = APTS[F.to], g = final(); let ends = runways(a, F.type, F.wx1 || WX, true); if (keepRwy) { const r = GEO.rwy(a, F.rwyTo); ends = [{ r, c: 0 }, ...ends.filter(e => e.r !== r).map(e => ({ r: e.r, c: e.c + 60 }))]; }
    const ga = keepRwy && g && Math.abs(g.d) < 12, crs = ga ? g.r.hdg : S.gs > 60 ? S.trk : S.hdg, d0 = ga ? [2, 4].map(q => Math.max(q - 1, g.d + g.r.len / NM + q)) : [4, 8, 14];
    const ro = { type: F.type, to: F.to, ends, air: true, start: [{ x: S.x, z: S.z, crs, alt: Math.max(S.alt, 0), d0, c: 0, r: null }] }, p = ((clK = S.eng.some(e => e.fail) ? .3 : 1), route(ro) || plainRoute(ro)); clK = 1; F.wps = p.wps; F.rwyTo = p.rwy.id; F.crzFt = p.crzFt; F.todNm = p.todNm; F.plan = { A: p.A, a0: p.a0, s0: p.s0, dist: p.distNm, mar: p.mar, duz: !!p.duz }; F.seg = 1; F.dtg = p.distNm; S.ap.wp = 0; S.ap.selAlt = p.crzFt; if (S.apx) { S.apx.dto = 0; S.apx.dtoP = [S.x, S.z]; S.apx.desc = 0; S.apx.g = null; } return true;
  }
  /** Go-around: called automatically when the climb is seen, or by the player's button. */
  function goAround() {
    const F = FLT; if (!F || S.gnd || F.done || F.gaT !== undefined && F.t - F.gaT < 40) return false; F.gaT = F.t; F.ga++; F.gaOrder = null; F.goAround = true; replan(true); F.crzFt = S.ap.selAlt = clrAlt(); log('Pas geçildi'); setPh('tırmanış'); note('Pas geçtik. Doğru karar: yeniden deneriz.', 'iyi'); BUS.emit('rota', FLT); return true;
  }

  // =============================================================== phase machine
  function setPh(p) {
    const F = FLT, prev = F.ph; if (prev === p) return; tickList(); F.ph = p; F.phT = 0; slow = slow2 = 0; log('Aşama: ' + p);
    if (p === 'taksi') wayOut();
    if (p === 'taksi2') wayIn();
    if (p === 'tırmanış' && !F.goAround && !S.ap.on && !copilot() && guid()) { S.ap.selAlt = clrAlt(); S.ap.selSpd = F.spdSet = 250; guid().mode('NAV', 'VNAV'); wpSync(); }      // the flight director and the AP button now follow the route
    F.taxi = guide(); BUS.emit('phase', { ph: p, prev });
  }
  /** path from the nose to the stand */
  function wayIn() { const F = FLT, a = APTS[F.divIcao || F.to], u = dirv(F.sp2.hdg), L = wide(F.type) ? 75 : 50, n = [F.sp2.x - u[0] * S.ac.zN, F.sp2.z - u[1] * S.ac.zN]; F.taxi2Pts = noDup([...guided(a, [n[0] - u[0] * L, n[1] - u[1] * L], { rwyOk: true, maxD: 1600, minD: 15 }), n]); F.taxi2Via = taxiNames(a, F.taxi2Pts); }
  function wayOut() { const F = FLT, a = APTS[F.from], r = GEO.rwy(a, F.rwy); if (!r) return; F.taxiPts = guided(a, holdPt(a, r)); const l = lineup(a, r), u = dirv(r.hdg); F.taxiPts.push([l.x - u[0] * 40, l.z - u[1] * 40], [l.x, l.z]); F.taxiPts = noDup(F.taxiPts); F.taxiVia = taxiNames(a, F.taxiPts); }
  /** every two seconds while the player taxies: a new line when he has left the old one */
  let wayT = 0;
  function rewayTick(dt) {
    const F = FLT; if (!S.gnd || copilot() || (wayT += dt) < 2) return; wayT = 0;
    if (F.ph === 'iniş') { if (S.gs < 55 && F.td && F.td.pist && (!F.taxi2Pts || onPath2(F.taxi2Pts).d > 45)) { wayIn(); F.taxi = F.taxi2Pts; } return; } if (F.ph !== 'taksi' && F.ph !== 'taksi2' || S.gs > 30) return; const P = guide(); if (!P || P.length < 2) return; const q = onPath2(P); if (q.d > (wide(F.type) ? 55 : 40) && q.left > 90) { const k = F.ph === 'taksi' ? ['taxiPts', 'taxiVia'] : ['taxi2Pts', 'taxi2Via'], o = [F[k[0]], F[k[1]]]; if (k[0] === 'taxi2Pts' && Math.hypot(S.x - F.sp2.x, S.z - F.sp2.z) < 160) return; if (k[0] === 'taxiPts') wayOut(); else wayIn(); if (q.d < 90 && onPath2(guide()).left > q.left + 450) { F[k[0]] = o[0]; F[k[1]] = o[1]; return; } F.taxi = guide(); BUS.emit('rota', F); }
  }
  /** taxi path from the nose to a point; the co-pilot's router knows the direction of the nose */
  function guided(a, q, o) { const p = aheadPt(); if (typeof PILOT !== 'undefined' && PILOT && PILOT.route) { try { const l = PILOT.route(a, p[0], p[1], S.hdg, q[0], q[1], o || {}); if (l && l.length > 1) return l; } catch (e) { /* fall through */ } } return safeTaxi(a, p, q); }
  const aheadPt = () => { const u = dirv(S.hdg), d = -S.ac.zN; return [S.x + u[0] * d, S.z + u[1] * d]; };
  const copilot = () => typeof PILOT !== 'undefined' && PILOT && !!PILOT.on;
  let pbk = null, last = {}, cl10 = 0, satAcc = 0, score = null, slow = 0, slow2 = 0;
  /** Starts the pushback tug: closes the door, releases the parking brake. auto = the tug steers by itself (otherwise S.ctl.steer). */
  function pushback(auto = true) {
    const F = FLT; if (!F || !S.gnd || !['biniş', 'hazır'].includes(F.ph) || F.board < 1) return false; S.door = 0; S.ctl.park = 0; S.ctl.brk = 0; S.lt.beacon = 1; S.push = -1;
    const u = dirv(S.hdg), all = F.taxiPts.slice(1, -2), i0 = Math.max(0, all.findIndex(p => Math.hypot(p[0] - S.x, p[1] - S.z) > 25)), p0 = all[i0] || [S.x - u[0] * 60, S.z - u[1] * 60], p1 = all.slice(i0 + 1).find(p => Math.hypot(p[0] - p0[0], p[1] - p0[1]) > 35) || [p0[0] - u[1] * 50, p0[1] + u[0] * 50];
    let h = trk(p0, p1); const e = wrap180(h - S.hdg); if (Math.abs(e) > 150 || Math.abs(e) < 25) h = wrap360(S.hdg + 90 * (e < 0 ? -1 : 1)); pbk = { auto, h, p0, x: S.x, z: S.z, sgn: -1, t: 0, chk: 0, e0: 0, turn: 0 }; setPh('pushback'); return true;
  }
  function pushTick(dt) {
    const P = pbk; P.t += dt; const e = wrap180(P.h - S.hdg), moved = Math.hypot(S.x - P.x, S.z - P.z), v = dirv(P.h + 90), off = Math.abs((S.x - P.p0[0]) * v[0] + (S.z - P.p0[1]) * v[1]), W = wide(S.type), R0 = W ? 42 : 24;
    if (!P.turn && (moved > S.ac.len * .6 && off < R0 || moved > (W ? 130 : 95))) { P.turn = 1; P.chk = P.t; P.e0 = Math.abs(e); }
    if (P.auto) { S.push = -1; if (P.turn) { S.ctl.steer = clamp(P.sgn * e / 25, -.85, .85); if (P.t - P.chk > 8) { if (Math.abs(e) > P.e0 + 4) P.sgn = -P.sgn; P.chk = P.t; P.e0 = Math.abs(e); } } else S.ctl.steer = 0; }
    if (P.turn && Math.abs(e) < 3 || moved > (W ? 240 : 175) || P.t > 200) { S.push = 0; S.ctl.steer = 0; S.ctl.brk = 0; S.ctl.park = 1; pbk = null; log('Geri itme tamam'); BUS.emit('pushdone', FLT); setPh('taksi'); }
  }
  /** Starts (or stops) all engines; the flight model spools them up. */
  function engines(on = true) { for (const e of S.eng) if (!e.fail) e.on = on ? 1 : 0; if (on) S.lt.beacon = 1; return true; }
  const boardNow = () => { if (FLT && FLT.ph === 'biniş') { FLT.board = 1; FLT.wait = 0; return true; } return false; };
  /** opens (1) or closes (0) the cabin door on the ground */
  const door = v => { if (S.gnd && S.gs < 2) { S.door = v ? 1 : 0; return true; } return false; };

  /** runway on which the aircraft is lined up, or null */
  function lined(a) { if (!S.gnd) return null; for (const r of a.rwys) { if (Math.abs(wrap180(S.hdg - r.hdg)) > 14) continue; const { s, o } = onRwy(r); if (s > -80 && s < r.len * .6 && Math.abs(o) < Math.min(20, r.w * .4)) return r; } return null; }
  function phases(dt) {
    const F = FLT, p = F.ph, gs = S.gs, ra = S.ra, thr = Math.max(...S.ctl.thr), run = S.eng.some(e => e.on && !e.fail), a = APTS[F.from], r = GEO.rwy(a, F.rwy);
    if (p === 'biniş') {
      if (F.wait > 0) F.wait -= dt; else F.board = Math.min(1, F.board + dt / (20 + F.nPax / 6));
      if (S.gnd && gs > 4) { F.board = 1; S.door = 0; setPh('taksi'); } else if (F.board >= 1) { if (helped() || copilot()) S.door = 0; log(`${F.nPax} yolcu uçakta`); setPh('hazır'); }
    } else if (p === 'hazır') { if (F.slot > 0) F.slot -= dt; if (S.push < 0) { S.door = 0; if (copilot()) setPh('pushback'); else pushback(false); } else if (gs > 2.5 && run) setPh('taksi'); }
    else if (p === 'pushback') { if (copilot()) { pbk = null; if (S.push === 0 && F.phT > 6) setPh('taksi'); } else if (pbk) pushTick(dt); else if (S.push === 0 || F.phT > 260) { S.push = 0; setPh('taksi'); } }
    else if (p === 'taksi' || p === 'bekleme') {
      const dh = holdNow(), on = lined(a);
      // crossing or back-tracking another runway is still taxiing: thrust or speed shows the intention
      if (on && (on.id === F.rwy && onRwy(on).s < 700 || gs > 42 || thr > .55 && S.eng.some(e => e.n1 > 60))) { F.rwy = on.id; F.lineup = lineup(a, on); setPh('kalkış'); } else if (!S.gnd && ra > 60) setPh('kalkış'); else if (p === 'taksi' && dh < 55 && gs < 5) setPh('bekleme');
    } else if (p === 'kalkış') {
      F.vmaxTo = S.gnd ? Math.max(F.vmaxTo || 0, gs) : 0;
      if (!S.gnd) { if (!F.liftT) { F.liftT = F.t; log('Teker kesildi'); } if (ra > 1500 || ra > 400 && S.gearPos < .5) setPh('tırmanış'); if (F.ph === 'tırmanış' && F.sc === 'v1' && F.acil && !F.divert) { divert(F.from, 'arıza'); log('Kalkış meydanına dönülüyor'); } }
      else if (F.vmaxTo > 60 && gs < 25 && thr < .5) { F.rto = 1; F.vmaxTo = 0; log('Kalkış iptal edildi', 'uyari'); note('Kalkışı iptal ettin. Herkes güvende; istersen yeniden dene.', 'uyari'); if (F.acil && F.sc) { F.rtoOk = 1; end(); } }
      else if (F.vmaxTo < 30 && F.phT > 4 && gs > 3 && !lined(a) && GEO.surface(S.x, S.z) !== 'rwy') setPh('taksi');
    } else if (p === 'tırmanış' || p === 'seyir' || p === 'alçalma') {
      const f = final(); if (S.gnd && gs > 20) land();
      else if (F.goAround) { if (F.phT > 25 && F.dtg < 22 && S.vs < 600) { F.goAround = false; setPh('yaklaşma'); } }
      else if (p === 'tırmanış' && S.alt > F.crzFt - 350 && Math.abs(S.vs) < 700) setPh('seyir');
      else if (f && F.dtg < 27 && f.dist < 30 && S.alt < f.el + 9500 && S.vs < 300 && F.dtg < F.plan.dist - 12) setPh('yaklaşma');
      else if (p !== 'alçalma' && S.vs < -400 && S.alt < F.crzFt - (p === 'seyir' ? 600 : 1500) && F.dtg < Math.max(F.todNm + 25, F.plan.dist * .6)) setPh('alçalma');
    } else if (p === 'yaklaşma') {
      const f = final(); if (S.gnd) land(); else if (f) { if (S.vs > (S.eng.some(e => e.fail) ? 250 : 700) && thr > .6 && ra < 4500 && f.dist < 9) { F.climbT = (F.climbT || 0) + dt; if (F.climbT > 5) { F.climbT = 0; goAround(); } } else F.climbT = 0; if (F.ph === p && f.d < -2.2 && ra > 300 && f.dist < 15 && F.dtg < 1) goAround(); }
    } else if (p === 'iniş') {
      if (!S.gnd && ra > 250) { F.td = null; F.kim.inis = ''; F.taxi2Pts = null; F.divIcao = null; F.landTod = undefined; F.gaT = undefined; goAround(); return; }
      if (S.gnd) { const s = GEO.surface(S.x, S.z); if (gs < 35 && (s === 'twy' || s === 'apron')) setPh('taksi2'); else if (gs < 1.5) { slow += dt; if (slow > 10) setPh('taksi2'); } else slow = 0; }
    } else if (p === 'taksi2') { const d = Math.hypot(S.x - F.sp2.x, S.z - F.sp2.z); if (gs < 1 && d < 14 && (S.ctl.park || !run)) setPh('park'); else if (gs < .5 && !run && S.ctl.park) { slow2 += dt; if (slow2 > 4) { F.uzak = d > 60; setPh('park'); } } else slow2 = 0; }
    else if (p === 'park') { if (F.phT > 1 && F.onblk === undefined) { F.onblk = WX.tod; log('Takozlar kondu'); } if (F.phT > 3 && helped() && !copilot()) { engines(false); S.lt.beacon = 0; S.belts = 0; } if (F.phT > 5 && !run) S.door = 1; if (F.phT > 14 && !run) end(); }
  }
  /** first touchdown: remember the data and the airport actually used */
  function land() {
    const F = FLT; if (F.ph === 'iniş') return; const L = landedAt(), q = S.td || {}, ok = L && L.r, w = windOn(WX, ok ? L.r.hdg : S.hdg);
    F.td = { vs: Math.abs(num(q.vs !== undefined ? q.vs : last.vs)), nz: num(q.nz || last.nz || 1), ias: num(q.ias || S.ias), gs: num(q.gs || S.gs), pit: num(q.pit !== undefined ? q.pit : S.pit), rol: num(q.rol !== undefined ? q.rol : S.rol), x: S.x, z: S.z, off: Math.round((ok ? L.off : 999) * 10) / 10, dist: Math.round(ok ? L.dist : 0), rwy: ok ? L.r.id : '', icao: L ? L.a.icao : '', len: ok ? L.r.len : 0, vref: vs().vref, cross: Math.round(Math.abs(w.cross)), gece: WX.night > .5, vis: WX.vis, wx: WX.id, bounces: 0, kim: F.kim.inis = copilot() ? 'cop' : S.ap.on ? 'oto' : F.kim.ra < 150 ? F.kim.son : (F.kim.el || 0) < .6 ? 'oto' : 'sen', tek: S.eng.filter(e => e.fail || !e.on).length, govde: S.belly || S.gearPos < .5 ? 1 : 0, pist: !!ok }; tdRef = S.td;
    F.divIcao = F.td.icao || null; if (F.divIcao && F.divIcao !== F.to) { F.yanlis = F.to; F.sp2 = standPos(APTS[F.divIcao], chooseStand(APTS[F.divIcao], F.type, R), F.type); } F.landTod = WX.tod; log(`Teker kondu: ${Math.round(F.td.vs)} fpm`); setPh('iniş');
    const v = F.td.vs, d = v < 60 ? 6 : v < 250 ? 5 : v < 400 ? 0 : v < 600 ? -9 : -22; F.sat = clamp(F.sat + d, 0, 100); F.konf.skor = clamp(F.konf.skor + Math.min(0, d), 0, 100); say(v > 400 ? 'sert' : v < 160 ? 'yumusak' : 'normal', 1);
  }
  let tdRef = null;
  /** follows S.td after the first contact: bounces and the g peak arrive a little later */
  function tdFollow() { const t = FLT.td, q = S.td; if (!t || !q || FLT.ph !== 'iniş') return; if (q !== tdRef) { tdRef = q; t.bounces++; } t.vs = Math.max(t.vs, Math.abs(num(q.vs))); t.nz = Math.max(t.nz, num(q.nz)); t.bounces = Math.max(t.bounces, num(q.bounces)); }
  BUS.on('td', () => { if (FLT && !FLT.done && ['yaklaşma', 'alçalma', 'tırmanış', 'seyir'].includes(FLT.ph)) land(); });

  // =============================================================== passengers
  const YOR = {
    bank: ['Kanat camdan aşağı bakıyor, bu kadar yatmasak?', 'Kaptan, burası lunapark değil!'], g: ['Midem ağzıma geldi.', 'Bir an koltuktan havalandım!'], turb: ['Biraz sallanıyoruz, değil mi?', 'Kahvem döküldü…', 'Sallantı bitse de rahatlasam.'], kemersiz: ['Kemer ışığı neden yanmıyor? Başımı çarptım!', 'Bu sallantıda kimse uyarmadı.'],
    fren: ['Öyle fren yaptı ki öne savrulduk.'], sert: ['Bu iniş dişlerimi titretti!', 'İndik mi, çarptık mı?'], normal: ['Güzel, indik.', 'Sağ salim geldik.'], yumusak: ['İndik mi? Hiç hissetmedim!', 'Kadife gibi iniş, ellerine sağlık kaptan!'], ikram: ['Kahve tam zamanında geldi.', 'Sıcak sandviç güzelmiş.'], manzara: ['Şu bulutlara bak, pamuk gibi.', 'Dağlar buradan ne güzel!', 'İyi ki pencere kenarını seçmişim.'],
    gec: ['Yine mi rötar?', 'Beni bekleyenler var, geç kalıyoruz…'], anons: ['Kaptanın sesi insana güven veriyor.'], kemer: ['Hava sakin, kemer ışığı sönse de kalksam…'], dalis: ['Kulaklarım tıkandı, çok hızlı alçalıyoruz.'], motor: ['Motordan garip bir ses geldi, sonra sustu.'], gurul: ['Kanatların üstündeki kapaklar çok gürültü yapıyor.']
  };
  let yorT = {}, yorF = null;
  /** a named passenger comments; urgent ignores the pause between comments */
  function say(k, urgent) {
    const F = FLT; if (!F.pax.length || !YOR[k]) return; if (yorF !== F) { yorF = F; yorT = {}; } if (!urgent && (F.t - (F.yorT === undefined ? -99 : F.yorT) < 45 || F.t - (yorT[k] === undefined ? -999 : yorT[k]) < 180)) return; yorT[k] = F.yorT = F.t; if (k === 'manzara' && WX.inCloud(S.y) > .5) return;
    const g = F.pax.filter(p => p.yas > 6 && (!['manzara', 'yumusak', 'ikram'].includes(k) || p.miz !== 'huysuz')), p = pick(g.length ? g : F.pax), L = YOR[k].filter(t => !F.yorum.some(q => q.txt === t)); if (!L.length) return; const y = { ad: `${p.ad} ${p.soyad}`, yas: p.yas, seat: p.seat, txt: pick(L), k, t: F.t }; F.yorum.push(y); if (F.yorum.length > 40) F.yorum.shift(); BUS.emit('yorum', y);
  }
  const MIZK = { sakin: .7, 'neşeli': .7, uykucu: .6, 'heyecanlı': 1.1, korkak: 1.8, huysuz: 1.5, 'meraklı': .8 };
  /** comfort of one tick; dt in simulated seconds */
  function comfort(dt) {
    const F = FLT, K = F.konf, nz = num(S.nz) || 1, j = last.nz === undefined ? 0 : Math.abs(nz - last.nz) / Math.max(dt, .02), bank = Math.abs(S.rol); cl10 += (Math.min(j, 6) - cl10) * Math.min(1, dt / 1.5); let d = 0;
    if (!S.gnd) {
      K.gMax = Math.max(K.gMax, nz); K.gMin = Math.min(K.gMin, nz); K.bank = Math.max(K.bank, bank); const g = Math.abs(nz - 1); if (g > .22) { d += (g - .22) * 5; if (g > .4) say('g'); } if (bank > 31) { d += (bank - 31) * .06; if (bank > 36) say('bank'); } if (Math.abs(S.pit) > 19) d += .25;
      const rough = clamp(((num(WX.k) || WX.turb) - .32) * 1.4, 0, 1) + clamp((cl10 - .6) * .35, 0, .6); K.puruz = rough;
      if (rough > .12) { K.turbT += dt; d += rough * (S.belts ? .16 : .5); if (rough > .3) { say(S.belts ? 'turb' : 'kemersiz'); if (!S.belts) { K.turbKemersiz += dt; if (K.turbKemersiz > 25 && !F.yarali) { F.yarali = 1; log('Kemersiz yolcu hafif yaralandı', 'kotu'); note('Türbülansta kemer ışığı kapalıydı: bir yolcu hafif yaralandı.', 'kotu'); F.sat = Math.max(0, F.sat - 8); } } } }
      if (S.vs < -3200 && S.alt < 25000) { d += .12; say('dalis'); } if (S.ctl.spd > .5) { K.spdT = (K.spdT || 0) + dt; d += .012; if (K.spdT > 90) say('gurul'); }
      if (F.ph === 'seyir') { if (S.belts && rough < .05) { K.kemerT = (K.kemerT || 0) + dt; if (K.kemerT > 600) { d += .004; say('kemer'); } } else K.kemerT = 0; if (WX.night < .3 && R() < dt / 400) say('manzara'); }
    } else { const nx = -num(S.nx); K.puruz = 0; K.fren = Math.max(K.fren || 0, nx); if (nx > .42) { d += .5; say('fren'); } if (S.gs > 32 && (F.ph === 'taksi' || F.ph === 'taksi2')) d += .05; }
    const late = F.lateM = satAcc === 0 ? lateMin() : F.lateM || 0; if (late > 12) { d += .003 * Math.min(4, late / 15); if (late > 20) say('gec'); }
    K.skor = clamp(K.skor - d * dt * 1.1 + (d < .01 && !S.gnd ? .004 * dt : 0), 0, 100); if (F.ikramSay && F.t - (F.yorT === undefined ? -99 : F.yorT) > 60) { F.ikramSay = 0; if (F.ph === 'seyir') say('ikram', 1); } satAcc += dt; F.dBad = (F.dBad || 0) + d * dt;
    if (satAcc > 1) {
      const bad = F.dBad, tgt = 72 + K.anons * 2.5 + K.ikram * 6; F.dBad = 0; F.sat = clamp(F.sat - bad * 1.15 + (bad < .02 && F.sat < tgt ? .035 * satAcc : 0), 0, 100); const uy = F.ph === 'seyir';
      for (const p of F.pax) { p.mem = clamp(p.mem - bad * MIZK[p.miz] * 1.2 + (F.sat - p.mem) * .002 * satAcc, 0, 100); p.kemer = S.belts || p.id % 3 === 0 ? 1 : 0; p.durum = K.puruz > .4 && p.miz !== 'uykucu' ? 'korku' : p.mem < 35 ? 'kızgın' : uy && (p.miz === 'uykucu' || WX.night > .7 && p.id % 2) ? 'uyku' : p.mem > 85 ? 'mutlu' : 'sakin'; } satAcc = 0;
    }
  }
  /** Cabin service (cruise). → {ok, txt} */
  function cabinService() {
    const F = FLT; if (!F || !['seyir', 'tırmanış', 'alçalma'].includes(F.ph) || S.alt < Math.min(10000, F.crzFt - 500)) return { ok: false, txt: 'İkram, tırmanış bitince başlar.' }; if (F.konf.ikram) return { ok: false, txt: 'İkram zaten yapıldı.' }; if (F.konf.puruz > .3) return { ok: false, txt: 'Şu an çok sallanıyoruz; ikram bekliyor.' };
    F.konf.ikram = 1; F.sat = Math.min(100, F.sat + 5); for (const p of F.pax) p.mem = Math.min(100, p.mem + 5); F.ikramSay = 1; log('İkram servisi yapıldı'); BUS.emit('ikram', F); return { ok: true, txt: 'Kabin ekibi ikrama başladı.' };
  }
  /** an announcement was made (ATC and OPS.pa call this); each kind counts once */
  function announced(k) { const F = FLT; if (!F || F.done) return; F.anons = F.anons || {}; if (F.anons[k]) return; F.anons[k] = 1; F.konf.anons = Math.min(5, F.konf.anons + 1); F.sat = Math.min(100, F.sat + 1.2); if (k === 'seyir' || k === 'manzara') say('anons'); }
  /** captain's announcement from the user interface: chime + radio event + effect on the mood */
  function pa(k, txt) { BUS.emit('chime'); BUS.emit('radio', { who: 'kaptan', txt }); const F = FLT; if (!F) return true; if (k === 'turbulans' && F.konf.puruz > .1) F.sat = Math.min(100, F.sat + 2); if (k === 'ozur' && (F.lateM > 5 || F.konf.skor < 80) && !(F.anons && F.anons.ozur)) F.sat = Math.min(100, F.sat + 3); announced(k); return true; }
  /** minutes behind (+) or ahead (−) of the plan, estimated for the arrival at the gate */
  function lateMin() {
    const F = FLT; if (!F || F.mode !== 'tam') return 0; const end = F.onblk !== undefined ? F.onblk : WX.tod, tas = 230 + clamp(F.crzFt / 350, 0, 105) * 2.2, blk = F.arr - F.dep; let left;
    if (F.onblk !== undefined) left = 0; else if (['biniş', 'hazır', 'pushback'].includes(F.ph)) left = blk; else if (F.ph === 'taksi' || F.ph === 'bekleme') left = blk - .12; else if (F.ph === 'kalkış') left = blk - .18; else if (['iniş', 'taksi2', 'park'].includes(F.ph)) left = .07; else left = F.dtg / tas + .13 + (F.ph === 'tırmanış' ? .05 : 0);
    let d = (end + left - F.arr) % 24; if (d > 12) d -= 24; if (d < -12) d += 24; return Math.max(d, -30 / 60) * 60;
  }

  // =============================================================== procedures
  const IHL = { hiz250: ['10.000 feet altında 250 knot aşıldı', 5], flap: ['Flap hız sınırı aşıldı', 9], asiri: ['En yüksek hız aşıldı', 10], taksi: ['Taksi çok hızlıydı', 4], isik: ['İniş ışıkları kapalıydı', 3], flama: ['Pistte strobe ışığı kapalıydı', 2], takgec: ['Tekerlekler geç açıldı', 6], dengesiz: ['Yaklaşma dengeli değildi', 8], kemer: ['Kalkış veya inişte kemer ışığı kapalıydı', 5], stall: ['Uçak hızını yitirdi (stall)', 10], arazi: ['Araziye çok yaklaşıldı', 10], flapkalk: ['Kalkış flapı ayarlanmadı', 6], izinsiz: ['İzin beklenmeden piste girildi', 6], gaz: ['Kule pas geç dedi, inişe devam edildi', 14] };
  /** counts a rule violation once it has lasted sec seconds */
  function viol(k, sec = 0, dt = 0) { const F = FLT; if (!F || !IHL[k]) return; const v = F.ihlal[k] = F.ihlal[k] || { k, txt: IHL[k][0], puan: IHL[k][1], sure: 0, on: false }; v.sure += dt; if (!v.on && v.sure >= sec) { v.on = true; log(v.txt, 'uyari'); if (!copilot()) note(v.txt, 'uyari'); } }
  function rules(dt) {
    const F = FLT, ac = S.ac, c = S.ctl, W = S.warn || {}; F.maxVals.ias = Math.max(F.maxVals.ias, S.ias);
    if (S.gnd) {
      if (['taksi', 'taksi2', 'bekleme'].includes(F.ph) && GEO.surface(S.x, S.z) !== 'rwy') { F.maxVals.taksi = Math.max(F.maxVals.taksi, S.gs); if (S.gs > 34) viol('taksi', 3, dt); }
      if (F.ph === 'kalkış' && S.gs > 50) { if (!S.lt.land) viol('isik', 2, dt); if (!S.lt.strobe) viol('flama', 2, dt); if (!S.belts) viol('kemer', 2, dt); if (c.flap === 0) viol('flapkalk', 1, dt); }
    } else {
      if (S.alt < 9700 && S.ias > 262 + Math.min(10, WX.turb * 15)) viol('hiz250', 8, dt); if (c.flap > 0 && S.ias > ac.vfe[c.flap] + 4) viol('flap', 2, dt); if (S.ias > ac.vmo + 6 || S.mach > ac.mmo + .012) viol('asiri', 3, dt); if (W.stall) viol('stall', 1.5, dt); if (W.terrain || W.pullup) viol('arazi', 3, dt); const f = F.ph === 'yaklaşma' && final();
      if (f && f.d > .15 && f.d < 2.8 && !F.gaOrder) {
        if (S.ra < 950 && S.gearPos < .9) viol('takgec', 2, dt); if (S.ra < 900 && !S.lt.land) viol('isik', 3, dt); if (S.ra < 900 && !S.belts) viol('kemer', 3, dt);
        if (S.ra < 480 && S.ra > 120 && !F.acil) { const V = vs(); if (S.ias > V.vref + 25 || S.ias < V.vref - 8 || S.vs < -1250 || Math.abs(f.off) > 70 || c.flap < ac.ldFlap - 1) viol('dengesiz', 4, dt); }
      }
      if (F.gaOrder && S.ra < 60 && S.vs < 0) { viol('gaz', 0, 1); F.gaOrder = null; }
    }
  }

  // ---- checklists: [label, hint, test]
  const thr0 = () => S.ctl.thr.every(t => t < .05), engOk = () => S.eng.every(e => e.on || e.fail);
  const CHK = {
    'biniş': [['Yolcular uçakta', 'Yolcular biniyor, biraz bekle.', () => FLT.board >= 1], ['Park freni çekili', 'Park frenini çek.', () => S.ctl.park], ['Kemer ışığı açık', 'Kemer ışığını yak.', () => S.belts]],
    'hazır': [['Kapılar kapalı', 'Kapıları kapat.', () => !S.door], ['Çakar ışık açık', 'Motorlardan önce kırmızı çakar ışığı yak.', () => S.lt.beacon], ['Geri itme izni', 'Telsizden geri itme iste; çekici uçağı geri itecek.', () => typeof ATC !== 'undefined' && ATC.clr ? !!ATC.clr.push : true]],
    'pushback': [['Motorlar çalışıyor', 'Motorları çalıştır.', engOk], ['Çakar ışık açık', 'Çakar ışığı yak.', () => S.lt.beacon]],
    'taksi': [['Motorlar çalışıyor', 'Motorları çalıştır.', engOk], ['Kalkış flapı', 'Flapları kalkış konumuna getir.', () => S.ctl.flap > 0 && S.ctl.flap <= S.ac.toFlap + 1], ['Taksi ışığı', 'Taksi ışığını yak.', () => S.lt.taxi], ['Spoyler kapalı', 'Spoyleri kapat.', () => S.ctl.spd < .05]],
    'bekleme': [['Kalkış flapı', 'Flapları kalkış konumuna getir.', () => S.ctl.flap > 0 && S.ctl.flap <= S.ac.toFlap + 1], ['Kemer ışığı', 'Kemer ışığını yak.', () => S.belts], ['Motorlar çalışıyor', 'Motorları çalıştır.', engOk]],
    'kalkış': [['Strobe ve iniş ışıkları', 'Strobe ve iniş ışıklarını yak.', () => S.lt.land && S.lt.strobe], ['Park freni bırakıldı', 'Park frenini bırak.', () => !S.ctl.park], ['Kalkış gücü', 'Gaz kolunu yavaşça en ileri it.', () => Math.max(...S.ctl.thr) > .5 || !S.gnd]],
    'tırmanış': [['Tekerlekler yukarı', 'Tekerlekleri topla.', () => !S.ctl.gear], ['Flaplar kapalı', 'Hızlandıkça flapları birer kademe topla.', () => S.ctl.flap === 0]],
    'seyir': [['İkram yapıldı', 'Kabin ekibine ikram için izin ver.', () => FLT.konf.ikram], ['İniş ışıkları kapalı', '10.000 feet üstünde iniş ışıklarını kapat.', () => !S.lt.land || S.alt < 10500]],
    'alçalma': [['Kemer ışığı açık', 'Alçalmada kemer ışığını yak.', () => S.belts], ['İniş ışıkları', '10.000 feet altında iniş ışıklarını yak.', () => S.lt.land || S.alt > 10000]],
    'yaklaşma': [['İniş ışıkları', 'İniş ışıklarını yak.', () => S.lt.land], ['Spoyler kurulu', 'Spoyleri kur (ARM).', () => S.ctl.arm], ['Otomatik fren', 'Otomatik freni Orta konumuna al.', () => S.ctl.abrk > 0], ['Tekerlekler aşağıda', 'Tekerlekleri aç.', () => S.gearPos > .95], ['İniş flapı', 'Flapları iniş konumuna getir.', () => S.ctl.flap >= S.ac.ldFlap - 1], ['Kemer ışığı', 'Kemer ışığını yak.', () => S.belts]],
    'iniş': [['Gaz kapalı', 'Gazı tamamen kapat.', thr0], ['Ters itki', 'Ters itkiyi aç, frene yumuşak bas.', () => S.ctl.rev > .1 || S.gs < 70]],
    'taksi2': [['Flaplar kapalı', 'Flapları topla.', () => S.ctl.flap === 0], ['Spoyler kapalı', 'Spoyleri kapat.', () => S.ctl.spd < .05], ['İniş ışıkları kapalı', 'İniş ve strobe ışıklarını kapat.', () => !S.lt.land && !S.lt.strobe]],
    'park': [['Park freni', 'Park frenini çek.', () => S.ctl.park], ['Motorlar kapalı', 'Motorları kapat.', () => !S.eng.some(e => e.on && !e.fail)], ['Kemer ışığı kapalı', 'Kemer ışığını söndür: yolcular kalkabilir.', () => !S.belts]]
  };
  /** Items of a phase (default: the present one): {ph, items:[{ad, ok, ipucu}], tamam} */
  function checklist(ph) { const F = FLT; if (!F) return { ph: '', items: [], tamam: true }; const items = (CHK[ph || F.ph] || []).map(([ad, ipucu, f]) => { let ok = false; try { ok = !!f(); } catch (e) { ok = false; } return { ad, ok, ipucu }; }); return { ph: ph || F.ph, items, tamam: items.every(i => i.ok) }; }
  /** an item counts as done when it was true at any moment of the phase */
  let chkSeen = {}, chkPh = '';
  function chkWatch() { const F = FLT; if (chkPh !== F.ph) { chkPh = F.ph; chkSeen = {}; } for (const i of checklist().items) if (i.ok) chkSeen[i.ad] = 1; }
  function tickList() { const F = FLT, l = CHK[F.ph]; if (!l || F.phT < 4) return; chkWatch(); F.chk[F.ph] = l.filter(i => chkSeen[i[0]]).length / l.length; }

  // ---- the one next step. A hint may carry a button that does the step: {txt, el, k, btn, act}
  const H = (txt, el = '', k = 'bilgi', btn = '', act = null) => ({ txt, el, k, btn, act, toString: () => txt });
  /** {txt, el (which control), k:'bilgi'|'uyari'|'acil', btn (button label or ''), act()} */
  function hintObj() { try { return hint0() || H(''); } catch (e) { return H(''); } }
  const hint = () => hintObj();
  /** lowest comfortable speed with flap index i */
  const fspd = (i, V) => { const f = V.flapSpeeds, q = f && f[i], v = q && (Number.isFinite(q) ? q : q.man); return Number.isFinite(v) ? v : (V.vref || 140) + 72 * (1 - i / S.ac.ldFlap); };
  const guid = () => typeof AP !== 'undefined' && AP && AP.engage ? AP : null;
  /** true when the co-pilot sets flaps, gear and lights for the player (assist level Kolay) */
  const autoCfg = () => typeof PILOT !== 'undefined' && PILOT && PILOT.help ? !!PILOT.help.config : false;
  const kol = (up = 1) => { let t = 0; try { t = UI.opt.ters ? 1 : 0; } catch (e) { t = 0; } return !!up !== !!t ? 'kolu kendine çek' : 'kolu ileri it'; };
  const mil = d => `${Math.max(1, Math.round(d))} deniz mili`;
  const iasOf = v => v > 0 && v < 1.2 ? casOf(v, S.y) : v;
  const slowT = () => { if (typeof TIME === 'undefined' || !(TIME.want > 1) || copilot()) return; try { MAIN.timeK(1); } catch (e) { TIME.want = 1; } note('Zaman normal hıza döndü: iş sende.', 'uyari'); };

  /** altitude (ft) the controller has cleared us to: cruise, then two steps down. ATC speaks the same figures. */
  function clrAlt(step) {
    const F = FLT, h = F.plan.A.hIf, big = F.crzFt > 14500, ia = F.wps.find(w => w.k === 'iaf'), one = Math.min(F.crzFt, Math.max(11000, Math.ceil(num(ia && Math.max(ia.alt, ia.msa || 0)) / 1000) * 1000));
    if (step) return step === 1 ? one : h; if (F.goAround) return Math.max(h, 3000, ...F.wps.slice(0, -2).map(w => Math.ceil(num(w.msa) / 1000) * 1000)); if (F.ph === 'yaklaşma' || F.dtg < 50 && (F.ph !== 'tırmanış' || F.dtg < 25)) return h; if (F.dtg < F.todNm + 9 && F.ph !== 'tırmanış') return big ? one : h; return F.crzFt;
  }
  /** speed the flight plan wants now (kt, or Mach below 1.2) */
  function planSpd() {
    const F = FLT, V = vs(); if (F.goAround) return Math.round(clamp(fspd(1, V) + 6, 195, 230)); const st = F.ph === 'tırmanış' || F.ph === 'kalkış' ? 'climb' : F.ph === 'seyir' ? 'cruise' : 'descent'; let v = 0;
    if (typeof PILOT !== 'undefined' && PILOT && PILOT.sched) { try { v = PILOT.sched(st, V); } catch (e) { v = 0; } } if (!(v > 0)) v = st === 'climb' || st === 'cruise' ? (S.alt < 10000 ? 250 : 290) : F.dtg > 24 ? 270 : F.dtg > 12 ? 210 : F.dtg > 6 ? 175 : V.vapp; return v < 1.2 ? Math.round(v * 100) / 100 : Math.round(v);
  }
  /** Speed of the flight plan on the autothrottle, as the flight computer of an airliner does it; stops when the player dials a speed of his own. */
  function fmcSpd() {
    const F = FLT, a = S.ap; if (typeof FDM !== 'undefined' && FDM.assist || S.gnd || copilot() || !a.athr || !['NAV', 'LOC'].includes(a.lat) || S.ra < 400) return; const v = planSpd(); if (F.spdSet && Math.abs(iasOf(a.selSpd) - iasOf(F.spdSet)) > 2 && Math.abs(iasOf(a.selSpd) - iasOf(v)) > 4) F.spdEl = 1; if (!F.spdEl) a.selSpd = F.spdSet = v;
  }
  /** active waypoint after hand flying: the end of the present path segment, or the one after it when already there */
  function wpSync() { const F = FLT, x = S.apx; track(); let i = clamp((F.seg || 1) - 1, 0, F.wps.length - 1); const w = F.wps[i]; if (i < F.wps.length - 1 && (dnm([S.x, S.z], [w.x, w.z]) < 1.6 || Math.abs(wrap180(GEO.brg(S.x, S.z, w.x, w.z) - S.trk)) > 110 && dnm([S.x, S.z], [w.x, w.z]) < 5)) i++; S.ap.wp = i; if (x) { x.dto = F.xt > .4 ? i : -1; x.dtoP = F.xt > .4 ? [S.x, S.z] : null; x.desc = 0; } }
  /** autopilot on, coupled to the route, the plan speed and the cleared altitude; on the final also to the runway */
  function apGo() {
    const A = guid(), a = S.ap, F = FLT; if (!A || S.gnd) return false; wpSync(); F.spdEl = 0; F.spdSet = 0; if (S.apx) S.apx.man = S.apx.mSpd = undefined; a.selAlt = S.alt < clrAlt() - 300 && F.ph !== 'yaklaşma' ? clrAlt() : Math.min(clrAlt(), Math.max(F.plan.A.hIf, Math.round(S.alt / 100) * 100)); if (F.ph === 'seyir' && F.dtg > F.todNm + 5) a.selAlt = F.crzFt; a.athr = 1; a.selSpd = planSpd(); S.ctl.ail = S.ctl.ele = S.ctl.rud = 0; A.mode('NAV', 'VNAV'); A.engage(true); if (F.ph === 'yaklaşma' && F.dtg < F.plan.A.L + 2) appGo(); return !!a.on;
  }
  function appGo() { const A = guid(); if (!A) return false; const F = FLT, f = final(); if (S.ap.lat === 'HDG' && S.ap.on && f && Math.abs(f.off) > 90) { wpSync(); A.mode('NAV', null); } A.app(); if (f) S.ap.selAlt = Math.min(S.ap.selAlt, Math.round(f.el / 100) * 100 + 1800); return true; }
  /** autopilot on the runway centre line but above the glide slope: a steeper descent until it captures */
  const above = () => { const a = S.ap, f = a.on && a.lat === 'LOC' && a.armGs && ['VNAV', 'ALT', 'ALT*'].includes(a.ver) && S.ra > 900 ? final() : null; return f && f.gs > 25 && f.gs < 250 + f.d * 60 && Math.abs(f.off) < f.d * 55 && f.d > 2.5 && f.d < FLT.plan.A.dF + 1 ? f : null; };
  function catchGs() { const f = above(), A = guid(); if (!f || !A) return false; S.ap.selAlt = Math.round(f.el / 100) * 100 + 600; A.mode(null, 'VS'); S.ap.selVs = -Math.round((S.gs * 5.31 + clamp(200 + f.gs, 250, 600)) / 100) * 100; FLT.yakala = 1; return true; }
  function altGo() { const c = clrAlt(); S.ap.selAlt = c; if (guid() && ['ALT', 'ALT*'].includes(S.ap.ver) && S.ap.lat !== 'LOC') guid().mode(null, S.ap.lat === 'NAV' ? 'VNAV' : 'FLCH'); return true; }
  /** go-around by a button: thrust and pitch first, then the new route */
  function gaGo() { if (S.gnd) return false; if (!copilot()) { S.ctl.thr.fill(1); S.ctl.spd = 0; S.ctl.flap = Math.min(S.ctl.flap, S.ac.toFlap + 1); if (guid()) guid().toga(); } return goAround(); }
  const revGo = v => { S.ap.athr = 0; S.ctl.thr.fill(0); S.ctl.rev = v; };
  const handLand = () => { if (guid()) guid().engage(false); note('Kumanda sende. Hızı otomatik gaz tutuyor; sen burnu ve kanatları yönet.', 'iyi'); };
  const manual = () => !S.ap.on && !copilot();
  /** The co-pilot of assist level Kolay presses the button himself when the player leaves an important autopilot step undone. */
  let hwK = '', hwT = 0;
  function watchHint(dt) {
    if (!copilot() && autoCfg() && above()) catchGs(); if (FLT.yakala) { const a = S.ap, f = final(); if (!a.on || a.ver !== 'VS' || !a.armGs || !f) FLT.yakala = 0; else if (f.gs < -25) { FLT.yakala = 0; guid().mode(null, 'ALT'); } }      // came out below the slope: level off until it captures
    const h = S.gnd || copilot() || !S.ap.on || !autoCfg() ? null : hintObj(), k = h && h.act && ['alt', 'climb', 'app', 'nav', 'spd'].includes(h.el) ? h.el : ''; if (k !== hwK) { hwK = k; hwT = 0; if (k === 'alt' || k === 'app') slowT(); } if (!k) return; hwT += dt; if (hwT < (k === 'spd' ? 6 : 25)) return; hwT = 0; h.act(); const ir = `İrtifayı senin için ${nfmt(S.ap.selAlt)} feete ayarladım.`; note({ alt: ir, climb: ir, app: 'Otopilotu senin için piste bağladım.', nav: 'Otopilotu senin için rotaya bağladım.', spd: S.ctl.spd ? 'Yavaşlamak için spoyleri açtım.' : 'Spoyleri kapattım.' }[k], 'iyi');
  }
  /** Guidance along the route without autopilot */
  let glideTo = '', turnTo = 0, vsR = 0, iaR = 0;
  /** vertical speed two and a half seconds from now */
  const vsP = () => S.vs + clamp(vsR * 2.5, -2500, 2500);
  function byHand(V) {
    const F = FLT, c = S.ctl, a = S.ap, on = ['Otopilot', apGo], b = S.ra > 500 ? on : ['', null], up = F.ph === 'tırmanış' || F.ph === 'kalkış', g = iasOf(planSpd()), T = F.goAround ? clrAlt() : up || F.ph === 'seyir' && F.dtg > F.todNm ? F.crzFt : Math.max(F.plan.A.hIf, profAlt(F.dtg)), d = T - S.alt, i = clamp((F.seg || 1) - 1, 0, F.wps.length - 1); let w = F.wps[i]; if (F.wps[i + 1] && dnm([S.x, S.z], [w.x, w.z]) < 2.5) w = F.wps[i + 1];
    const e = wrap180(GEO.brg(S.x, S.z, w.x, w.z) - S.trk), say = (t, el, k = 'bilgi') => H(t, el, k, ...b);
    const v3 = vsP(); if (S.ias < V.vls + 6) return say('Hız azalıyor: burnu biraz indir, gazı aç.', 'pitch', 'uyari'); if (Math.abs(S.rol) > 30) return say('Fazla yattın: kanatları biraz düzelt.', 'roll');
    if (Math.abs(e) > 10 && S.ra > 700) turnTo = Math.sign(e); else if (e * turnTo < 4 || S.ra < 700) turnTo = 0; if (turnTo) return S.rol * turnTo > 9 ? say('Güzel, böyle dönmeye devam et.', 'roll') : say(`Rota ${e > 0 ? 'sağda: sağa' : 'solda: sola'} hafifçe yat.`, 'roll'); if (Math.abs(S.rol) > 7) return say('Kanatları düzelt, uçak doğru gitsin.', 'roll');
    if (!a.athr) { const m = Math.max(...c.thr); if (up && d > 800) { if (S.ra > 1500 && m > .95) return H('Kalkış bitti: gazı tırmanış gücüne çek.', 'thr', 'bilgi', 'Ayarla', () => c.thr.fill(.86)); if (m < .7) return H('Tırmanmak için gazı aç.', 'thr', 'bilgi', 'Ayarla', () => c.thr.fill(.86)); } else if (Math.abs(S.ias - g) > 18) return H(`Hız ${Math.round(S.ias)}, ${Math.round(g)} olmalı: gazı ${S.ias > g ? 'kıs' : 'aç'}.`, 'thr', 'bilgi', 'Otomatik gaz', () => { F.spdEl = 0; F.spdSet = 0; a.selSpd = planSpd(); a.athr = 1; if (a.lat !== 'NAV' && guid()) { wpSync(); guid().mode('NAV', null); } }); }
    if (up && d > 400) { if (S.ias > g + (S.alt < 9700 ? 6 : 25) && v3 < 3800) return say('Hız fazla: burnu biraz kaldır.', 'pitch'); if (S.ias < g - 35 && v3 > 1700) return say('Hızlanmak için burnu biraz indir.', 'pitch'); if (v3 < 300) return say('Tırmanmaya devam: burnu biraz kaldır.', 'pitch'); return say(`Çok iyi. ${nfmt(T)} feete tırmanıyoruz.`); }
    const dn = F.dtg < F.todNm && !F.goAround && !up, vw = clamp(d * 1.6, -2600, 1800) - (dn ? 1500 * clamp(S.gs / 420, .4, 1) : 0); if (S.ias > g + 35 && v3 < -900) return say('Hız artıyor: burnu biraz kaldır.', 'pitch'); if (v3 > vw + 600) return say(dn && vw < -500 ? 'Alçalma zamanı: burnu biraz indir.' : `${nfmt(Math.round(T / 100) * 100)} ${d < -900 ? 'feete in' : 'feette kal'}: burnu biraz indir.`, 'pitch'); if (v3 < vw - 700) return say(dn || vw < -500 ? 'Hızlı alçalıyorsun: burnu biraz kaldır.' : 'İrtifa kaybediyorsun: burnu biraz kaldır.', 'pitch');
    return say(`Rotadasın, böyle devam. Piste ${mil(F.dtg)}.`);
  }
  /** All engines out: speed first, then the turn to the nearest runway in reach, then the height. A clean glide costs about 350 ft per NM. */
  function glideHint(V) {
    const c = S.ctl, G = Math.round(c.flap ? fspd(c.flap, V) + 5 : V.green || 210), iP = S.ias + iaR * 6, say = (t, el = 'pitch', b = '', f = null) => H(t, el, 'acil', b, f); let q = null, sc = 1e9;
    for (const i in APTS) for (const r of APTS[i].rwys) { const u = dirv(r.hdg), d = dnm([S.x, S.z], [r.x, r.z]), e = Math.abs(wrap180(GEO.brg(S.x, S.z, r.x, r.z) - r.hdg)), T = d < 2 || e < 25 ? [r.x + u[0] * 250, r.z + u[1] * 250] : [r.x - u[0] * 1.5 * NM, r.z - u[1] * 1.5 * NM], el = rwyEl(APTS[i], r), w = (d < 2 || e < 25 ? d : dnm([S.x, S.z], T) + 1.5) + Math.abs(wrap180(GEO.brg(S.x, S.z, T[0], T[1]) - S.trk)) / 90 * 1.6 + (d < 2 ? e / 25 : 0), h = S.alt - el; const same = glideTo === i + r.id; if (w * (same ? 320 : 370) < h && w - (same ? 3 : 0) < sc) { sc = w - (same ? 3 : 0); q = { i, T, d, e, h, w, k: i + r.id }; } }
    glideTo = q ? q.k : ''; if (S.ra < 70 + clamp(-S.vs - 600, 0, 900) * .16 || FLT.palye && S.ra < 220) FLT.palye = 1; else FLT.palye = 0; if (FLT.palye) return say(S.vs > -250 ? 'Burnu böyle tut, uçak kendisi konsun.' : 'Burnu yavaşça kaldır ve öyle tut.'); if (S.ra > 350 && iP < G - 10 && vsP() > -3000) return say(`Hız ${Math.round(S.ias)}, ${G} olmalı: burnu biraz indir.`); if (iP > G + 20 && vsP() < 1200 && S.ra > 350) return say(`Hız ${Math.round(S.ias)}, ${G} yeter: burnu biraz kaldır.`); if (Math.abs(S.rol) > 32) return say('Fazla yattın: kanatları biraz düzelt.', 'roll');
    if (!q) return Math.abs(S.rol) > 7 ? say('Kanatları düzelt.', 'roll') : S.ra > 1500 ? say('Pist uzak. Deniz ya da düz bir yer seç, böyle süzül.') : say(S.ra < 350 && S.vs < -1300 ? 'Hızlı alçalıyoruz: burnu biraz kaldır.' : 'Kanatları düz tut. Yere yaklaşınca burnu kaldıracaksın.');
    const e = wrap180(GEO.brg(S.x, S.z, q.T[0], q.T[1]) - S.trk); if (Math.abs(e) > 8) turnTo = Math.sign(e); else if (e * turnTo < 3) turnTo = 0; if (turnTo && S.ra > 200) return S.rol * turnTo > 14 ? say('Güzel, böyle dönmeye devam et.', 'roll') : say(`${AD(q.i)} pisti ${e > 0 ? 'sağda: sağa' : 'solda: sola'} yat.`, 'roll'); if (Math.abs(S.rol) > 6) return say('Kanatları düzelt.', 'roll');
    if (q.d < 1.5 && !c.gear && q.h > q.d * 480 + 100) return say('Piste yetişiyoruz: tekerlekleri aç.', 'gear', 'Tekerlek', () => { c.gear = 1; }); if (q.d < 5 && q.h > q.w * 620 + 300 && c.spd < .3) return say('Yüksekteyiz: spoyleri aç.', 'spd', 'Spoyler', () => { c.spd = 1; }); if (c.spd > .3 && q.h < q.w * 480 + 100) return say('Spoyleri kapat.', 'spd', 'Kapat', () => { c.spd = 0; }); return say(`Böyle süzül: ${AD(q.i)} pistine ${mil(q.d)}.`);
  }
  /** light and lever reminders with a button that does them: [test, text, button, action] */
  const lamp = (o, txt) => H(txt, o.land ? 'lights' : 'lamba', 'bilgi', 'Yak', () => Object.assign(S.lt, o));
  function hint0() {
    const F = FLT; if (!F) return H('Bir uçuş seç.'); if (S.crash) return H('Uçuş sona erdi. Baştan deneyebilirsin.', '', 'acil');
    const W = S.warn || {}, c = S.ctl, V = vs(), ac = S.ac, th = Math.max(...c.thr), a = S.ap, cop = copilot(), auto = autoCfg(), hard = F.assist === 'gercek', kalkis = canSkip('kalkis') ? ['Pist başına geç', () => skip('kalkis')] : ['', null];
    if (!S.gnd) {
      if (S.eng.every(e => e.fail || !e.on)) {
        if (cop) return H('Motorlar sustu, yardımcı pilot süzülüyor. İstersen kumandayı al.', '', 'acil'); return glideHint(V);
      }
      if (!cop) {
        if (W.stall) return H('Hız çok düştü! Burnu indir, gazı aç.', 'pitch', 'acil'); if ((W.pullup || W.terrain) && !(F.ph === 'yaklaşma' && S.ra < 200)) return H('Yere çok yakınsın! Burnu kaldır, tam gaz ver.', 'pitch', 'acil', ...(F.goAround ? ['', null] : ['Pas geç', gaGo]));
        if (F.gaOrder) return H('Pist dolu, pas geç: tam gaz ver, burnu yavaşça kaldır.', 'toga', 'acil', 'Pas geç', gaGo); if (Math.abs(S.rol) > 38) return H('Çok yattın. Kanatları düzelt.', 'roll', 'acil');
      }
      const fi = S.eng.findIndex(e => e.fire); if (fi >= 0 && !cop) return H(`${fi ? 'Sağ' : 'Sol'} motor yanıyor: yangın kolunu çek.`, 'fire', 'acil', 'Söndür', () => fireHandle(fi)); if (choice) return H('Karar ver: ' + choice.txt, 'choice', 'uyari');
      if (cop) return H(F.ph === 'yaklaşma' ? `Yardımcı pilot indiriyor. Piste ${mil(F.dtg)}.` : `Yardımcı pilot uçuyor. ${F.ph === 'seyir' && F.dtg > F.todNm + 4 ? 'Alçalmaya' : 'Piste'} ${mil(F.ph === 'seyir' && F.dtg > F.todNm + 4 ? F.dtg - F.todNm : F.dtg)}.`, '', 'bilgi', ...(F.ph === 'seyir' && canSkip('yaklasma') ? ['Yaklaşmaya geç', () => skip('yaklasma')] : ['', null]));
      if (S.ias > FDM_vmax(ac) - 2) return H('Çok hızlısın: gazı kıs, burnu biraz kaldır.', 'thr', 'uyari');
      if (c.flap > 0 && S.ias > ac.vfe[c.flap] - 2) { const up = F.ph === 'tırmanış' || F.ph === 'kalkış' || F.goAround; return up ? H(`Bu hızda flapı bir kademe topla.`, 'flap', 'uyari', `Flap ${ac.flapN[c.flap - 1]}`, () => { c.flap--; }) : H(`Flap için hızlısın: ${ac.vfe[c.flap]} altına yavaşla.`, 'flap', 'uyari'); }
      if (F.konf.puruz > .25 && !S.belts) return H('Sallanıyoruz: kemer ışığını yak.', 'belts', 'uyari', 'Yak', () => { S.belts = 1; BUS.emit('chime'); }); if (c.spd > .05 && (S.ra < 900 || F.ph !== 'yaklaşma' && S.alt < profAlt(F.dtg) + 500 && S.ias < iasOf(planSpd()) + 6 || F.ph === 'tırmanış')) return H('Spoyleri kapat, artık gerekmiyor.', 'spd', 'bilgi', 'Kapat', () => { c.spd = 0; });
      if (a.on && !['NAV', 'LOC', 'TOGA', 'ROLLOUT'].includes(a.lat) && !(F.acil && F.ph === 'yaklaşma') && S.ra > 1500 && !(F.ph === 'yaklaşma' && a.armLoc)) return H('Otopilot rotayı izlemiyor: NAV düğmesine bas.', 'nav', 'bilgi', 'Rotaya bağla', apGo); if (a.on && a.lat === 'TOGA' && S.ra > 1200 && (S.alt > clrAlt() - 600 || F.phT > 40)) return H('Otopilotu rotaya bağla: yeniden yaklaşacağız.', 'nav', 'bilgi', 'Rotaya bağla', apGo);
    } else if (cop && !['biniş', 'park', 'bitti'].includes(F.ph)) return H({ 'hazır': 'Yardımcı pilot geri itmeyi hazırlıyor.', pushback: 'Çekici uçağı geri itiyor.', taksi: `Yardımcı pilot pist ${F.rwy} başına gidiyor.`, bekleme: 'Kalkış iznini bekliyoruz.', 'kalkış': 'Kalkıyoruz.', 'iniş': 'Yavaşlıyoruz.', taksi2: `Park yerine gidiyoruz: ${F.standTo}.` }[F.ph] || '', '', 'bilgi', ...(F.ph === 'taksi2' && canSkip('park') ? ['Park yerine geç', () => skip('park')] : F.ph === 'taksi' ? kalkis : ['', null]));
    switch (F.ph) {
      case 'biniş': return F.wait > 0 ? H('Geciken bagajı bekliyoruz.', 'skip', 'bilgi', ...kalkis) : H(`Yolcular biniyor: ${Math.round(F.board * F.nPax)} / ${F.nPax}. Bekle ya da ileri geç.`, 'skip', 'bilgi', ...kalkis);
      case 'hazır': { if (F.slot > 0) return H('Kalkış sırası bekliyoruz, birazdan izin gelecek.', 'skip', 'bilgi', ...kalkis); if (S.door) return H('Kapıları kapat.', 'door', 'bilgi', 'Kapat', () => door(0)); if (!S.lt.beacon && hard) return lamp({ beacon: 1 }, 'Motorlardan önce kırmızı çakar ışığı yak.'); const r = typeof ATC !== 'undefined' && ATC.clr; if (r && !r.push) return helped() ? H('Geri itme iznini bekliyoruz.', 'atc') : ask('itme', 'Kuleden geri itme izni iste.'); return H('İzin geldi: çekici uçağı kapıdan geri itsin.', 'push', 'bilgi', 'Geri itmeyi başlat', () => pushback(true)); }
      case 'pushback': return engOk() ? H('Çekici uçağı geri itiyor, motorlar açılıyor. Bekle.', '') : H('Geri itilirken motorları çalıştır.', 'eng', 'bilgi', 'Motorları çalıştır', () => engines(true));
      case 'taksi': return taxiHint(V, ac, c, th, auto, hard, kalkis);
      case 'bekleme': if (!engOk()) return H('Motorları çalıştır.', 'eng', 'bilgi', 'Çalıştır', () => engines(true)); if (c.flap < 1) return flapH(ac.toFlap, 'Kalkış için flapları aç.'); if (!S.belts) return beltH(1, 'Kalkıştan önce kemer ışığını yak.'); return typeof ATC !== 'undefined' && ATC.cleared && !ATC.cleared.kalkis ? helped() ? H('Çizginin gerisinde dur, kulenin kalkış iznini bekle.', 'atc') : ask('kalkis', 'Çizginin gerisinde dur, kalkış izni iste.') : c.park ? H('Kalkış izni geldi: park frenini bırak.', 'park', 'bilgi', 'Bırak', () => { c.park = 0; }) : H('Kalkış izni geldi: piste gir, orta çizgiye dön.', 'steer');
      case 'kalkış': return toHint(V, ac, c, th, auto, hard);
      case 'tırmanış': {
        if (c.gear && S.vs > 0 && (!auto || F.phT > 8)) return H('Tekerlekleri topla.', 'gear', 'bilgi', 'Topla', () => { c.gear = 0; }); if (a.on && a.lat === 'TOGA') return H('Pas geçiyoruz: otopilot tırmanıyor.'); if (c.flap > 0 && S.ra > 900 && S.ias > fspd(c.flap - 1, V) + (auto ? 12 : 0)) return H('Hızlandın: flapı bir kademe topla.', 'flap', 'bilgi', `Flap ${ac.flapN[c.flap - 1]}`, () => { c.flap--; });
        if (!a.on) return F.phT < 30 && S.ias < 235 && Math.abs(S.rol) < 12 && S.vs > 700 ? H('Otopilotu aç ya da kolla uçmaya devam et.', 'ap', 'bilgi', 'Otopilot', apGo) : byHand(V); if (a.selAlt < clrAlt() - 600 && !F.goAround) return H(`Tırmanış izni geldi: otopilot irtifasını ${nfmt(clrAlt())} feete çıkar.`, 'climb', 'bilgi', 'Tırman', altGo); if (S.lt.land && S.alt > 10500 && !auto) return H('10.000 feeti geçtik: iniş ışıklarını kapat.', 'lamba', 'bilgi', 'Kapat', () => { S.lt.land = 0; });
        return H(F.goAround ? 'Tur atıp yeniden yaklaşıyoruz. Otopilot götürüyor.' : `Otopilot ${nfmt(F.crzFt)} feete tırmanıyor. Zamanı hızlandırabilirsin.`, 'skip');
      }
      case 'seyir': {
        if (!a.on) return byHand(V); if (F.dtg < F.todNm + 3 && a.selAlt > clrAlt() + 150 && said()) return altH('Alçalma zamanı'); if (S.belts && !(F.konf.puruz > .1) && !F.turbArea && F.phT > 10 && F.dtg > F.todNm + 15) return beltH(0, 'Hava sakin: kemer ışığını söndür, yolcular rahatlasın.'); if (F.dtg < F.todNm + 3) return H('Otopilot birazdan alçalmaya başlıyor.');
        return H(`Alçalmaya ${mil(F.dtg - F.todNm)} var. Manzarayı izle ya da ileri geç.`, 'skip', 'bilgi', ...(canSkip('yaklasma') ? ['Yaklaşmaya geç', () => skip('yaklasma')] : ['', null]));
      }
      case 'alçalma': {
        const e = S.alt - profAlt(F.dtg); if (!S.belts) return beltH(1, 'Alçalıyoruz: kemer ışığını yak.'); if (S.alt < 10000 && !S.lt.land && (!auto || S.alt < 8000)) return lamp({ land: 1 }, '10.000 feet altındayız: iniş ışıklarını yak.'); if (!a.on) return byHand(V);
        if (a.selAlt > clrAlt() + 150 && said()) return altH(clrAlt() === F.plan.A.hIf ? 'Alçalmaya devam' : 'Alçalma zamanı'); if (e > 2200 && c.spd < .3 && S.alt > F.plan.A.hIf + 1500) return H('Yüksekte kaldık: spoyleri aç, daha hızlı alçalalım.', 'spd', 'uyari', 'Spoyler', () => { c.spd = 1; });
        const q = e > 2200 ? null : fast(c, a); if (q) return q; return H(`Otopilot alçalıyor. Piste ${mil(F.dtg)}.`, 'skip', 'bilgi', ...(canSkip('yaklasma') ? ['Yaklaşmaya geç', () => skip('yaklasma')] : ['', null]));
      }
      case 'yaklaşma': return appHint(V, ac, c, a, auto);
      case 'iniş': {
        if (!S.gnd) return H('Sekti: burnu sabit tut, acele etme.', 'pitch', 'uyari'); if (!thr0()) return H('Gazı tamamen kapat.', 'thr', 'uyari', 'Kapat', () => revGo(0)); if (S.gs > 75 && c.rev < .1) return H('Ters itkiyi aç ve frene bas, orta çizgide kal.', 'rev', 'bilgi', 'Ters itki', () => revGo(1)); if (S.gs < 60 && c.rev > .1) return H('Yavaşladın: ters itkiyi kapat.', 'rev', 'bilgi', 'Kapat', () => revGo(0)); if (S.gs > 40) return H('Orta çizgide kal, frenle yavaşla.', 'brk');
        if (a.on) return H('Yavaşladık: otopilotu kapat, yerde uçağı sen sürersin.', 'apoff', 'bilgi', 'Kapat', () => { if (guid()) guid().engage(false); a.on = a.athr = 0; c.abrk = 0; }); if (c.abrk && S.gs < 25 && c.brk < .05 && th < .05) c.abrk = 0; return H(S.gs < 3 ? 'Gazı azıcık aç, parlak çizgiyi izleyip pistten çık.' : 'Parlak çizgiyi izle ve pistten çık.', 'steer', 'bilgi', ...(canSkip('park') ? ['Park yerine geç', () => skip('park')] : ['', null]));
      }
      case 'taksi2': return taxi2Hint(ac, c, th, auto);
      case 'park': return cop || helped() || F.phT < 1 ? H('Harika. Yolcular iniyor, rapor birazdan geliyor.') : S.eng.some(e => e.on && !e.fail) ? H('Motorları kapat.', 'engoff', 'bilgi', 'Kapat', () => engines(false)) : S.belts ? beltH(0, 'Kemer ışığını söndür: yolcular kalkabilir.') : H('Harika. Yolcular iniyor.');
      default: return H('');
    }
  }
  /** has the controller already said the altitude of clrAlt()? */
  const said = () => { const F = FLT, q = typeof ATC !== 'undefined' && ATC.clr, c = clrAlt(); return !q || q.alt <= c + 50 || F.dtg < (c === F.plan.A.hIf ? 45 : F.todNm - 3); };
  const FDM_vmax = ac => { try { return Math.min(ac.vmo, FDM.vmoNow(S)); } catch (e) { return ac.vmo; } };
  const beltH = (v, t) => H(t, 'belts', 'bilgi', v ? 'Yak' : 'Söndür', () => { S.belts = v; BUS.emit('chime'); }), altH = t => H(`${t}: irtifayı ${nfmt(clrAlt())} feete ayarla.`, 'alt', 'uyari', 'Alçal', altGo), flapH = (i, t) => H(t, 'flap', 'bilgi', `Flap ${S.ac.flapN[i]}`, () => { S.ctl.flap = i; });
  /** nearest point of a taxi path to the nose: {off (m, + path lies to the right), left (m), turn (deg, over the next 70 m), i} */
  function onPath2(P) {
    const p = aheadPt(), h = S.hdg; let b = 1e9, k = 1, bt = 0; for (let i = 1; i < P.length; i++) { const [x1, z1] = P[i - 1], [x2, z2] = P[i], dx = x2 - x1, dz = z2 - z1, t = clamp(((p[0] - x1) * dx + (p[1] - z1) * dz) / (dx * dx + dz * dz || 1), 0, 1), d = Math.hypot(p[0] - x1 - dx * t, p[1] - z1 - dz * t); if (d < b - .5) { b = d; k = i; bt = t; } }
    const [x1, z1] = P[k - 1], [x2, z2] = P[k], qx = lerp(x1, x2, bt), qz = lerp(z1, z2, bt), u = dirv(h + 90), len = i => Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); let left = len(k) * (1 - bt), s = left, i = k; for (let j = k + 1; j < P.length; j++) left += len(j); while (s < 70 && i < P.length - 1) { i++; s += len(i); }
    const f = clamp((s - 70) / (len(i) || 1), 0, 1), X = lerp(P[i][0], P[i - 1][0], f), Z = lerp(P[i][1], P[i - 1][1], f); return { d: b, off: (qx - p[0]) * u[0] + (qz - p[1]) * u[1], left, turn: Math.hypot(X - p[0], Z - p[1]) > 8 ? wrap180(GEO.brg(p[0], p[1], X, Z) - h) : 0, i: k };
  }
  let steerT = 0;
  function steerH(P, son, ...b) {
    const q = P && P.length > 1 ? onPath2(P) : null; if (S.gs > 28) return H('Taksi için hızlısın: gazı kapat, frene bas.', 'brk', 'uyari'); if (!q) return H(son, 'steer', 'bilgi', ...b); if (Math.abs(q.turn) > 26 && S.gs > 15) return H(`${q.turn > 0 ? 'Sağa' : 'Sola'} dönüş geliyor: 10 knota yavaşla.`, 'brk', 'bilgi', ...b);
    if (Math.abs(q.turn) > (Math.abs(steerT) > 1 && steerT * q.turn > 0 ? 13 : 22)) { steerT = q.turn; return H(`Parlak çizgi ${q.turn > 0 ? 'sağa dönüyor: sağa' : 'sola dönüyor: sola'} kır.`, 'steer', 'bilgi', ...b); } steerT = 0; return H(son + (q.left > 150 ? ` ${q.left > 950 ? nfmt(q.left / 1000, 1) + ' km' : Math.round(q.left / 50) * 50 + ' m'} kaldı.` : ''), 'steer', 'bilgi', ...b);
  }
  /** a request to the controller; once sent, only waiting is left */
  const ask = (k, t) => ATC.asked && ATC.asked(k) ? H('Kuleyi bekle, birazdan cevap verecek.', 'atc') : H(t, 'atc', 'bilgi', 'İzin iste', () => ATC.request(k));
  /** metres from the nose to the holding point of the take-off runway */
  const holdNow = () => { const F = FLT, a = APTS[F.from], r = a && GEO.rwy(a, F.rwy), h = r && holdPt(a, r), n = aheadPt(); return h ? Math.hypot(h[0] - n[0], h[1] - n[1]) : 1e9; };
  function taxiHint(V, ac, c, th, auto, hard, kalkis) {
    if (!engOk()) return H('Motorları çalıştır.', 'eng', 'bilgi', 'Çalıştır', () => engines(true)); if (S.eng.some(e => e.on && !e.fail && e.run === 0) && S.gs < 1) return H('Motorlar açılıyor, yarım dakika bekle.', 'eng', 'bilgi', ...kalkis);
    if (typeof ATC !== 'undefined' && ATC.clr && !ATC.clr.taxi && S.gs < 4) return helped() ? H('Taksi iznini bekliyoruz.', 'atc') : ask('taksi', 'Pist başına gitmek için izin iste.'); if (c.flap < 1 && (!auto || S.gs > 8 && FLT.phT > 25)) return flapH(ac.toFlap, 'Kalkış için flapları aç.'); if (!S.lt.taxi && !auto && S.gs < 3) return lamp({ taxi: 1 }, 'Taksi ışığını yak.'); if (c.park) return H('Park frenini bırak.', 'park', 'bilgi', 'Bırak', () => { c.park = 0; });
    const cl = typeof ATC === 'undefined' || !ATC.cleared || ATC.cleared.kalkis, hp = holdNow(); if (hp < 170 && !cl) { if (!helped() && !(ATC.asked && ATC.asked('kalkis'))) return ask('kalkis', 'Piste yaklaştık: kalkış izni iste.'); if (hp < 60) return S.gs > 2 ? H('Pist çizgisi burada: dur ve kalkış iznini bekle.', 'brk', 'uyari') : H('Güzel, burada bekle: kule kalkış izni verecek.', 'atc'); if (S.gs > 12) return H('Pist çizgisine geldik: yavaşla.', 'brk'); } if (hp < 60 && cl && S.gs > 1) return H('Kalkış izni geldi: piste gir, orta çizgiye dön.', 'steer');
    if (S.gs < 1) return H(th < .1 ? 'Gazı azıcık aç; uçak yürüyünce kıs.' : 'Uçak ağır, birazdan yürüyecek. Yürümezse gazı biraz daha aç.', 'thr', 'bilgi', ...kalkis); return steerH(FLT.taxiPts, `Parlak çizgiyi izle: pist ${FLT.rwy}.`, ...kalkis);
  }
  function taxi2Hint(ac, c, th, auto) {
    const F = FLT, d = Math.hypot(S.x - F.sp2.x, S.z - F.sp2.z), P = canSkip('park') ? ['Park yerine geç', () => skip('park')] : ['', null]; if (S.ap.on) return H('Yavaşladık: otopilotu kapat, yerde uçağı sen sürersin.', 'apoff', 'bilgi', 'Kapat', () => { if (guid()) guid().engage(false); S.ap.on = S.ap.athr = 0; });
    if (c.rev > .1) return H('Ters itkiyi kapat.', 'rev', 'bilgi', 'Kapat', () => revGo(0)); if (c.flap > 0 && (!auto || F.phT > 12)) return H('Flapları topla.', 'flap', 'bilgi', 'Topla', () => { c.flap = 0; }); if (c.spd > .05 && (!auto || F.phT > 12)) return H('Spoyleri kapat.', 'spd', 'bilgi', 'Kapat', () => { c.spd = 0; }); if ((S.lt.land || S.lt.strobe) && (!auto || F.phT > 12)) return H('Pistten çıktık: iniş ışıklarını kapat.', 'lights', 'bilgi', 'Kapat', () => { S.lt.land = S.lt.strobe = 0; S.lt.taxi = 1; });
    if (d < 14) return S.gs > 2 ? H('Park yerindesin: frene bas ve dur.', 'brk') : H('Durduk: park frenini çek.', 'park', 'bilgi', 'Park freni', () => { c.park = 1; }); if (c.park) return H('Park frenini bırak.', 'park', 'bilgi', 'Bırak', () => { c.park = 0; }); if (S.gs < 1 && th < .1) return H('Gazı azıcık aç; uçak yürüyünce kıs.', 'thr', 'bilgi', ...P); if (d < 90 && S.gs > (d < 40 ? 8 : 11) + (slowPk ? -2 : 0) && (slowPk = 1)) return H('Park yeri çok yakın: iyice yavaşla.', 'brk'); slowPk = 0; return steerH(F.taxi2Pts, `Parlak çizgiyi izle: park yeri ${F.standTo}.`, ...P);
  }
  /** on the runway and in the first seconds of flight */
  function toHint(V, ac, c, th, auto, hard) {
    const F = FLT; if (S.gnd) {
      if (!engOk() && S.eng.some(e => e.fail)) return S.ias > V.v1 - 5 ? H('Motor durdu ama hız yeterli: devam et, burnu ortada tut!', 'rud', 'acil') : S.gs > 5 ? H('Motor durdu: gazı kapat, fren yap!', 'brk', 'acil', 'Durdur', () => { revGo(1); c.abrk = 3; c.brk = 1; }) : H('Motor arızalı, kalkış yok. Güvenle durdun.', '', 'uyari', 'Uçuşu bitir', () => end()); if (!engOk()) return H('Motorları çalıştır.', 'eng', 'bilgi', 'Çalıştır', () => engines(true));
      if (S.gs < 40 && canSkip('kalkis')) return H('Kalan pist kısa: kalkışa pist başından başla.', 'skip', 'uyari', 'Pist başına geç', () => skip('kalkis')); if (c.flap === 0) return flapH(ac.toFlap, 'Flapsız kalkılmaz: flapları aç.'); if (c.flap > ac.toFlap + 1) return flapH(ac.toFlap, 'Flap kalkış için fazla açık.'); if (c.spd > .05 && th < .5) return H('Spoyleri kapat.', 'spd', 'uyari', 'Kapat', () => { c.spd = 0; });
      if (!auto && !(S.lt.land && S.lt.strobe) && S.gs < 40) return lamp({ land: 1, strobe: 1 }, 'Kalkıştan önce iniş ışıklarını yak.'); if (c.park) return H('Hazırsan park frenini bırak.', 'park', 'bilgi', 'Bırak', () => { c.park = 0; }); if (th < .82 && S.ias < V.v1) return H('Gaz kolunu yavaşça en ileri it.', 'thr'); if (c.brk > .1) return H('Freni bırak.', 'brk', 'uyari'); if (S.ias < V.vr - 3) return H(`Orta çizgide kal. Hız ${Math.round(V.vr)} olunca burnu kaldır.`, 'rud'); return H(`Şimdi burnu yavaşça kaldır: ${kol()}.`, 'pitch', 'uyari');
    }
    if (S.vs > 200 && c.gear && S.ra > 60 && (!auto || S.ra > 400)) return H('Yükseliyoruz! Tekerlekleri topla.', 'gear', 'bilgi', 'Topla', () => { c.gear = 0; }); if (S.ra > 40 && S.ias < V.v2 - 4 || S.pit > 19) return H('Burnu biraz indir, hız düşmesin.', 'pitch', 'uyari'); if (Math.abs(S.rol) > 10) return H('Kanatları düzelt.', 'roll'); if (S.pit < 7 && S.vs < 1500) return H('Burnu biraz daha kaldır.', 'pitch'); return S.ra > 500 && !S.ap.on ? H('Çok güzel kalktın! Otopilotu açabilirsin.', 'ap', 'bilgi', 'Otopilot', apGo) : H('Havalandık! Burnu böyle tut.', 'pitch');
  }
  /** descending faster than the selected speed with the engines at idle: only the spoilers help; closed again once slow */
  function fast(c, a) { const x = S.ias - Math.max(iasOf(a.selSpd), fspd(c.flap, vs()) + 8); if (!a.athr || S.ra < 1100) return null; if (c.spd > .05) return x < 6 || S.vs > -300 ? H('Yavaşladık: spoyleri kapat.', 'spd', 'bilgi', 'Kapat', () => { c.spd = 0; }) : H('Spoyler açık, yavaşlıyoruz. Biraz bekle.', 'spd'); return x > 25 && S.vs < -700 ? H('Hızlıyız: spoyleri aç, uçak yavaşlasın.', 'spd', 'uyari', 'Spoyler', () => { c.spd = 1; }) : null; }
  function appHint(V, ac, c, a, auto) {
    const F = FLT, f = final(); if (!f) return H('Piste hizalan.'); const app = a.lat === 'LOC' || ['GS', 'FLARE'].includes(a.ver) || a.armLoc || a.armGs, A = F.plan.A, near = f.d < A.L + 1.5 && Math.abs(f.off) < 4000, need = f.d < 5 ? ac.ldFlap : f.d < 7 ? ac.ldFlap - 1 : f.d < 11 ? Math.min(2, ac.ldFlap - 2) : 1, late = auto ? 1.2 : 0;
    if (S.ra < 45) return a.on ? H('Otopilot tekerlekleri koyuyor, izle.') : H('Gazı kapat, burnu çok az kaldır ve bekle.', 'pitch', 'uyari');
    if (!F.acil && S.ra > 60 && (S.ra < 500 && (f.gs > 260 || Math.abs(f.off) > 120 && f.d < 1.5 || f.d < 1.2 && S.gearPos < .5) || f.d < -.25 && S.ra > 120 && f.dist < 6)) return H('Bu yaklaşma olmadı. Pas geç, yeniden deneriz.', 'toga', 'uyari', 'Pas geç', gaGo); if (S.ra < 130 && !a.on) return S.vs > -250 && S.ra > 45 ? H('Alçalmayı kestin: burnu azıcık indir.', 'pitch', 'uyari') : H('Pistin sonuna bak. Birazdan burnu hafifçe kaldıracaksın.', 'pitch');
    if (!S.belts) return beltH(1, 'İnişe geçiyoruz: kemer ışığını yak.'); if (f.d < 6.5 - late && !c.gear) return H('Piste az kaldı: tekerlekleri aç.', 'gear', 'uyari', 'Tekerlek', () => { c.gear = 1; });
    const q = fast(c, a); if (q) return q; if (near && f.d < 12 && c.flap < need && !(auto && f.d > need / ac.ldFlap * 4.2)) { const n = c.flap + 1; return S.ias < ac.vfe[n] - 3 ? H('Yavaş uçabilmek için flapı bir kademe aç.', 'flap', 'bilgi', `Flap ${ac.flapN[n]}`, () => { c.flap = n; }) : iasOf(a.selSpd) < ac.vfe[n] - 6 && a.athr ? H('Yavaşlıyoruz: flap için biraz bekle.', 'flap') : H(`Flap için hızı ${Math.round(ac.vfe[n] - 8)} altına indir.`, 'thr', 'bilgi', 'Yavaşla', () => { a.selSpd = ac.vfe[n] - 12; a.athr = 1; F.spdSet = a.selSpd; }); }
    if (f.d < 9 && (!auto || f.d < 5)) { if (!S.lt.land) return lamp({ land: 1 }, 'İniş ışıklarını yak.'); if (!c.arm) return H('Spoyleri kur: teker değince kendisi açılsın.', 'arm', 'bilgi', 'Kur', () => { c.arm = 1; }); if (!c.abrk) return H('Otomatik freni kur: yere değince uçak kendi frenlesin.', 'abrk', 'bilgi', 'Kur', () => { c.abrk = 2; }); }
    if (a.on) {
      if (above()) return H('Biraz yüksekteyiz: otopilot daha hızlı alçalsın.', 'vs', 'bilgi', 'Hızlı alçal', catchGs); if (!app && (a.selAlt > clrAlt() + 150 && a.ver !== 'GS') && S.alt > clrAlt() + 200 && said()) return altH('Alçalmaya devam'); const izin = f.d < A.L + 2 || typeof ATC !== 'undefined' && ATC.clr && ATC.clr.app; if (!app && izin && f.d > 2 && f.dist < 28) return H('Yaklaşma izni var: otopilotu piste bağla.', 'app', 'uyari', 'Piste bağla', appGo); if (!app && f.d <= 2) return H('Otopilot piste bağlı değil: kumandayı al ya da pas geç.', 'toga', 'uyari', 'Pas geç', gaGo);
      if (f.d < 4.5 && f.d > 0 && !['GS', 'FLARE'].includes(a.ver)) return H(f.gs > 150 ? 'Çok yüksek kaldık, otopilot inemez: pas geç.' : 'Otopilot iniş hattını yakalayamadı: pas geç.', 'toga', 'uyari', 'Pas geç', gaGo); if (S.ra < 500) return H('Otopilot indiriyor. Pisti izle.'); if (f.d < 5 && a.ver === 'GS' && WX.vis > 1500) return H('Her şey hazır. Elle indirirsen daha çok puan alırsın.', 'apoff', 'bilgi', 'Elle indir', handLand); return H(`Otopilot piste yaklaşıyor. ${mil(near ? f.d : F.dtg)} kaldı.`, 'skip', 'bilgi', ...(canSkip('final') && f.d > 14 ? ['Son yaklaşmaya geç', () => skip('final')] : ['', null]));
    }
    if (!near) return byHand(V);
    // by hand on the final: a wanted track and a wanted rate of descent, told as one small correction
    const d = Math.max(.25, f.d), tgt = a.athr ? iasOf(a.selSpd) : f.d > 8 ? 185 : f.d > 5 ? 165 : V.vapp, b = S.ra > 900 ? ['Otopilot', apGo] : ['', null], K = (t, el, k = 'bilgi') => H(t, el, k, ...b), want = clamp(-Math.atan2(f.off, d * 750) * R2D, -28, 28), e = wrap180(f.r.hdg + want - S.trk), tol = Math.max(1.5, Math.min(5, d));
    if (S.ias < V.vls - 2 && c.flap >= ac.ldFlap - 1 || S.ias < V.vls - 8) return K('Yavaş kaldın: gazı aç, burnu azıcık indir.', 'thr', 'uyari'); if (Math.abs(S.rol) > 28) return K('Fazla yattın: kanatları düzelt.', 'roll', 'uyari');
    if (Math.abs(e) > tol) return S.rol * e > 0 && Math.abs(S.rol) > clamp(Math.abs(e) * 1.2, 4, 18) ? K('Güzel, dönüyorsun. Birazdan kanatları düzelt.', 'roll') : K(`Pist ${Math.abs(f.off) < 40 || f.off * e > 0 ? 'hizası için' : f.off > 0 ? 'solunda:' : 'sağında:'} hafifçe ${e > 0 ? 'sağa' : 'sola'} yat.`, 'roll'); if (Math.abs(S.rol) > 5) return K('Hizadasın: kanatları düzelt.', 'roll');
    if (!a.athr && Math.abs(S.ias - tgt) > 12) return H(`Hız ${Math.round(S.ias / 5) * 5}, ${Math.round(tgt)} olmalı: gazı ${S.ias > tgt ? 'kıs' : 'aç'}.`, 'thr', f.d < 4 ? 'uyari' : 'bilgi', S.ra > 300 ? 'Otomatik gaz' : '', () => { F.spdEl = 0; F.spdSet = 0; a.selSpd = planSpd(); a.athr = 1; if (a.lat !== 'LOC' && guid()) guid().mode('NAV', null); });
    const g3 = S.gs * 5.31, on = f.d < A.dF + .4 || f.gs > 0, vw = on ? -g3 - clamp(f.gs * 2.2, -g3, 700) : clamp((A.hIf - S.alt) * 2, -900, 900), dv = lerp(S.vs, vsP(), .6) - vw, tv = clamp(170 + d * 45, 200, 480);
    if (dv > tv) return K(f.gs > 60 && on ? 'Yüksektesin: burnu azıcık indir.' : on ? 'Alçalma zamanı: burnu azıcık indir.' : 'İrtifayı koru: burnu azıcık indir.', 'pitch'); if (dv < -tv) return K(f.gs < -60 && on ? 'Alçaktasın: burnu azıcık kaldır.' : 'Hızlı alçalıyorsun: burnu azıcık kaldır.', 'pitch', S.ra < 700 ? 'uyari' : 'bilgi');
    return H(f.d < 6 ? 'Çok güzel: 2 beyaz, 2 kırmızı ışık doğru yol.' : `Hizadasın, böyle devam. Piste ${mil(f.d)}.`);
  }

  // =============================================================== tick
  let trT = 0;
  /** co-pilot switched on while going around: he must follow the new route, not the runway he is flying over */
  function copGa() { const F = FLT; if (!F.goAround || S.gnd || !copilot() || PILOT.stage !== 'approach' || F.dtg < 20 || !PILOT.X) return; const x = PILOT.X(); x.stage = PILOT.stage = 'goaround'; x.t = x.k = 0; }
  let slowPk = 0;
  /** who is flying: seconds in the air per pilot, who made the take-off and the landing ('sen' | 'oto' | 'cop') */
  function who(dt) {
    const F = FLT, k = copilot() ? 'cop' : S.ap.on ? 'oto' : 'sen', q = F.kim; if (S.gnd) { if (F.ph === 'kalkış' && S.gs > 60) q.kalkis = k; return; } q[k] += dt; if (S.ra > 2500) q.el = 0; else if (k === 'sen' && S.ra < 1500 && Math.max(Math.abs(S.ctl.ail), Math.abs(S.ctl.ele)) > .04) q.el = (q.el || 0) + dt; if (k !== 'sen') { q.ra = S.ra; q.son = k; }
  }
  /** Call every frame with simulated seconds (any size; long steps are split). */
  function tick(dt) { while (dt > 0 && FLT && !FLT.done) { const h = Math.min(dt, .5); tick1(h); dt -= h; } }
  function tick1(dt) {
    if (last.vs !== undefined && dt > 0) vsR += (clamp((S.vs - last.vs) / dt, -1500, 1500) - vsR) * Math.min(1, dt / .8); if (last.ias !== undefined && dt > 0) iaR += (clamp((S.ias - last.ias) / dt, -8, 8) - iaR) * Math.min(1, dt / 1.5);
    const F = FLT; F.t += dt; F.phT += dt; who(dt);
    if (S.crash) {
      F.crT = (F.crT || 0) + dt; if (!F.crash) { const c = S.crash, v = Math.min(Math.abs(num(c.vs)), last.vs === undefined ? 1e9 : Math.abs(num(last.vs))), h = num(c.hiz || last.gs); F.crash = clone(c); F.ditch = GEO.surface(S.x, S.z) === 'water' && v < 750 && h < 175 && Math.abs(num(last.rol)) < 14; F.landTod = WX.tod; log(F.ditch ? 'Suya iniş: herkes tahliye edildi' : 'Kaza: ' + (c.neden || 'bilinmiyor'), F.ditch ? 'uyari' : 'kotu'); } if (F.crT > 3) end(); return;
    }
    trT += dt; if (trT > .5) { track(); blendWx(); chkWatch(); fmcSpd(); watchHint(trT); copGa(); trT = 0; } rewayTick(dt); if (F.turbArea) { F.turbArea.t += dt; if (F.turbArea.t > F.turbArea.d) { F.turbArea = null; log('Türbülans bitti'); } }
    phases(dt); if (F.done) return; comfort(dt); rules(dt); tdFollow(); if (F.hasta) F.hasta.t += dt;
    if (choice) { choice.t = (choice.t || 0) + dt; if (choice.t > 240 || F.ph === 'yaklaşma' || S.gnd) choose('devam'); } evT += dt; if (evT > .25) { evT = 0; for (let i = 0; i < evPlan.length; i++) { const e = evPlan[i]; if (e.if()) { evPlan.splice(i, 1); fire(e.k, e); break; } } }
    if (F.ph === 'seyir' && F.phT > 40 && !F.konf.ikram && !F.ikramT && !(F.konf.puruz > .1)) { F.ikramT = 1; cabinService(); } if (S.fuel < FUELB[F.type] * .22 && !S.gnd && !F.yakitUy) { F.yakitUy = 1; log('Yakıt çok az', 'kotu'); note('Yakıt çok az: en kısa yoldan in.', 'kotu'); }
    last.nz = num(S.nz) || 1; last.vs = S.vs; last.gs = S.gs; last.ias = S.ias; last.rol = S.rol;
  }

  // =============================================================== scoring
  const landWord = v => v < 60 ? 'Tereyağı gibi' : v < 160 ? 'Kadife gibi' : v < 250 ? 'Çok güzel' : v < 400 ? 'Normal, sağlam' : v < 600 ? 'Sertçe' : v < 900 ? 'Çok sert' : 'Tehlikeli derecede sert';
  const vsPts = v => v < 40 ? 95 : v <= 180 ? 100 : v <= 250 ? lerp(100, 92, (v - 180) / 70) : v <= 400 ? lerp(92, 70, (v - 250) / 150) : v <= 600 ? lerp(70, 35, (v - 400) / 200) : v <= 900 ? lerp(35, 5, (v - 600) / 300) : 0;
  /** t: FLT.td-like {vs,nz,ias,vref,off,dist,len,bounces,rol,pist,cross} → {puan 0..100, ayr:[{ad,deger,puan,not}]} */
  function scoreLanding(t) {
    if (!t) return { puan: 0, ayr: [] }; const zone = t.len ? clamp(t.len / 3, 450, 900) : 700, dP = t.dist >= 150 && t.dist <= zone ? 100 : t.dist < 0 ? 0 : t.dist < 150 ? lerp(35, 100, t.dist / 150) : Math.max(0, 100 - (t.dist - zone) / 6), off = Math.abs(t.off), oP = off <= 3 ? 100 : Math.max(0, 100 - (off - 3) * 6), dv = t.ias - t.vref, vP = dv >= -8 && dv <= 10 ? 100 : dv > 10 ? Math.max(0, 100 - (dv - 10) * 5) : Math.max(0, 100 - (-8 - dv) * 7), gP = t.nz <= 1.35 ? 100 : Math.max(0, 100 - (t.nz - 1.35) * 90);
    let p = vsPts(t.vs) * .45 + gP * .1 + oP * .17 + dP * .16 + vP * .12 - t.bounces * 8 - (Math.abs(t.rol) > 6 ? 8 : 0); p = Math.min(p, vsPts(t.vs) + 25); if (t.vs > 900) p = Math.min(p, 20); if (!t.pist) p = Math.min(p, 25); else if (t.cross > 15) p += 4; if (t.govde) p = Math.min(p, 15);
    return { puan: clamp(Math.round(p), 0, 100), ayr: [{ ad: 'Dikey hız', deger: `${Math.round(t.vs)} ft/dk`, puan: Math.round(vsPts(t.vs)), not: landWord(t.vs) }, { ad: 'Teker değme kuvveti', deger: `${nfmt(t.nz, 2)} g`, puan: Math.round(gP) }, { ad: 'Orta çizgi', deger: t.pist ? `${nfmt(off, 1)} m` : 'pist dışı', puan: Math.round(t.pist ? oP : 0) }, { ad: 'Değme noktası', deger: t.pist ? `eşikten ${nfmt(Math.round(t.dist))} m` : '–', puan: Math.round(t.pist ? dP : 0) }, { ad: 'Hız', deger: `${Math.round(t.ias)} knot, hedef ${Math.round(t.vref)}`, puan: Math.round(vP) }] };
  }
  /** 0..100: how much the player flew himself. Take-off 30 %, landing 40 %, time in the air 30 %; skipped parts do not count. {puan, inis, txt} or null */
  function command() {
    const k = FLT.kim, P = { sen: 100, oto: 65, cop: 0 }, air = k.sen + k.oto + k.cop, q = []; if (k.kalkis) q.push([.3, P[k.kalkis]]); if (k.inis) q.push([.4, P[k.inis]]); if (air > 20) q.push([.3, 100 * (k.sen + k.oto * .95) / air]); if (!q.length) return null; const w = q.reduce((a, b) => a + b[0], 0), v = Math.round(q.reduce((a, b) => a + b[0] * b[1], 0) / w);
    return { puan: v, txt: k.inis === 'cop' ? 'inişi yardımcı pilot yaptı' : k.inis === 'oto' ? S.ap.on || k.ra < 150 ? 'inişi otopilot yaptı' : 'inişte kola hiç dokunmadın' : k.kalkis === 'cop' ? 'kalkışı yardımcı pilot yaptı' : v < 90 ? 'yolun bir kısmını yardımcı pilot uçtu' : 'elle uçtun' };
  }
  /** the tip shown in the summary has to be about the fault named before it */
  function tipFor(l, k, t) { if (!k || !l.length || t && t.govde) return l[0] || ''; const re = { inis: /kondun|gazı kapat|Orta çizgi|hızlıydın/, konfor: /Freni|Dönüşlerde|kemer/ }[k]; return re && l.find(q => re.test(q)) || ''; }
  /** short reason for a part of the score that lost points */
  function why(k, t, L, V, late) {
    const K = FLT.konf; if (k === 'inis') { if (!t) return ''; if (!t.pist) return 'piste inmedin'; if (t.govde) return 'tekerlekler kapalıyken gövde üstü indin'; const d = L.ayr.map((a, i) => [(100 - a.puan) * [.45, .1, .17, .16, .12][i], i]).concat([[t.bounces * 8, 5]]).sort((a, b) => b[0] - a[0])[0][1]; return [t.vs > 400 ? `${Math.round(t.vs)} ft/dk ile sert değdin` : `${Math.round(t.vs)} ft/dk ile kondun, tam puan 180 altı`, `tekerlekler sert değdi (${nfmt(t.nz, 2)} g)`, `orta çizgiden ${Math.round(Math.abs(t.off))} m kaydın`, t.dist < 300 ? 'çok erken kondun' : `eşikten ${nfmt(t.dist)} m sonra kondun`, t.ias > t.vref ? 'fazla hızlıydın' : 'fazla yavaştın', `uçak ${t.bounces} kez sekti`][d]; }
    if (k === 'konfor') return FLT.yarali ? 'sallantıda kemer ışığı kapalıydı' : K.bank > 33 ? `${Math.round(K.bank)}° yattın` : K.gMax > 1.5 || K.gMin < .6 ? 'ani hareketler yaptın' : t && t.vs > 400 ? 'iniş yolcuları sarstı' : (K.fren || 0) > .42 ? 'çok sert fren yaptın' : late > 12 ? 'yolcular rötardan sıkıldı' : K.turbT > 30 ? 'türbülans yolcuları yordu' : 'kabin biraz sarsıldı';
    if (k === 'zaman') return `${late} dakika geç kaldık`; if (k === 'yakit') return 'plandan fazla yakıt yandı'; if (k === 'usul') { const v = V.slice().sort((a, b) => b.puan - a.puan)[0]; return v ? v.txt.replace(/^./, c => c.toLocaleLowerCase('tr')) + (V.length > 1 ? `, ${V.length - 1} hata daha` : '') : 'kontrol listesi eksik kaldı'; }
    if (k === 'emniyet') return FLT.crash && !FLT.ditch ? 'uçak kaza yaptı' : t && !t.pist ? 'pist dışına indin' : t && t.govde ? 'iniş takımı açılmadan indin' : V.some(v => v.k === 'gaz') ? 'pas geç emrine uymadın' : V.some(v => v.k === 'stall') ? 'uçak hızını yitirdi' : V.some(v => v.k === 'arazi') ? 'yere çok yaklaştın' : t && t.vs > 600 ? 'iniş tehlikeli sertlikteydi' : 'riskli anlar oldu'; return '';
  }
  /** Builds the report of the present flight (also usable during the flight as a preview). */
  function build() {
    const F = FLT, full = F.mode === 'tam', t = F.td, L = scoreLanding(t), acc = !!F.crash && !F.ditch, ok = !acc && !!(t || F.ditch || F.rtoOk), parts = [], iyi = [], kotu = [], add = (k, ad, puan, w, txt) => parts.push({ k, ad, puan: clamp(Math.round(puan), 0, 100), agirlik: w, txt });
    if (t) add('inis', 'İniş', L.puan, 34, `${Math.round(t.vs)} ft/dk: ${landWord(t.vs).toLocaleLowerCase('tr')}${t.bounces ? `, ${t.bounces} sekme` : ''}`); else if (F.rtoOk) add('inis', 'Kalkış iptali', 95, 34, 'Pistte güvenle duruldu'); else add('inis', 'İniş', F.ditch ? 70 : 0, 34, F.ditch ? 'Suya kontrollü iniş' : acc ? 'Kaza' : 'İniş yapılmadı');
    add('konfor', 'Konfor', F.konf.skor * .55 + F.sat * .45, 20, `Memnuniyet %${Math.round(F.sat)}, en çok ${Math.round(F.konf.bank)}° yatış`); const late = full && ok ? Math.round(lateMin()) : 0; if (full && !F.divert) add('zaman', 'Dakiklik', late <= 5 ? 100 : late <= 15 ? 100 - (late - 5) * 2 : Math.max(0, 80 - (late - 15) * 2), 13, late <= 0 ? late < -4 ? `${-late} dakika erken` : 'Tam zamanında' : `${late} dakika geç`);
    const used = Math.max(0, F.fuel0 - S.fuel), planned = F.fuelPlan.sefer + F.fuelPlan.taksi + F.ga * (wide(F.type) ? 2600 : 1000); if (full && !F.divert) { const x = used / planned; add('yakit', 'Yakıt', x <= 1.06 ? 100 : 100 - (x - 1.06) * 220, 8, `${nfmt(Math.round(used / 10) * 10)} kg yandı, plan ${nfmt(Math.round(planned / 10) * 10)} kg`); }
    const V = Object.values(F.ihlal).filter(v => v.on), ck = Object.values(F.chk), ckP = ck.length ? ck.reduce((a, b) => a + b, 0) / ck.length : 1; add('usul', 'Usuller', 100 - V.reduce((s, v) => s + v.puan * 1.4, 0) - (1 - ckP) * 22, 15, `${V.length ? V.length + ' hata' : 'Hatasız'}, kontrol listesi %${Math.round(ckP * 100)}`);
    let safe = 100; const on = k => F.ihlal[k] && F.ihlal[k].on; if (acc) safe = 0; else { if (on('stall')) safe -= 30; if (on('arazi')) safe -= 25; if (on('gaz')) safe -= 35; if (t && t.vs > 600) safe -= 30; if (t && !t.pist) safe -= 45; if (t && t.govde) safe -= F.acil ? 25 : 60; if (F.yarali) safe -= 15; if (full && S.fuel < FUELB[F.type] * .15) safe -= 20; if (F.konf.gMax > 2 || F.konf.gMin < .2) safe -= 15; if (F.hasta && F.hasta.risk) safe -= 15; } add('emniyet', 'Emniyet', safe, 18, acc ? 'Uçak kaza yaptı' : safe > 90 ? 'Güvenli uçuş' : 'Riskli anlar oldu');
    const cmd = command(); if (cmd && ok) add('kumanda', 'Kumanda', cmd.puan, full ? 16 : 40, cmd.txt);
    const W = parts.reduce((s, p) => s + p.agirlik, 0); let puan = Math.round(parts.reduce((s, p) => s + p.puan * p.agirlik, 0) / W); const acilIyi = F.acil && ok && t && t.pist && F.kim.inis !== 'cop'; if (acilIyi) puan = Math.min(100, puan + 10); if (F.ditch) puan = Math.max(puan, 72); if (t && t.govde && !F.acil) puan = Math.min(puan, 38); if (!ok) puan = Math.min(puan, acc ? 12 : 35);
    let st = puan >= 88 ? 5 : puan >= 74 ? 4 : puan >= 58 ? 3 : puan >= 40 ? 2 : 1; if (t && t.vs > 600) st = Math.min(st, 3); if (t && (t.vs > 400 || L.puan < 72 || Math.abs(t.off) > 15)) st = Math.min(st, 4); if (acc || t && t.vs > 900) st = 1; if (t && (!t.pist || t.govde) && !F.acil) st = Math.min(st, t.govde ? 1 : 2); if (F.kim.inis === 'cop') st = Math.min(st, 4);
    for (const p of parts) if (p.puan >= 90) iyi.push(`${p.ad}: ${p.txt}`); else if (p.puan < 60) kotu.push(`${p.ad}: ${p.txt}`); for (const v of V) kotu.push(v.txt); if (F.ga && t) iyi.push('Pas geçme kararı doğruydu');
    const tips = [], off = acc && !(t && t.pist); if (off) tips.push(S.eng.every(e => e.fail >= 1) ? 'Motorlar susunca hızını koru, yere 150 feet kala burnu yavaşça kaldır. İstersen yardımcı pilota bırak.' : 'Yer yaklaşma uyarısı gelince hemen burnu kaldır ve tam gaz ver. Zorlanırsan otopilotu aç.'); if (t && t.govde) tips.push('Yaklaşmada iniş takımını (tekerlekleri) aç: G tuşu ya da Tekerlek düğmesi. Ekranda üç yeşil yanmalı.'); if (t && !off && F.kim.inis !== 'cop') { if (t.vs > 250) tips.push('Pist eşiğini geçince gazı kapat ve burnu 2–3 derece kaldır; uçak kendi kendine otursun.'); if (t.dist > 900) tips.push('Uzun kondun: yaklaşmada hızı ve pist yanındaki iki beyaz iki kırmızı ışığı koru.'); if (Math.abs(t.off) > 6) tips.push('Orta çizgi iki tekerleğin arasında kalsın; küçük dümen hareketleri yeter.'); if (t.ias > t.vref + 15) tips.push(`Fazla hızlıydın. Bu ağırlıkta hedef ${Math.round(t.vref + 5)} knot.`); } if ((F.konf.fren || 0) > .42) tips.push('Freni azar azar bas; pist uzun, ters itki işin çoğunu görür.'); if (F.konf.bank > 31) tips.push('Dönüşlerde 25 dereceden fazla yatma.'); if (F.konf.turbKemersiz > 5) tips.push('Sallantıda kemer ışığını yak.');
    const rep = { no: F.no, from: F.from, to: F.to, inilen: t ? t.icao : '', type: F.type, tipAd: AC[F.type].ad, mode: F.mode, sc: F.sc || null, scAd: F.scAd || '', hat: `${AD(F.from)} – ${AD(F.divIcao || F.to)}`, baslik: acc ? 'Kaza' : F.ditch ? 'Suya acil iniş: herkes kurtuldu' : F.rtoOk ? 'Kalkış iptali: doğru karar' : !t ? 'Uçuş yarıda kaldı' : t.govde ? 'Tekerlekler kapalı indin' : ['', 'Zor bir gün', 'Geliştirilmeli', 'İyi uçuş', 'Çok iyi uçuş', 'Kusursuz uçuş'][st],
      yildiz: st, puan, ok, parts, td: t ? clone(t) : null, inis: t ? { kelime: landWord(t.vs), ayr: L.ayr } : null, iyi, kotu, ipucu: tips.slice(0, 3), sat: Math.round(F.sat), yorumlar: F.yorum.slice(-5).reverse(), nPax: F.nPax, sureDk: Math.round(F.t / 60), gecikme: late, yakitKg: Math.round(used), neden: F.crash ? F.crash.neden || '' : '', hik: null, xp: 0, basarim: [], rekor: [], log: F.log };
    if (F.hik && F.hik.need && full && t) { const n = F.hik.need, won = ok && (!F.yanlis && !F.asil || F.divert === 'sağlık') && (n === 'zaman' ? late <= 10 : n === 'inis' ? t.vs < 280 : F.sat >= 72); rep.hik = { ad: F.hik.ad, ok: won, txt: won ? { zaman: 'Zamanında yetiştiler!', inis: 'Yumuşak iniş için alkışladılar.', konfor: 'Çok rahat bir yolculuk oldu.' }[n] : { zaman: 'Geç kaldılar.', inis: 'İnişten pek memnun kalmadılar.', konfor: 'Yolculuk onları yordu.' }[n] }; }
    for (const p of parts) p.neden = p.puan >= 95 ? '' : p.k === 'kumanda' ? cmd.txt : why(p.k, t, L, V, late); rep.kumanda = cmd ? cmd.puan : null; const lost = parts.filter(p => p.neden).sort((a, b) => (100 - b.puan) * b.agirlik - (100 - a.puan) * a.agirlik)[0];
    const kum = F.kim.inis === 'cop' ? 'Uçağı yardımcı pilot indirdi: ücretin yatar ama elle inersen daha çok puan ve prim alırsın. ' : '', kay = puan > 98 ? '' : lost && lost.k !== 'kumanda' && (100 - lost.puan) * lost.agirlik / W > 1.5 ? `En çok puan kaybı: ${lost.neden}. ` : lost && lost.k === 'kumanda' && !kum ? `Tam puan için: ${F.kim.inis === 'oto' ? 'inişi elle yap' : F.kim.kalkis === 'cop' ? 'kalkışı elle yap' : 'kumandayı daha çok kendin tut'}. ` : '';
    rep.ozet = `${rep.baslik}. ${off ? `${(F.crash.neden || 'Uçak yere çarptı').replace(/\.$/, '').replace(/( Kaza)+$/, '')}. ` : t ? `Teker koyma ${Math.round(t.vs)} ft/dk: ${landWord(t.vs).toLocaleLowerCase('tr')}. ` : ''}${rep.hik ? `${rep.hik.ad}: ${rep.hik.txt} ` : ''}${acilIyi ? 'Acil durumda uçağı sağ salim indirdin: +10 puan. ' : ''}${kum}${acc ? '' : kay}${tipFor(rep.ipucu, acc || !kay ? '' : lost.k, t)}`.trim(); rep.satirlar = parts.map(p => ({ ad: p.neden ? `${p.ad}: ${p.neden}` : p.ad, val: `${p.puan} / 100` })); return rep;
  }
  function money(rep) {
    const F = FLT, p = CAREER.filo.find(f => f.reg === F.reg), blk = F.arr - F.dep + clamp(rep.gecikme / 60, -.3, 1.5), big = wide(F.type) ? 'g' : 'd', K0 = estimate(F.type, F.distNm, F.nPax, F.fare, Math.max(.4, blk), F.kargo, p ? p.sahip : 'kira', rep.yakitKg), gel = K0[0].tl, K = rep.ok ? K0 : K0.filter(k => k.tl < 0), add = (ad, v) => { if (Math.round(v)) K.push({ ad, tl: Math.round(v) }); };
    if (!rep.ok) { add('Bilet iadesi masrafı', -gel * .15); if (F.crash) add('Sigorta muafiyeti', -TL.muafiyet); }
    else {
      if (rep.kumanda >= 60 && F.kim.inis === 'sen') add('Elle uçuş primi', gel * .1 * rep.kumanda / 100); if (rep.yildiz === 5) add('Memnun yolcu primi', gel * .12); else if (rep.yildiz === 4) add('Memnun yolcu primi', gel * .05); if (rep.sat < 45) add('Şikâyet ve tazminat', -gel * .1); if (rep.gecikme > 20) add('Gecikme tazminatı', -Math.min(gel * .25, F.nPax * 12 * (rep.gecikme - 15))); if (rep.td && rep.td.vs > 600) add('Sert iniş muayenesi', -TL.muayene[big] * (rep.td.vs > 900 ? 2.5 : 1));
      if ((F.yanlis || F.asil) && F.divert !== 'sağlık') add('Yolcuları asıl varışa taşıma', -F.nPax * 700); if (F.yarali) add('Yaralı yolcu tazminatı', -90000); if (F.ditch) add('Sigorta muafiyeti', -TL.muafiyet * .5); if (rep.hik && rep.hik.ok) add(`Hikâye primi: ${rep.hik.ad}`, 15000 * F.hik.b + gel * .05); if (['flap', 'asiri'].some(k => F.ihlal[k] && F.ihlal[k].on)) add('Aşırı hız kontrolü', -TL.muayene[big] * .35);
    }
    const gelir = K.filter(k => k.tl > 0).reduce((s, k) => s + k.tl, 0), gider = -K.filter(k => k.tl < 0).reduce((s, k) => s + k.tl, 0); return { kalem: K, gelir, gider, net: gelir - gider };
  }
  const rank = xp => { let i = 0; RUTBE.forEach((q, j) => { if (xp >= q[0]) i = j; }); return { ad: RUTBE[i][1], i, xp, bu: RUTBE[i][0], sonraki: RUTBE[i + 1] ? RUTBE[i + 1][0] : null, sonrakiAd: RUTBE[i + 1] ? RUTBE[i + 1][1] : null }; };
  /** Ends the flight and books the result; emits 'ended' with the report. Callable at any time ("Uçuşu bitir"). A flight that never left the ground is cancelled free of charge. */
  function end() {
    const F = FLT; if (!F || F.done) return score; if (!CAREER) newCareer(); tickList(); const rep = build(), C = CAREER, t = F.td, pv = F.ph, iptal = !F.liftT && !F.crash && !F.rtoOk, i = C.ist; F.done = true; if (F.kariyer) C.yarim = null; pbk = null; F.taxi = null; if (!F.crash) S.push = 0; F.ph = 'bitti'; BUS.emit('phase', { ph: 'bitti', prev: pv }); rep.iptal = iptal;
    if (iptal) { rep.baslik = 'Uçuş iptal edildi'; rep.ozet = 'Uçuş yerdeyken iptal edildi. Ceza yok.'; rep.yildiz = 0; rep.puan = 0; }
    else {
      if (F.mode === 'serbest' && !t && !F.crash) { rep.baslik = 'Serbest uçuş bitti'; rep.ozet = 'Serbest uçuş bitti.'; }
      if (F.kariyer) {
        const m = rep.hesap = money(rep), eski = C.rutbe, p = C.filo.find(q => q.reg === F.reg), land = rep.inilen || F.to, hk = C.hat[hatKey(F.from, F.to)]; rep.para = m.net; C.para += m.net; i.gelir += m.gelir; i.gider += m.gider; C.itibar = clamp(C.itibar + ((rep.yildiz - 1) * 25 - C.itibar) * .08 - (F.crash && !F.ditch ? 12 : 0), 5, 100); C.yildiz = Math.round((1 + C.itibar / 25) * 10) / 10;
        if (p) { p.saat += F.arr - F.dep; p.inis++; p.kondisyon = F.crash ? 100 : Math.max(20, p.kondisyon - .6 - (t && t.vs > 600 ? 8 : t && t.vs > 400 ? 2 : 0)); } rep.xp = rep.ok ? Math.round((rep.yildiz * 24 + F.distNm / 12 + (!i.apt[land] ? 30 : 0)) * (rep.kumanda === null ? 1 : .5 + rep.kumanda / 200)) : 5; C.xp += rep.xp; C.rutbe = rank(C.xp).ad; if (C.rutbe !== eski) { rep.terfi = C.rutbe; note(`Terfi: ${C.rutbe}!`, 'iyi'); }
        if (rep.ok) { i.yolcu += F.nPax; if (APTS[land]) C.loc = land; if (hk) hk.ucus++; } bank(); C.saat = Math.max(C.saat, F.arr) + .7; if (C.saat > 21.5) { rep.gunSonu = nextDay(); rep.ozet += ' Gün bitti; yarın yeni seferler var.'; } if (rep.terfi) rep.ozet = `Terfi ettin: ${rep.terfi}! ` + rep.ozet;
        rep.satirlar.push(...m.kalem.map(k => ({ ad: k.ad, val: k.tl })), { ad: 'Deneyim puanı', val: rep.xp });
      }
      if (F.sc && rep.ok && rep.yildiz > (C.sc[F.sc] || 0)) C.sc[F.sc] = rep.yildiz;
      if (rep.ok || F.crash) {
        i.ucus++; if (F.crash && !F.ditch) i.kaza++; i.saat += F.t / 3600; i.yakit += rep.yakitKg; if (rep.ok) { i.nm += F.mode === 'inis' ? 10 : F.distNm; i.tip[F.type] = (i.tip[F.type] || 0) + 1; if (t && t.pist) i.apt[t.icao] = (i.apt[t.icao] || 0) + 1; } C.seri = rep.ok && rep.yildiz >= 4 ? C.seri + 1 : 0; C.sefer = i.ucus; C.saatler = Math.round(i.saat * 10) / 10; C.sonTip = F.type;
        C.defter.unshift({ gun: C.gun, no: F.no, from: F.from, to: rep.inilen || F.to, type: F.type, mode: F.sc || F.mode, yildiz: rep.yildiz, puan: rep.puan, fpm: t ? Math.round(t.vs) : null, pax: F.nPax, net: F.kariyer ? rep.para : null, dk: rep.sureDk, kaza: F.crash && !F.ditch ? 1 : 0 }); C.defter.length = Math.min(200, C.defter.length);
      }
      if (t && t.pist && rep.ok && t.kim !== 'cop') { const K = C.rekor, rec = (k, v, low, ad) => { const o = K[k]; if (!o || (low ? v < o.v : v > o.v)) { if (o) rep.rekor.push(ad); K[k] = { v, no: F.no, apt: t.icao, type: F.type, gun: C.gun }; } }; rec('fpm', Math.round(t.vs), 1, `En yumuşak iniş: ${Math.round(t.vs)} ft/dk`); rec('puan', rep.puan, 0, `En yüksek puan: ${rep.puan}`); rec('ruzgar', t.cross, 0, `En sert yan rüzgâr: ${t.cross} knot`); if (F.mode === 'tam') rec('yol', F.distNm, 0, `En uzun uçuş: ${F.distNm} NM`); if (F.kariyer) rec('kar', rep.para, 0, `En kârlı uçuş: ${tl(rep.para)}`); }
    }
    offers = null; rep.basarim = checkAch(iptal ? null : rep); score = rep; BUS.emit('ended', rep); return rep;
  }
  function checkAch(rep) {
    const C = CAREER, F = FLT, out = [], t = rep && rep.td, i = C.ist, ok = rep && rep.ok && t && t.pist, own = ok && t.kim !== 'cop', el = ok && t.kim === 'sen', n = Object.keys(i.apt).length, got = (k, c) => { if (c && !C.basarim[k]) { C.basarim[k] = C.gun; out.push({ k, ad: BASARIM[k][0], txt: BASARIM[k][1] }); } }; got('filo', C.filo.length >= 3); got('bas', C.rutbe === 'Baş Pilot');
    if (rep) { got('ilk', ok); got('kadife', el && t.vs < 120); got('tereyag', el && t.vs < 60); got('bes', own && rep.yildiz === 5); got('ustust', C.seri >= 3); got('merkez', el && Math.abs(t.off) < 1); got('gece', ok && t.gece); got('sis', own && t.vis < 900); got('ruzgar', own && t.cross >= 20); got('firtina', own && t.wx === 'firtina'); got('tekmotor', own && t.tek === 1); got('planor', own && t.tek === 2); got('su', !!F.ditch); got('pasgec', ok && F.ga > 0); got('genis', ok && wide(F.type)); }
    got('boeing', i.tip.b738 && i.tip.b77w); got('airbus', i.tip.a20n && i.tip.a359); got('kesif', n >= 6); got('tumyurt', n >= Object.keys(APTS).length); got('yolcu1', i.yolcu >= 1000); got('yolcu2', i.yolcu >= 10000); got('senaryo', SC.every(s => C.sc[s.id])); for (const o of out) note(`Başarım: ${o.ad}`, 'iyi'); return out;
  }
  /** [{k, ad, txt, var (true when earned)}] */
  const achievements = () => Object.keys(BASARIM).map(k => ({ k, ad: BASARIM[k][0], txt: BASARIM[k][1], var: !!(CAREER && CAREER.basarim[k]) }));

  // =============================================================== save / load
  /** Plain JSON-safe object, versioned. Of a career flight in the air only the offer and the stage are kept (career.yarim); start() goes on from there. */
  function save() {
    if (!CAREER) newCareer(); const F = FLT; if (F && F.kariyer && !F.done) CAREER.yarim = S.crash || S.gnd || !F.liftT ? null : { id: F.ofr, o: sefer0 && sefer0.id === F.ofr ? clone(sefer0) : null, sat: Math.round(F.sat), w: F.dtg > F.todNm + 10 ? 'seyir' : F.dtg > 13 ? 'yaklasma' : 'final' }; return { app: 'ilay-airlines', v: 1, t: Date.now(), career: clone(CAREER) };
  }
  /** Accepts the object or its JSON string; returns true when the career was restored. Bad data changes nothing. */
  function load(d) {
    try {
      if (typeof d === 'string') d = JSON.parse(d); const c = d && d.career; if (!c || d.app !== 'ilay-airlines' || !(d.v >= 1) || !Number.isFinite(c.para) || !Array.isArray(c.filo)) return false;
      const keep = CAREER, b = clone(newCareer({ tohum: 1 })), m = Object.assign({}, b, clone(c)), obj = o => o && typeof o === 'object' && !Array.isArray(o); CAREER = keep; m.ist = Object.assign({}, b.ist, obj(c.ist) ? clone(c.ist) : {}); for (const k in b.ist) if (typeof m.ist[k] !== typeof b.ist[k] || m.ist[k] === null) m.ist[k] = b.ist[k];
      for (const k in b) { if (Array.isArray(b[k])) { if (!Array.isArray(m[k])) m[k] = b[k]; } else if (obj(b[k])) { if (!obj(m[k])) m[k] = b[k]; } else if (typeof b[k] === 'number' ? !Number.isFinite(m[k]) : typeof m[k] !== typeof b[k]) m[k] = b[k]; }
      m.filo = m.filo.filter(f => f && AC[f.type] && f.reg); if (!m.filo.length) m.filo = b.filo; if (!APTS[m.loc]) m.loc = b.loc; if (!AC[m.sonTip]) m.sonTip = m.filo[0].type; m.itibar = clamp(m.itibar, 5, 100); m.rutbe = rank(m.xp).ad; m.v = 1; CAREER = m; offers = null; return true;
    } catch (e) { return false; }
  }

  // ---- helpers for the user interface
  /** Live figures for the HUD: {ph, dtg, etaDk, etaSaat, todNm (NM until top of descent), planAlt, sapma (NM off track), wp:{n,nm,alt,spd}, gec, sat, prog, board} */
  function info2() { const F = FLT; if (!F) return null; const w = F.wps[Math.max(0, (F.seg || 1) - 1)], eta = F.dtg / Math.max(S.gs, 140) * 60; return { ph: F.ph, dtg: F.dtg, etaDk: S.gnd ? null : eta, etaSaat: S.gnd ? hhmm(F.arr) : hhmm(WX.tod + eta / 60), todNm: F.dtg - F.todNm, planAlt: profAlt(F.dtg), sapma: F.xt, wp: w ? { n: w.n, nm: dnm([S.x, S.z], [w.x, w.z]), alt: w.alt, spd: w.spd } : null, gec: Math.round(lateMin()), sat: Math.round(F.sat), prog: F.prog, board: F.board }; }
  /** World path [[x,z]…] to show on the ground now, or null (same as FLT.taxi) */
  function guide() { const F = FLT; if (!F) return null; return ['biniş', 'hazır', 'pushback', 'taksi', 'bekleme'].includes(F.ph) ? F.taxiPts : F.ph === 'taksi2' || F.ph === 'iniş' ? F.taxi2Pts : null; }
  /** Approach gates on the final: [{x, y (m MSL), z, hdg, d (NM)}], farthest first */
  let gateK = [];
  function gates() { const F = FLT; if (!F || !APTS[F.to]) return []; if (gateK[0] === F.plan && gateK[1] === F.to && gateK[2] === F.rwyTo) return gateK[3]; const r = GEO.rwy(APTS[F.to], F.rwyTo), b = dirv(r.hdg + 180), out = []; gateK = [F.plan, F.to, F.rwyTo, out]; for (let g = Math.floor(F.plan.A.L); g >= 1; g--) out.push({ x: r.x + b[0] * g * NM, z: r.z + b[1] * g * NM, y: descAt(F.plan.A, g) * FT, hdg: r.hdg, d: g }); return out; }

  if (typeof APTS !== 'undefined' && Object.keys(APTS).length) newCareer();
  return {
    tick, start, plan, flights, offer, quick, skip, canSkip, scenarios, end, finish: end, report: () => score || (FLT ? build() : null), save, load, newCareer, market, lease, buy, giveBack, service, openRoute, nextDay, rank: () => rank(CAREER ? CAREER.xp : 0), achievements,
    hint, hintObj, clrAlt, apGo, handLand, gaGo, checklist, info: info2, guide, gates, pushback, engines, door, boardNow, cabinService, announced, pa, fire, fireHandle, choices, choose, divert, goAround, nearest: nearestDiv, final, vs, profAlt, pointAt, lateMin, makeWx, wxText, windOn, hhmm, spell, tl, scoreLanding, route, taxiNames, holdPt, holdNow, helped, viol, seed(n) { R = rng(n >>> 0); }
  };
})();
