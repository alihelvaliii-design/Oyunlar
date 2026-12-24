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
  const wide = t => AC[t].aisles > 1, prop = t => !!AC[t].prop;
  /** size class of a type: p = turboprop, d = narrow body, g = wide body, j = jumbo, a = A380, v = business jet, e = light trainer, f = display jet. All tables of money, fuel and speeds use it. */
  const CLS_ = { at76: 'p', b748: 'j', a388: 'a', glf6: 'v', c172: 'e', f16: 'f' }, cls = t => CLS_[t] || (wide(t) ? 'g' : 'd');
  /** scale of the distances of an approach and of a departure: a light aircraft flies a small circuit */
  const zOf = t => cls(t) === 'e' ? .32 : 1, zz = () => FLT ? zOf(FLT.type) : 1;
  /** which controls a type does not have: spd spoilers, abrk automatic brake, rev reverse thrust, gear retractable gear */
  const YOK = { at76: { spd: 1, abrk: 1 }, c172: { spd: 1, abrk: 1, rev: 1, gear: 1 }, f16: { abrk: 1, rev: 1 } }, yok = k => !!(YOK[S.type] && YOK[S.type][k]);
  const airliner = t => AC[t].sinif === 'yolcu' || AC[t].sinif === 'is';
  const tl = v => (v < 0 ? '−' : '') + nfmt(Math.abs(Math.round(v))) + ' ₺';
  const hhmm = h => { const m = Math.round(((h % 24) + 24) % 24 * 60) % 1440; return String(m / 60 | 0).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };

  // =============================================================== static tables
  // Per-airport flavour; an airport missing here gets the default (OPS works with any APTS).
  // talep: demand weight, tur: kind of traffic, wx: factors on the weather lottery
  const INFO = {
    LTFM: { talep: 3, tur: 'merkez', wx: { kapali: 1.3, yagmur: 1.2 } }, LTBA: { talep: 1, tur: 'merkez' }, LTFJ: { talep: 2, tur: 'merkez' },
    LTAC: { talep: 2, tur: 'is', wx: { sis: 1.6, kar: 1.4 } }, LTBJ: { talep: 1.8, tur: 'is', wx: { acik: 1.4 } },
    LTAI: { talep: 2, tur: 'tatil', wx: { acik: 1.8, kar: 0 } }, LTFE: { talep: 1.5, tur: 'tatil', wx: { acik: 1.8, kar: 0, yanruzgar: 1.6 } }, LTBS: { talep: 1.4, tur: 'tatil', wx: { acik: 1.8, kar: 0 } },
    LTCG: { talep: 1.5, tur: 'memleket', wx: { yagmur: 2, kapali: 1.8, firtina: 1.6 } }, LTCI: { talep: 1, tur: 'memleket', wx: { kar: 2.4, acik: 1.2 } },
    LTCE: { talep: 1, tur: 'kis', wx: { kar: 3 } }, LTAU: { talep: 1, tur: 'kis', wx: { kar: 1.6 } }, LTAZ: { talep: 1.2, tur: 'gezi', wx: { acik: 1.7, kar: 1.5, yanruzgar: .5 } }, LTAN: { talep: .8, tur: 'is' }, LTAJ: { talep: 1.1, tur: 'is' }, LTCC: { talep: 1.2, tur: 'memleket' }, LTAF: { talep: 1.2, tur: 'is' }, LTDB: { talep: 1.2, tur: 'is' }, LTCN: { talep: .7, tur: 'memleket' }, LTFH: { talep: 1, tur: 'memleket', wx: { yagmur: 1.5 } }, LTFO: { talep: 1.2, tur: 'yayla', wx: { yagmur: 2.4, kapali: 1.6, parcali: 1.2 } }
  };
  const info = i => INFO[i] || { talep: 1, tur: 'is' };
  // Demand over the year: factor for each month, January first
  const MEVSIM = {
    tatil: [.45, .45, .6, .9, 1.3, 1.7, 2, 2, 1.5, 1, .6, .5], kis: [1.8, 1.8, 1.3, .8, .7, .7, .8, .8, .8, .8, 1, 1.5], gezi: [.7, .8, 1.1, 1.6, 1.7, 1.2, 1, 1, 1.5, 1.6, 1, .8],
    yayla: [.7, .7, .8, .9, 1.1, 1.5, 1.8, 1.9, 1.3, 1, .8, .7], memleket: [1, .9, .9, 1, 1, 1.3, 1.4, 1.4, 1, .9, .9, 1.1], is: [1, 1, 1.1, 1.1, 1.1, 1, .8, .7, 1.1, 1.2, 1.1, 1]
  };
  const ayOf = doy => clamp(Math.floor((doy - 1) / 30.45), 0, 11);
  /** demand for an airport now: town, season and what people there think of the airline */
  const talep = (i, doy) => { const q = info(i), m = MEVSIM[q.tur], s = CAREER && CAREER.sehir && CAREER.sehir[i]; return q.talep * (m && doy ? m[ayOf(doy)] : 1) * (s ? .7 + s.p / 160 : 1); };
  // Money in ₺, believable for 2026, by size class (cls).
  const TL = {
    yakit: 38, basla: 15e6, kira: { p: 9e5, d: 2.5e6, g: 6e6, j: 8.5e6, a: 14e6, v: 4e6, e: 15e4, f: 9e6 }, pesinat: { p: 3.2e6, d: 9e6, g: 28e6, j: 38e6, a: 62e6, v: 16e6, e: 6e5, f: 4e7 }, hatAc: 3e5, hatGun: 35000, merkezGun: 60000, ekipUcak: { p: 52000, d: 120000, g: 260000, j: 340000, a: 480000, v: 190000, e: 9000, f: 90000 },
    ekip: { p: [5000, 9000], d: [8000, 14000], g: [14000, 26000], j: [19000, 34000], a: [26000, 44000], v: [12000, 16000], e: [1500, 1500], f: [6000, 6000] }, yer: { p: 9000, d: 22000, g: 55000, j: 78000, a: 105000, v: 20000, e: 800, f: 9000 }, inisTon: 260, yolcuHarc: 45, seyrusefer: { p: 12, d: 28, g: 44, j: 54, a: 62, v: 16, e: 1, f: 6 }, bakim: { p: [4500, 14000], d: [9000, 26000], g: [15000, 45000], j: [24000, 64000], a: [32000, 86000], v: [12000, 26000], e: [800, 2500], f: [20000, 40000] },
    kiraUcus: { p: [15000, 8000], d: [42000, 18000], g: [70000, 30000], j: [96000, 40000], a: [135000, 56000], v: [40000, 20000], e: [1500, 1500], f: [20000, 20000] }, ikram: 85, muayene: { p: 80000, d: 180000, g: 420000, j: 600000, a: 800000, v: 200000, e: 15000, f: 150000 }, muafiyet: 2e6, kargoKg: 14, enAz: { p: [7000, 50], d: [12000, 60], g: [60000, 300], j: [85000, 380], a: [120000, 520], v: [60000, 140], e: [2500, 15], f: [30000, 60] }, servis: { p: 2200, d: 4000, g: 9000, j: 12000, a: 16000, v: 4500, e: 250, f: 5000 }
  };
  // Fuel in kg by size class: taxi out, extra for the climb, one go-around, taxi in, burnt while a skipped climb is not flown
  const KG = { taksi: { p: 90, d: 220, g: 550, j: 900, a: 1100, v: 120, e: 2, f: 120 }, tirman: { p: 260, d: 1050, g: 3300, j: 5200, a: 6500, v: 500, e: 2, f: 350 }, pas: { p: 260, d: 1000, g: 2600, j: 4300, a: 5200, v: 500, e: 2, f: 400 }, park: { p: 40, d: 100, g: 260, j: 420, a: 500, v: 60, e: 1, f: 60 }, atla: { p: 170, d: 750, g: 2400, j: 3800, a: 4700, v: 300, e: 1, f: 200 } };
  /** usual true airspeed (kt) of a type at a cruise altitude */
  const tasOf = (t, ft) => t === 'c172' ? 108 : prop(t) ? 205 + clamp(ft / 190, 0, 100) * .65 : 230 + clamp(ft / (cls(t) === 'v' ? 430 : 350), 0, 105) * (cls(t) === 'v' ? 2.5 : 2.2);
  /** clean climb speed, arrival speeds at IAF, IF and FAF (kt), and the range of a comfortable speed without flaps */
  const HIZ = { p: { tir: 170, iaf: 170, if: 155, faf: 135, temiz: [145, 178], tur: [130, 165], son: [150, 135] }, d: { tir: 250, iaf: 210, if: 180, faf: 160, temiz: [210, 245], tur: [195, 230], son: [185, 165] }, g: { tir: 250, iaf: 220, if: 190, faf: 170, temiz: [210, 245], tur: [195, 230], son: [185, 165] }, j: { tir: 250, iaf: 230, if: 200, faf: 175, temiz: [220, 250], tur: [205, 240], son: [190, 170] },
    a: { tir: 250, iaf: 230, if: 200, faf: 170, temiz: [215, 250], tur: [195, 235], son: [185, 165] }, v: { tir: 250, iaf: 210, if: 180, faf: 155, temiz: [190, 245], tur: [175, 225], son: [175, 150] }, e: { tir: 80, iaf: 95, if: 90, faf: 75, temiz: [78, 110], tur: [70, 90], son: [80, 70] }, f: { tir: 350, iaf: 250, if: 220, faf: 180, temiz: [230, 320], tur: [200, 250], son: [190, 170] } };
  const RUTBE = [[0, 'Aday Pilot'], [300, 'İkinci Pilot'], [900, 'Kaptan'], [2200, 'Kıdemli Kaptan'], [5000, 'Baş Pilot']];
  const FUELB = { b738: 2350, a20n: 2050, b77w: 7600, a359: 5900, b748: 10200, at76: 640, a388: 12800, glf6: 1350, c172: 28, f16: 2200 };      // kg/h in cruise
  const NEEDTO = { b738: 2100, a20n: 2000, b77w: 2600, a359: 2400, b748: 2700, at76: 1300, a388: 2800, glf6: 1700, c172: 500, f16: 1000 }, NEEDLD = { b738: 1800, a20n: 1700, b77w: 2200, a359: 2100, b748: 2300, at76: 1200, a388: 2300, glf6: 1300, c172: 500, f16: 1500 };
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
    { id: 'balon', ad: 'Balon turu', n: 14, need: 'zaman', to: ['LTAZ'], txt: 'Bir grup, yarın şafakta balona binecek. Akşam otele yetişmek istiyorlar.', yas: [24, 62] },
    { id: 'foto', ad: 'Fotoğrafçılar', n: 7, need: 'inis', to: ['LTAZ', 'LTFO', 'LTCI'], txt: 'Fotoğrafçıların mercekleri el bagajında: sarsıntı istemiyorlar.', yas: [25, 58] },
    { id: 'yayla', ad: 'Yayla şenliği', n: 21, need: 'zaman', to: ['LTFO', 'LTCG'], txt: 'Tulumcular yayla şenliğine gidiyor; horon akşam başlıyor.', yas: [18, 60] },
    { id: 'gurbet', ad: 'Gurbetten dönüş', n: 4, need: 'konfor', to: ['LTFO', 'LTCG', 'LTCI'], txt: 'Bir aile on iki yıl sonra köyüne dönüyor. Bütün mahalle kapıda bekliyor.', yas: [8, 62] },
    { id: 'kaplumbaga', ad: 'Kaplumbağa gönüllüleri', n: 11, need: 'konfor', to: ['LTBS'], txt: 'Gönüllüler kumsalda yavru deniz kaplumbağalarını korumaya gidiyor.', yas: [19, 45] },
    { id: 'yelken', ad: 'Yelken takımı', n: 9, need: 'zaman', to: ['LTBS', 'LTFE'], txt: 'Yelken takımı rüzgâr dönmeden denize açılmak istiyor.', yas: [17, 36] },
    { id: 'pilotaday', ad: 'Pilot adayları', n: 16, need: 'inis', txt: 'Havacılık öğrencileri kanat hizasında oturuyor ve inişini not alacak.', yas: [18, 24] },
    { id: 'evlilik', ad: 'Sürpriz teklif', n: 2, need: 'konfor', txt: 'Bir yolcu seyirde evlenme teklif edecek; yüzük cebinde, eli titriyor.', yas: [25, 34] },
    { id: 'robot', ad: 'Robot yarışması', n: 13, need: 'inis', txt: 'Lise öğrencileri kendi yaptıkları robotla finale gidiyor. Robot nazik.', yas: [14, 18] },
    { id: 'kitap', ad: 'Gezici kütüphane', n: 5, need: 'zaman', txt: 'Gönüllüler köy okuluna kitap götürüyor. Çocuklar ders bitmeden bekliyor.', yas: [22, 60] },
    { id: 'halk', ad: 'Sıradan bir gün', n: 0, need: '', txt: 'İş, aile, tatil: herkesin kendi hikâyesi var.', yas: [20, 60] }
  ];
  // Guests of the business jet: few people, high demands
  const VIPH = [
    { id: 'v_yildiz', ad: 'Film yıldızı', n: 3, need: 'konfor', b: 2, txt: 'Ünlü bir oyuncu gala gecesine gidiyor. Gözlerini dinlendirmek istiyor: tek sarsıntı istemiyor.', yas: [28, 45] },
    { id: 'v_is', ad: 'İmza günü', n: 5, need: 'zaman', b: 2.2, txt: 'Bir iş insanı büyük bir anlaşmanın imzasına yetişecek. Her dakika sayılıyor.', yas: [35, 62] },
    { id: 'v_orkestra', ad: 'Keman ustası', n: 2, need: 'inis', b: 2, txt: 'Usta bir kemancı, üç yüz yıllık kemanıyla uçuyor. İnişte keman titremesin.', yas: [30, 68] },
    { id: 'v_doktor', ad: 'Acil ameliyat', n: 2, need: 'zaman', b: 2.6, txt: 'Bir cerrah, bekleyen hastasına uçuyor. Ambulans pist başında hazır.', yas: [38, 58] },
    { id: 'v_dugun', ad: 'Sürpriz evlilik yıldönümü', n: 2, need: 'konfor', b: 1.8, txt: 'Elli yıllık evli çift ilk kez özel uçakta. Torunları bu günü onlara hediye etti.', yas: [72, 78] },
    { id: 'v_sampiyon', ad: 'Şampiyon', n: 6, need: 'konfor', b: 2, txt: 'Madalyalı bir güreşçi memleketine dönüyor. Meydanda davul zurna bekliyor.', yas: [22, 55] },
    { id: 'v_sef', ad: 'Ünlü şef', n: 4, need: 'inis', b: 1.9, txt: 'Bir şef, altı katlı pastayı düğüne kendi eliyle götürüyor. Pasta ayakta duruyor.', yas: [30, 52] },
    { id: 'v_bilim', ad: 'Gök bilimciler', n: 5, need: 'zaman', b: 1.9, txt: 'Bilim insanları bu gece görülecek kuyruklu yıldıza yetişmeye çalışıyor.', yas: [27, 60] }
  ];
  // Freight stories of the jumbo: ton = usual load in tonnes, need as above ('konfor' = gentle handling)
  const YUK = [
    { id: 'at', ad: 'Yarış atları', ton: 34, need: 'konfor', b: 1.5, txt: 'Kargo bölümünde on iki yarış atı var. Yumuşak dönüş, yumuşak iniş.' },
    { id: 'cicek', ad: 'Taze çiçek', ton: 48, need: 'zaman', b: 1.2, txt: 'Kesme çiçekler solmadan pazara yetişecek.' },
    { id: 'uydu', ad: 'Uydu parçası', ton: 30, need: 'inis', b: 1.6, txt: 'Hassas bir uydu parçası taşıyoruz. Sert inişe gelmez.' },
    { id: 'ilac', ad: 'Aşı ve ilaç', ton: 40, need: 'zaman', b: 1.4, txt: 'Soğuk zincirde aşı var; depo araçları seni bekliyor.' },
    { id: 'balik', ad: 'Taze balık', ton: 52, need: 'zaman', b: 1.2, txt: 'Buzlu kasalarda taze balık var. Saat işliyor.' },
    { id: 'araba', ad: 'Klasik otomobiller', ton: 55, need: 'konfor', b: 1.3, txt: 'Müzeye klasik otomobiller gidiyor. Bağları gerdirme.' },
    { id: 'yardim', ad: 'Afet yardımı', ton: 65, need: 'zaman', b: 1.5, txt: 'Çadır, battaniye ve mama taşıyoruz. İnsanlar bekliyor.' },
    { id: 'piyano', ad: 'Konser piyanoları', ton: 38, need: 'inis', b: 1.4, txt: 'Dört kuyruklu piyano akşamki konsere gidiyor.' }
  ];
  const WPN = 'ALBOR BERKA CENGO DAVRU EDREN FALOZ GERDA HARPU ILGAR KARVA KEMOL LADES LOMET MAVRI MERZU NARDI NEVRO OLTAN PALUR PERVA REVAN RUDAK SARBO SELVI SERPA TARDU TEVRO TILKO TURAB UZMEL VARDU VELKO YAREN YELPA ZERDO ZIMRA BADEM CEVIZ DOLUN EKSAR FERDU GOLEM HISAR INCIR KAMIL KOZAL LIMAN MANDA MISTO NIRVA ORMAN PELIN POYRA RADES ROTAN SAFIR SIMGE SOMAK TOROS TUNCA ULKER VADIR YAKUT YUNUS ZEYTN KIRAZ BULUT MARTI DALGA KUZEY GUNEY AKSAM SEHER LODOS MELTM KEKIK BOZOK DORUK ERGUV'.split(' ');

  const BASARIM = {
    ilk: ['İlk uçuş', 'Bir uçuşu tamamla'], kadife: ['Kadife iniş', '120 ft/dk altında, çok yumuşak in'], tereyag: ['Tereyağı', '60 ft/dk altında, hissettirmeden in'], bes: ['Beş yıldız', '5 yıldızlı bir uçuş yap'], ustust: ['Seri', 'Üst üste 3 uçuşta en az 4 yıldız'], merkez: ['Tam ortada', 'Orta çizgiden 1 metreden az sapmayla in'],
    gece: ['Gece kuşu', 'Gece iniş yap'], sis: ['Sis perdesi', 'Sisli havada in'], ruzgar: ['Yan yan', '20 knot üzeri yan rüzgârda in'], firtina: ['Fırtına kaptanı', 'Fırtınada güvenle in'], tekmotor: ['Tek motor yeter', 'Motor arızasıyla güvenle in'], planor: ['Planör', 'İki motor da susmuşken piste in'], su: ['Suya iniş', 'Suya, herkesi kurtaracak kadar yumuşak in'],
    boeing: ['Boeing sınıfı', 'İki farklı Boeing tipiyle uç'], airbus: ['Airbus sınıfı', 'İki farklı Airbus tipiyle uç'], genis: ['Dev kanatlar', 'Geniş gövdeli bir uçak indir'], kesif: ['Kâşif', '6 farklı havalimanına in'], tumyurt: ['Bütün yurt', 'Bütün havalimanlarına in'], yolcu1: ['Bin yolcu', '1.000 yolcu taşı'], yolcu2: ['On bin yolcu', '10.000 yolcu taşı'], filo: ['Filo sahibi', '3 uçağın olsun'], senaryo: ['Zor işler', 'Bütün zor senaryoları başar'], pasgec: ['Doğru karar', 'Pas geçtikten sonra güvenle in'], bas: ['Baş Pilot', 'En yüksek rütbeye ulaş'],
    rize: ['Denizdeki pist', 'ATR ile Rize’ye in'], balon: ['Balon mevsimi', 'Uçarken sıcak hava balonlarını gör'], tcas: ['Soğukkanlı', 'Çarpışma uyarısına uyarak kurtul'], a380: ['Dev adımlar', 'A380 ile piste in'], kralice: ['Kraliçenin kaptanı', '747-8 ile piste in'], kargo: ['Yük taşıyan', 'Bir kargo uçuşunu tamamla'], vip: ['Kırmızı halı', 'Bir VIP uçuşunda misafirleri memnun et'],
    okul: ['Kanatlarını tak', 'İlk uçuş dersini bitir'], gosteri: ['Gösteri pilotu', 'Hava gösterisinden en az 4 yıldız al'], ses: ['Ses duvarı', 'Mach 1’i geç'], makas: ['Rüzgâra karşı', 'Rüzgâr makasından pas geçerek kurtul'], ariza: ['Liste ustası', 'Bir arızayı adım adım çöz ve güvenle in'], hucre: ['Fırtınanın yanından', 'Rotadaki fırtınanın çevresinden dolaş'], sozlesme: ['Sözünün eri', '5 sözleşme tamamla'], sevgi: ['Şehrin gözdesi', 'Bir şehirde itibarın 80’i geçsin'], onlu: ['On kanat', 'On uçak tipinin hepsiyle uç']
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
  const CLS = { p: [[10000, 330], [25000, 170]], d: [[10000, 380], [25000, 280], [45000, 170]], j: [[10000, 330], [25000, 230], [45000, 130]], a: [[10000, 330], [25000, 230], [45000, 130]], v: [[10000, 450], [25000, 330], [52000, 200]], e: [[3000, 420], [14000, 300]], f: [[10000, 600], [50000, 400]] };
  let CL = CLS.d, Z = 1; const climbOf = t => { CL = CLS[cls(t)] || CLS.d; Z = zOf(t); };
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
      if (head < 0) c += -head * (landing && FLT && FLT.hizli ? 25 : 5); if (head < -10) c += 300 - head * 10; if (r.len < need) c += 250 + (need - r.len) * .3; if (landing && !r.ils) c += w.vis < 3000 ? 300 : 20;
      const g = out.find(q => Math.abs(wrap180(q.r.hdg - r.hdg)) < 12); if (!g) out.push({ r, c }); else if (c < g.c) { g.r = r; g.c = c; }
    }
    return out.sort((p, q) => p.c - q.c);
  }

  /** Arrival candidates of one runway: tracks ending at the IF, checked against the terrain. mar = clearance in ft */
  function arrivals(a, r, mar) {
    const el = rwyEl(a, r), T = [r.x, r.z], back = dirv(r.hdg + 180), out = [];
    const leg = (p, crs, d) => { const u = dirv(crs + 180); return [p[0] + u[0] * d * NM, p[1] + u[1] * d * NM]; };
    const L8 = 8 * Z, L9 = 9 * Z, L10 = 10 * Z; for (const L of Z < 1 ? [4, 5, 3.2] : [11, 13.5, 10]) {
      const hIf = Math.ceil((el + 50 + FPNM * (L - (Z < 1 ? 1 : 2.5))) / 100) * 100, dF = (hIf - el - 50) / FPNM, A = { el, L, hIf, dF };
      let bad = 0; for (let g = 1; g <= L; g += .5) { const h = descAt(A, g), t = fineFt(T[0] + back[0] * g * NM, T[1] + back[1] * g * NM, r.hdg, .35), agl = h - el; if (h - t < Math.min(g >= dF ? mar : 1100, agl * .42)) bad++; }
      if (bad > (mar < 1200 ? 3 : 0)) continue;
      const IF = [T[0] + back[0] * L * NM, T[1] + back[1] * L * NM];
      const add = (pts, crs, legs, len) => out.push({ A, pts, crs, len, turn: legs.reduce((p, l) => p + Math.abs(l), 0) });
      const ok = (p, q, crs, s0, d) => { for (let s = 0; s <= d; s++) if (descAt(A, L + s0 + s) - terrFt(lerp(p[0], q[0], s / d), lerp(p[1], q[1], s / d), crs, 1.5) < mar) return false; return true; };
      // walk backwards from the IF: base legs and downwinds on both sides
      for (const sd of [1, -1]) for (const a1 of [0, 38]) {
        if (!a1 && sd < 0) continue;
        const c1 = r.hdg + sd * a1, p1 = leg(IF, c1, L8); if (!ok(IF, p1, c1, 0, L8)) continue;
        add([p1, IF], c1, [a1], L8);
        for (const s2 of a1 ? [sd] : [1, -1]) for (const a2 of [45, 90]) {
          const c2 = c1 + s2 * a2, p2 = leg(p1, c2, L9); if (!ok(p1, p2, c2, L8, L9)) continue;
          add([p2, p1, IF], c2, [a1, a2], L8 + L9);
          for (const a3 of [50, 85]) { if (a1 + a2 + a3 > 215) continue; const c3 = c2 + s2 * a3, p3 = leg(p2, c3, L10); if (ok(p2, p3, c3, L8 + L9, L10)) add([p3, p2, p1, IF], c3, [a1, a2, a3], L8 + L9 + L10); }
        }
        if (a1) for (const a2 of [38, 80]) { const c2 = c1 - sd * a2, p2 = leg(p1, c2, L9); if (ok(p1, p2, c2, L8, L9)) add([p2, p1, IF], c2, [a1, a2], L8 + L9); }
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
      for (const t1 of [40, -40, 85, -85]) { const c1 = crs + t1; if (!ok(p1, c1, d0, 8 * Z)) continue; const p2 = step(p1, c1, 8 * Z); out.push({ pts: [p1, p2], crs: c1, len: d0 + 8 * Z, turn: Math.abs(t1) }); for (const t2 of [45, 85]) { const c2 = c1 + Math.sign(t1) * t2; if (ok(p2, c2, d0 + 8 * Z, 9 * Z)) out.push({ pts: [p1, p2, step(p2, c2, 9 * Z)], crs: c2, len: d0 + 17 * Z, turn: Math.abs(t1) + t2 }); } }
    }
    return out;
  }
  /** distance (NM) used up by half a turn */
  const lead = turn => Math.tan(Math.min(110, Math.abs(turn)) / 2 * D2R) * 2.6 * Z;
  function samples(pts, stepNm, f) { let s = 0; for (let i = 1; i < pts.length; i++) { const d = dnm(pts[i - 1], pts[i]), c = trk(pts[i - 1], pts[i]), n = Math.max(1, Math.ceil(d / stepNm)); for (let k = i === 1 ? 0 : 1; k <= n; k++) f(lerp(pts[i - 1][0], pts[i][0], k / n), lerp(pts[i - 1][1], pts[i][1], k / n), s + d * k / n, c, i); s += d; } return s; }

  /**
   * Finds a flyable path. o: {type, to, start:[{x,z,crs,alt (ft),d0:[NM…],c,r}] (one per possible departure), ends:[{r,c}], air (already flying), rnd}
   * → {start, rwy, wps, crzFt, distNm, todNm (distance to go at top of descent), A, a0, mar, s0} or null
   */
  function route(o) {
    climbOf(o.type); const rnd = o.rnd || R, a = APTS[o.to], ac = AC[o.type], cap = Math.min(ac.crzFL * 100, ac.ceil - 1000), est = Math.min(...o.start.map(s => dnm([s.x, s.z], [a.x, a.z]))) * 1.05 + 28 * Z;
    // first only runways without strong tailwind, down to 1100 ft clearance; then any runway
    const okS = o.start.filter(s => !(s.c >= 250)), okE = o.ends.filter(e => e.c < 250), S1 = okS.length ? okS : o.start, E1 = okE.length ? okE : o.ends, all = S1.length < o.start.length || E1.length < o.ends.length;
    for (const [mar, st1, en1] of [[1950, S1, E1], [1650, S1, E1], [1150, S1, E1], ...(all ? [[1950, o.start, o.ends], [1150, o.start, o.ends]] : []), [600, o.start, o.ends]]) {
      const deps = [], arrs = [], pairs = [];
      for (const st of st1) for (const d of departures([st.x, st.z], st.crs, st.alt, st.d0, Math.max(clamp(est * 145, Z < 1 ? 3000 : 7000, cap), st.alt), mar)) deps.push(Object.assign(d, { st }));
      for (const e of en1) for (const q of arrivals(a, e.r, mar)) arrs.push(Object.assign(q, { e }));
      for (const d of deps) for (const q of arrs) {
        const D = d.pts[d.pts.length - 1], Q = q.pts[0], j = dnm(D, Q), c = trk(D, Q), t1 = Math.abs(wrap180(c - d.crs)), t2 = Math.abs(wrap180(q.crs - c));
        if (t1 > 100 || t2 > 100 || j < lead(t1) + lead(t2) + 1.5 * Z) continue;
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
      if (o.crz) crz = o.crz; else if (o.air && a0 > 9000) crz = Math.min(cap, Math.round(a0 / 1000) * 1000);
      else for (let h = Math.floor(cap / 1000) * 1000; h >= (Z < 1 ? 2000 : 5000); h -= 1000) { if (h > 9000 && (h / 1000 % 2 === 1) !== odd) continue; if (climbDist(a0, h) + descDist(A, h) <= tot * .86 - (tot > 200 ? 12 : 2)) { crz = h; break; } }
      if (crz < A.hIf + 500) crz = Math.ceil((A.hIf + 1000) / 1000) * 1000;
      const alt = s => Math.min(crz, Math.max(a0, climbTo(a0, s)), descAt(A, tot - s)), legT = pts.map(() => 0); let low = 0;
      samples(pts, 1, (x, z, s, cr, i) => { if (tot - s <= A.L) return; const near = s <= d.len, t = near ? depTerr(x, z, cr, s) : terrFt(x, z, cr, 2), h = alt(s); legT[i] = Math.max(legT[i], t); if (h - t < (near ? Math.min(mar, Math.max(-50, (h - a0) * .42)) : mar)) low++; });
      if (low) { if (!nb) return null; continue; }
      // waypoints
      const used = new Set(), name = () => { let n; do n = pick(WPN, rnd); while (used.has(n)); used.add(n); return n; }, wps = [], hz = HIZ[cls(o.type)], low250 = Z < 1 ? 100 : Math.min(250, ac.vmo - 20), nD = d.pts.length, tod = Math.min(tot, descDist(A, crz)); let s = 0, last = a0, down = false, vm = 999;
      for (let i = 1; i < pts.length; i++) {
        s += dnm(pts[i - 1], pts[i]); const g = tot - s, e = pts.length - 1 - i, w = { n: '', x: pts[i][0], z: pts[i][1], alt: 0, spd: 0, k: 'yol', msa: Math.ceil((legT[i] + 1000) / 100) * 100 };
        let h = alt(s); if (g < tod) h = Math.ceil(h / 100) * 100; else h = Math.floor(h / 100) * 100;
        if (g >= tod - .01 && !down) h = Math.max(h, Math.min(last, crz)); else { down = true; if (wps.length && last >= A.hIf) h = Math.min(h, Math.max(last, A.hIf)); }
        h = Math.min(h, crz);
        if (i <= nD) { w.k = 'dep'; w.spd = h < 10000 ? low250 : 0; } else if (g < tod) w.spd = h < 10000 ? low250 : 0;
        if (e === 2) { w.k = 'iaf'; w.spd = hz.iaf; }
        if (e === 1) { w.k = 'if'; w.spd = hz.if; h = A.hIf; w.msa = Math.min(w.msa, A.hIf); }
        if (e === 0) {                      // the FAF lies between the IF and the threshold
          const b = dirv(q.e.r.hdg + 180); wps.push({ n: 'FAF' + q.e.r.id.slice(0, 2), x: T[0] + b[0] * A.dF * NM, z: T[1] + b[1] * A.dF * NM, alt: A.hIf, spd: hz.faf, k: 'faf', msa: A.hIf });
          w.k = 'rwy'; w.n = 'RW' + q.e.r.id; h = Math.round(A.el + 50); w.spd = ac.vref + 5; w.msa = h;
        }
        w.alt = last = h; if (w.spd && g < tod) { vm = Math.min(vm, w.spd); w.spd = vm; }
        if (!w.n) w.n = name(); wps.push(w);
      }
      return { start: d.st, rwy: q.e.r, wps, crzFt: crz, distNm: tot, todNm: tod, A, a0, mar, s0: S0 };
    }
    return null;
  }
  const depStart = (r, el, c, z = 1) => { const f = .65, k = r.len / NM * .35; return { x: lerp(r.x, r.x2, f), z: lerp(r.z, r.z2, f), crs: r.hdg, alt: el, d0: [k + 4 * z, k + 6.5 * z], c, r }; };
  /** Last resort: a plain straight-in path well above the terrain, so that a flight can always be created */
  function plainRoute(o) {
    climbOf(o.type); const L0 = 12 * Z, a = APTS[o.to], st = o.start[0], r = o.ends[0].r, el = rwyEl(a, r), hIf = Math.ceil((el + 50 + FPNM * (L0 - (Z < 1 ? 1 : 2.5))) / 100) * 100, A = { el, L: L0, hIf, dF: (hIf - el - 50) / FPNM }, b = dirv(r.hdg + 180), u = dirv(st.crs), at = g => [r.x + b[0] * g * NM, r.z + b[1] * g * NM];
    const pts = [[st.x, st.z], [st.x + u[0] * st.d0[0] * NM, st.z + u[1] * st.d0[0] * NM], at(L0 * 5 / 3), at(L0), at(A.dF), at(0)]; let tot = 0; for (let i = 1; i < 6; i++) tot += dnm(pts[i - 1], pts[i]);
    let m = 0; samples(pts.slice(0, 4), 1, (x, z, s, c) => { m = Math.max(m, terrFt(x, z, c)); }); const crz = clamp(Math.ceil((m + 2000) / 1000) * 1000, Math.ceil((hIf + 1000) / 1000) * 1000, AC[o.type].ceil - 1000);
    const al = [0, Math.min(crz, climbTo(st.alt, st.d0[0])), Math.min(crz, descAt(A, L0 * 5 / 3)), hIf, hIf, el + 50].map(v => Math.round(v / 100) * 100), k = ['', 'dep', 'iaf', 'if', 'faf', 'rwy'], n = ['', 'ALBOR', 'KARVA', 'MERZU', 'FAF' + r.id.slice(0, 2), 'RW' + r.id], hz = HIZ[cls(o.type)], sp = [0, Z < 1 ? 100 : Math.min(250, AC[o.type].vmo - 20), hz.iaf, hz.if, hz.faf, AC[o.type].vref + 5];
    return { start: st, rwy: r, wps: pts.map((p, i) => ({ n: n[i], x: p[0], z: p[1], alt: al[i], spd: sp[i], k: k[i], msa: i > 2 ? al[i] : crz })).slice(1), crzFt: crz, distNm: tot, todNm: descDist(A, crz), A, a0: st.alt, mar: 0, s0: pts[0], duz: true };
  }

  // =============================================================== weather
  const WK = ['acik', 'parcali', 'kapali', 'yagmur', 'firtina', 'sis', 'kar', 'yanruzgar'];
  /** Weather for an airport: a WX.set-ready object {id, …overrides} with cloud bases above the airport's own elevation. */
  function makeWx(icao, id, tod, doy, rnd = R, easy = 0) {
    const a = APTS[icao], winter = Math.cos((doy - 15) / 365 * 2 * Math.PI), f = info(icao).wx || {};
    if (!WX_PRESETS[id]) {
      const w = { acik: 4 - winter, parcali: 3.4, kapali: 1.4 + winter * .8, yagmur: .9 + winter * .4, firtina: .25, sis: winter > 0 && (tod < 9 || tod > 21) ? .5 : .1, kar: a.el > 700 ? Math.max(0, winter - .3) * 2 : winter > .85 ? .25 : 0, yanruzgar: .35 };
      let s = 0; for (const k of WK) { w[k] *= f[k] === undefined ? 1 : f[k]; if (easy && (k === 'firtina' || k === 'sis' || k === 'yanruzgar')) w[k] *= .15; if (easy === 2 && !/^(acik|parcali|kapali)$/.test(k)) w[k] = 0; s += w[k]; }          // easy 2: the very first flight has kind weather at both ends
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
    const J = AC[type].span > 66 ? c.filter(s => s.jumbo) : []; if (J.length) return pick(J, rnd);      // the two giants need room for an 80 m wing
    const b = c.filter(s => (s.k === 'kopru') !== (prop(type) || AC[type].len < 32)); if (b.length && (E || rnd() < .85)) c = b;      // a turboprop boards by bus or on foot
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
  const SEATL = t => ({ b77w: 'ABCDEFGHJK', b748: 'ABCDEFGHJK', a359: 'ABCDEGHJK', a388: 'ABCDEFGHJK', at76: 'ABCD', glf6: 'AD', c172: 'AB', f16: 'A' })[t] || 'ABCDEF';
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
    const b = FUELB[type], k = cls(type), saat = distNm / tasOf(type, crzFt), low = prop(type) || cls(type) === 'f' ? 1 : 1 + clamp((30000 - crzFt) / 30000, 0, 1) * .25;
    const taksi = KG.taksi[k], sefer = Math.round(saat * b * low + KG.tirman[k] * clamp(crzFt / (AC[type].crzFL * 100), .15, 1)), yedek = Math.round(altNm / 300 * b * (cls(type) === 'f' ? .5 : 1.15)), son = Math.round(b * .5), ek = Math.round(sefer * .05 + b * .12);
    const toplam = Math.min(AC[type].fuelMax * (k === 'e' || k === 'f' ? 1.75 : 1), Math.ceil((taksi + sefer + yedek + son + ek) / (b < 100 ? 2 : 100)) * (b < 100 ? 2 : 100)), o = { taksi, sefer, yedek, son, ek, toplam, birak: toplam - taksi - sefer, saat };
    return Object.defineProperty(o, 'valueOf', { value: () => toplam });              // used as a plain number by the instruments and the briefing
  }
  const blockH = (type, distNm, crz) => fuelPlan(type, distNm, crz).saat + .12 + .26;      // climb and approach allowance + taxi

  // =============================================================== career
  const homeApt = () => APTS.LTFM ? 'LTFM' : Object.keys(APTS)[0];
  /** o: {type:'b738'|'a20n'|…, ad (captain's name), tohum (seed)} */
  function newCareer(o = {}) {
    if (AC[o.type] && !airliner(o.type)) o = Object.assign({}, o, { type: 'at76' });          // light aircraft and jets are flown as jobs, an airline starts with an airliner
    CAREER = { v: 1, basladi: !!o.type, pilot: o.ad || 'Kaptan', para: TL.basla, borc: 0, itibar: 50, xp: 0, rutbe: RUTBE[0][1], yildiz: 3, gun: 1, doy0: 120, saat: 7.5, loc: homeApt(), tohum: (o.tohum || Math.floor(R() * 1e9)) >>> 0,
      sefer: 0, saatler: 0, sonTip: AC[o.type] ? o.type : 'b738', filo: [], hat: {}, defter: [], rekor: {}, basarim: {}, sc: {}, seri: 0, ist: { ucus: 0, yolcu: 0, saat: 0, nm: 0, kaza: 0, yakit: 0, gelir: 0, gider: 0, tip: {}, apt: {} }, gunluk: [], ayar: {}, sehir: {}, soz: [], sozNo: 0, sozBitti: 0, hedef: {}, haber: [], isler: {} };
    addPlane(AC[o.type] ? o.type : 'b738', 'kira'); offers = null; return CAREER;
  }
  function addPlane(type, sahip) { let n = 0, reg; do { reg = 'TC-I' + 'LMNPRSTUVYZ'[n / 26 | 0] + String.fromCharCode(65 + n % 26); n++; } while (CAREER.filo.some(f => f.reg === reg)); const p = { type, reg, sahip, kondisyon: 100, saat: 0, inis: 0, ad: AC[type].ad }; CAREER.filo.push(p); return p; }
  /** Price list for the hangar screen: [{type, ad, kira (deposit), satin (down payment), var, sahip, gunlukGelir, koltuk}] */
  /** rank needed before a type may join the fleet; trying it in the free modes is always possible */
  const LISANS = { glf6: 1, b748: 2, a388: 3 };
  /** why a type cannot be leased or bought now ('' = it can) */
  function kilitOf(t) { if (t === 'c172') return 'Uçuş okulunun uçağı. Okul işlerinde ve serbest modlarda uçarsın.'; if (t === 'f16') return 'Gösteri takımının uçağı. Gösteri işlerinde ve serbest modlarda uçarsın.'; const n = LISANS[t]; return n && rank(CAREER.xp).i < n && !CAREER.filo.some(f => f.type === t) ? `Bunun için ${RUTBE[n][1]} rütbesi gerekiyor. Serbest modlarda şimdi de uçabilirsin.` : ''; }
  function market() { return Object.keys(AC).map(t => { const k = cls(t), own = CAREER.filo.filter(f => f.type === t); return { type: t, ad: AC[t].ad, kilit: kilitOf(t), rutbe: LISANS[t] ? RUTBE[LISANS[t]][1] : '', kira: TL.kira[k], satin: TL.pesinat[k], var: own.length, sahip: own.some(f => f.sahip === 'mal') ? 'mal' : own.length ? 'kira' : '', gunlukGelir: Math.round(TL.ekipUcak[k] * CAREER.itibar / 60), koltuk: AC[t].seats }; }); }
  function lease(type) { const c = TL.kira[cls(type)], kl = kilitOf(type); if (kl) return { ok: false, txt: kl }; if (CAREER.para < c) return { ok: false, txt: `Depozito için ${tl(c)} gerekiyor. Serbest modlarda bu uçakla şimdi de uçabilirsin.` }; CAREER.para -= c; const p = addPlane(type, 'kira'); offers = null; checkAch(); return { ok: true, txt: `${AC[type].ad} (${p.reg}) filoya katıldı. Seferleri kalkış tablosunda.`, ucak: p }; }
  function buy(type) {
    const kl = kilitOf(type); if (kl) return { ok: false, txt: kl }; const k = cls(type), c = TL.pesinat[k], old = CAREER.filo.find(f => f.type === type && f.sahip === 'kira'), pay = Math.max(0, c - (old ? TL.kira[k] : 0)); if (CAREER.para < pay) return { ok: false, txt: `Peşinat için ${tl(pay)} gerekiyor.` };
    CAREER.para -= pay; let p = old; if (old) old.sahip = 'mal'; else p = addPlane(type, 'mal'); offers = null; checkAch(); return { ok: true, txt: `${p.reg} artık senin. ${AC[type].ad} seferleri kalkış tablosunda.`, ucak: p };
  }
  function giveBack(reg) { const i = CAREER.filo.findIndex(f => f.reg === reg); if (i < 0 || CAREER.filo.length < 2) return { ok: false, txt: 'Filoda en az bir uçak kalmalı.' }; const f = CAREER.filo[i], k = cls(f.type), back = f.sahip === 'mal' ? TL.pesinat[k] * .8 : TL.kira[k] * .9; CAREER.filo.splice(i, 1); CAREER.para += back; offers = null; return { ok: true, txt: `${f.reg} iade edildi: +${tl(back)}` }; }
  function service(reg) { const f = CAREER.filo.find(q => q.reg === reg); if (!f) return { ok: false, txt: 'Uçak bulunamadı.' }; const c = Math.round((100 - f.kondisyon) * TL.servis[cls(f.type)]); CAREER.para -= c; f.kondisyon = 100; bank(); return { ok: true, txt: `${f.reg} bakımdan çıktı: ${tl(-c)}` }; }
  const hatKey = (a, b) => a < b ? a + '-' + b : b + '-' + a;
  function openRoute(a, b) { if (!APTS[a] || !APTS[b] || a === b) return { ok: false, txt: 'Geçersiz hat.' }; const k = hatKey(a, b); if (CAREER.hat[k]) return { ok: false, txt: 'Bu hat zaten açık.' }; if (CAREER.para < TL.hatAc) return { ok: false, txt: `Hat açmak ${tl(TL.hatAc)}.` }; CAREER.para -= TL.hatAc; CAREER.hat[k] = { ucus: 0, gun: CAREER.gun }; offers = null; return { ok: true, txt: `${AD(a)} – ${AD(b)} hattı açıldı. Doluluk artar, her gün ${tl(TL.hatGun)} civarı kazandırır.` }; }
  function bank() { while (CAREER.para < 0) { CAREER.para += 5e6; CAREER.borc += 5e6; note('Kasa eksiye düştü; banka 5.000.000 ₺ kredi verdi. Uçmaya devam!', 'uyari'); } }
  /** Ends the day: income of the other crews and open routes, office cost. → {gun, kalem:[{ad,tl}], net} */
  function nextDay() {
    const C = CAREER, it = C.itibar / 60, kalem = [], rest = C.filo.slice(1), nh = Object.keys(C.hat).length;
    if (rest.length) kalem.push({ ad: `Diğer ekiplerin uçuşları (${rest.length} uçak)`, tl: Math.round(rest.reduce((s, f) => s + TL.ekipUcak[cls(f.type)], 0) * it) }); if (nh) kalem.push({ ad: `Açık hatlar (${nh})`, tl: Math.round(Math.min(nh, 12) * TL.hatGun * it) });
    kalem.push({ ad: 'Merkez ofis ve reklam', tl: -TL.merkezGun }); if (C.borc > 0 && C.para > 4e6) { const p = Math.min(C.borc, 1e6); C.borc -= p; kalem.push({ ad: 'Kredi taksiti', tl: -p }); }
    const o = { gun: C.gun, kalem, net: kalem.reduce((s, k) => s + k.tl, 0) }; C.para += o.net; C.itibar += (50 - C.itibar) * .01; bank(); C.gunluk.unshift(o); C.gunluk.length = Math.min(14, C.gunluk.length); C.gun++; C.saat = 7; offers = null; safe(() => haberYaz(C.defter[0])); return o;
  }
  const doyNow = () => (CAREER.doy0 + CAREER.gun - 1) % 365 + 1;

  // ---- offers
  let offers = null, offerKey = '', sefer0 = null;   // sefer0: the offer now being flown
  const fareOf = nm => 1400 + 3.3 * nm;
  function estimate(type, nm, nPax, fare, block, kargo, sahip, fuelKg) {
    const k = cls(type), p = Math.round;
    return [{ ad: `Bilet (${nPax} yolcu × ${nfmt(fare)} ₺)`, tl: p(nPax * fare) }, { ad: `Kargo (${nfmt(kargo)} kg)`, tl: p(kargo * (nPax ? TL.kargoKg : fare)) }, { ad: `Yakıt (${nfmt(fuelKg)} kg)`, tl: -p(fuelKg * TL.yakit) }, { ad: 'Ekip', tl: -p(TL.ekip[k][0] + TL.ekip[k][1] * block) }, { ad: 'Yer hizmeti ve ikram', tl: -p(TL.yer[k] + nPax * TL.ikram) },
      { ad: 'İniş ve yolcu harcı', tl: -p(AC[type].mlw / 1000 * TL.inisTon + nPax * TL.yolcuHarc) }, { ad: 'Hava seyrüsefer', tl: -p(nm * TL.seyrusefer[k]) }, { ad: 'Bakım payı', tl: -p(TL.bakim[k][0] + TL.bakim[k][1] * block) }, { ad: sahip === 'mal' ? 'Uçak taksiti' : 'Uçak kirası', tl: -p((TL.kiraUcus[k][0] + TL.kiraUcus[k][1] * block) * (sahip === 'mal' ? .35 : 1)) }].filter(q => q.tl);
  }
  /** draws an airport by demand; f = optional factor for each airport */
  function wpick(ids, r, f) { const d = CAREER ? doyNow() : 0, w = ids.map(i => talep(i, d) * (f ? f(i) : 1)); let s = 0; for (const v of w) s += v; let u = r() * s; for (let i = 0; i < ids.length; i++) { u -= w[i]; if (u <= 0) return ids[i]; } return ids[ids.length - 1]; }
  /** how well a leg suits a type: the turboprop flies the short regional legs, the jumbo the long ones */
  const uygun = (t, nm) => prop(t) ? (nm < 45 ? .05 : nm < 260 ? 1 : nm < 340 ? .25 : .02) : cls(t) === 'j' ? (nm < 200 ? .05 : nm < 300 ? .5 : 1.4) : cls(t) === 'a' ? (nm < 200 ? .03 : nm < 350 ? .4 : 1.8) : cls(t) === 'v' ? (nm < 90 ? .1 : 1) : nm < 60 ? .1 : 1;

  /** Today's offered flights (about 10) sorted by departure time; stable until a flight is finished or the day ends. */
  function flights() {
    if (!CAREER) newCareer(); const C = CAREER, key = [C.tohum, C.gun, C.loc, C.filo.length, C.ist.ucus, C.basladi ? 1 : 0, C.yarim ? C.yarim.id + C.yarim.w : ''].join('/'); if (offers && offerKey === key) return offers;
    const r = rng((C.tohum ^ Math.imul(C.gun, 7919) ^ Math.imul(C.ist.ucus + 1, 104729)) >>> 0), ids = Object.keys(APTS), out = [], seen = new Set(), types = C.basladi ? [...new Set(C.filo.map(f => f.type).filter(airliner))]   : ['b738', 'a20n', 'at76'], n = Math.min(10, ids.length * (ids.length - 1)); let guard = 0; if (!types.length) types.push('at76'); sozHazir(); const istek = C.basladi ? C.soz.filter(s => s.tur === 'hat' || s.tur === 'sehir').map(s => s.b === C.loc ? s.a : s.tur === 'hat' && s.a === C.loc ? s.b : s.tur === 'sehir' && s.a !== C.loc ? s.a : null).filter(Boolean) : [];
    while (out.length < n && guard++ < 400) {
      const type = out.length < types.length ? types[out.length] : C.basladi ? pick(types, r) : types[out.length % types.length], ist = out.length < istek.length && APTS[C.loc], from = (ist || out.length < 6) && APTS[C.loc] ? C.loc : wpick(ids, r), to = ist ? istek[out.length] : wpick(ids.filter(i => i !== from), r, i => uygun(type, dist2(from, i))); if (to === from || seen.has(from + to) && guard < 200) continue; if (dist2(from, to) < 45 && r() < .9) continue;
      seen.add(from + to); let dep = Math.max(C.saat + .4, 6) + out.length * .9 * r() + r() * 1.5; if (r() < .15) dep = Math.max(20, C.saat + .4) + r() * 2.5; if (dep > 23.4) dep = Math.max(23.4 - r(), Math.min(23.4, C.saat + .2));
      out.push(offer({ from, to, type, dep: Math.round(dep * 12) / 12, rnd: r, kariyer: true }));
    }
    out.push(...isTeklif(r)); out.sort((a, b) => a.dep - b.dep); const y = C.yarim; if (y) {      // the flight left in the air comes first, whatever else the board shows
      const i = out.findIndex(f => f.id === y.id), h = i >= 0 ? out.splice(i, 1)[0] : y.o && APTS[y.o.from] && APTS[y.o.to] && AC[y.o.type] ? lazy(clone(y.o)) : null; if (h) { h.devam = y; h.stand = 'Havada'; out.unshift(h); }
    } offerKey = key; return offers = out;
  }
  /** One flight offer. o: {from,to,type,dep (h),doy,rnd,kariyer,wx0,wx1 (preset ids),hik (story id)} */
  function offer(o) {
    const r = o.rnd || R, C = CAREER, A = APTS[o.from], B = APTS[o.to], dir = dist2(o.from, o.to), type = AC[o.type] ? o.type : 'b738', nm = Math.round(dir * 1.06 + 26), ac = AC[type], doy = o.doy || (C ? doyNow() : 172), crz = clamp(nm * 140, 6000, ac.crzFL * 100), blk = blockH(type, nm, crz), dep = o.dep === undefined ? 10 : o.dep;
    const yuk = o.yuk !== undefined ? !!o.yuk : cls(type) === 'j' && r() < .5; if (yuk) return offerYuk(o, { r, C, A, B, dir, type, nm, ac, doy, crz, blk, dep });
    const tb = info(o.to).tur, hs = HIK.filter(h => h.id !== 'halk' && (!h.to || h.to.includes(o.to)) && (!h.tur || h.tur === tb)), sp = hs.filter(h => h.to || h.tur), vip = cls(type) === 'v', hik = vip ? VIPH.find(h => h.id === o.hik) || pick(VIPH, r) : HIK.find(h => h.id === o.hik) || (r() < .72 ? pick((sp.length && r() < .4 ? sp : hs).filter(h => h.n <= ac.seats * .4), r) : 0) || HIK[HIK.length - 1];
    const hat = C && C.hat[hatKey(o.from, o.to)], load = clamp(.58 + .34 * r() + (hat ? .07 : 0) + ((C ? C.itibar : 50) - 50) * .002 - (wide(type) ? .1 : 0) + clamp(talep(o.to, doy) / info(o.to).talep - 1, -.5, 1) * .1, .35, 1), nPax = vip ? Math.min(ac.seats, hik.n + Math.floor(r() * 3)) : ac.sinif === 'egitim' ? 2 : ac.sinif === 'gosteri' ? 0 : Math.max(hik.n + 6, Math.min(ac.seats, Math.round(ac.seats * load)));
    let fare = Math.round(fareOf(dir) * (.9 + .25 * r()) * (C ? .9 + C.itibar / 500 : 1) / 10) * 10, kargo = !airliner(type) || vip ? 0 : Math.round((wide(type) ? 5000 + 9000 * r() : prop(type) ? 100 + 400 * r() : 300 + 1500 * r()) / 50) * 50, easy = C && (C.ist.ucus < 1 ? 2 : C.ist.ucus < 4);
    const wx0 = makeWx(o.from, o.wx0, dep, doy, r, easy), wx1 = makeWx(o.to, o.wx1, dep + blk, doy, r, easy), fp = fuelPlan(type, nm, crz), pl = C && C.filo.find(f => f.type === type), est = () => estimate(type, nm, nPax, fare, blk, kargo, pl ? pl.sahip : 'kira', fp.sefer + fp.taksi); let kal = est();
    const mn = TL.enAz[cls(type)], eksik = (mn[0] + mn[1] * nm) * (.85 + load * .3) - kal.reduce((s, k) => s + k.tl, 0); if (eksik > 0) { fare += Math.ceil(eksik / Math.max(1, nPax) / 10) * 10; kal = est(); }   // tickets are never sold below cost
    const ar = (dep + blk) % 24, no = 100 + Math.floor(r() * 880);
    const f = { id: 'f' + Math.floor(r() * 1e9).toString(36), no: 'IL ' + no, from: o.from, to: o.to, fromAd: AD(o.from), toAd: AD(o.to), type, tipAd: ac.ad, dep, arr: dep + blk, blokSaat: blk, distNm: nm, nPax, doluluk: nPax / ac.seats, fare, kargo, wx0, wx1, hava0: wxText(wx0), hava1: wxText(wx1), hik: { id: hik.id, ad: hik.ad, txt: hik.txt, n: hik.n, need: hik.need, b: hik.b || 1, yas: hik.yas, c: hik.c },
      tahmin: { kalem: kal, net: kal.reduce((s, k) => s + k.tl, 0) }, zorluk: zorOf(wx0, wx1, ar, o.to), kariyer: !!o.kariyer, doy, tohum: Math.floor(r() * 1e9) };
    f.kazanc = f.tahmin.net; f.stand = chooseStand(A, type, r).id;
    return lazy(f);
  }
  const HARD = { firtina: 2.4, yanruzgar: 1.8, sis: 1.6, kar: 1.2, yagmur: .8, kapali: .3 };
  const zorOf = (wx0, wx1, ar, to) => clamp(Math.round(1 + (HARD[wx1.id] || 0) + (HARD[wx0.id] || 0) * .5 + (ar > 20 || ar < 6 ? .6 : 0) + (['LTCG', 'LTCI', 'LTFE', 'LTFO'].includes(to) ? .6 : 0)), 1, 5);
  /** A freight flight: no passengers, the load has a story. fare is then the price per kilogram. */
  function offerYuk(o, q) {
    const { r, C, A, dir, type, nm, ac, doy, crz, blk, dep } = q, y = YUK.find(k => k.id === o.hik) || pick(YUK, r), easy = C && C.ist.ucus < 4;
    const wx0 = makeWx(o.from, o.wx0, dep, doy, r, easy), wx1 = makeWx(o.to, o.wx1, dep + blk, doy, r, easy), fp = fuelPlan(type, nm, crz), pl = C && C.filo.find(f => f.type === type);
    const kargo = Math.round(Math.min(ac.mzfw - ac.oew - 2000, y.ton * 1000 * (.85 + .3 * r())) / 100) * 100, est = f => estimate(type, nm, 0, f, blk, kargo, pl ? pl.sahip : 'kira', fp.sefer + fp.taksi), sum = l => l.reduce((s, k) => s + k.tl, 0), mn = TL.enAz[cls(type)];
    let fare = Math.round(TL.kargoKg * (1 + dir / 900) * (.95 + .2 * r()) * 10) / 10, kal = est(fare); const eksik = (mn[0] + mn[1] * nm) * 1.15 - sum(kal); if (eksik > 0) { fare = Math.ceil((fare + eksik / kargo) * 10) / 10; kal = est(fare); }
    const f = { id: 'f' + Math.floor(r() * 1e9).toString(36), no: 'IL ' + (900 + Math.floor(r() * 99)), from: o.from, to: o.to, fromAd: AD(o.from), toAd: AD(o.to), type, tipAd: ac.ad + ' kargo', dep, arr: dep + blk, blokSaat: blk, distNm: nm, nPax: 0, yuk: true, doluluk: kargo / (ac.mzfw - ac.oew), fare, kargo, wx0, wx1, hava0: wxText(wx0), hava1: wxText(wx1),
      hik: { id: y.id, ad: y.ad, txt: y.txt, n: 0, need: y.need, b: y.b, yuk: true }, tahmin: { kalem: kal, net: sum(kal) }, zorluk: zorOf(wx0, wx1, (dep + blk) % 24, o.to), kariyer: !!o.kariyer, doy, tohum: Math.floor(r() * 1e9) };
    f.kazanc = f.tahmin.net; f.stand = chooseStand(A, type, r).id; return lazy(f);
  }
  /** the route of an offer is only computed when someone looks */
  function lazy(f) { for (const k of ['rwy', 'rwyTo', 'crzFt', 'fuelPlan']) Object.defineProperty(f, k, { enumerable: false, configurable: true, get: () => { const p = routeOf(f).p; return k === 'rwy' ? p.start.r.id : k === 'rwyTo' ? p.rwy.id : k === 'crzFt' ? p.crzFt : fuelPlan(f.type, p.distNm, p.crzFt); } }); return f; }
  /** where the mountains leave only one runway (Van, Trabzon…) the wind must not blow hard from behind: at most 8 knots */
  function arkaAz(w, r) { const h = w && r ? windOn(w, r.hdg).head : 0; if (h < -8) { const q = 8 / -h; w.wind = Math.max(3, Math.floor(w.wind * q)); w.gust = Math.floor((w.gust || 0) * q); } return w; }
  /** route of an offer, cached on the offer unless runways are forced → {p, r (random source after planning)} */
  function routeOf(f, o = {}) {
    const free = !o.rwy && !o.rwyTo; if (free && f._p && f._p.w0 === f.wx0.wdir && f._p.w1 === f.wx1.wdir) return f._p;
    const r = rng(f.tohum), A = APTS[f.from], B = APTS[f.to], type = f.type, fD = o.rwy && GEO.rwy(A, o.rwy), fE = o.rwyTo && GEO.rwy(B, o.rwyTo);
    const deps = fD ? [{ r: fD, c: 0 }] : runways(A, type, f.wx0, false, r), ends = fE ? [{ r: fE, c: 0 }] : runways(B, type, f.wx1, true, r), ro = { type, to: f.to, ends, rnd: r, start: deps.map(d => depStart(d.r, rwyEl(A, d.r), d.c, zOf(type))) }, res = { p: route(ro) || plainRoute(ro), w0: f.wx0.wdir, w1: f.wx1.wdir };
    if (free) { arkaAz(f.wx0, res.p.start.r); arkaAz(f.wx1, res.p.rwy); } if (free) Object.defineProperty(f, '_p', { value: res, enumerable: false, configurable: true, writable: true }); return res;
  }

  // =============================================================== flight creation
  const DIG = ['sıfır', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz'], spell = s => String(s).split('').map(d => /\d/.test(d) ? DIG[+d] : d).join(' ');
  const REG = { b738: 'TC-ILA', a20n: 'TC-ILB', b77w: 'TC-ILC', a359: 'TC-ILD', b748: 'TC-ILE', at76: 'TC-ILF', a388: 'TC-ILG', glf6: 'TC-ILH', c172: 'TC-ILK', f16: 'TC-ILY' };
  /** Builds an FLT object from an offer (or from {from,to,type,…}); does not place the aircraft or change S. */
  function plan(f, o = {}) {
    if (!f.wx0 || !f.wx0.cl) f = offer(Object.assign({ rnd: rng((R() * 1e9) >>> 0) }, f));
    if (AC[o.type] && o.type !== f.type) f = offer({ from: f.from, to: f.to, type: o.type, dep: f.dep, kariyer: f.kariyer, hik: f.hik.id, yuk: false, rnd: rng(f.tohum), doy: f.doy, wx0: f.wx0.id, wx1: f.wx1.id });
    const r = rng(f.tohum ^ 0x5bd1), A = APTS[f.from], B = APTS[f.to], type = f.type, ac = AC[type], p = routeOf(f, o).p, wx0 = clone(f.wx0), wx1 = clone(f.wx1), rw = p.start.r;
    const st = A.stands.find(s => s.id === (o.stand || f.stand)) || chooseStand(A, type, r), stTo = chooseStand(B, type, r, f.from === f.to ? st.id : null), sp = standPos(A, st, type), sp2 = standPos(B, stTo, type), fp = fuelPlan(type, p.distNm, p.crzFt), no = +f.no.replace(/\D/g, ''), plane = f.kariyer && CAREER && CAREER.filo.find(q => q.type === type), taxiPts = taxiOut(A, rw, [sp.x, sp.z]);
    let zfw = Math.min(ac.mzfw, ac.oew + f.nPax * 95 + f.kargo); if (zfw + fp.birak > ac.mlw) zfw = ac.mlw - fp.birak; if (zfw + fp.toplam > ac.mtow) zfw = ac.mtow - fp.toplam;
    return { no: f.no, cs: 'İlay ' + spell(no), num: no, from: f.from, to: f.to, type, reg: plane ? plane.reg : REG[type], stand: st.id, standTo: stTo.id, rwy: rw.id, rwyTo: p.rwy.id, wps: clone(p.wps), crzFt: p.crzFt, distNm: Math.round(p.distNm), todNm: p.todNm, pax: makePax(type, f.nPax, f.hik, r), nPax: f.nPax, kargo: f.kargo, bag: f.nPax * 14 + f.kargo, yuk: !!f.yuk, vip: cls(type) === 'v', fare: f.fare, fuelPlan: fp, dep: f.dep, arr: f.dep + blockH(type, p.distNm, p.crzFt), ph: 'biniş', wx0, wx1, mode: 'tam', assist: o.assist || (CAREER && CAREER.ayar.assist) || 'yardim', log: [], sat: 78, done: false,
      // extras beyond SPEC.md
      hik: f.hik, kariyer: !!f.kariyer && o.kariyer !== false, doy: f.doy, ofr: f.id, t: 0, phT: 0, board: 0, prog: 0, dtg: p.distNm, seg: 1, xt: 0, plan: { A: p.A, a0: p.a0, s0: p.s0, dist: p.distNm, mar: p.mar, duz: !!p.duz }, zfw, fuel0: fp.toplam, sp, sp2, lineup: lineup(A, rw), taxiPts, taxi: taxiPts, taxiVia: taxiNames(A, taxiPts), taxi2Pts: null, taxi2Via: [],
      kim: { sen: 0, oto: 0, cop: 0, kalkis: '', inis: '', ra: 1e9, son: '' }, konf: { skor: 100, gMax: 1, gMin: 1, bank: 0, turbT: 0, turbKemersiz: 0, puruz: 0, ikram: 0, anons: 0 }, maxVals: { taksi: 0, ias: 0 }, skipped: [], ihlal: {}, chk: {}, ev: [], yorum: [], ga: 0, tahmin: f.tahmin };
  }
  const engAll = on => { for (const e of S.eng) { e.on = on; if (!on) { e.n1 = 0; e.n2 = 0; e.run = 0; } } };
  function load0() { S.zfw = FLT.zfw; S.fuel = FLT.fuel0; S.mass = S.zfw + S.fuel; }
  /** the co-pilot's little helps rest during figures and exercises; afterwards they are as before */
  function yrdGeri(F) { const g = F && F.gorev; if (g && !g.don && g.yrd !== null && typeof PILOT !== 'undefined' && PILOT.help) { PILOT.help.config = g.yrd; g.yrd = null; } if (F && F.assist0) { F.assist = F.assist0; F.assist0 = ''; } }
  function begin(F) { yrdGeri(FLT); S = newState(F.type); FLT = F; last = {}; score = null; choice = null; cl10 = 0; satAcc = 0; pbk = null; slow = slow2 = 0; evInit(); load0(); applyWx(F.wx0, F.dep - .12, F.doy); return F; }
  /** Prepares a flight and puts the aircraft at the gate. f: offer from OPS.flights() or {from,to,type,dep,wx0,wx1}; o: {assist,type,rwy,rwyTo,stand,kariyer} */
  function start(f, o = {}) {
    if (f.is && ISLER[f.is]) { if (CAREER) CAREER.yarim = null; sefer0 = f; return isBasla(f.is, { assist: o.assist, kariyer: true, ofr: f.id }); } const C = CAREER, ilk = C && f.kariyer && !C.basladi; if (ilk) { C.basladi = true; if (C.filo.length === 1 && f.type !== C.filo[0].type) Object.assign(C.filo[0], { type: f.type, ad: AC[f.type].ad }); C.sonTip = f.type; } if (C && f.kariyer) C.yarim = null; const devam = f.devam; delete f.devam; sefer0 = f;
    const F = begin(plan(f, o)); put({ x: F.sp.x, z: F.sp.z, hdg: F.sp.hdg, ias: 0, flap: 0, gear: 1, onGround: true, cold: true }); load0(); engAll(0); S.apu = 1; S.door = 1; S.push = 0; S.belts = 1; S.ctl.park = 1; S.ctl.flap = 0; S.ctl.thr.fill(0);
    Object.assign(S.lt, { beacon: 0, nav: 1, strobe: 0, land: 0, taxi: 0, logo: 1, cabin: 1 }); presetAp(1); log(`${F.no} ${AD(F.from)} – ${AD(F.to)}, ${AC[F.type].ad}`); BUS.emit('newflight', FLT); if (ilk) note(`İlk uçağın filonda: ${AC[F.type].ad}, ${F.reg}.`, 'iyi');
    if (devam) { const w = [devam.w, 'seyir', 'yaklasma', 'final'].find(q => canSkip(q)); if (w && skip(w, +devam.g || 0)) { F.skipped.length = 0; F.sat = clamp(num(devam.sat) || F.sat, 0, 100); note('Yarım kalan uçuşuna devam ediyorsun.', 'iyi'); } } return FLT;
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
  function profAlt(g) { const P = FLT.plan, T = FLT.tut; climbOf(FLT.type); if (T && g > T.g1) return Math.min(FLT.crzFt, T.alt + Math.max(0, g - T.g0) * FPNM); return Math.min(FLT.crzFt, Math.max(P.a0, climbTo(P.a0, P.dist - g)), descAt(P.A, g)); }
  /** updates FLT.seg (path segment), dtg (NM to go), xt (cross-track NM), prog 0..1 */
  function track() {
    const F = FLT, p = pathPts(); let b = 1, bd = 1e18, bt = 0; const from = clamp(F.seg || 1, 1, p.length - 1), to = Math.min(p.length - 1, from + 2);
    for (let i = from; i <= to; i++) { const [x1, z1] = p[i - 1], [x2, z2] = p[i], dx = x2 - x1, dz = z2 - z1, t = clamp(((S.x - x1) * dx + (S.z - z1) * dz) / (dx * dx + dz * dz || 1), 0, 1), d = Math.hypot(S.x - x1 - dx * t, S.z - z1 - dz * t) + (i - from) * 200; if (d < bd) { bd = d; b = i; bt = t; } }
    if (bd > 5 * NM && !F.goAround) for (let i = to + 1, lim = bd * .5; i < p.length; i++) { const [x1, z1] = p[i - 1], [x2, z2] = p[i], dx = x2 - x1, dz = z2 - z1, t = clamp(((S.x - x1) * dx + (S.z - z1) * dz) / (dx * dx + dz * dz || 1), 0, 1), d = Math.hypot(S.x - x1 - dx * t, S.z - z1 - dz * t); if (d < lim) { lim = bd = d; b = i; bt = t; } }          // a corner was cut: pick the path up again further on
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
    if (mode === 'inis') { F.arr = tod + .2; F.dep = F.arr - blk; F.wx0 = clone(F.wx1); F.prog = 1; applyWx(F.wx1, tod, F.doy); { const nm = +(o.nm || o.dist) || 10; toFinal(zOf(type) < 1 && nm > 3.5 ? Math.max(3.5, nm * .4) : nm); } } else { F.dep = tod - .2; F.arr = F.dep + blk; applyWx(F.wx0, tod, F.doy); S.fuel = F.fuel0 - F.fuelPlan.taksi; S.mass = S.zfw + S.fuel; if (mode === 'serbest' && o.hava) climbOut(); else onRunway(); F.fuel0 = S.fuel; }
    if (o.ev) evPlan.push({ k: o.ev, i: 0, if: () => o.ev === 'hasta' ? FLT.phT > 15 : mode === 'inis' ? FLT.phT > 20 : !S.gnd && S.ra > 1200 });
    jumped(mode); BUS.emit('newflight', FLT); BUS.emit('placed', { yer: mode }); return FLT;
  }
  /** nm NM on the final: > 5 = level just below the glide path with approach flaps, ≤ 5 = fully configured on the glide path */
  /** fuel of a flight that starts on the approach: the reserve of the plan, the way to the runway and one more circuit; never above the landing weight */
  function inisYakit(yol) { const F = FLT; S.fuel = Math.min(F.fuel0, F.fuelPlan.birak + yol + KG.pas[cls(F.type)]); F.zfw = S.zfw = Math.min(F.zfw, S.ac.mlw - S.fuel); S.mass = S.zfw + S.fuel; }
  function toFinal(nm) {
    if (nm > FLT.plan.A.L) { const f0 = FLT; inisYakit(FUELB[f0.type] / 60 * nm / 4); f0.board = 1; onPath(Math.min(nm, f0.plan.dist - 6 * zz()), profAlt(nm), cleanSpd() - 10 * zz(), 0); S.ctl.arm = 1; S.ctl.abrk = 2; setPh('yaklaşma'); { const v = iasOf(planSpd()); if (v > S.ias + 3 && v < S.ac.vmo - 20) onPath(Math.min(nm, f0.plan.dist - 6 * zz()), profAlt(nm), v, 0); } return; }   // the speed the hints ask for
    const F = FLT, a = APTS[F.to], r = GEO.rwy(a, F.rwyTo), el = rwyEl(a, r), b = dirv(r.hdg + 180), x = r.x + b[0] * nm * NM, z = r.z + b[1] * nm * NM, gsAlt = el + 50 + FPNM * nm + S.ac.yG / FT, short = nm <= 5 * zz(); inisYakit(FUELB[F.type] / 60 * nm / 2.6);
    const V = vs(), fl = short ? S.ac.ldFlap : flA(), low = !short && nm < F.plan.A.L + .5 && nm > F.plan.A.dF - .3 && gsAlt - 250 - fineFt(x, z, r.hdg, .5) > 900, ias = short ? Math.round(V.vref + 5 + Math.min(10, WX.gust * .5)) : Math.min(finSpd(nm, V), S.ac.vfe[fl] - 8);          // the speed the hints ask for at this distance
    putAir(x, z, low ? gsAlt - 250 * (zz() < 1 ? .6 : 1) : gsAlt, r.hdg, ias, fl, short ? 1 : 0, low ? 0 : 3); S.ctl.arm = 1; S.ctl.abrk = 2; F.board = 1; F.seg = F.wps.length - (nm > F.plan.A.dF ? 1 : 0); track(); Object.assign(S.ap, { selAlt: F.plan.A.hIf, selHdg: Math.round(GEO.mag(x, z, r.hdg)), selSpd: ias, wp: F.seg - 1 }); setPh('yaklaşma');
    if (!short) { const m0 = S.ap.ver; if (!low) S.ap.ver = 'GS'; const v = iasOf(planSpd()); S.ap.ver = m0; if (Math.abs(v - ias) > 3 && v < S.ac.vfe[fl] - 5) { putAir(x, z, low ? gsAlt - 250 * (zz() < 1 ? .6 : 1) : gsAlt, r.hdg, v, fl, 0, low ? 0 : 3); S.ap.selSpd = v; } }   // the speed the display asks for
  }
  /** flap index for the first part of an approach */
  const flA = () => S.ac.ldFlap > 2 ? Math.min(2, S.ac.ldFlap - 2) : 0;
  function climbOut() { const F = FLT, g = F.plan.dist - 5 * zz(), p = pointAt(g), V = vs(), alt = Math.max(profAlt(g), GEO.h(p.x, p.z) / FT + 1500); F.board = 1; putAir(p.x, p.z, alt, p.crs, clamp(V.green || 220, ...HIZ[cls(F.type)].temiz), 0, 0, prop(F.type) ? -2 : -3); F.seg = p.i + 1; presetAp(p.i + 1); S.ap.selSpd = HIZ[cls(F.type)].tir; S.ap.selHdg = Math.round(GEO.mag(p.x, p.z, p.crs)); track(); setPh('tırmanış'); }
  function onPath(g, alt, ias, slope) { const p = pointAt(g); putAir(p.x, p.z, alt, p.crs, ias, 0, 0, slope); FLT.seg = p.i + 1; Object.assign(S.ap, { selAlt: FLT.plan.A.hIf, selHdg: Math.round(GEO.mag(p.x, p.z, p.crs)), selSpd: Math.round(ias), wp: p.i }); track(); }
  /** tells autopilot and co-pilot that the aircraft was moved; far from the runway the autopilot flies on along the route */
  function jumped(where) {
    FLT.spdSet = 0; FLT.spdEl = 0; FLT.kim.ra = 1e9; hwK = ''; hwT = 0;
    if (S.pil) S.pil.stage = ''; const x = S.apx; if (x) { x.dto = S.ap.wp; x.dtoP = [S.x, S.z]; x.desc = 0; x.g = null; } if (S.gnd || typeof AP === 'undefined' || !AP.engage) return;
    try { if (['tirmanis', 'seyir', 'yaklasma'].includes(where)) { AP.mode('NAV', 'VNAV'); AP.force = true; AP.engage(true); AP.force = false; S.ap.selAlt = where === 'yaklasma' ? FLT.plan.A.hIf : FLT.crzFt; } else if (where === 'final' && S.ap.on) AP.app(); } catch (e) { console.error('AP', e); }
  }
  const cleanSpd = () => clamp(Math.round((vs().green || 215) + 8 * zOf(S.type)), ...HIZ[cls(S.type)].temiz);
  /** Moves the clock by h hours without simulating */
  function warp(h) { if (h > 0) { WX.tod = (WX.tod + h) % 24; WX.tick(0, S.x, S.y, S.z); FLT.t += h * 3600; } }
  /** on the take-off runway but too far down for another take-off */
  const farDown = () => { const l = lined(APTS[FLT.from]); return !!FLT.rto || !!l && onRwy(l).s > l.len * .4; };
  /** can OPS.skip(where) work now? */
  function canSkip(w) {
    const F = FLT; if (!F || F.done || S.crash) return false; const g = ['biniş', 'hazır', 'pushback', 'taksi', 'bekleme'].includes(F.ph); if (w === 'park') return ['iniş', 'taksi2'].includes(F.ph) && S.gs < 60; if (w === 'tirmanis' && !S.gnd && S.ra > 900) return false; if (w === 'kalkis') return g || F.ph === 'kalkış' && S.gnd && S.gs < 45 && farDown();
    const now = g || S.gnd ? F.plan.dist : F.dtg, t = skipAt(w, F.plan.dist); if (t === undefined || F.gorev && !F.gorev.don || F.gezi && F.gezi.i < F.gezi.pts.length && !S.gnd || F.mode === 'serbest' && w === 'seyir') return false; return (g || F.ph === 'kalkış' || ['tırmanış', 'seyir', 'alçalma', 'yaklaşma'].includes(F.ph)) && now > t + 1.5 * zz();
  }
  /** distance to go (NM) after each jump */
  const skipAt = (w, D) => { const z = zz(); return { tirmanis: D - 5 * z, seyir: FLT.todNm + 8 * z, yaklasma: z < 1 ? 9 : 25, final: z < 1 ? 3.7 : 10, kisa: z < 1 ? 1.5 : 4 }[w]; };
  /** Jump ahead. where: 'kalkis' (lined up) | 'tirmanis' (after take-off) | 'seyir' (shortly before top of descent) | 'yaklasma' (25 NM) | 'final' (10 NM) | 'kisa' (4 NM) | 'park' (after landing: at the stand). → true when done */
  function skip(where, gz) {
    const F = FLT; if (!F || F.done || S.crash) return false; const air = !S.gnd && ['kalkış', 'tırmanış', 'seyir', 'alçalma', 'yaklaşma'].includes(F.ph), ground = ['biniş', 'hazır', 'pushback', 'taksi', 'bekleme'].includes(F.ph), D = F.plan.dist;
    if (where === 'park') {
      if (!['iniş', 'taksi2'].includes(F.ph) || S.gs > 60) return false; const p = F.sp2, fu = S.fuel; put({ x: p.x, z: p.z, hdg: p.hdg, ias: 0, flap: 0, gear: 1, onGround: true }); S.fuel = Math.max(0, fu - KG.park[cls(F.type)]); S.mass = S.zfw + S.fuel; Object.assign(S.ctl, { park: 1, flap: 0, spd: 0, arm: 0, rev: 0 }); S.ctl.thr.fill(0); S.lt.land = S.lt.strobe = S.lt.taxi = 0; if (F.ph === 'iniş') setPh('taksi2'); warp(5 / 60); F.skipped.push('park'); setPh('park'); jumped('park'); BUS.emit('placed', { yer: 'park' }); return true;
    }
    const toRwy = () => { pbk = null; WX.tod = (F.dep + .2 + (F.gecikme || 0) / 60) % 24; WX.tick(0, S.x, S.y, S.z); F.t += 720; S.fuel = Math.max(FUELB[F.type] * .2, F.fuel0 - F.fuelPlan.taksi); S.mass = S.zfw + S.fuel; F.board = 1; F.slot = F.wait = 0; F.skipped.push('kalkis'); };
    if (where === 'kalkis') { if (!ground && !canSkip('kalkis')) return false; if (ground) toRwy(); onRunway(); jumped('kalkis'); BUS.emit('placed', { yer: 'kalkis' }); return true; }
    let g = skipAt(where, D); if (g === undefined || !(air || ground || F.ph === 'kalkış')) return false; if (where === 'seyir' && g > D - climbDist(F.plan.a0, F.crzFt)) g = F.todNm + .5; if (gz > g && where === 'seyir') g = Math.max(g, Math.min(gz, D - climbDist(F.plan.a0, F.crzFt) - 2)); const now = air ? F.dtg : D; if (!canSkip(where)) return false;
    if (ground) toRwy(); const h = (now - g) / tasOf(F.type, F.crzFt), fu = Math.max(FUELB[F.type] * .3, Math.min(S.fuel, Math.max(S.fuel - h * FUELB[F.type] * 1.12 - (air && F.ph !== 'tırmanış' ? 0 : KG.atla[cls(F.type)]), F.fuel0 - F.fuelPlan.taksi - F.fuelPlan.sefer * (1 - .9 * g / D))));   // a skipped part never burns more than planned
    warp(h); F.dtg = g; F.turbArea = null; if (where !== 'tirmanis') { F.goAround = false; if (h > .1 && !F.konf.ikram) { F.konf.ikram = 1; F.sat = Math.min(100, F.sat + 3); } }
    F.prog = Math.max(F.prog, 1 - g / D); wxK = -1; blendWx(); S.fuel = fu; S.mass = S.zfw + fu; const cs = cleanSpd();
    if (where === 'tirmanis') climbOut(); else if (where === 'final' || where === 'kisa') toFinal(g); else if (where === 'seyir') { onPath(g, F.crzFt, F.crzFt < 10000 ? Math.min(250, S.ac.vmo - 40) : Math.min(casOf(S.ac.crzM, F.crzFt * FT), 300, S.ac.vmo - 20), 0); S.ap.selAlt = F.crzFt; setPh('seyir'); } else { onPath(g, profAlt(g), cs, profAlt(g + 1) > profAlt(g) ? 2.2 : 0); setPh('yaklaşma'); }
    S.fuel = fu; S.mass = S.zfw + fu; F.board = 1; F.skipped.push(where); jumped(where); if (S.ap.on && !copilot() && guid() && (where === 'final' || where === 'kisa')) { appGo(); if (S.ap.lat !== 'LOC' || where === 'kisa') { guid().mode('LOC', where === 'kisa' ? 'GS' : 'ALT'); if (where === 'final') { S.ap.armGs = 1; } } } BUS.emit('placed', { yer: where }); return true;
  }

  // =============================================================== scenarios
  const SC = [
    { id: 'gece', ic: 'land', ad: 'Bodrum’da gece inişi', zorluk: 2, apt: 'LTFE', type: 'b738', txt: 'Karanlık deniz, tepeler ve ışıl ışıl bir pist.' },
    { id: 'sis', ic: 'fog', ad: 'Siste otomatik iniş', zorluk: 2, apt: 'LTFM', type: 'a359', txt: 'Görüş 300 metre. Otopilot ve APPR pisti bulur; sen göstergeleri izle.' },
    { id: 'capraz', ic: 'wind', ad: 'Sert yan rüzgâr', zorluk: 3, apt: 'LTFM', type: 'b738', txt: '26 knot yan rüzgâr. Burun rüzgâra dönük gelir; teker koyarken düzelt.' },
    { id: 'kar', ic: 'snow', ad: 'Karlı pist', zorluk: 3, apt: 'LTCE', alt: ['LTCI', 'LTAU', 'LTAC'], type: 'b738', txt: 'Kar yağışı ve kaygan pist. Ters itki ve otomatik fren yardımcın.' },
    { id: 'saglik', ic: 'heart', ad: 'Acil hasta', zorluk: 3, apt: 'LTAC', type: 'b738', txt: 'Bir yolcunun kalbi tekliyor. En yakın meydana hızlı ama güvenli in.' },
    { id: 'yakit', ic: 'warn', ad: 'Yakıt azaldı', zorluk: 3, apt: 'LTBJ', type: 'a20n', txt: 'Tanklarda yaklaşık yarım saatlik yakıt var. İlk denemede in.' },
    { id: 'firtina', ic: 'bolt', ad: 'Trabzon’da fırtına', zorluk: 4, apt: 'LTCG', type: 'b738', txt: 'Karadeniz’de gök gürültüsü, hamleli rüzgâr ve ıslak pist. Pas geçmek ayıp değil.' },
    { id: 'v1', ic: 'motor', ad: 'V1’de motor arızası', zorluk: 4, apt: 'LTAI', type: 'a20n', txt: 'Karar hızında bir motor duruyor. Kalkışa devam et, tırman ve geri dön.' },
    { id: 'kus', ic: 'bird', ad: 'Kuş sürüsü: iki motor da sustu', zorluk: 5, apt: 'LTAI', type: 'a20n', txt: 'Kalkıştan hemen sonra iki motor da gücünü yitiriyor. Piste dön ya da denize in.' }
  ];
  const SC2 = [
    { id: 'jumbo', ic: 'land', ad: '747 ile İstanbul', zorluk: 2, apt: 'LTFM', type: 'b748', txt: 'Üç yüz tonluk kraliçe yavaş tepki verir. Erken düzelt, acele etme.' },
    { id: 'a380', ic: 'land', ad: 'Gün batımında A380', zorluk: 2, apt: 'LTFM', type: 'a388', txt: 'İki katlı dev, 500 yolcu ve altın rengi bir gökyüzü. Yumuşak in.' },
    { id: 'rize', ic: 'rain', ad: 'Yağmurda Rize', zorluk: 3, apt: 'LTFO', alt: ['LTCG'], type: 'at76', txt: 'Bir yanı deniz, bir yanı dağ. Pervaneli uçakla yağmurun içinden denizdeki piste.' },
    { id: 'pistdolu', ic: 'warn', ad: 'Pist dolu!', zorluk: 2, apt: 'LTAI', type: 'a20n', txt: 'Öndeki uçak pisti boşaltamadı. Pas geç, tur at ve sakince yeniden in.' },
    { id: 'tcas', ic: 'warn', ad: 'Çarpışma uyarısı', zorluk: 3, apt: 'LTAC', type: 'b738', txt: 'Başka bir uçak yolunu kesiyor. Uyarı ne derse hemen onu yap, sonra in.' },
    { id: 'takim', ic: 'gear', ad: 'Tekerlek açılmıyor', zorluk: 3, apt: 'LTBJ', type: 'b738', txt: 'İniş takımı hidrolikle inmiyor. Listeyi izle, elle aç, üç yeşili gör ve in.' },
    { id: 'basinc', ic: 'warn', ad: 'Acil alçalma', zorluk: 3, apt: 'LTAC', type: 'a20n', txt: 'Otuz bin feette kabin basıncı düşüyor. Maske, hızlı alçalma, sonra en yakın meydan.' },
    { id: 'buz', ic: 'snow', ad: 'Buzlanma', zorluk: 3, apt: 'LTAC', type: 'at76', txt: 'Bulutun içi buz gibi: kanatta buz birikiyor. Buz önlemeyi aç, hızını koru ve in.' },
    { id: 'makas', ic: 'wind', ad: 'Rüzgâr makası', zorluk: 4, apt: 'LTAJ', type: 'b738', txt: 'Fırtınanın önünde rüzgâr bir anda dönüyor. Uyarı gelince tereddüt etme: pas geç.' },
    { id: 'balon', ic: 'land', ad: 'Şafakta balonlar', zorluk: 1, apt: 'LTAZ', type: 'c172', is: 1, grup: 'gezi', txt: 'Küçük uçakla gün doğarken Kapadokya. Yüzlerce balonun yanından geç.' },
    { id: 'ders', ic: 'land', ad: 'İlk uçuş dersi', zorluk: 1, apt: 'LTBS', type: 'c172', is: 1, grup: 'okul', txt: 'Öğretmen yanında: düz uçuş, dönüş, tırmanış, alçalış ve ilk inişin.' },
    { id: 'tur1', ic: 'toff', ad: 'Meydan turu', zorluk: 1, apt: 'LTBS', type: 'c172', is: 1, grup: 'okul', txt: 'Kendin kalk, meydanın çevresinde bir tur at, kendin in.' },
    { id: 'kapadokya', ic: 'land', ad: 'Kapadokya turu', zorluk: 1, apt: 'LTAZ', type: 'c172', is: 1, grup: 'gezi', txt: 'Peribacaları ve kaleler, alçaktan ve acele etmeden.' },
    { id: 'bodrum', ic: 'land', ad: 'Bodrum kıyı turu', zorluk: 1, apt: 'LTFE', type: 'c172', is: 1, grup: 'gezi', txt: 'Koylar, yelkenliler ve Bodrum Kalesi.' },
    { id: 'bogaz', ic: 'land', ad: 'Boğaz turu', zorluk: 1, apt: 'LTFM', type: 'c172', is: 1, grup: 'gezi', txt: 'Gün batarken iki kıta arasında, köprülerin üstünde.' },
    { id: 'gosteri', ic: 'bolt', ad: 'Hava gösterisi', zorluk: 3, apt: 'LTAI', type: 'f16', is: 1, grup: 'gosteri', txt: 'Alçak geçiş, dikey tırmanış, tonno, takla. Seyirci sahilde bekliyor.' },
    { id: 'ses', ic: 'bolt', ad: 'Ses duvarı', zorluk: 2, apt: 'LTAI', type: 'f16', is: 1, grup: 'gosteri', txt: 'Akdeniz’in üstünde sesten hızlı uç: Mach 1,3.' }
  ];
  SC.push(...SC2);
  const scApt = s => [s.apt, ...(s.alt || []), homeApt()].find(i => APTS[i]);
  const scenarios = () => SC.map(s => ({ id: s.id, ad: s.ad, txt: s.txt, zorluk: s.zorluk, zor: s.zorluk > 3 ? 3 : s.zorluk > 2 ? 2 : 1, ic: s.ic, o: { mode: 'senaryo', id: s.id, apt: scApt(s), type: s.type }, type: s.type, grup: s.grup || 'zor', apt: scApt(s), aptAd: APTS[scApt(s)].ad, yildiz: CAREER && CAREER.sc[s.id] || 0 }));
  function scenario(id, o = {}) {
    const s = SC.find(q => q.id === id) || SC[0], apt = scApt(s), a = APTS[apt], type = AC[o.type] ? o.type : s.type, q = m => quick(Object.assign({ apt, type, assist: o.assist, tod: 14, doy: 130 }, m)); let F; id = s.id;
    if (s.is) { F = isBasla(id, { assist: o.assist, type: o.type, apt }); F.sc = id; F.scAd = s.ad; F.scTxt = s.txt; log('Senaryo: ' + s.ad); return F; }
    /** 20 to 45 NM out on the route, clean, descending */
    const yolda = (g, m) => { F = q(Object.assign({ mode: 'inis' }, m)); const d = Math.min(g, F.plan.dist - 6); onPath(d, profAlt(d), cleanSpd(), profAlt(d + 1) > profAlt(d) ? 2.2 : 0); setPh('yaklaşma'); if (d > 27) setPh('alçalma'); jumped('yaklasma'); BUS.emit('placed', { yer: 'yaklasma' }); return F; };
    const hv = (id2, tod, doy, m) => Object.assign(makeWx(apt, id2, tod, doy, rng(5)), m), L = longest(a);
    if (id === 'capraz') { const r = longest(a), w = makeWx(apt, 'yanruzgar', 14, 100, rng(5)); w.wdir = Math.round(wrap360(r.hdg + 80)); w.wind = 26; F = q({ mode: 'inis', rwy: r.id, wx: w }); }
    else if (id === 'sis') { const w = makeWx(apt, 'sis', 8, 20, rng(5)); w.vis = 300; F = q({ mode: 'inis', wx: w, tod: 8.5, doy: 20 }); }
    else if (id === 'v1') F = q({ mode: 'kalkis', to: nearestTo(apt, 90), wx: 'parcali' });
    else if (id === 'kus') F = q({ mode: 'kalkis', to: nearestTo(apt, 60), wx: 'acik', tod: 16, rwy: (APTS[apt].rwys.find(r => r.id === '18R') || {}).id });
    else if (id === 'saglik') {
      const ids = Object.keys(APTS); let b = [ids[0], ids[1], 0]; for (const i of ids) for (const j of ids) if (i !== j) { const m = [(APTS[i].x + APTS[j].x) / 2, (APTS[i].z + APTS[j].z) / 2], c = dist2(i, j) - 3 * Math.abs(dnm(m, [a.x, a.z]) - 60); if (i !== apt && j !== apt && c > b[2]) b = [i, j, c]; }
      F = begin(plan(offer({ from: b[0], to: b[1], type, dep: 13, doy: 130, rnd: rng(11), wx0: 'parcali', wx1: 'acik' }), { assist: o.assist, kariyer: false })); evPlan = []; F.board = 1; S.fuel = F.fuel0 * .7; S.mass = S.zfw + S.fuel; const g = Math.max(F.todNm + 5, F.plan.dist * .55); warp(F.plan.dist * .45 / 420 + .2); F.wx0 = clone(F.wx0); onPath(g, F.crzFt, Math.min(300, casOf(S.ac.crzM, F.crzFt * FT)), 0); S.ap.selAlt = F.crzFt; setPh('seyir'); jumped('seyir'); BUS.emit('newflight', FLT); BUS.emit('placed', { yer: 'seyir' });
    } else if (id === 'firtina') F = q({ mode: 'inis', wx: hv('firtina', 17.5, 300, { wdir: Math.round(wrap360(L.hdg + 28)), wind: 19, gust: 9, turb: .5 }), tod: 17.5, doy: 300 });
    else if (id === 'yakit') { F = q({ mode: 'inis', wx: 'kapali' }); onPath(Math.min(24, F.plan.dist - 6), profAlt(24), cleanSpd(), 0); setPh('yaklaşma'); S.fuel = FUELB[type] * .55; S.mass = S.zfw + S.fuel; F.fuel0 = S.fuel; jumped('yaklasma'); BUS.emit('placed', { yer: 'yaklasma' }); }
    else if (id === 'gece') F = q({ mode: 'inis', wx: 'acik', tod: 22.5 });
    else if (id === 'jumbo') F = q({ mode: 'inis', rwy: L.id, wx: 'parcali', tod: 9.5, nm: 12 });
    else if (id === 'a380') F = q({ mode: 'inis', rwy: L.id, wx: 'acik', tod: 19.7, doy: 172, nm: 12 });
    else if (id === 'rize') F = q({ mode: 'inis', wx: hv('yagmur', 15, 280, { wdir: Math.round(wrap360(L.hdg + 35)), wind: 14, gust: 6, vis: 5500 }), tod: 15, doy: 280, nm: 11 });
    else if (id === 'pistdolu') F = q({ mode: 'inis', wx: 'parcali', tod: 16, doy: 190, nm: 9 });
    else if (id === 'tcas') F = yolda(38, { wx: 'acik', tod: 11 });
    else if (id === 'takim') F = yolda(20, { wx: 'parcali', tod: 13 });
    else if (id === 'buz') F = yolda(44, { wx: hv('kapali', 11, 20, { T: 2, wind: 9, gust: 2, cl: [{ base: a.el + 900, top: a.el + 3600, cov: .97, k: 'st' }], vis: 8000 }), tod: 11, doy: 20 });
    else if (id === 'makas') { const w = hv('parcali', 17, 200, { wdir: Math.round(wrap360(L.hdg + 15)), wind: 10, gust: 5, vis: 40000 }); w.cl = w.cl.map(c => c.k === 'cu' ? Object.assign({}, c, { cov: .18 }) : c); F = q({ mode: 'inis', wx: w, tod: 17, doy: 200, nm: 9 }); }
    else if (id === 'basinc') {
      const l = Object.keys(APTS).filter(i => i !== apt).sort((p, q) => dist2(q, apt) - dist2(p, apt)), from = l.find(i => dist2(i, apt) < 330) || l[0]; F = begin(plan(offer({ from, to: apt, type, dep: 13, doy: 130, rnd: rng(11), wx0: 'acik', wx1: 'acik' }), { assist: o.assist, kariyer: false })); evPlan = []; F.board = 1; S.fuel = F.fuel0 * .7; S.mass = S.zfw + S.fuel; const g = Math.min(F.plan.dist * .8, F.todNm + 45); warp(.8); F.wx0 = clone(F.wx1); onPath(g, F.crzFt, Math.min(300, casOf(S.ac.crzM, F.crzFt * FT)), 0); S.ap.selAlt = F.crzFt; setPh('seyir'); jumped('seyir'); BUS.emit('newflight', FLT); BUS.emit('placed', { yer: 'seyir' });
    }
    else F = q({ mode: 'inis', wx: 'kar', tod: 10, doy: 25 });
    F.mode = id === 'v1' || id === 'kus' ? 'kalkis' : 'inis'; F.sc = id; F.scAd = s.ad; F.scTxt = s.txt; evPlan = [];
    if (id === 'v1') evPlan.push({ k: 'motor', if: () => FLT.ph === 'kalkış' && S.ias >= vs().v1, i: 0 }); if (id === 'kus') evPlan.push({ k: 'ikimotor', if: () => !S.gnd && S.ra > 5200 }); if (id === 'saglik') evPlan.push({ k: 'hasta', if: () => FLT.phT > 20, agir: 1 });
    if (id === 'tcas') evPlan.push({ k: 'capraz', if: () => FLT.t > 12 }); if (id === 'basinc') evPlan.push({ k: 'ariza', a: 'basinc', if: () => FLT.phT > 14 }); if (id === 'takim') arizaKur('takim', {}); if (id === 'buz') evPlan.push({ k: 'ariza', a: 'buz', if: () => FLT.t > 15 });
    if (id === 'yakit') evPlan.push({ k: 'yakitaz', if: () => FLT.t > 4 }); if (id === 'pistdolu') evPlan.push({ k: 'pistdolu', if: () => FLT.t > 3 }); if (id === 'makas') { const f = final(), r = f.r, b = dirv(r.hdg + 180); F.mk = { x: r.x + b[0] * 1.1 * NM, z: r.z + b[1] * 1.1 * NM }; const v = dirv(r.hdg + 90); if (WX.addCell) WX.addCell({ x: r.x - b[0] * 6.8 * NM + v[0] * 2.3 * NM, z: r.z - b[1] * 6.8 * NM + v[1] * 2.3 * NM, r: 3.2 * NM, top: 11500, k: 1, vx: 0, vz: 0, life: 5400, age: 1200 }); evPlan.push({ k: 'makas', if: () => { const f = final(); return f && f.d < 3.3 && f.d > 0 && !FLT.goAround; } }); }
    log('Senaryo: ' + s.ad); return F;
  }
  const longest = a => a.rwys.reduce((b, r) => r.len > b.len ? r : b), dist2 = (i, j) => dnm([APTS[i].x, APTS[i].z], [APTS[j].x, APTS[j].z]), nearestTo = (i, min) => Object.keys(APTS).filter(k => k !== i && dist2(k, i) > min).sort((p, q) => dist2(p, i) - dist2(q, i))[0];

  // =============================================================== events
  let evPlan = [], choice = null, evT = 0;
  function evInit() {
    evPlan = []; evT = 0; const F = FLT; if (!F || F.mode !== 'tam' || F.gorev) return; const r = rng((R() * 1e9) >>> 0), yeni = !!(F.kariyer && CAREER && CAREER.ist.ucus < 3), k = assistK() * (yeni ? .25 : 1), at = .35 + .35 * r(), late = r() < .5, i = Math.floor(r() * S.eng.length), fire = r() < .25;
    const add = (p, e) => { if (r() < p) evPlan.push(e); };
    add(.25 * k + .04, { k: 'bagaj', if: () => F.ph === 'biniş' && F.board > .7 }); add(.2 * k, { k: 'slot', if: () => F.ph === 'hazır' });
    add(.35 + .3 * k, { k: 'turb', if: () => (F.ph === 'seyir' || F.ph === 'alçalma') && F.prog > at * .8, g: .35 + .5 * r() * (.5 + k), d: 80 + 140 * r() });
    // at most one bigger event on a flight; none of the hard ones on the first three flights
    const B = [], big = (w, e) => { if (w > 0) B.push([w, e]); }, yolda = () => (F.ph === 'seyir' || F.ph === 'alçalma') && !F.goAround, n = S.eng.length;
    if (F.nPax > 8) big(.1 * k + .02, { k: 'hasta', if: () => F.ph === 'seyir' && F.prog > at }); big(.1 * k, { k: 'kus', i, agir: !yeni && r() < .4, if: () => !S.gnd && S.ra > 200 && S.ra < 2500 && F.ph === (late ? 'yaklaşma' : 'tırmanış') });
    if (!yeni && n > 1) big(.07 * k, { k: fire ? 'yangin' : 'motor', i, if: () => (F.ph === 'tırmanış' && S.alt > 9000 || F.ph === 'seyir') && F.prog > at * .7 }); big(.14 * k + .04, { k: 'hava', if: () => F.ph === 'seyir' && F.prog > .4 });
    if (!yeni) {
      big(.1 * k + .02, { k: 'pasgec', if: () => { const f = F.ph === 'yaklaşma' && !F.ga && !F.acil && final(); return f && f.d < 4.5 && f.d > 2.5 && Math.abs(f.off) < 300; } });
      const soguk = WX.at(F.crzFt * FT * .5).T < 270, l = ['hidrolik', 'elektrik', 'takim', 'flap', ...(F.crzFt > 24000 ? ['basinc'] : []), ...(soguk && cls(F.type) === 'p' ? ['buz', 'buz'] : [])], a = pick(l, r);
      big(.22 * k, { k: 'ariza', a, if: () => yolda() && F.prog > at * .8 && F.dtg > (a === 'takim' || a === 'flap' ? 12 : 45) });
      if (F.distNm > 170) big(.2 * k, { k: 'hucre', if: () => F.ph === 'seyir' && F.phT > 25 && F.dtg > 75 });
      big(.14 * k, { k: 'pistdegis', if: () => yolda() && F.dtg < 75 && F.dtg > 42 }); big(.12 * k + (kuyruk(F.to) + sirada() > 3 ? .1 : 0) + (F.wx1.th ? .25 : 0), { k: 'bekle', if: () => yolda() && F.dtg < 80 && F.dtg > 40 });
    }
    let s = 0; for (const q of B) s += q[0]; let u = r() * Math.max(1.25, s * 1.35); for (const q of B) { u -= q[0]; if (u <= 0) { evPlan.push(q[1]); break; } }
    if (F.nPax > 8) add(.16, { k: 'ziyaret', if: () => F.ph === 'park' && F.phT > 2 });
  }
  /** something that needs the player's attention is going on: nothing else may start now */
  const mesgul = () => { const F = FLT; return !!(choice || F.acil && !S.gnd || F.gaOrder || F.ariza && !F.ariza.bitti && !F.ariza.ara && !F.ariza.gizli || F.hucre && !F.hucre.bitti || F.tut && F.dtg > F.tut.g1 || F.hasta || tcas() || F.goAround); };
  const log = (txt, k = 'bilgi') => { if (FLT) { FLT.log.push({ t: Math.round(FLT.t), h: hhmm(WX.tod), txt, k }); if (FLT.log.length > 120) FLT.log.splice(5, 1); } };
  /** Triggers an event by hand: 'turb'|'hasta'|'kus'|'motor'|'yangin'|'ikimotor'|'pasgec'|'bagaj'|'slot'|'hava'|'ariza'|'hucre'|'bekle'|'pistdegis'|'ziyaret'. o: {i (engine), agir, g, d, id (weather), a (fault), ne ('ucak'|'arac'|'makas')} */
  function fire(k, o = {}) {
    const F = FLT; if (!F) return; const d = { k: k === 'ikimotor' ? 'kus' : k };
    if (k === 'capraz') { F.ev.push(k); const T = trf(); F.cap = { t: 0, sahte: 0 }; if (!(T && T.olay && safe(() => T.olay('capraz'), false))) sahteKur(); return; }
    if (k === 'pistdolu') { F.ev.push(k); const T = trf(); F.dolu = { t: 0 }; if (T && T.olay) safe(() => T.olay('pistdolu')); note('Öndeki uçak henüz pisti boşaltmadı. Gözün pistte olsun.', 'uyari'); return; }
    if (k === 'yakitaz') { F.yakitUy = 1; log('Yakıt azaldı', 'uyari'); note('Yakıt yaklaşık yarım saatlik. Oyalanma, ilk denemede inelim.', 'uyari'); return; }
    if (k === 'makas') { F.ev.push(k); if (WX.mikro) WX.mikro({ x: F.mk.x, z: F.mk.z, r: 1500, k: .55, life: 170 }); F.makas = { t: 0, d: 0 }; return; }
    if (k === 'bekle' && !beklet(o.neden || (F.wx1.th ? 'hava' : 'trafik'), o.tur || 1) || k === 'pistdegis' && !pistDegis(o.rwy) || k === 'hucre' && !hucreKoy(o) || k === 'ariza' && !arizaKur(o.a || 'hidrolik', o)) return; F.ev.push(k === 'ariza' ? o.a : k); if (['bekle', 'pistdegis', 'hucre', 'ariza'].includes(k)) { if (k !== 'ariza' || !F.ariza.gizli) slowT(); if (k === 'hucre') BUS.emit('event', { k }); if (k === 'ariza' && !F.ariza.gizli) BUS.emit('event', { k, a: o.a }); return; }
    if (k === 'turb') { F.turbArea = { g: o.g || .5, d: o.d || 120, t: 0 }; log('Türbülans bölgesi', 'uyari'); note(S.belts ? 'İleride türbülans var. Kemer ışığı açık, güzel.' : 'İleride türbülans var: kemer ışığını yak!', 'uyari'); }
    else if (k === 'hasta') {
      const p = pick(F.pax) || { ad: 'Bir', soyad: 'yolcu', yas: 60, seat: '12A' }, n = nearestDiv(), g = !!o.agir || R() < .35; F.hasta = { p, agir: g, t: 0 }; d.txt = `${p.seat} koltuğunda ${p.ad} ${p.soyad} (${p.yas}) rahatsızlandı.`; log(d.txt, 'uyari'); note(d.txt, 'uyari');
      if (n && !S.gnd) choice = { k: 'hasta', n, txt: d.txt + (g ? ' Durumu ağır görünüyor.' : ' Bilinci açık.'), sec: [{ k: 'doktor', ad: 'Doktor var mı diye sor' }, { k: 'divert', ad: n === F.to ? `Hemen in: ${AD(n)}` : `En yakına in: ${AD(n)}` }, { k: 'devam', ad: 'Rotaya devam' }] };
    }
    else if (k === 'kus') { if (o.agir && S.eng.length > 1) { log('Kuş çarpması: motor hasarlı', 'kotu'); failEng(o.i || 0); } else { log('Kuş çarpması', 'uyari'); note('Kuş çarptı! Motorlar normal, göstergeleri izle.', 'uyari'); F.konf.skor -= 3; } }
    else if (k === 'motor') { log('Motor arızası', 'kotu'); failEng(o.i || 0); }
    else if (k === 'yangin') { log('Motor yangını', 'kotu'); failEng(o.i || 0, 1); }
    else if (k === 'ikimotor') { log('Kuş sürüsü: bütün motorlar güç kaybetti', 'kotu'); S.eng.forEach(e => { e.fail = 1; }); F.acil = 1; note(`Kuş sürüsü! ${S.eng.length === 1 ? 'Motor' : S.eng.length === 2 ? 'İki motor da' : 'Bütün motorlar'} sustu. Burnu hafif indir, süzülüş hızını koru.`, 'kotu'); }
    else if (k === 'pasgec') { d.ne = o.ne || 'arac'; F.gaOrder = { t: 0, ne: d.ne }; log('Kule pas geçme emri verdi', 'uyari'); note(`${{ ucak: 'Pistte uçak var', makas: 'Rüzgâr makası' }[d.ne] || 'Pistte araç var'}: pas geç! Tam gaz ver, burnu kaldır.`, 'uyari'); }
    else if (k === 'ziyaret') { const c = F.pax.filter(q => q.yas > 4 && q.yas < 14), p = c.length ? pick(c) : pick(F.pax), s = c.length ? `${p.ad} (${p.yas}) kokpite geldi, kaptan şapkanı taktı. Büyüyünce pilot olacakmış.` : `${p.ad} ${p.soyad} kokpite uğradı: “${WX.night > .6 ? 'Gece şehir ışıkları masal gibiydi' : 'Yıllardır bu kadar güzel uçmamıştım'}, sağ ol kaptan.”`; F.ziyaret = s; F.sat = Math.min(100, F.sat + 2); d.txt = s; log('Kokpite ziyaretçi geldi'); note(s, 'iyi'); }
    else if (k === 'bagaj') { F.board = Math.min(F.board, .8); F.wait = 25; F.gecikme = (F.gecikme || 0) + 4; warp(4 / 60); log('Geciken bagaj bekleniyor'); note('Bir yolcunun bagajı geç kaldı. Biraz bekliyoruz.', 'uyari'); }
    else if (k === 'slot') { F.slot = 20; F.gecikme = (F.gecikme || 0) + 5; warp(5 / 60); log('Slot gecikmesi: 5 dakika'); note('Yoğun trafik: kalkış saatimiz beş dakika ileri alındı.', 'uyari'); }
    else if (k === 'hava') { const n = makeWx(F.to, o.id || pick(F.wx1.id === 'acik' ? ['parcali', 'kapali'] : F.wx1.id === 'parcali' ? ['yagmur', 'kapali', 'acik'] : ['parcali', 'yagmur']), WX.tod, F.doy); n.wdir = Math.round(wrap360(F.wx1.wdir + (R() - .5) * 40)); arkaAz(n, GEO.rwy(APTS[F.to], F.rwyTo)); F.wx1 = n; wxK = -1; d.txt = `${AD(F.to)} havası değişti: ${wxText(n)}`; log(d.txt); note(d.txt, 'uyari'); }
    if (!['bagaj', 'slot', 'hava', 'ziyaret'].includes(k)) slowT(); BUS.emit('event', d);
  }
  /** 'Sol motor', 'Sağ motor', '3 numaralı motor' or 'Motor' */
  const motorAd = i => S.eng.length === 1 ? 'Motor' : S.eng.length === 2 ? (i ? 'Sağ motor' : 'Sol motor') : `${i + 1} numaralı motor`;
  function failEng(i, fire) {
    const e = S.eng[i] || S.eng[0]; if (!e) return; e.fail = 1; if (fire) e.fire = 1; FLT.acil = 1; note(`${motorAd(i)} ${fire ? 'yanıyor! Yangın kolunu çek' : 'durdu'}. ${S.eng.length > 2 ? 'Kalan üç motor fazlasıyla yeter.' : 'Dümenle burnu düz tut, tek motorla uçabilirsin.'}`, 'kotu');
    const n = S.gnd ? null : nearestDiv(); if (n && n !== FLT.to && !FLT.sc && S.ra > 1500) choice = { k: 'motor', n, txt: `Bir motor durdu. Uçak ${S.eng.length > 2 ? 'üç' : 'tek'} motorla güvenle uçar.`, sec: [{ k: 'divert', ad: `En yakına in: ${AD(n)}` }, { k: 'devam', ad: 'Rotaya devam' }] };
  }
  /** Pulls the fire handle of engine i: fuel off, extinguisher */
  function fireHandle(i = 0) { const e = S.eng[i]; if (!e) return false; e.on = 0; if (e.fire) { e.fire = 0; note('Yangın söndü.', 'iyi'); log('Motor yangını söndürüldü'); } return true; }
  /** nearest airport with a long enough runway that can still be reached with a normal descent (icao or null) */
  function nearestDiv() { const F = FLT; let b = null, bd = 1e9; for (const i in APTS) { if (longest(APTS[i]).len < NEEDLD[F.type]) continue; const dd = dnm([S.x, S.z], [APTS[i].x, APTS[i].z]), d = Math.max(dd, S.alt / 330) + dd * .1 - (i === F.to ? 8 : 0); if (d < bd) { bd = d; b = i; } } return b; }
  /** Open decision: null or {k, txt, sec:[{k, ad}]} */
  const choices = () => choice;
  function choose(k) {
    const F = FLT, c = choice; if (!c) return false; choice = null;
    if (c.k === 'hucre') { if (k === 'gec') { F.hucre.sec = 'gec'; log('Fırtınanın içinden geçiliyor', 'uyari'); note('Kemer ışığını yak, sallantı geliyor.', 'uyari'); } else dolas(); return true; }
    if (k === 'divert') divert(c.n, c.k === 'hasta' ? 'sağlık' : 'arıza');
    else if (k === 'doktor') {
      const ok = F.sc !== 'saglik' && R() < (F.hasta && F.hasta.agir ? .35 : .8), p = F.pax.find(q => q.yas > 28 && q.yas < 65 && q !== (F.hasta && F.hasta.p)) || F.pax[0];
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
  /** traffic circuit of the light aircraft: up along the runway (or straight to the downwind leg when airborne), 1.3 NM beside it, short final. → false when the land does not allow it */
  function turKur(id) {
    const F = FLT, a = APTS[F.to], g0 = final(), r = id ? GEO.rwy(a, id) : S.gnd ? GEO.rwy(a, F.rwy) : runways(a, F.type, F.wx1 || WX, true)[0].r, el = rwyEl(a, r), dF = 2.7, hIf = Math.ceil((el + 50 + FPNM * dF) / 100) * 100, u = dirv(r.hdg), v = dirv(r.hdg + 90), at = (s, o) => [r.x + u[0] * s * NM + v[0] * o * NM, r.z + u[1] * s * NM + v[1] * o * NM], LN = r.len / NM, Lf = 3.6, crz = hIf, up = S.gnd || g0 && g0.r === r && g0.d < 3 && Math.abs(g0.off) < 700 && Math.abs(wrap180(S.trk - r.hdg)) < 50; climbOf(F.type);
    const yol = s => { const P = up ? [[LN + .5, 0, 'ALBOR', 'dep'], [LN + 1.1, .75 * s, 'SELKA', 'dep'], [LN + .5, 1.4 * s, 'KARVA', 'dep']] : [[LN * .6, 1.4 * s, 'KARVA', 'dep']]; return [...P, [-1.6, 1.4 * s, 'MERZU', 'yol'], [-Lf - .5, .9 * s, 'TANRA', 'iaf'], [-Lf, 0, 'DORAN', 'if'], [-dF, 0, 'FAF' + r.id.slice(0, 2), 'faf'], [0, 0, 'RW' + r.id, 'rwy']]; };
    const S0 = [S.x, S.z], side = [-1, 1].map(s => { let m = 0; const P = [S0, ...yol(s).map(q => at(q[0], q[1]))]; samples(P.slice(0, -2), .3, (x, z, _, c) => { m = Math.max(m, fineFt(x, z, c, .45)); }); return { s, m }; }).sort((p, q) => p.m - q.m)[0]; if (side.m > hIf - 350) return false;
    F.tut = null; F.wps = yol(side.s).map(q => { const p = at(q[0], q[1]); return { n: q[2], x: p[0], z: p[1], alt: q[3] === 'rwy' ? Math.round(el + 50) : q[3] === 'if' || q[3] === 'faf' ? hIf : crz, spd: q[3] === 'faf' || q[3] === 'rwy' ? 66 : q[3] === 'if' ? 75 : 90, k: q[3], msa: hIf - 100 }; });
    F.tur = 1; F.rwyTo = r.id; F.crzFt = crz; const A = { el, L: Lf, hIf, dF: (hIf - el - 50) / FPNM }; F.plan = { A, a0: S.gnd ? el : S.alt, s0: S0, dist: 0, mar: 0, duz: false }; F.plan.dist = pathLen(); F.distNm = Math.max(5, Math.round(F.plan.dist)); F.todNm = descDist(A, crz); F.seg = 1; F.dtg = F.plan.dist; S.ap.wp = 0; S.ap.selAlt = crz; if (S.apx) { S.apx.dto = 0; S.apx.dtoP = S0; S.apx.desc = 0; S.apx.g = null; } track(); return true;
  }
  /** short circuit after a go-around: up along the runway, a downwind leg beside it, six to nine miles of final. Low and close in good weather, higher and wider otherwise. → false when the land does not allow it */
  function pasTur() {
    const F = FLT, a = APTS[F.to], g = final(); if (!g || zz() < 1 || g.d > 6 || g.d < -g.r.len / NM - 5 || Math.abs(g.off) > 1500 + Math.abs(g.d) * 300 || Math.abs(wrap180(S.trk - g.r.hdg)) > 60) return false; const r = g.r, el = g.el, w = F.wx1 || WX, k = cls(F.type), LN = r.len / NM, u = dirv(r.hdg), v = dirv(r.hdg + 90), at = (s, o) => [r.x + u[0] * s * NM + v[0] * o * NM, r.z + u[1] * s * NM + v[1] * o * NM], S0 = [S.x, S.z], iyi = !w.th && w.vis > 6500 && !S.eng.some(e => e.fail), top = m => !(w.cl || []).some(c => c.cov > .5 && c.base - (w.el === undefined ? a.el : w.el) < m * FT + 60); climbOf(F.type);
    for (const H of [1500, 2000, 2500, 3000]) {
      if (H < 2500 && !(iyi && top(H)) || el + H < S.alt - 250) continue; const hIf = Math.ceil((el + 50 + H) / 100) * 100, dF = (hIf - el - 50) / FPNM, Lf = dF + .9, W = k === 'p' ? 2 : k === 'a' || k === 'j' ? 2.9 : 2.5, up = Math.max(LN + .5, .9 - g.d);
      const yol = s => [[up, 0, 'ALBOR', 'dep'], [up, W * s, 'KARVA', 'dep'], [-Lf + .2, W * s, 'MERZU', 'yol'], [-Lf - .4, W * .5 * s, 'TANRA', 'iaf'], [-Lf, 0, 'DORAN', 'if'], [-dF, 0, 'FAF' + r.id.slice(0, 2), 'faf'], [0, 0, 'RW' + r.id, 'rwy']];
      const sd = [-1, 1].map(s => { let m = 0; let th = 0; samples([S0, ...yol(s).map(q => at(q[0], q[1]))].slice(0, -2), .4, (x, z, _, c) => { m = Math.max(m, fineFt(x, z, c, .9)); if (WX.radar && WX.cells.length && WX.radar(x, z) > .5) th = 1; }); return { s, m, th }; }).sort((p, q) => (p.m > hIf - 850) - (q.m > hIf - 850) || p.th - q.th || p.m - q.m || (p.s < 0 ? -1 : 1))[0]; if (sd.m > hIf - 850) continue;
      F.tut = null; F.wps = yol(sd.s).map(q => { const p = at(q[0], q[1]); return { n: q[2], x: p[0], z: p[1], alt: q[3] === 'rwy' ? Math.round(el + 50) : hIf, spd: 0, k: q[3], msa: hIf - 100 }; }); const hz = HIZ[k]; F.wps.forEach(q => { q.spd = q.k === 'faf' || q.k === 'rwy' ? hz.faf : q.k === 'if' ? hz.if : hz.tur[0]; });
      F.kisa = 1; F.crzFt = hIf; const A = { el, L: Lf, hIf, dF }; F.plan = { A, a0: S.alt, s0: S0, dist: 0, mar: 0, duz: false }; F.plan.dist = pathLen(); F.todNm = descDist(A, hIf); F.seg = 1; F.dtg = F.plan.dist; S.ap.wp = 0; S.ap.selAlt = hIf; if (S.apx) { S.apx.dto = 0; S.apx.dtoP = S0; S.apx.desc = 0; S.apx.g = null; } track(); return true;
    }
    return false;
  }
  function replan(keepRwy, o = {}) {
    FLT.tur = FLT.kisa = 0; if (keepRwy && !o.ends && !o.crz && pasTur()) return true; const F = FLT, a = APTS[F.to], g = final(); if (F.type === 'c172' && !o.ends && !o.crz && dnm([S.x, S.z], [a.x, a.z]) < 9 && S.alt < a.el / FT + (copilot() ? 1300 : 4500) && turKur(keepRwy ? F.rwyTo : '')) return true; let ends = o.ends || runways(a, F.type, F.wx1 || WX, true); if (keepRwy) { const r = GEO.rwy(a, F.rwyTo); ends = [{ r, c: 0 }, ...ends.filter(e => e.r !== r).map(e => ({ r: e.r, c: e.c + 60 }))]; }
    const ga = keepRwy && g && Math.abs(g.d) < 12, crs = ga ? g.r.hdg : S.gs > 60 ? S.trk : S.hdg, d0 = o.d0 ? o.d0 : ga ? [2, 4].map(q => Math.max(q - 1, g.d + g.r.len / NM + q) * (zz() < 1 ? .5 : 1)) : zz() < 1 ? [1.5, 3, 5] : [4, 8, 14];
    F.tut = null; const ro = { type: F.type, to: F.to, ends, air: true, crz: o.crz, start: [{ x: S.x, z: S.z, crs, alt: Math.max(S.alt, 0), d0, c: 0, r: null }] }, p = ((clK = S.eng.some(e => e.fail) ? .3 : 1), route(ro) || plainRoute(ro)); clK = 1; F.wps = p.wps; F.rwyTo = p.rwy.id; F.crzFt = p.crzFt; F.todNm = p.todNm; F.plan = { A: p.A, a0: p.a0, s0: p.s0, dist: p.distNm, mar: p.mar, duz: !!p.duz }; F.seg = 1; F.dtg = p.distNm; S.ap.wp = 0; S.ap.selAlt = p.crzFt; if (S.apx) { S.apx.dto = 0; S.apx.dtoP = [S.x, S.z]; S.apx.desc = 0; S.apx.g = null; }
    if (!keepRwy && !F.acilAl && copilot() && ['climb', 'cruise', 'descent', 'approach'].includes(PILOT.stage)) copGo(S.alt < F.crzFt - 400 ? 'climb' : 'cruise');      // the co-pilot starts the new profile from its beginning
    return true;
  }
  /** Go-around: called automatically when the climb is seen, or by the player's button. */
  function goAround() {
    const F = FLT; if (!F || S.gnd || F.done || F.gorev && !F.gorev.don || F.gaT !== undefined && F.t - F.gaT < 40) return false; F.gaT = F.t; F.ga++; if (F.gaOrder) F.gaUy = 1; if (F.makas && F.makas.d) F.makas.gec = 1; F.gaOrder = null; if (CAREER) CAREER.ist.pas = (CAREER.ist.pas || 0) + 1; F.goAround = true; replan(true); F.crzFt = S.ap.selAlt = clrAlt(); log('Pas geçildi'); setPh('tırmanış'); note('Pas geçtik. Doğru karar: yeniden deneriz.', 'iyi'); BUS.emit('rota', FLT); return true;
  }

  // =============================================================== the sky and the machine: other aircraft, warnings, system faults
  // TRAFIK, SYS and AP are asked politely: each of them may be missing in a test.
  const trf = () => typeof TRAFIK !== 'undefined' && TRAFIK && Array.isArray(TRAFIK.list) ? TRAFIK : null;
  const sysm = () => typeof SYS !== 'undefined' && SYS && SYS.steps ? SYS : null;
  const safe = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
  let sahte = null;      // stand-in for a crossing aircraft or a blocked runway when the traffic module has none
  /** somebody else on (or about to be on) a runway: {t, neden} or null */
  const pistDolu = (icao, id) => { if (sahte && sahte.pist && FLT.to === icao) return { t: null, neden: 'uçak' }; const T = trf(); return T && T.pist ? safe(() => T.pist(icao, id), null) : null; };
  /** arrivals before the player: how many aircraft land first */
  function sirada() { const T = trf(), F = FLT; if (!T || !T.sira || !F || S.gnd) return 0; const l = safe(() => T.sira(F.to, F.rwyTo), []) || [], i = l.findIndex(q => q && !q.t); return i > 0 ? i : 0; }
  /** aircraft waiting for take-off or taxiing out at an airport */
  const kuyruk = icao => { const T = trf(); return T ? T.list.filter(t => t && t.from === icao && (t.ph === 'bekleme' || t.ph === 'taksi')).length : 0; };
  const tcas = () => { const T = trf(), q = T && T.tcas; if (q && q.lvl > 0) return q; return sahte && sahte.tc && sahte.tc.lvl ? sahte.tc : null; };
  /** clock position (1..12) of a grid bearing seen from the cockpit */
  const saatYon = b => { const h = Math.round(wrap360(b - S.trk) / 30); return h === 0 ? 12 : h; };

  function sahteKur() { sahte = { t: 0, alt: S.alt + (S.ra > 3600 ? 350 : -350), tc: { lvl: 0, rng: 9, relAlt: 0, vs: [0, 0], trend: 0, dir: 0 } }; if (FLT.cap) FLT.cap.sahte = 1; }
  /** scenario situations that need watching: crossing aircraft, blocked runway, wind shear; the blocked runway also happens by itself in busy traffic */
  function skyTick(dt) {
    const F = FLT; if (F.cap && !F.cap.sahte && !(F.tc && F.tc.ra)) { F.cap.t += dt; if (F.cap.t > 80 && !tcas()) sahteKur(); }
    const f = F.ph === 'yaklaşma' && !S.gnd ? final() : null; if (!f || F.gaOrder || F.goAround) return;
    if (F.dolu && !F.dolu.ok && f.d < 1.9 && f.d > 0) { F.dolu.ok = 1; if (F.sc || !F.ga) fire('pasgec', { ne: 'ucak' }); return; }
    if (F.makas && !F.makas.d) { F.makas.t += dt; if (num(WX.shear) > .25 || F.makas.t > 14) { F.makas.d = 1; F.makas.ra = S.ra; fire('pasgec', { ne: 'makas' }); BUS.emit('makas', { k: WX.shear }); return; } }
    if (!F.sc && !F.ga && !F.acil && !(F.ariza && !F.ariza.bitti && !F.ariza.gizli) && f.d < .95 * (zz() < 1 ? .5 : 1) && f.d > .35 * (zz() < 1 ? .5 : 1) && Math.abs(f.off) < 300) { const p = pistDolu(F.to, F.rwyTo); F.dolT = p ? (F.dolT || 0) + dt : 0; if (F.dolT > 2) { F.dolT = 0; fire('pasgec', { ne: 'ucak' }); } }
  }
  /** the stand-in intruder of the scenario: closes in at the player's height and passes when he follows the order */
  function sahteTick(dt) {
    const q = sahte; if (!q || !q.tc) return; q.t += dt; const T = 60 - q.t, c = q.tc; c.rng = Math.abs(T) * .11; c.relAlt = q.alt - S.alt; c.trend = 0; if (c.lvl < 2) q.alt = S.alt + (S.ra > 3600 ? 350 : -350);
    const was = c.lvl; c.lvl = T > 46 || T < -3 ? 0 : T > 27 ? 1 : 2; if (c.lvl === 2 && was !== 2) { c.dir = q.alt > S.alt ? -1 : 1; c.vs = c.dir > 0 ? [1500, 2000] : [-2000, -1500]; }
    if (c.lvl !== was) BUS.emit('tcas', { k: c.lvl === 2 ? 'ra' : c.lvl === 1 ? 'ta' : 'clear', dir: c.dir, t: null }); if (T < -8) sahte = null;
  }
  /** follows a collision warning: how fast and how well the player obeys */
  function tcasTick(dt) {
    sahteTick(dt); const F = FLT, q = tcas(), lvl = q ? q.lvl : 0, K = F.tc || (F.tc = { lvl: 0, ta: 0, ra: 0, t: 0, ters: 0, min: 1e9, son: -1e9 }); if (!lvl && !K.lvl) return;
    if (lvl) K.min = Math.min(K.min, Math.hypot(num(q.rng) * 6076, num(q.relAlt)));
    if (lvl === 1 && !K.lvl) { K.ta++; slowT(); note('Yakında bir uçak var. Manevra yapma, gözünle ara.', 'uyari'); log('Trafik uyarısı (TA)', 'uyari'); }
    if (lvl === 2 && K.lvl < 2) { K.ra++; K.t = 0; slowT(); log('Çarpışmayı önleme emri (RA)', 'kotu'); }
    if (lvl === 2) {
      K.t += dt; const [lo, hi] = q.vs || [-300, 300]; if (S.vs < lo - 300 || S.vs > hi + 700) { if (K.t > 7) K.ters += dt; } if (K.ters > 14) viol('tcas', 0, 1);
      if (copilot() && K.t > 1.2 && raGo()) { PILOT.on = false; F.raCop = 1; note('Yardımcı pilot uyarıya uyup kaçıyor.', 'uyari'); } if (S.ap.on && !copilot() && (F.raAp || autoCfg() && K.t > 4)) raGo();
    }
    if (K.lvl === 2 && lvl < 2) { K.son = F.t; const ok = K.ters < 8; if (ok) F.tcasOk = 1; note(ok ? 'Tehlike geçti, çok iyi. Eski rotana ve irtifana dön.' : 'Tehlike geçti. Bir dahaki sefere emre hemen uy.', ok ? 'iyi' : 'uyari'); log('Trafik geçti', 'iyi'); if (F.raAp) { F.raAp = 0; if (F.raCop) { F.raCop = 0; if (S.ap.on) PILOT.on = true; } else if (S.ap.on) apGo(); } }
    K.lvl = lvl;
  }
  /** autopilot flies the ordered vertical speed */
  function raGo() { const A = guid(), q = tcas(), a = S.ap; if (!A || !q || !q.vs) return false; FLT.raAp = 1; const v = Math.round((q.vs[0] + q.vs[1]) / 200) * 100; if (!a.on) A.engage(true); a.armLoc = a.armGs = 0; a.selAlt = v > 0 ? Math.max(a.selAlt, Math.round(S.alt / 100) * 100 + 4000) : Math.max(1000, Math.round((S.alt - Math.min(4000, S.ra - 1200)) / 100) * 100); if (a.ver !== 'VS') A.mode(a.lat === 'LOC' ? 'HDG' : null, 'VS'); a.selVs = v; return true; }
  function tcasHint() {
    const q = tcas(); if (!q || q.lvl < 2 || S.gnd || copilot()) return null; if (FLT.raCop && S.ap.on) return H('Çarpışma uyarısı! Yardımcı pilot kaçıyor, izle.', '', 'acil'); const [lo, hi] = q.vs || [-300, 300], up = S.vs < lo - 200, dn = S.vs > hi + 400, b = S.ap.on && !FLT.raAp ? ['Otopilot kaçsın', raGo] : ['', null], v = nfmt(Math.abs(up ? lo : hi));
    if (!up && !dn) return H('Çarpışma uyarısı: çok iyi, böyle kal.', 'pitch', 'acil', ...b); const yon = up ? (lo > 0 ? `burnu kaldır, dakikada ${v} feet tırman.` : 'alçalmayı azalt, burnu biraz kaldır.') : hi < 0 ? `burnu indir, dakikada ${v} feet alçal.` : 'tırmanmayı azalt, burnu biraz indir.';
    return H(`Çarpışma uyarısı! ${FLT.raAp ? 'Otopilot kaçıyor, izle.' : yon.replace(/^./, c => c.toLocaleUpperCase('tr'))}`, 'pitch', 'acil', ...b);
  }

  // ---- system faults with a short checklist. SYS supplies the real thing; without it OPS plays a simple version of the fault itself.
  const ARIZA = {
    hidrolik: { ad: 'Hidrolik arızası', txt: 'Bir hidrolik sistem basınç kaybetti. Kumandalar ağırlaşır ama uçak uçar.', agir: 1, adim: () => [['Elektrikli yedek pompayı aç.', 'Pompayı aç', () => { S.hyd = .85; }]] },
    basinc: { ad: 'Kabin basıncı düşüyor', txt: 'Kabin havası inceliyor. Maskeler, sonra hızlı ama düzgün alçalma.', agir: 1, adim: () => [['Oksijen maskesini tak.', 'Maskeyi tak', () => { FLT.ariza.maske = 1; }]] },
    takim: { ad: 'İniş takımı açılmadı', txt: 'Tekerlekler hidrolikle açılmıyor. Elle serbest bırakınca kendi ağırlığıyla iner.', adim: () => [['İniş takımını elle serbest bırak.', 'Elle aç', () => { FLT.ariza.elle = 1; S.ctl.gear = 1; }]] },
    elektrik: { ad: 'Elektrik arızası', txt: 'Bir jeneratör devre dışı. Yedek üreteç yükü alabilir.', adim: () => [['Yardımcı üreteci (APU) çalıştır.', 'APU çalıştır', () => { S.apu = 1; S.elec = 1; }]] },
    buz: { ad: 'Buzlanma', txt: 'Kanatta buz birikiyor: uçak ağırlaşır, hız kaybeder.', adim: () => [['Buz önlemeyi aç.', 'Buz önleme', () => { if (S.sys && S.sys.antiIce) S.sys.antiIce.eng = S.sys.antiIce.wing = S.sys.antiIce.probe = 1; }]] },
    flap: { ad: 'Flap arızası', txt: 'Flaplar yavaş açılıyor. Erken başla, gerekirse daha hızlı in.', adim: () => [['Yedek flap motorunu aç.', 'Yedek motor', () => { }]] }
  };
  /** starts a fault: {k, ad, adim:[{txt, btn, act, done}], i (present step), bitti} in FLT.ariza */
  function arizaKur(k, o = {}) {
    const F = FLT, A = ARIZA[k], y = sysm(); if (!A) return false; const gercek = !!y && safe(() => y.fail(k), false) !== false; let L = gercek ? safe(() => y.steps(k), null) : null;
    if (!Array.isArray(L) || !L.length) L = A.adim().map(([txt, btn, act]) => { const q = { txt, btn, act: () => { q.yap = 1; act(); }, done: () => !!q.yap }; return q; });
    F.ariza = { k, ad: A.ad, sys: gercek, adim: L, i: 0, t: 0, at: 0, bitti: 0, gizli: k === 'takim', o }; if (k === 'hidrolik' && !gercek) S.hyd = .5; if (k === 'elektrik' && !gercek) S.elec = .6; if (k === 'basinc') F.ariza.hedef = alcalHedef(); if (k === 'flap' && !S.gnd && !F.goAround) { F.hizli = 1; const o1 = F.rwyTo, b = runways(APTS[F.to], F.type, F.wx1 || WX, true).sort((p, q) => p.c - q.c)[0]; if (b && b.r.id !== o1 && b.c < 120 && F.dtg > 30 && Math.abs(wrap180(b.r.hdg - GEO.rwy(APTS[F.to], o1).hdg)) > 60) { F.rwyTo = b.r.id; replan(false, { ends: [{ r: b.r, c: 0 }] }); BUS.emit('rota', F); note(`Hızlı ineceğiz: rüzgârı karşıdan alan ${F.rwyTo} pistini seçtik.`, 'iyi'); } }
    if (!F.ariza.gizli) { log(A.ad, 'kotu'); note(`${A.ad}. ${A.txt}`, 'kotu'); } return true;
  }
  /** lowest safe altitude for an emergency descent: 10 000 ft, higher over high mountains */
  function alcalHedef() { let m = 0; for (let g = Math.max(0, FLT.dtg - 70); g <= FLT.dtg; g += 3) { const p = pointAt(g); m = Math.max(m, terrFt(p.x, p.z, p.crs, 3)); } return clamp(Math.ceil((m + 1500) / 1000) * 1000, 10000, 16000); }
  /** emergency descent: new path at the low altitude; the autopilot dives with idle thrust and spoilers */
  function acilAlcal() {
    const F = FLT, h = F.ariza && F.ariza.hedef || alcalHedef(), a = S.ap, A = guid(); if (S.gnd || S.alt < h + 500) return false; F.acilAl = { h, t: 0 }; replan(false, { crz: h }); S.belts = 1; BUS.emit('rota', F);
    if (!copilot() && A) { a.selAlt = h; a.athr = 1; F.spdEl = 1; a.selSpd = Math.min(S.ac.vmo - 25, prop(F.type) ? 210 : 310); wpSync(); A.mode('NAV', 'FLCH'); A.engage(true); S.ctl.spd = 1; } log('Acil alçalma başladı', 'uyari'); return true;
  }
  /** the present step of the checklist, or null. The landing itself is no step; things for the approach wait until the approach */
  const YER_ = /meydana in|pistte dur|pist seç|piste in|piste süzül|düz bir/, SON_ = /yedek sistemle indir|Flapları erken|Yaklaşmaya 20|Otomatik freni/;
  const adimNow = () => { const q = FLT.ariza; if (!q || q.bitti || q.gizli) return null; while (q.i < q.adim.length && !q.adim[q.i].act && (YER_.test(q.adim[q.i].txt) || q.k === 'basinc' && /alçal|feete in|feet altına/.test(q.adim[q.i].txt))) q.i++; const s = q.adim[q.i]; q.ara = !!s && SON_.test(s.txt) && FLT.ph !== 'yaklaşma' && !S.gnd; return q.ara ? null : s; };
  /** button of a checklist step: its own action, else the switch of the system panel that belongs to it */
  function adimAct(s) { if (typeof s.act === 'function') return s.act; if (typeof s.yap === 'function') return s.yap; const y = sysm(), id = s.id || s.item, g = id && y && y.list ? safe(() => y.list(), []) : []; for (const q of g) for (const i of q.items || []) if (i.id === id && i.act) return () => i.act(); return null; }
  function arizaTick(dt) {
    const F = FLT, q = F.ariza; if (!q) return; q.t += dt;
    if (q.k === 'takim' && !q.sys && !q.elle) { if (S.ctl.gear) q.kol = 1; if (!S.gnd) S.ctl.gear = 0; }
    if (q.gizli) { q.at = S.ctl.gear && S.gearPos < .9 || q.kol ? q.at + dt : 0; if (q.at > 7) { q.gizli = 0; q.at = q.t = 0; slowT(); log(q.ad, 'kotu'); note(`${q.ad}. ${ARIZA[q.k].txt}`, 'kotu'); BUS.emit('event', { k: 'ariza', a: q.k }); } if (S.gearPos > .95 && q.sys) q.gizli = 1; return; }
    const s = adimNow(); if (s) {
      if (safe(() => !!s.done(), false)) { q.i++; q.at = 0; } else { q.at += dt; const act = adimAct(s); if (act && (copilot() ? q.at > 5 : autoCfg() && q.at > 22) && !(q.son && q.t - q.son < 6)) { q.son = q.t; if (!copilot()) note(`Yardımcı pilot yaptı: ${s.txt}`, 'iyi'); safe(act); } if (q.at > 75 && !act) { q.i++; q.at = 0; } }
    } else if (!q.bitti && q.k === 'basinc' && !F.acilAl && S.alt > q.hedef + 500) { q.at += dt; if (copilot() ? q.at > 3 : autoCfg() && q.at > 20) acilAlcal(); }
    else if (!q.bitti && !(q.k === 'basinc' && S.alt > q.hedef + 500) && !(q.ara && q.sordu)) {
      q.sordu = 1; if (!q.ara) { q.bitti = 1; q.sure = q.sure || q.t; log(`${q.ad}: adımlar tamam`, 'iyi'); } else q.sure = q.t; note(q.ara ? `${q.ad}: şimdilik tamam. Son adımlar yaklaşmada.` :q.k === 'takim' ? 'Tekerlekler iniyor. Üç yeşil ışığı gör, sonra in.' : `${q.ad}: adımlar tamam, durum kontrol altında.`, 'iyi'); F.sat = Math.min(100, F.sat + 2);
      const n = q.div || S.gnd || !ARIZA[q.k].agir ? null : nearestDiv(); if (n && (F.dtg > 45 || n !== F.to) && S.ra > 1500 && F.ph !== 'yaklaşma') q.div = 1, choice = { k: 'ariza', n, txt: 'Arıza kontrol altında. Nereye inelim?', sec: [{ k: 'divert', ad: n === F.to ? `Hemen in: ${AD(n)}` : `En yakına in: ${AD(n)}` }, { k: 'devam', ad: 'Rotaya devam' }] };
    }
    if (F.acilAl) { const d = F.acilAl; if (S.alt > d.h + 500) d.t += dt; else if (!d.son) { d.son = 1; d.sonT = F.t; if (!copilot()) S.ctl.spd = 0; if (guid() && !copilot()) { spdOto(); S.ap.selSpd = F.spdSet = planSpd(); } note(`${nfmt(Math.round(d.h / 100) * 100)} feetteyiz: artık maskesiz nefes alınabilir.`, 'iyi'); log('Acil alçalma bitti', 'iyi'); } }
  }
  function arizaHint() {
    const F = FLT, q = F.ariza, s = adimNow(); if (!q || copilot()) return null; if (s) { const act = adimAct(s); if (/^Buluttan çık/.test(s.txt) && S.ap.on) return H(S.vs < -300 ? 'Buz önleme açık. Otopilot alçalıyor, birazdan buluttan çıkarız.' : 'Buz önleme açık. Hızı otomatik gaz koruyor.', '', 'uyari'); return H(`${q.ad}: ${s.txt}`.replace(/([^.])$/, '$1.'), s.el || 'sys', 'acil', act ? s.btn || 'Yap' : '', act); }
    if (q.k === 'basinc' && !q.gizli && S.alt > q.hedef + 600) { if (!F.acilAl) return H(`Şimdi hızla alçal: ${nfmt(q.hedef)} feete in.`, 'alt', 'acil', 'Acil alçalma', acilAlcal); return S.ap.on ? H(`Acil alçalma sürüyor. ${nfmt(q.hedef)} feette düzleşeceğiz.`, 'spd', 'uyari', ...(S.ctl.spd < .3 && S.alt > q.hedef + 3000 ? ['Spoyleri aç', () => { S.ctl.spd = 1; }] : ['', null])) : H(S.vs > -3500 ? 'Gazı kapat, spoyleri aç, burnu indir.' : 'Böyle alçal. Hız kırmızı çizgiye gelmesin.', 'pitch', 'acil', 'Otopilot', acilAlcal); }
    return null;
  }

  // ---- events on the way that change the route
  /** a thunderstorm cell on the route some miles ahead: {x, z, r (m), i (path segment), g (NM before the threshold)} */
  function hucreBul() {
    const F = FLT, g = F.dtg - 30; if (g < 40) return null; if (WX.radar) for (let d = 16; d < 42 && F.dtg - d > 30; d += 3) { const p = pointAt(F.dtg - d); if (safe(() => WX.radar(p.x, p.z), 0) > .55) return { x: p.x, z: p.z, r: 5 * NM, g: F.dtg - d, dogal: 1 }; }
    return null;
  }
  function hucreKoy(o = {}) {
    const F = FLT, c = hucreBul() || (() => { const g = F.dtg - (o.d || 30), p = pointAt(g), v = WX.at(S.y), q = { x: p.x, z: p.z, r: 5.5 * NM, g, top: Math.max(9000, S.y + 1500), k: 1, vx: v.wx * .1, vz: v.wz * .1, life: 5400, age: 900 }; if (WX.addCell) return Object.assign(WX.addCell(q), { g }); if (Array.isArray(WX.cells)) WX.cells.push(q); return q; })(); F.hucre = { c, t: 0, sec: '' };
    const p = pointAt(c.g), side = [1, -1].map(s => { const u = dirv(p.crs + 90 * s); return { s, h: terrFt(p.x + u[0] * 13 * NM, p.z + u[1] * 13 * NM, p.crs, 3) }; }).sort((a, b) => a.h - b.h || a.s - b.s)[0]; F.hucre.yan = side.s; F.hucre.t0 = F.dtg;
    choice = { k: 'hucre', txt: 'Rotada fırtına bulutu var, 30 mil ileride.', sec: [{ k: 'dolan', ad: `${side.s > 0 ? 'Sağından' : 'Solundan'} dolaş` }, { k: 'gec', ad: 'İçinden geç' }] }; log('Rotada fırtına hücresi', 'uyari'); note('Rotada fırtına bulutu görünüyor. Karar senin.', 'uyari'); return true;
  }
  /** detour around the cell: three new waypoints on the present leg, back on the route behind it */
  function dolas() {
    const F = FLT, H0 = F.hucre, c = H0.c, a = pointAt(Math.min(F.dtg - 5, c.g + 20)), m = pointAt(c.g), b = pointAt(c.g - 20), u = dirv(m.crs + 90 * H0.yan), w = c.r / NM + 7, i0 = a.i, old = F.wps[i0], ga = Math.min(F.dtg - 5, c.g + 20), msa = Math.ceil((terrFt(m.x + u[0] * w * NM, m.z + u[1] * w * NM, m.crs, 5) + 1000) / 100) * 100;
    const mk = (n, x, z) => ({ n, x, z, alt: old && old.k === 'yol' ? old.alt : F.crzFt, spd: 0, k: 'yol', msa }), nn = WPN.filter(n => !F.wps.some(q => q.n === n)), yeni = [mk(nn[3], a.x, a.z), mk(nn[17], m.x + u[0] * w * NM, m.z + u[1] * w * NM), mk(nn[31], b.x, b.z)]; for (const q of yeni) q.alt = F.crzFt;
    const keep = F.wps.slice(0, i0).concat(yeni, F.wps.slice(b.i)), once = pathLen(); F.wps = keep; F.plan.dist += pathLen() - once; if (S.ap.wp > i0) S.ap.wp = i0; if (S.apx) { S.apx.dto = S.ap.wp; S.apx.dtoP = [S.x, S.z]; } H0.sec = 'dolan'; void ga; track(); log('Fırtınanın çevresinden dolaşılıyor'); note('Yeni rota hazır: fırtınanın yanından geçiyoruz.', 'iyi'); BUS.emit('rota', F);
  }
  const pathLen = () => { const p = pathPts(); let s = 0; for (let i = 1; i < p.length; i++) s += dnm(p[i - 1], p[i]); return s; };
  function hucreTick(dt) {
    const F = FLT, q = F.hucre; if (!q || q.bitti) return; q.t += dt; const d = dnm([S.x, S.z], [q.c.x, q.c.z]);
    if (d < q.c.r / NM + 1 && !q.ic) { q.ic = 1; if (q.sec !== 'dolan') { F.turbArea = { g: .75, d: 95, t: 0 }; F.sat = Math.max(0, F.sat - 5); F.konf.skor = Math.max(0, F.konf.skor - 4); log('Fırtına hücresinden geçildi', 'uyari'); note(S.belts ? 'Fırtınanın içindeyiz: kolu küçük hareketlerle tut.' : 'Fırtınanın içindeyiz: kemer ışığını yak!', 'uyari'); BUS.emit('lightning', { d: 1500 }); } }
    if (q.sec === 'dolan' && !q.ic && F.dtg < q.c.g - 12) { q.bitti = 1; F.sat = Math.min(100, F.sat + 2); note('Fırtınayı geride bıraktık. Yolcular hiç fark etmedi.', 'iyi'); } if (F.dtg < q.c.g - 25) q.bitti = 1;
  }
  /** a holding pattern: one box of about 24 NM on the descent, where the aircraft is slow enough to stay on it. → true when it fits */
  function beklet(neden = 'trafik', tur = 1) {
    const F = FLT; if (S.gnd || F.tut || F.acil || F.divert) return false; const uz = F.dtg > 72 && !prop(F.type), rr = uz ? 0 : (S.gs * KT) ** 2 / 4.57 / NM * 1.2, R_ = Math.max(rr, prop(F.type) ? 3.4 : cls(F.type) === 'd' ? 4.8 : 6), U = Math.max(rr, prop(F.type) ? 4 : 6), iaf = F.wps.findIndex(w => w.k === 'iaf'); let P = null, g = 0;
    for (let d = uz ? F.dtg - 62 : 9, i = 0; i < 13 && !P; d += 2, i++) { g = F.dtg - d; if (g < 26) break; const p = pointAt(g), h = Math.min(S.alt, profAlt(g)); if (p.i > iaf && iaf >= 0) break; for (const s of [1, -1]) { const u = dirv(p.crs), v = dirv(p.crs + 90 * s); let ok = 1; for (let a = 0; a <= 1 && ok; a += .25) for (let b = -.2; b <= 1.2 && ok; b += .35) { const x = p.x - u[0] * U * a * NM + v[0] * R_ * b * NM, z = p.z - u[1] * U * a * NM + v[1] * R_ * b * NM; if (h - terrFt(x, z, p.crs, 1.5) < 1300) ok = 0; } if (ok) { P = p; P.s = s; P.h = h; break; } } }
    if (!P) return false; const alt = Math.max(F.plan.A.hIf, Math.round(P.h / 1000) * 1000), u = dirv(P.crs), v = dirv(P.crs + 90 * P.s), q = (n, a, b) => ({ n, x: P.x - u[0] * U * a * NM + v[0] * R_ * b * NM, z: P.z - u[1] * U * a * NM + v[1] * R_ * b * NM, alt, spd: HIZ[cls(F.type)].iaf + 5, k: 'yol', msa: Math.min(alt, Math.ceil((alt - 1000) / 100) * 100) }), n = pick(WPN.filter(k => !F.wps.some(w => w.n === k))), L = [q(n, 0, 0)];
    for (let i = 0; i < tur; i++) L.push(q(n + '1', 0, 1), q(n + '2', 1, 1), q(n + '3', 1, 0), q(n, 0, 0)); const once = pathLen(); F.wps.splice(P.i, 0, ...L); const ek = pathLen() - once; F.plan.dist += ek; F.tut = { n, alt, g1: g, g0: g + ek, neden, tur }; for (let i = P.i + L.length; i < F.wps.length; i++) if (F.wps[i].alt > alt) F.wps[i].alt = alt; if (S.ap.wp >= P.i) S.ap.wp = P.i; if (S.apx) S.apx.desc = 0; F.gecikme = (F.gecikme || 0) + Math.round(ek / 4.2);
    if (S.ap.selAlt < alt) S.ap.selAlt = Math.max(alt, 1000); track(); log(`Bekleme: ${n} üzerinde ${tur} tur`); BUS.emit('event', { k: 'bekle', n, alt, tur, neden }); BUS.emit('rota', F); return true;
  }
  /** landing runway changed on the way: another direction or a parallel runway, new path from here */
  function pistDegis(id) {
    const F = FLT, a = APTS[F.to], l = runways(a, F.type, F.wx1 || WX, true).flatMap(e => [e.r, ...a.rwys.filter(r => r.id !== e.r.id && Math.abs(wrap180(r.hdg - e.r.hdg)) < 12)].map(r => ({ r, c: e.c }))).filter(e => e.r.id !== F.rwyTo && e.r.len > NEEDLD[F.type] && e.c < 120), r = id ? GEO.rwy(a, id) : l.length ? l[0].r : null; if (!r) return false;
    const eski = F.rwyTo; F.rwyTo = r.id; replan(false, { ends: [{ r, c: 0 }] }); if (F.rwyTo === eski) return false; BUS.emit('rota', F); log(`Pist değişti: ${F.rwyTo}`); note(`Kule pisti değiştirdi: artık ${F.rwyTo} pistine iniyoruz. Rota hazır.`, 'uyari'); BUS.emit('event', { k: 'pistdegis', rwy: F.rwyTo }); return true;
  }

  // =============================================================== flying school, sightseeing, display flying
  // A job is a list of steps in FLT.gorev = { id, ad, i, adim:[…], sonuc:[{ad, puan, txt}], don (1 = on the way home) }. Every step says what to do now, watches the aircraft and gives points.
  // step: { ad, giris (said once), sure (s, then it goes on anyway), gecis (no points), basla(st), bak(st, dt) → done, ipucu(st) → hint, puan(st) 0..100, son(st, points) → comment }
  /** height of the nose above the horizon as a sine (−1..1) and of the top of the aircraft (negative = upside down) */
  const burunY = () => { const q = S.q; return -2 * (q.y * q.z - q.w * q.x); }, ustY = () => { const q = S.q; return 1 - 2 * (q.x * q.x + q.z * q.z); };
  const kim = () => FLT.type === 'f16' ? 'Gösteri merkezi' : FLT.gorev && FLT.gorev.k === 'gezi' ? 'Rehber' : 'Öğretmen', soyle = txt => BUS.emit('radio', { who: kim(), txt });
  const gazH = (v, t, lo = .06) => Math.abs(S.ctl.thr[0] - v) > lo ? H(t, 'thr', 'bilgi', 'Ayarla', () => { S.ap.athr = 0; S.ctl.thr.fill(v); }) : null;
  const Hp = (t, el = 'pitch', k = 'bilgi') => H(t, el, k), derece = v => `${Math.max(5, Math.round(v / 5) * 5)} derece`;
  /** keep the height h (ft) and the wings level */
  function duzH(h, tol = 150) {
    const d = S.alt - h, v = vsP(); if (Math.abs(S.rol) > 9) return Hp(`Kanatlar eğik: kolu hafifçe ${S.rol > 0 ? 'sola' : 'sağa'} yatır.`, 'roll'); if (d > tol && v > -250) return Hp('Biraz yükseldin: burnu azıcık indir.'); if (d < -tol && v < 250) return Hp('Biraz alçaldın: burnu azıcık kaldır.');
    if (Math.abs(d) <= tol && Math.abs(v) > (S.type === 'f16' ? 1500 : 450)) return Hp(v > 0 ? 'Yükseliyorsun: burnu azıcık indir.' : 'Alçalıyorsun: burnu azıcık kaldır.'); return null;
  }
  const yakinlik = (v, iyi, kotu) => clamp(100 - (Math.abs(v) - iyi) / (kotu - iyi) * 60, 20, 100);
  const DERS = [
    { ad: 'Uçak kendi uçar', giris: 'Merhaba, ben öğretmenin. Kolu bırak ve pencereden bak: uçak kendi kendine düz uçar.', sure: 40, basla(st) { st.dok = 0; }, bak(st, dt) { const e = Math.abs(S.ctl.ail) + Math.abs(S.ctl.ele); if (e > .05) st.dok += dt; else st.n += dt; return st.n > 8; }, ipucu: st => gazH(.68, 'Gazı üçte ikiye getir: düz uçuş gücü.', .12) || Hp('Hiçbir şey yapma, uçağın düz uçuşunu izle.', ''), puan: st => 100 - st.dok * 8, son: () => 'Uçak dengede durmayı sever, onunla kavga etme.' },
    { ad: 'Düz uçuş', giris: 'Şimdi kol sende. Ufuk çizgisini camın aynı yerinde tut: kanatlar düz, yükseklik aynı.', sure: 100, bak(st, dt) { if (Math.abs(S.rol) < 9 && Math.abs(S.alt - st.h) < 200) st.n += dt; return st.n > 20; }, ipucu: st => duzH(st.h) || Hp(`Güzel, böyle tut. ${Math.max(1, Math.ceil(20 - st.n))} saniye daha.`, ''), puan: st => 40 + 60 * st.n / Math.max(st.t, 20) * 1.15, son: () => 'Küçük düzeltmeler yeter.' },
    donus('Sağa dönüş', 1, 90, 'Sağa dönelim. Kanadı yirmi derece eğ ve öyle tut; uçak kendisi döner.'), donus('Sola dönüş', -1, 90, 'Şimdi aynısını sola. Dönüşte burun biraz düşer, kolu hafifçe kendine çek.'),
    { ad: 'Tırmanış', giris: 'Tırmanmak için önce gaz, sonra burun. Beş yüz feet yükseleceğiz.', sure: 150, basla(st) { st.lo = 999; }, bak(st) { st.lo = Math.min(st.lo, S.ias); return S.alt > st.h + 480; }, ipucu: st => gazH(1, 'Gazı en ileri it.') || (Math.abs(S.rol) > 12 ? Hp('Kanatları düzelt.', 'roll') : S.ias < 68 ? Hp('Hız azalıyor: burnu biraz indir.', 'pitch', 'uyari') : S.vs < 350 && S.ias > 74 ? Hp('Burnu biraz kaldır.') : Hp(`Çok iyi, tırmanıyoruz. ${Math.max(0, Math.round((st.h + 480 - S.alt) / 50) * 50)} feet kaldı.`, '')), puan: st => st.lo > 66 ? 100 : 100 - (66 - st.lo) * 5, son: st => st.lo > 66 ? 'Hızın hiç düşmedi.' : 'Tırmanırken hıza da bak: 70 altına inme.' },
    { ad: 'Alçalış', giris: 'Alçalırken önce gazı kıs. Hız artmadan yavaş yavaş inelim.', sure: 160, basla(st) { st.hi = 0; }, bak(st) { st.hi = Math.max(st.hi, S.ias); return S.alt < st.h - 420; }, ipucu: st => gazH(.4, 'Gazı yarının altına kıs.') || (Math.abs(S.rol) > 12 ? Hp('Kanatları düzelt.', 'roll') : S.ias > 118 ? Hp('Hız artıyor: burnu biraz kaldır.', 'pitch') : S.vs > -250 ? Hp('Burnu biraz indir.') : S.vs < -1100 ? Hp('Hızlı alçalıyorsun: burnu biraz kaldır.') : Hp(`Böyle devam. ${Math.max(0, Math.round((S.alt - st.h + 420) / 50) * 50)} feet kaldı.`, '')), puan: st => st.hi < 122 ? 100 : 100 - (st.hi - 122) * 3, son: () => 'İnişe böyle yavaşça gidilir.' },
    { ad: 'Flap ve yavaş uçuş', giris: 'Flaplar kanadı büyütür, uçak yavaş uçabilir. İniş için gerekli.', sure: 110, bak(st, dt) { if (S.ctl.flap > 0 && S.ias < 90 && S.ias > 58 && Math.abs(S.rol) < 14) st.n += dt; return st.n > 12; }, ipucu: st => S.ias > 102 ? gazH(.3, 'Gazı kıs, uçak yavaşlasın.') || (vsP() < (st.dal ? -150 : -450) ? (st.dal = 1, Hp('Burun aşağıda, yavaşlayamıyoruz: burnu ufka kaldır.')) : (st.dal = 0, Hp('Yavaşlıyoruz: burnu ufukta tut.'))) : S.ctl.flap < 1 ? H('Hız uygun: flapı bir kademe aç.', 'flap', 'bilgi', 'Flap 10', () => { S.ctl.flap = 1; }) : S.ias < 62 ? Hp('Çok yavaşladın: burnu biraz indir, gazı aç.', 'pitch', 'uyari') : gazH(.62, 'Gazı biraz aç, hızı 75 dolayında tut.', .14) || (S.ias > 90 ? Hp('Hızlısın: burnu azıcık kaldır.') : duzH(st.h, 300) || Hp('Harika, yavaş ve dengeli uçuyorsun.', '')), puan: st => 100 - Math.max(0, st.t - 45) * .8, son: () => { S.ctl.flap = 0; return 'Flaplar şimdilik kapalı; inişte yeniden açacağız.'; } }
  ];
  function donus(ad, yon, aci, giris) { return { ad, giris, sure: 100, basla(st) { st.g = 0; st.hd = S.hdg; }, bak(st, dt) { const d = wrap180(S.hdg - st.hd) * yon; st.hd = S.hdg; st.a += d; if (S.rol * yon > 8 && S.rol * yon < 38) st.g += dt; return st.a >= aci - 4; }, ipucu(st) { const r = S.rol * yon, y = yon > 0 ? 'sağa' : 'sola'; if (r < (st.ok ? 7 : 16)) { st.ok = 0; return Hp(`Kolu hafifçe ${y} yatır.`, 'roll'); } st.ok = 1; if (r > 36) return Hp('Fazla yattın: kanatları biraz düzelt.', 'roll'); if (S.alt < st.h - 180 && S.vs < 200) return Hp('Burun düştü: kolu azıcık kendine çek.'); if (S.alt > st.h + 220 && S.vs > -200) return Hp('Yükseliyorsun: burnu azıcık indir.'); return Hp(st.a > aci - 25 ? 'Az kaldı, kanatları düzeltmeye hazırlan.' : `Güzel, böyle dön. ${derece(aci - st.a)} kaldı.`, 'roll'); }, puan: st => 35 + 65 * Math.min(1, st.g / Math.max(1, st.t - 3)) - Math.max(0, Math.abs(S.alt - st.h) - 250) / 10, son: (st, p) => Math.abs(S.alt - st.h) >= 200 ? 'Dönerken yüksekliğe de göz at.' : p < 85 ? 'Dönüş boyunca kanadı aynı yatıklıkta tut.' : 'Yüksekliğini de korudun.' }; }

  // ---- the display programme of the jet
  /** back into the display area: a turn to the airport when the jet has gone too far */
  function sahaH(st, nm = 12) {
    const a = APTS[FLT.to], d = dnm([S.x, S.z], [a.x, a.z]), e = wrap180(GEO.brg(S.x, S.z, a.x, a.z) - S.trk); if (d > nm || st.uzak && Math.abs(e) > 12 && d > 3) st.uzak = 1; else st.uzak = 0; if (!st.uzak) return null;
    if (st.don ? Math.abs(e) > 10 : Math.abs(e) > 28) { st.don = 1; if (S.ra < 7000 && (st.dd ? burunY() < .02 : burunY() < -.2 || S.vs < -2500 && S.ra < 5000)) { st.dd = 1; return Hp(Math.abs(S.rol) > 50 ? 'Burun düşüyor: yatışı azalt ve kolu çek.' : 'Burun düşüyor: kolu kendine çek.'); } st.dd = 0; return S.rol * e > 0 && Math.abs(S.rol) > 25 ? Math.abs(S.rol) > 78 ? Hp('Biraz fazla yattın: hafifçe düzelt.', 'roll') : Hp('Meydana dönüyoruz: kolu hafifçe çek, böyle dön.', 'roll') : Hp(`Seyirciden uzaklaştın: ${e > 0 ? 'sağa' : 'sola'} yat, meydana dön.`, 'roll'); }
    st.don = 0; if (Math.abs(S.rol) > 12) return Hp('Meydan karşıda: kanatları düzelt.', 'roll'); return d > nm + 5 ? (S.ias < 300 && gazH(.8, 'Yavaşladık: gazı aç.')) || ufukH(st) || Hp(`Meydana dönüyoruz: ${Math.round(d)} mil.`, '') : null;
  }
  /** first of all: ground, speed, height */
  function guvenH(st) {
    const b = burunY(), yer = APTS[FLT.to].el / FT, h = S.alt - yer; if (S.vs < -1500 && S.ra < 900 - S.vs / 60 * 7) return Math.abs(S.rol) > 50 ? Hp('Yer yaklaşıyor: önce kanatları düzelt!', 'roll', 'acil') : Hp('Yer yaklaşıyor: kolu kendine çek!', 'pitch', 'acil');
    if (S.ias > (st.hiz ? 400 : 480)) { st.hiz = 1; const g = gazH(.05, 'Fazla hızlı: gazı kapat.'); if (g) return g; } else st.hiz = 0;
    if (h > (st.ust ? 8000 : 13000)) { st.ust = 1; const g = S.ias > 330 ? gazH(.05, 'Yeter yükseklik: gazı kapat.') : null; if (g) return g; if (ustY() < .2) return Hp('Uçak ters: kanatları düzelt.', 'roll', 'uyari'); if (Math.abs(S.rol) > 25) return Hp('Kanatları düzelt.', 'roll'); if (st.dal ? b > -.1 : b > -.17) { st.dal = b < -.17 ? 1 : 0; return Hp('Çok yükseldik: burnu ufkun biraz altına indir.'); } st.dal = 1; return b < -.32 ? Hp('Dalış çok dik: burnu biraz kaldır.') : Hp(`Böyle alçal: ${nfmt(Math.round(S.alt / 1000) * 1000)} feet.`, ''); } st.ust = 0; return null;
  }
  /** nose back to the horizon, with a margin so that the words do not change every second */
  function ufukH(st, tol = .2) { const b = burunY(); if (Math.abs(b) > (st.uf ? .06 : tol)) { st.uf = 1; return Hp(b > 0 ? 'Burnu ufka indir: kolu ileri it.' : 'Burnu ufka kaldır: kolu kendine çek.'); } st.uf = 0; return null; }
  /** everything a figure needs: safe, near the crowd, wings level, high and fast. → hint that leads there, or null; from then on the player has ten seconds to begin */
  function hazirH(ias, ra, st, max = 460) {
    const g0 = guvenH(st); if (g0) { st.go = 0; return g0; } if (st.go && S.t - st.go < 14) return null; st.go = 0; const w = sahaH(st); if (w) return w; const b = burunY(); if (ustY() < .2) return Hp('Uçak ters: kanatları düzelt.', 'roll', 'uyari');
    if (Math.abs(S.rol) > (st.kn ? 5 : 14)) { st.kn = 1; return Hp('Önce kanatları düzelt.', 'roll'); } st.kn = 0; const g = S.ias < ias + 10 ? gazH(1, 'Gaz kolunu sonuna kadar it: art yakıcı yansın.') : S.ias > max ? gazH(.05, 'Fazla hızlı: gazı kapat.') || Hp(`Yavaşlıyoruz: ${Math.round(S.ias)} knot, ${max} altına in.`, '') : null; if (g) return g; if (S.ra < (st.tir ? ra + 400 : ra)) { st.tir = 1; return b < .12 ? Hp(`Önce ${nfmt(ra)} feet üstüne çık: burnu kaldır.`) : b > .5 ? Hp('Çok dik: burnu biraz indir.') : Hp('Güzel, tırmanıyoruz.', ''); } st.tir = 0;
    if (S.ias < ias) return b > .1 ? Hp(`Hızlanalım: burnu ufka indir. Hız ${Math.round(S.ias)}, ${ias} gerek.`) : ufukH(st) || Hp(`Hızlanıyoruz: ${Math.round(S.ias)} / ${ias} knot.`, ''); const u = ufukH(st, .16); if (u) return u; st.go = S.t; return null;
  }
  const duzel = { ad: 'Toparlan', gecis: 1, sure: 80, bak(st, dt) { st.n = Math.abs(burunY()) < .22 && ustY() > .9 && S.ias > 230 && !st.ust ? st.n + dt : 0; return st.n > 1.5; }, ipucu(st) { if (ustY() < -.1) return Hp('Uçak ters duruyor: kolu yana yatır, kanatları düzelt.', 'roll'); const h = (burunY() > .5 && gazH(.4, 'Gazı kıs, yeterince yükseldik.')) || guvenH(st) || ufukH(st); if (h) return h; if (Math.abs(S.rol) > 14) return Hp('Kanatları düzelt.', 'roll'); return S.ias < 330 && gazH(.95, 'Gazı aç, hız toplayalım.') || Hp(`Güzel. Hız topluyoruz: ${Math.round(S.ias)} knot.`, ''); } };
  const GOSTERI = [
    { ad: 'Alçak geçiş', giris: 'Seyirciler hazır! Pistin üstünden 500 feette, kanatlar düz geç.', sure: 170, basla(st) { st.b = null; }, bak(st) { const r = GEO.rwy(APTS[FLT.to], FLT.rwyTo), u = dirv(r.hdg), q = onRwy(r), m = q.s - r.len / 2; if (Math.abs(m) < 500 && Math.abs(q.o) < 1200) { const p = Math.min(yakinlik(S.ra - 520, 170, 1100), yakinlik(q.o, 60, 700), yakinlik(S.rol, 6, 45)); if (!st.b || p > st.b.p) st.b = { p, ra: S.ra, kt: S.ias, u }; } return m > 550 && m < 9000 && !!st.b || m > 2600; }, ipucu(st) { const r = GEO.rwy(APTS[FLT.to], FLT.rwyTo), u = dirv(r.hdg), q = onRwy(r), kalan = r.len / 2 - q.s, hx = r.x + u[0] * r.len / 2, hz = r.z + u[1] * r.len / 2; if (kalan < 300) return Hp('Harika geçiyorsun! Böyle tut.', '');
      const e = wrap180(r.hdg + clamp(-q.o / Math.max(500, kalan) * R2D * 1.6, -35, 35) - S.trk); void hx; void hz; if (S.ra < 260) return Hp('Çok alçaksın: burnu hafifçe kaldır.', 'pitch', 'uyari'); if (Math.abs(e) > 5) return S.rol * e > 0 && Math.abs(S.rol) > 8 ? Hp('Güzel, dönüyorsun.', 'roll') : Hp(`Pist ${e > 0 ? 'sağda: hafifçe sağa' : 'solda: hafifçe sola'} yat.`, 'roll'); if (Math.abs(S.rol) > 7) return Hp('Kanatları düzelt.', 'roll'); const vw = clamp((520 - S.ra) * 3.2, -3000, 1500), v = vsP(), dv = v - vw; st.y = dv > (st.y > 0 ? 250 : 700) ? 1 : dv < (st.y < 0 ? -250 : -750) ? -1 : 0; if (st.y > 0) return Hp(S.ra > 700 ? 'Burnu hafifçe indir: 500 feete iniyoruz.' : 'Burnu azıcık indir.'); if (st.y < 0) return Hp('Burnu hafifçe kaldır.'); if (S.ias < 300) return gazH(.75, 'Hızlan: gazı aç.') || Hp('Hızlanıyoruz.', ''); if (S.ias > 480) return gazH(.4, 'Fazla hızlı: gazı kıs.') || Hp('Yavaşlıyoruz.', ''); return Hp(`Tam yolundasın. Seyirciye ${nfmt(kalan / 1000, 1)} km.`, ''); }, puan: st => st.b ? st.b.p : 20, son: st => st.b ? `${Math.round(st.b.ra / 10) * 10} feette, ${Math.round(st.b.kt)} knot ile geçtin.` : 'Pistin üstünü tutturamadın.' },
    { ad: 'Dikey tırmanış', giris: 'Şimdi göğe! Tam gaz ver ve burnu dimdik yukarı kaldır.', sure: 75, basla(st) { st.m = 0; }, bak(st, dt) { const b = burunY(); st.m = Math.max(st.m, b); if (b > .93) st.n += dt; return st.n > 1 && (S.alt > st.h + 2000 || S.ias < 190 || st.n > 5); }, ipucu: () => gazH(1, 'Gaz kolunu sonuna kadar it: art yakıcı yansın.') || (burunY() < .95 ? Hp('Kolu kendine çek: burun gökyüzüne baksın.') : Hp('Dimdik yukarı! Böyle tut.', '')), puan: st => 55 + clamp((Math.asin(clamp(st.m, 0, 1)) * R2D - 60) * 1.0, 0, 28) + Math.min(17, st.n * 5), son: st => `Burun ${Math.round(Math.asin(clamp(st.m, 0, 1)) * R2D)} derece yukarıdaydı.` }, duzel,
    { ad: 'Tonno', giris: 'Sırada tonno var: uçak kendi ekseninde tam bir tur döner.', sure: 110, basla(st) { st.on = 0; }, bak(st, dt) { if (!st.on) { if (Math.abs(S.wp) > .5 && st.go) { st.on = Math.sign(S.wp); } if (st.on) { st.h = S.alt; st.a = 0; st.s = 0; } return false; } st.a += S.wp * st.on * dt * R2D; st.s += dt; if (st.s > 14) { st.on = st.go = 0; st.dene = (st.dene || 0) + 1; } return st.a > 335; }, ipucu(st) { if (st.on) return st.a < 330 ? Hp(st.a > 170 ? 'Yarısı bitti, bırakma! Kolu yana yatık tut.' : 'Dönüyorsun! Kolu yana yatık tut.', 'roll') : Hp('Kolu bırak.', 'roll'); return hazirH(300, 2500, st) || Hp('Şimdi kolu tamamen sağa yatır ve öyle tut!', 'roll', 'uyari'); }, puan: st => 100 - Math.max(0, Math.abs(S.alt - st.h) - 350) / 18 - Math.max(0, (st.s || 9) - 6) * 6 - (st.dene || 0) * 10, son: st => `${nfmt(st.s, 1)} saniyede döndün, ${Math.round(Math.abs(S.alt - st.h) / 10) * 10} feet oynadın.` }, duzel,
    { ad: 'Takla', giris: 'En güzeli geliyor: takla. Kolu kendine çek ve uçak dikey bir çember çizsin.', sure: 160, basla(st) { st.on = 0; }, bak(st, dt) { if (!st.on) { if (st.go && S.wq > .06 && burunY() > .12 && S.nz > 2 && S.ias > 300 && S.ra > 2300) { st.on = 1; st.a = Math.asin(clamp(burunY(), -1, 1)) * R2D; st.h = S.alt; st.hd = S.hdg; st.v = S.ias; st.g = 0; st.s = 0; } return false; } st.a += S.wq * dt * R2D; st.s += dt; st.v = Math.min(st.v, S.ias); st.g = Math.max(st.g, S.nz); if (st.s > 55) { st.on = st.go = 0; st.dene = (st.dene || 0) + 1; } return st.a > 335 && burunY() > -.25 && ustY() > .5; }, ipucu(st) { if (st.on) return (st.a > 190 && S.ias > 240 ? gazH(.4, 'Tepeyi geçtik: gazı kıs, dalarken hızlanma.', .15) : null) || (st.a < 80 ? Hp('Çekmeye devam et: burun göğe çıkıyor.') : st.a < 170 ? Hp('Tepedeyiz, ters uçuyorsun! Çekmeye devam.') : st.a < 270 ? Hp('Burun yere dönüyor. Çekmeye devam et!') : Hp('Çember bitiyor: ufka kadar çek.')); return hazirH(350, 3000, st, 430) || (S.alt > 6500 ? gazH(1, 'Takla için tam gaz ver.') : gazH(.8, 'Takla için gazı yüzde 80’e ayarla.')) || Hp('Şimdi kolu kendine çek ve bırakma!', 'pitch', 'uyari'); }, puan: st => 100 - Math.max(0, Math.abs(wrap180(S.hdg - st.hd)) - 10) * .8 - Math.min(30, Math.max(0, Math.abs(S.alt - st.h) - 4000) / 250) - (st.dene || 0) * 10, son: st => `En çok ${nfmt(st.g, 1)} g çektin, tepede hızın ${Math.round(st.v)} knot oldu.` }, duzel,
    { ad: 'Sıkı dönüş', giris: 'Son figür: seyircinin önünde sıkı bir tam tur. Vücuduna beş kat ağırlık binecek.', sure: 130, basla(st) { st.g = 0; st.gt = 0; st.on = 0; }, bak(st, dt) { const w = wrap180(S.hdg - (st.hp === undefined ? S.hdg : st.hp)); st.hp = S.hdg; if ((st.go || st.on) && Math.abs(S.rol) > 50 && ustY() > -.1) { if (!st.on) { st.on = 1; st.h = S.alt; } st.a += Math.abs(w); st.g += S.nz * dt; st.gt += dt; } return st.a > 345; }, ipucu(st) { if (!st.on) { const h = hazirH(330, 2500, st); if (h) return h; } const r = Math.abs(S.rol), b = burunY(); if (S.ra < 1300 && b < 0) return Hp('Alçalıyorsun: yatışı azalt ve kolu çek.', 'pitch', 'uyari'); const gz = S.ias < 370 && gazH(.95, 'Gazı aç: sıkı dönüş hızı yer.'); if (gz) return gz; if (S.ias < (st.yv ? 300 : 250)) { st.yv = 1; return gazH(1, 'Hız azaldı: gazı sonuna kadar aç.') || Hp('Hız azaldı: kolu biraz gevşet, hızlanalım.', 'pitch', 'uyari'); } st.yv = 0; if (r < (st.r ? 66 : 56)) { st.r = 1; return Hp('Kolu sağa yatır: uçak 70 derece yatsın.', 'roll'); } st.r = 0; if (r > 84) return Hp('Biraz fazla yattın: hafifçe düzelt.', 'roll'); if (b < -.14) return Hp('Burun düşüyor: daha çok çek.'); if (b > (st.by ? .04 : S.alt > st.h + 700 ? .1 : .18) && r < 80) { st.by = 1; return Hp('Yükseliyoruz: biraz daha yat, burun ufka insin.', 'roll'); } st.by = 0; return S.nz < 4 ? Hp('Şimdi kolu kendine çek: sıkı dön!') : Hp(`Harika, ${nfmt(S.nz, 1)} g! ${derece(345 - st.a)} kaldı.`, ''); }, puan: st => clamp(35 + (st.gt ? st.g / st.gt : 1) * 13, 30, 100) - Math.min(30, Math.max(0, Math.abs(S.alt - st.h) - 1200) / 70), son: st => `Ortalama ${nfmt(st.gt ? st.g / st.gt : 1, 1)} g ile döndün.` }, duzel,
    { ad: 'Selam', giris: 'Program bitti, alkış kopuyor! Kanatlarını sağa sola salla ve seyirciyi selamla.', sure: 45, basla(st) { st.x = 0; }, bak(st) { if (S.rol > 18) st.x |= 1; if (S.rol < -18) st.x |= 2; return st.x === 3; }, ipucu: st => Hp(!(st.x & 1) ? 'Kanat salla: kolu sağa yatır.' : 'Şimdi sola yatır.', 'roll'), puan: () => 100, son: () => 'Seyirci el sallıyor.' }
  ];
  const SES = [
    { ad: 'Yüksek göğe', giris: 'Denizin üstündeyiz, aşağıda kimse yok. Ses duvarı için önce 30.000 feete çıkalım.', sure: 260, bak: st => { st.bitti = S.alt > 29000; return st.bitti; }, ipucu: st => gazH(1, 'Gaz kolunu sonuna kadar it: art yakıcı yansın.') || (Math.abs(S.rol) > 12 ? Hp('Kanatları düzelt.', 'roll') : (st.b = burunY() < (st.b ? .3 : .17)) ? Hp('Burnu kaldır: 20 derece tırman.') : burunY() > .55 ? Hp('Burnu biraz indir.') : Hp(`Roket gibi! ${nfmt(Math.round(S.alt / 500) * 500)} feet.`, '')), puan: st => 100 - Math.max(0, st.t - 130) * .5, son: () => 'Gökyüzü burada koyu mavi.' },
    { ad: 'Ses duvarı', giris: 'Burnu ufka getir ve hızlan. Mach 1, ses hızı demek.', sure: 260, basla(st) { st.m = 0; }, bak(st, dt) { st.m = Math.max(st.m, S.mach); if (S.mach > 1 && !st.gec1) { st.gec1 = 1; note('Mach 1! Ses hızını geçtin. Gürültün artık arkanda kaldı.', 'iyi'); BUS.emit('ses', { mach: S.mach }); } if (S.mach > 1.3) st.n += dt; return st.n > 8; }, ipucu(st) { const b = burunY(); return gazH(1, 'Gaz kolunu sonuna kadar it.') || (Math.abs(S.rol) > 12 ? Hp('Kanatları düzelt.', 'roll') : S.alt > 39000 ? Hp('Yeter yükseklik: burnu biraz indir.') : b > .1 ? Hp('Burnu ufka indir, uçak hızlansın.') : b < -.16 ? Hp('Burnu biraz kaldır.') : S.mach < 1 ? Hp(`Hızlanıyoruz: Mach ${nfmt(S.mach, 2)}.`, '') : S.mach < 1.3 ? Hp(`Ses hızını geçtin! Mach ${nfmt(S.mach, 2)}, 1,30’a çık.`, '') : Hp(`Mach ${nfmt(S.mach, 2)}! Biraz böyle kal.`, '')); }, puan: st => st.m < 1 ? st.m * 40 : 60 + clamp((st.m - 1) / .32, 0, 1) * 40, son: st => `En yüksek hızın Mach ${nfmt(st.m, 2)}.` },
    { ad: 'Eve dönüş', giris: 'Muhteşem! Gazı kıs, ses hızının altına in ve kıyıya dön.', sure: 260, bak() { const a = APTS[FLT.to]; return S.mach < .96 && Math.abs(wrap180(GEO.brg(S.x, S.z, a.x, a.z) - S.trk)) < 20; }, ipucu() { const a = APTS[FLT.to], e = wrap180(GEO.brg(S.x, S.z, a.x, a.z) - S.trk), g = S.mach > .94 ? gazH(.3, 'Gazı kıs, yavaşlayalım.') : gazH(.7, 'Gazı biraz aç.', .25); if (g) return g; if (burunY() < -.2) return Hp('Burnu ufka kaldır.'); if (Math.abs(e) > 14) return Math.abs(S.rol) > 60 ? Hp('Fazla yattın, biraz düzelt.', 'roll') : S.rol * e > 0 && Math.abs(S.rol) > 28 ? Hp('Güzel, böyle dön.', 'roll') : Hp(`Kıyı ${e > 0 ? 'sağda: sağa' : 'solda: sola'} yat.`, 'roll'); return Hp('Kanatları düzelt.', 'roll'); }, puan: st => 100 - Math.max(0, st.t - 110) * .5, son: () => 'Şimdi sakin bir iniş.' }
  ];
  // sightseeing: points [latitude, longitude, height in feet above the sea, name, sentence of the guide]
  const GEZI = {
    kapadokya: { ad: 'Kapadokya turu', apt: 'LTAZ', tod: 8.5, doy: 128, txt: 'Peribacaları, kaleler ve kayaya oyulmuş evler. Üç misafirin camdan ayrılmayacak.', pts: [[38.722, 34.79, 4700, 'Kızılırmak', 'Altımızda Kızılırmak: Türkiye’nin en uzun nehri.'], [38.645, 34.832, 5100, 'Göreme', 'Göreme vadisi! Peribacalarını yağmur ve rüzgâr oydu.'], [38.627, 34.805, 5300, 'Uçhisar', 'Önümüzde Uçhisar Kalesi: kayanın içi oda oda oyulmuş.']] },
    bodrum: { ad: 'Bodrum kıyı turu', apt: 'LTFE', tod: 17, doy: 175, txt: 'Koylar, yelkenliler ve kale. Kıyı boyunca alçaktan bir akşamüstü uçuşu.', pts: [[37.10, 27.52, 1900, 'Torba koyu', 'Torba koyu: deniz bu kadar mavi olur mu?'], [37.031, 27.43, 1800, 'Bodrum Kalesi', 'Bodrum Kalesi, iki koyun tam ortasında duruyor.'], [37.02, 27.34, 1900, 'Bitez', 'Bitez koyu: rüzgâr sörfçülerinin yeri.']] },
    bogaz: { ad: 'Boğaz turu', apt: 'LTFM', tod: 19.7, doy: 160, txt: 'Gün batarken iki kıta arasında: köprüler, kuleler, vapurlar.', pts: [[41.20, 29.10, 2300, 'Karadeniz ağzı', 'Burası Boğaz’ın Karadeniz kapısı.'], [41.091, 29.061, 2300, 'İkinci köprü', 'Önümüzde ikinci köprü: bir yanı Avrupa, bir yanı Asya.'], [41.035, 29.02, 2300, 'Kız Kulesi', 'Karşıda Kız Kulesi ve tarihi yarımada. Gün batımı tam zamanında!']] },
    balon: { ad: 'Şafakta balonlar', apt: 'LTAZ', tod: 6.1, doy: 128, txt: 'Güneş doğarken yüzlerce balon havalanır. Onları yandan izle, yaklaşma.', pts: [[38.680, 34.770, 5400, 'Balon vadisi', 'Bak, önümüzde solda balonlar! Yanlarından geçiyoruz, 150 metreden fazla yaklaşma.'], [38.619, 34.808, 5400, 'Göreme', 'Solda Göreme: peribacalarının üstünde renk renk balonlar. Bu an unutulmaz.']] }
  };
  /** the jobs that are not airline flights: k 'ders'|'gezi'|'gosteri'|'ses' */
  const ISLER = {
    ders: { k: 'ders', ad: 'İlk uçuş dersi', type: 'c172', apt: 'LTBS', ucret: 9000, xp: 60, txt: 'Küçük Cessna’da öğretmeninle ilk ders: düz uçuş, dönüş, tırmanış, alçalış ve iniş.', adim: DERS },
    tur1: { k: 'ders', ad: 'Meydan turu', type: 'c172', apt: 'LTBS', ucret: 11000, xp: 50, txt: 'Kendin kalk, meydanın çevresinde bir tur at ve kendin in. Öğretmen yanında.', adim: [] },
    gosteri: { k: 'gosteri', ad: 'Hava gösterisi', type: 'f16', apt: 'LTAI', ucret: 260000, xp: 130, rutbe: 2, txt: 'Binlerce seyirci sahilde. Alçak geçiş, dikey tırmanış, tonno, takla ve sıkı dönüş.', adim: GOSTERI },
    ses: { k: 'ses', ad: 'Ses duvarı', type: 'f16', apt: 'LTAI', ucret: 180000, xp: 90, rutbe: 1, txt: 'Akdeniz’in üstünde 30.000 feete çık ve sesten hızlı uç.', adim: SES }
  };
  for (const k in GEZI) ISLER[k] = { k: 'gezi', ad: GEZI[k].ad, type: 'c172', apt: GEZI[k].apt, ucret: k === 'bogaz' ? 24000 : 18000, xp: 45, txt: GEZI[k].txt, adim: null };
  /** path from the present position over the given points [x, z, alt (ft), name] and on to a landing at FLT.to */
  function rotaKur(pts, crz) {
    const F = FLT, z = zz(), S0 = [S.x, S.z], L = pts[pts.length - 1], b = pts.length > 1 ? pts[pts.length - 2] : S0, alt0 = S.alt, a = APTS[F.to], ends = runways(a, F.type, F.wx1 || WX, true), ro = { type: F.type, to: F.to, ends, air: true, crz: 0, start: [{ x: L[0], z: L[1], crs: trk([b[0], b[1]], [L[0], L[1]]), alt: L[2], d0: [2 * z, 5 * z, 9 * z], c: 0, r: null }] }, p = route(ro) || plainRoute(ro), W = pts.map((q, i) => ({ n: q[3], x: q[0], z: q[1], alt: q[2], spd: 0, k: 'yol', msa: q[2] - 500, gez: i + 1 }));
    F.wps = [...W, ...p.wps]; F.rwyTo = p.rwy.id; F.crzFt = Math.ceil(Math.max(crz || 0, ...pts.map(q => q[2])) / 100) * 100; F.plan = { A: p.A, a0: alt0, s0: S0, dist: 0, mar: p.mar, duz: !!p.duz }; F.plan.dist = F.distNm = pathLen(); F.distNm = Math.round(F.distNm); F.todNm = descDist(p.A, F.crzFt); F.seg = 1; F.dtg = F.plan.dist; S.ap.wp = 0; S.ap.selAlt = Math.round(pts[0][2] / 100) * 100; if (S.apx) { S.apx.dto = 0; S.apx.dtoP = S0; S.apx.desc = 0; S.apx.g = null; } track();
  }
  /** starts a job: id of ISLER; o: {assist, type, kariyer, ofr, apt} */
  function isBasla(id, o = {}) {
    const J = ISLER[id], G = GEZI[id], apt = APTS[o.apt] ? o.apt : APTS[J.apt] ? J.apt : homeApt(), a = APTS[apt], jet = J.type === 'f16', type = AC[o.type] && !jet && AC[o.type].sinif !== 'gosteri' && J.k === 'gezi' ? o.type : J.type, tod = G ? G.tod : jet ? 15 : 10, doy = G ? G.doy : 150;
    const w = makeWx(apt, 'acik', tod, doy, rng(3)); w.wind = 4; w.gust = 0; w.turb = .03; w.cells = false; const f = offer({ from: apt, to: apt, type, dep: tod, doy, rnd: rng(9), wx0: 'acik', wx1: 'acik' }); f.wx0 = clone(w); f.wx1 = clone(w);
    const F = begin(plan(f, { assist: o.assist, kariyer: false })); evPlan = []; F.mode = 'serbest'; F.board = 1; F.kariyer = !!o.kariyer; F.ofr = o.ofr; F.sat = 80; F.no = J.k === 'ders' ? 'Ders 1' : J.k === 'gezi' ? 'Gezi' : 'Gösteri'; F.is = id; F.nPax = J.k === 'gezi' ? 3 : 0; F.pax = J.k === 'gezi' ? makePax(type, 3, { n: 0, yas: [20, 60], id: '' }, rng(5)) : []; F.dep = tod - .1; F.arr = tod + .8; applyWx(F.wx0, tod, doy);
    if (jet && F.assist === 'yardim') { F.assist0 = 'yardim'; F.assist = 'normal'; }   // the computer of the easy level would not let the jet loop
    const yrd = typeof PILOT !== 'undefined' && PILOT && PILOT.help; F.gorev = { yrd: yrd && J.adim && J.adim.length ? yrd.config : null, id, k: J.k, ad: J.ad, i: 0, adim: J.adim || [], sonuc: [], don: J.adim && J.adim.length ? 0 : 1, st: null, ucret: J.ucret, xp: J.xp };
    const el = a.el / FT, r = longest(a), u = dirv(r.hdg); let yer = 'tirmanis';
    const hava = (x, z, alt, crs, kt, ph) => { S.fuel = Math.min(AC[type].fuelMax * .9, S.ac.mlw - S.zfw + S.ac.fuelMax * .3); S.mass = S.zfw + S.fuel; putAir(x, z, Math.max(alt, GEO.h(x, z) / FT + 900), crs, kt, 0, S.ac.gearFix ? 1 : 0, 0); S.ctl.thr.fill(jet ? .6 : .68); S.eng.forEach(e => { e.n1 = Math.max(e.n1, 60); }); S.ap.on = S.ap.athr = 0; F.liftT = .1; track(); setPh(ph || 'seyir'); };
    if (id === 'tur1') { onRunway(); turKur(F.rwy); yer = 'kalkis'; S.fuel = F.fuel0 - F.fuelPlan.taksi; S.mass = S.zfw + S.fuel; }
    else if (id === 'ders') { const m = a.icao === 'LTBS' ? [a.x, a.z, 200] : [a.x, a.z, r.hdg]; const v = dirv(m[2]); let q = null; for (const c of [m[2], m[2] + 40, m[2] - 40, m[2] + 90, m[2] - 90, m[2] + 180]) { const t = dirv(c), x = a.x + t[0] * 3 * NM, z = a.z + t[1] * 3 * NM; let ok = 1; for (let i = -1; i <= 6; i++) if (terrFt(x + t[0] * i * NM, z + t[1] * i * NM, c, 2) > el + 1000) ok = 0; if (ok) { q = [x, z, c]; break; } } q = q || [a.x + v[0] * 3 * NM, a.z + v[1] * 3 * NM, m[2]]; hava(q[0], q[1], el + 2500, q[2], 100); }
    else if (G) { const p = G.pts.map(q => [...GEO.xz(q[0], q[1]), q[2], q[3]]), d = dnm([a.x, a.z], p[0]), h = id === 'balon' ? Math.min(6, d * .6) : Math.min(5, d * .6), c = trk(p[0], [a.x, a.z]), t = dirv(c); hava(p[0][0] + t[0] * h * NM, p[0][1] + t[1] * h * NM, p[0][2], wrap360(c + 180), type === 'c172' ? 100 : Math.min(200, cleanSpd())); rotaKur(p, 0); F.gorev.don = 1; F.gezi = { pts: G.pts, p, i: 0, gor: 0, min: 1e9, bal: 0, say: 0 }; if (id === 'balon' && trf()) safe(() => TRAFIK.olay('gezi')); }
    else if (id === 'ses') { const [x, z] = GEO.xz(36.2, 29.75); hava(x, z, 15000, 98, 330); S.ctl.thr.fill(.7); }
    else { F.rwyTo = r.id; const g = 7; hava(r.x - u[0] * g * NM, r.z - u[1] * g * NM, el + 1800, r.hdg, 380); }
    if (S.gorevUst === undefined) S.gorevUst = 0; jumped('gorev'); S.ap.on = 0; if (F.gorev.yrd !== null) PILOT.help.config = false; F.fuel0 = S.fuel; F.scTxt = J.txt; F.scAd = J.ad; log(J.ad); BUS.emit('newflight', F); BUS.emit('placed', { yer }); if (F.gorev.don && J.k === 'ders') soyle('Bu turda uçak senin. Ben yanındayım, acele etme.'); if (G) soyle(`Hoş geldiniz! ${J.ad} başlıyor.`); return F;
  }
  /** the figures or exercises are finished: route home and landing */
  function eveDon() {
    const F = FLT, g = F.gorev; if (!g || g.don) return false; yrdGeri(F); g.don = 1; g.st = null; const f = copilot() && final(); if (f && f.d > 0 && f.d < 14 && Math.abs(f.off) < 4000 && Math.abs(wrap180(S.trk - f.r.hdg)) < 70) { F.goAround = true; replan(true); F.crzFt = S.ap.selAlt = Math.max(clrAlt(), Math.min(9000, Math.round(S.alt / 1000) * 1000)); setPh('tırmanış'); } else { replan(false); setPh('alçalma'); } F.distNm = Math.round(F.distNm); if (copilot()) { S.ap.app = 0; safe(() => AP.mode('NAV', 'FLCH')); safe(() => PILOT.sync()); if (F.goAround) safe(() => { const x = PILOT.X(); x.stage = PILOT.stage = 'again'; x.t = 0; x.path = null; S.ap.wp = 0; }); } BUS.emit('rota', F); if (!copilot()) { soyle(g.k === 'ders' ? 'Çok iyi gittin! Şimdi meydana dönüp birlikte ineceğiz.' : 'Program tamam. Meydana dön ve güzel bir iniş yap.'); if (F.type === 'c172') S.ctl.thr.fill(Math.max(S.ctl.thr[0], .6)); } log('Meydana dönüş'); return true;
  }
  function gorevTick(dt) {
    const F = FLT, g = F.gorev; if (!g || S.gnd) return; if (F.gezi) geziTick(dt); if (g.don) return; if (F.assist0) { if (F.assist === 'yardim') F.assist = 'normal'; else if (F.assist !== 'normal') F.assist0 = ''; } /* the menu may set the level again after the start */ F.dtg = Math.max(F.dtg, 30); if (g.yrd !== null && PILOT.help && PILOT.help.config) { g.yrd = true; PILOT.help.config = false; S.ap.athr = 0; }
    if (copilot()) { g.cop = (g.cop || 0) + dt; if (g.cop > 3) { note('Kumanda yardımcı pilotta: program burada bitiyor, eve dönüyoruz.', 'uyari'); eveDon(); } return; }
    if (S.fuel < FUELB[F.type] * .32) { note('Yakıt azaldı: program burada bitiyor.', 'uyari'); eveDon(); return; }
    const a = g.adim[g.i]; if (!a) { eveDon(); return; } if (!g.st) { g.st = { t: 0, n: 0, a: 0, h: S.alt, hd: S.hdg }; if (a.basla) a.basla(g.st); if (a.giris) soyle(a.giris); }
    const st = g.st; g.hT = (g.hT || 0) - dt; if (g.hT <= 0 || !g.h) { g.hT = .25; const h = a.ipucu(st), y = !g.h || !h || h.txt === g.h.txt; if (y || h.act || /uyari|acil/.test(h.k) || F.t - g.hS > 1.3) { if (!y || !g.h) g.hS = F.t; g.h = h; } } st.top = (st.top || 0) + dt; st.t += 'go' in st && !st.go && !st.on ? dt * .3 : dt; let bit = a.bak(st, dt); if (!bit && a.sure && st.t > a.sure) { bit = true; st.gec = 1; } if (!bit) return;
    if (!a.gecis) { let p = Math.round(clamp(num(a.puan(st)), 0, 100)); if (st.gec) p = Math.min(p, 45); const s = st.gec ? 'Bir dahaki sefere daha iyi olur.' : a.son ? a.son(st, p) : ''; g.sonuc.push({ ad: a.ad, puan: p, txt: s }); note(`${a.ad}: ${p} puan. ${s}`, p >= 60 ? 'iyi' : 'bilgi'); log(`${a.ad}: ${p} puan`); } else if (a.son) a.son(st, 0); g.i++; g.st = g.h = null; if (g.i >= g.adim.length) eveDon();
  }
  function gorevHint() {
    const F = FLT, g = F.gorev; if (!g || g.don || copilot()) return null; if (S.ap.on) return H('Otopilotu kapat: burada kol sende.', 'apoff', 'uyari', 'Kapat', () => { if (guid()) guid().engage(false); S.ap.on = S.ap.athr = 0; }); const a = g.adim[g.i]; if (!a || !g.st) return H('Hazırlan…'); const h = g.h; return h && g.st.top < 5 && !a.gecis && !h.act ? H(`${a.ad}: ${h.txt.replace(/^./, c => c.toLocaleLowerCase('tr'))}`, h.el, h.k) : h;
  }
  /** sightseeing: the guide speaks at every point; balloons are counted and must not be approached too closely */
  function geziTick(dt) {
    const F = FLT, q = F.gezi, p = q.p[q.i]; q.say += dt; if (p) { const d = dnm([S.x, S.z], p); q.min = Math.min(q.min, d); if (d < .9 || d > q.min + .8 && q.min < 2.5 || F.seg > q.i + 1) { if (q.min < 2.5) { q.gor++; soyle(q.gor && GEZI[F.gorev.id].pts[q.i][4]); F.sat = Math.min(100, F.sat + 4); log(`${p[3]} görüldü`); } F.gorev.sonuc.push({ ad: p[3], puan: q.min < 1 ? 100 : q.min < 2.5 ? 85 : 25, txt: q.min < 2.5 ? 'Misafirler bol bol fotoğraf çekti.' : 'Çok uzaktan geçtik.' }); q.i++; q.min = 1e9; if (q.i === q.p.length) { const st = F.ph; replan(false); F.distNm = Math.round(F.dtg); if (st === 'yaklaşma') setPh('seyir'); if (S.ap.on) apGo(); if (copilot()) safe(() => PILOT.sync()); BUS.emit('rota', F); } } }
    if (q.say > 1) { q.say = 0; const T = trf(), l = T ? safe(() => T.list, []) : []; let n = 0; for (const t of l) if (t && t.kind === 'balon') { const d = Math.hypot(t.x - S.x, t.z - S.z); if (d < 9000) n++; if (d < 150 && Math.abs(t.y - S.y) < 90 && !q.cok && !S.ap.on && !copilot()) { q.cok = 1; F.gorev.sonuc.push({ ad: 'Balonlara mesafe', puan: 20, txt: 'Bir balona çok yaklaştık.' }); note('Balona çok yaklaştık! Uzaklaş.', 'uyari'); } } q.bal = Math.max(q.bal, n); }
  }
  /** things seen on normal flights */
  let gokT = 0;
  function gokTick(dt) { gokT += dt; if (gokT < 3) return; gokT = 0; const F = FLT, T = trf(); if (!T || F.balonGor || S.gnd) return; for (const t of T.list) if (t && t.kind === 'balon' && Math.hypot(t.x - S.x, t.z - S.z) < 7000 && Math.abs(t.y - S.y) < 2500) { F.balonGor = 1; log('Balonlar göründü'); if (!F.gorev) note('Aşağıda sıcak hava balonları var, yolcular cama yapıştı.', 'iyi'); break; } }

  // =============================================================== phase machine
  function setPh(p) {
    const F = FLT, prev = F.ph; if (prev === p) return; tickList(); F.ph = p; F.phT = 0; slow = slow2 = 0; log('Aşama: ' + p);
    if (p === 'taksi') wayOut();
    if (p === 'taksi2') wayIn();
    if (p === 'tırmanış' && !F.goAround && !S.ap.on && !copilot() && guid()) { S.ap.selAlt = clrAlt(); S.ap.selSpd = F.spdSet = HIZ[cls(F.type)].tir; guid().mode('NAV', 'VNAV'); wpSync(); }      // the flight director and the AP button now follow the route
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
  function engines(on = true) { const y = sysm(); if (on && y && y.basla && S.gnd && safe(() => { y.basla(); return true; }, false)) { S.lt.beacon = 1; return true; } for (const e of S.eng) if (!e.fail) e.on = on ? 1 : 0; if (on) S.lt.beacon = 1; return true; }
  const boardNow = () => { if (FLT && FLT.ph === 'biniş') { FLT.board = 1; FLT.wait = 0; return true; } return false; };
  /** opens (1) or closes (0) the cabin door on the ground */
  const door = v => { if (S.gnd && S.gs < 2) { S.door = v ? 1 : 0; return true; } return false; };

  /** runway on which the aircraft is lined up, or null */
  function lined(a) { if (!S.gnd) return null; for (const r of a.rwys) { if (Math.abs(wrap180(S.hdg - r.hdg)) > 14) continue; const { s, o } = onRwy(r); if (s > -80 && s < r.len * .6 && Math.abs(o) < Math.min(20, r.w * .4)) return r; } return null; }
  function phases(dt) {
    const F = FLT, p = F.ph, gs = S.gs, ra = S.ra, thr = Math.max(...S.ctl.thr), run = S.eng.some(e => e.on && !e.fail), a = APTS[F.from], r = GEO.rwy(a, F.rwy);
    if (p === 'biniş') {
      if (F.wait > 0) F.wait -= dt; else F.board = Math.min(1, F.board + dt / (F.yuk ? 45 : 20 + Math.min(F.nPax, 240) / 6));
      if (S.gnd && gs > 4) { F.board = 1; S.door = 0; setPh('taksi'); } else if (F.board >= 1) { if (helped() || copilot()) S.door = 0; log(F.yuk ? `${nfmt(F.kargo / 1000, 0)} ton yük bağlandı` : `${F.nPax} yolcu uçakta`); setPh('hazır'); }
    } else if (p === 'hazır') { if (F.slot > 0) F.slot -= dt; if (S.push < 0) { S.door = 0; if (copilot()) setPh('pushback'); else pushback(false); } else if (gs > 2.5 && run) setPh('taksi'); }
    else if (p === 'pushback') { if (copilot()) { pbk = null; if (S.push === 0 && F.phT > 6) setPh('taksi'); } else if (pbk) pushTick(dt); else if (S.push === 0 || F.phT > 260) { S.push = 0; setPh('taksi'); } }
    else if (p === 'taksi' || p === 'bekleme') {
      const dh = holdNow(), on = lined(a);
      // crossing or back-tracking another runway is still taxiing: thrust or speed shows the intention
      if (on && (on.id === F.rwy && onRwy(on).s < 700 || gs > 42 || thr > .55 && S.eng.some(e => e.n1 > 60))) { F.rwy = on.id; F.lineup = lineup(a, on); setPh('kalkış'); } else if (!S.gnd && ra > 60) setPh('kalkış'); else if (p === 'taksi' && dh < 55 && gs < 5) setPh('bekleme');
    } else if (p === 'kalkış') {
      F.vmaxTo = S.gnd ? Math.max(F.vmaxTo || 0, gs) : 0;
      if (!S.gnd) { if (!F.liftT) { F.liftT = F.t; log('Teker kesildi'); } if (ra > 1500 || ra > 400 && (S.gearPos < .5 || S.ac.gearFix)) setPh('tırmanış'); if (F.ph === 'tırmanış' && F.sc === 'v1' && F.acil && !F.divert) { divert(F.from, 'arıza'); log('Kalkış meydanına dönülüyor'); } }
      else if (F.vmaxTo > 60 && gs < 25 && thr < .5) { F.rto = 1; F.vmaxTo = 0; log('Kalkış iptal edildi', 'uyari'); note('Kalkışı iptal ettin. Herkes güvende; istersen yeniden dene.', 'uyari'); if (F.acil && F.sc) { F.rtoOk = 1; end(); } }
      else if (F.vmaxTo < 30 && F.phT > 4 && gs > 3 && !lined(a) && GEO.surface(S.x, S.z) !== 'rwy') setPh('taksi');
    } else if (p === 'tırmanış' || p === 'seyir' || p === 'alçalma') {
      const f = final(); if (S.gnd && gs > 20) land();
      else if (F.goAround) { if (F.phT > 25 && F.dtg < (F.kisa ? Math.min(22, F.plan.dist - 6) : 22 * zz()) && S.vs < 600) { F.goAround = false; setPh('yaklaşma'); } }
      else if (p === 'tırmanış' && S.alt > F.crzFt - 350 && Math.abs(S.vs) < 700) setPh('seyir');
      else if (F.gorev && !F.gorev.don) { /* figures and lessons: the approach comes when they are done */ }
      else if (f && F.dtg < 27 * zz() && f.dist < 30 * zz() && S.alt < f.el + 9500 && S.vs < 300 && F.dtg < F.plan.dist - 12 * zz()) setPh('yaklaşma');
      else if (p !== 'alçalma' && S.vs < (zz() < 1 ? -250 : -400) && S.alt < F.crzFt - (p === 'seyir' ? 600 : 1500) && F.dtg < Math.max(F.todNm + 25, F.plan.dist * .6)) setPh('alçalma');
    } else if (p === 'yaklaşma') {
      const f = final(); if (S.gnd) land(); else if (f) { if (!(S.ap.on && ['VNAV', 'GS', 'ALT', 'ALT*'].includes(S.ap.ver)) && S.vs > (S.eng.some(e => e.fail) || zz() < 1 ? 250 : 700) && thr > .6 && ra < 4500 && f.dist < 9 * zz()) { F.climbT = (F.climbT || 0) + dt; if (F.climbT > 5) { F.climbT = 0; goAround(); } } else F.climbT = 0; if (F.ph === p && f.d < -2.2 && ra > 300 && f.dist < 15 && F.dtg < 1) goAround(); }
    } else if (p === 'iniş') {
      if (!S.gnd && ra > 250) { F.td = null; F.kim.inis = ''; F.taxi2Pts = null; F.divIcao = null; F.landTod = undefined; F.gaT = undefined; goAround(); return; }
      if (S.gnd) { const s = GEO.surface(S.x, S.z); if (gs < 35 && (s === 'twy' || s === 'apron')) setPh('taksi2'); else if (gs < 1.5) { slow += dt; if (slow > 10) setPh('taksi2'); } else slow = 0; }
    } else if (p === 'taksi2') { const d = Math.hypot(S.x - F.sp2.x, S.z - F.sp2.z); if (gs < 1 && d < 14 && (S.ctl.park || !run)) setPh('park'); else if (gs < .5 && (S.belly || !run && (S.ctl.park || S.eng.every(e => e.fail)))) { if (!slow2) { S.ctl.park = 1; if (S.belly) for (const e of S.eng) e.on = 0; if (S.belly || S.eng.every(e => e.fail)) note('Uçak durdu, herkes iyi. Çekici gelip uçağı alacak.', 'iyi'); } slow2 += dt; if (slow2 > 4) { F.uzak = d > 60; setPh('park'); } } else slow2 = 0; }
    else if (p === 'park') { if (F.phT > 1 && F.onblk === undefined) { F.onblk = WX.tod; log('Takozlar kondu'); } if (F.phT > 3 && helped() && !copilot()) { engines(false); S.lt.beacon = 0; S.belts = 0; } if (F.phT > 5 && !run) S.door = 1; if (F.phT > 14 && !run) end(); }
  }
  /** first touchdown: remember the data and the airport actually used */
  function land() {
    const F = FLT; if (F.ph === 'iniş') return; const L = landedAt(), q = S.td || {}, ok = L && L.r, w = windOn(WX, ok ? L.r.hdg : S.hdg);
    F.td = { vs: Math.abs(num(q.vs !== undefined ? q.vs : last.vs)), nz: num(q.nz || last.nz || 1), ias: num(q.ias || S.ias), gs: num(q.gs || S.gs), pit: num(q.pit !== undefined ? q.pit : S.pit), rol: num(q.rol !== undefined ? q.rol : S.rol), x: S.x, z: S.z, off: Math.round((ok ? L.off : 999) * 10) / 10, dist: Math.round(ok ? L.dist : 0), rwy: ok ? L.r.id : '', icao: L ? L.a.icao : '', len: ok ? L.r.len : 0, vref: vs().vref, cross: Math.round(Math.abs(w.cross)), gece: WX.night > .5, vis: WX.vis, wx: WX.id, bounces: 0, kim: F.kim.inis = copilot() ? 'cop' : S.ap.on ? 'oto' : F.kim.ra < 150 ? F.kim.son : (F.kim.el || 0) < .6 ? 'oto' : 'sen', tek: S.eng.filter(e => e.fail || !e.on).length, govde: S.belly || S.gearPos < .5 ? 1 : 0, pist: !!ok }; tdRef = S.td;
    F.divIcao = F.td.icao || null; if (F.divIcao && F.divIcao !== F.to) { F.yanlis = F.to; F.sp2 = standPos(APTS[F.divIcao], chooseStand(APTS[F.divIcao], F.type, R), F.type); } F.landTod = WX.tod; log(`Teker kondu: ${Math.round(F.td.vs)} ft/dk`); setPh('iniş');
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
      if (rough > .12) { K.turbT += dt; d += rough * (S.belts ? .16 / (1 + K.turbT / 160) : .5); if (rough > .3) { say(S.belts ? 'turb' : 'kemersiz'); if (!S.belts) { K.turbKemersiz += dt; if (K.turbKemersiz > 25 && !F.yarali) { F.yarali = 1; log('Kemersiz yolcu hafif yaralandı', 'kotu'); note('Türbülansta kemer ışığı kapalıydı: bir yolcu hafif yaralandı.', 'kotu'); F.sat = Math.max(0, F.sat - 8); } } } }
      if (S.vs < -3200 && S.alt < 25000) { d += .12; say('dalis'); } if (S.ctl.spd > .5) { K.spdT = (K.spdT || 0) + dt; d += .012; if (K.spdT > 90) say('gurul'); }
      if (F.ph === 'seyir') { if (S.belts && rough < .05) { K.kemerT = (K.kemerT || 0) + dt; if (K.kemerT > 600 && S.ac.mtow > 8000) { d += .004; say('kemer'); } } else K.kemerT = 0; if (WX.night < .3 && R() < dt / 400) say('manzara'); }
    } else { const nx = -num(S.nx); K.puruz = 0; K.fren = Math.max(K.fren || 0, nx); if (nx > .42) { d += .5; say('fren'); } if (S.gs > 32 && (F.ph === 'taksi' || F.ph === 'taksi2')) d += .05; }
    const late = F.lateM = satAcc === 0 ? lateMin() : F.lateM || 0; if (late > 12) { d += .003 * Math.min(4, late / 15); if (late > 20) say('gec'); }
    if (F.vip) d *= 1.35; K.skor = clamp(K.skor - d * dt * 1.1 + (d < .01 && !S.gnd ? .004 * dt : 0), 0, 100); if (F.ikramSay && F.t - (F.yorT === undefined ? -99 : F.yorT) > 60) { F.ikramSay = 0; if (F.ph === 'seyir') say('ikram', 1); } satAcc += dt; F.dBad = (F.dBad || 0) + d * dt;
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
    const F = FLT; if (!F || F.mode !== 'tam') return 0; const end = F.onblk !== undefined ? F.onblk : WX.tod, tas = tasOf(F.type, F.crzFt), blk = F.arr - F.dep; let left;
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
      if (F.ph === 'kalkış' && S.gs > 50) { if (!S.lt.land) viol('isik', 2, dt); if (!S.lt.strobe) viol('flama', 2, dt); if (!S.belts) viol('kemer', 2, dt); if (c.flap === 0 && ac.toFlap) viol('flapkalk', 1, dt); }
    } else {
      const oto = S.ap.on && S.ap.athr && S.apx && S.apx.man && typeof FDM !== 'undefined' && FDM.assist; if (S.alt < 9700 && S.ias > 262 + Math.min(10, WX.turb * 15) && cls(F.type) !== 'f' && !oto && !(F.acilAl && !(F.acilAl.son && F.t - F.acilAl.sonT > 90))) viol('hiz250', 8, dt); if (c.flap > 0 && S.ias > ac.vfe[c.flap] + 4) viol('flap', 2, dt); if (S.ias > ac.vmo + 6 || S.mach > ac.mmo + .012) viol('asiri', 3, dt); const fig = F.gorev && !F.gorev.don; if (W.stall && !fig) viol('stall', 1.5, dt); if ((W.terrain || W.pullup) && !inisYer() && !S.eng.every(e => e.fail)) viol('arazi', fig ? 9 : 3, dt); const f = F.ph === 'yaklaşma' && final();
      if (f && f.d > .15 && f.d < 2.8 * (zz() < 1 ? .5 : 1) && !F.gaOrder) {
        if (S.ra < 950 && S.gearPos < .9 && !(F.ariza && F.ariza.k === 'takim')) viol('takgec', 2, dt); if (S.ra < 900 && !S.lt.land) viol('isik', 3, dt); if (S.ra < 900 && !S.belts) viol('kemer', 3, dt);
        if (S.ra < (zz() < 1 ? 300 : 480) && S.ra > 120 && !F.acil && !F.hizli && !(S.sys && S.sys.flapStuck != null)) { const V = vs(); if (S.ias > V.vref + 25 || S.ias < V.vref - 8 || S.vs < -1250 || Math.abs(f.off) > 70 || c.flap < ac.ldFlap - 1) { if (!oto) viol('dengesiz', 4, dt); } }
      }
      if (F.gaOrder && S.ra < 60 && S.vs < 0) { viol('gaz', 0, 1); F.gaOrder = null; }
    }
  }

  // ---- checklists: [label, hint, test]
  const thr0 = () => S.ctl.thr.every(t => t < .05), engOk = () => S.eng.every(e => e.on || e.fail), engOn = () => engOk() || !!(sysm() && sysm().on && safe(() => sysm().on('basla'), false));
  const CHK = {
    'biniş': [['Yolcular uçakta', 'Yolcular biniyor, biraz bekle.', () => FLT.board >= 1], ['Park freni çekili', 'Park frenini çek.', () => S.ctl.park], ['Kemer ışığı açık', 'Kemer ışığını yak.', () => S.belts]],
    'hazır': [['Kapılar kapalı', 'Kapıları kapat.', () => !S.door], ['Çakar ışık açık', 'Motorlardan önce kırmızı çakar ışığı yak.', () => S.lt.beacon], ['Geri itme izni', 'Telsizden geri itme iste; çekici uçağı geri itecek.', () => typeof ATC !== 'undefined' && ATC.clr ? !!ATC.clr.push : true]],
    'pushback': [['Motorlar çalışıyor', 'Motorları çalıştır.', engOk], ['Çakar ışık açık', 'Çakar ışığı yak.', () => S.lt.beacon]],
    'taksi': [['Motorlar çalışıyor', 'Motorları çalıştır.', engOk], ['Kalkış flapı', 'Flapları kalkış konumuna getir.', () => S.ctl.flap >= Math.min(1, S.ac.toFlap) && S.ctl.flap <= S.ac.toFlap + 1], ['Taksi ışığı', 'Taksi ışığını yak.', () => S.lt.taxi], ['Spoyler kapalı', 'Spoyleri kapat.', () => S.ctl.spd < .05]],
    'bekleme': [['Kalkış flapı', 'Flapları kalkış konumuna getir.', () => S.ctl.flap >= Math.min(1, S.ac.toFlap) && S.ctl.flap <= S.ac.toFlap + 1], ['Kemer ışığı', 'Kemer ışığını yak.', () => S.belts], ['Motorlar çalışıyor', 'Motorları çalıştır.', engOk]],
    'kalkış': [['Strobe ve iniş ışıkları', 'Strobe ve iniş ışıklarını yak.', () => S.lt.land && S.lt.strobe], ['Park freni bırakıldı', 'Park frenini bırak.', () => !S.ctl.park], ['Kalkış gücü', 'Gaz kolunu yavaşça en ileri it.', () => Math.max(...S.ctl.thr) > .5 || !S.gnd]],
    'tırmanış': [['Tekerlekler yukarı', 'Tekerlekleri topla.', () => !S.ctl.gear || S.ac.gearFix], ['Flaplar kapalı', 'Hızlandıkça flapları birer kademe topla.', () => S.ctl.flap === 0]],
    'seyir': [['İkram yapıldı', 'Kabin ekibine ikram için izin ver.', () => FLT.konf.ikram], ['İniş ışıkları kapalı', '10.000 feet üstünde iniş ışıklarını kapat.', () => !S.lt.land || S.alt < 10500]],
    'alçalma': [['Kemer ışığı açık', 'Alçalmada kemer ışığını yak.', () => S.belts], ['İniş ışıkları', '10.000 feet altında iniş ışıklarını yak.', () => S.lt.land || S.alt > 10000]],
    'yaklaşma': [['İniş ışıkları', 'İniş ışıklarını yak.', () => S.lt.land], ['Spoyler kurulu', 'Spoyleri kur (ARM).', () => S.ctl.arm || yok('spd')], ['Otomatik fren', 'Otomatik freni Orta konumuna al.', () => S.ctl.abrk > 0 || yok('abrk')], ['Tekerlekler aşağıda', 'Tekerlekleri aç.', () => S.gearPos > .95], ['İniş flapı', 'Flapları iniş konumuna getir.', () => S.ctl.flap >= S.ac.ldFlap - 1], ['Kemer ışığı', 'Kemer ışığını yak.', () => S.belts]],
    'iniş': [['Gaz kapalı', 'Gazı tamamen kapat.', thr0], ['Ters itki', 'Ters itkiyi aç, frene yumuşak bas.', () => S.ctl.rev > .1 || S.gs < 70 || yok('rev')]],
    'taksi2': [['Flaplar kapalı', 'Flapları topla.', () => S.ctl.flap === 0], ['Spoyler kapalı', 'Spoyleri kapat.', () => S.ctl.spd < .05], ['İniş ışıkları kapalı', 'İniş ve strobe ışıklarını kapat.', () => !S.lt.land && !S.lt.strobe]],
    'park': [['Park freni', 'Park frenini çek.', () => S.ctl.park], ['Motorlar kapalı', 'Motorları kapat.', () => !S.eng.some(e => e.on && !e.fail)], ['Kemer ışığı kapalı', 'Kemer ışığını söndür: yolcular kalkabilir.', () => !S.belts]]
  };
  /** Items of a phase (default: the present one): {ph, items:[{ad, ok, ipucu}], tamam} */
  function checklist(ph) { const F = FLT; if (!F) return { ph: '', items: [], tamam: true }; const items = (CHK[ph || F.ph] || []).filter(q => q[0] !== 'İkram yapıldı' || F.nPax > 0 && !F.yuk && F.type !== 'c172').map(([ad, ipucu, f]) => { let ok = false; try { ok = !!f(); } catch (e) { ok = false; } return { ad, ok, ipucu }; }); return { ph: ph || F.ph, items, tamam: items.every(i => i.ok) }; }
  /** an item counts as done when it was true at any moment of the phase */
  let chkSeen = {}, chkPh = '';
  function chkWatch() { const F = FLT; if (chkPh !== F.ph) { chkPh = F.ph; chkSeen = {}; } for (const i of checklist().items) if (i.ok) chkSeen[i.ad] = 1; }
  function tickList() { const F = FLT, l = CHK[F.ph]; if (!l || F.phT < 4) return; chkWatch(); F.chk[F.ph] = l.filter(i => chkSeen[i[0]]).length / l.length; }

  // ---- the one next step. A hint may carry a button that does the step: {txt, el, k, btn, act}
  const H = (txt, el = '', k = 'bilgi', btn = '', act = null) => ({ txt, el, k, btn, act, toString: () => txt });
  /** {txt, el (which control), k:'bilgi'|'uyari'|'acil', btn (button label or ''), act()} */
  function hintObj() { try { const h = hint0() || H(''); if (!h.act && h.k === 'bilgi' && !copilot() && typeof ATC !== 'undefined' && ATC.bekleyen && ATC.bekleyen()) return H('Kule cevabını bekliyor: “Anlaşıldı” de.', 'atc', 'bilgi', 'Anlaşıldı', () => ATC.reply()); return h; } catch (e) { return H(''); } }
  const hint = () => hintObj();
  /** lowest comfortable speed with flap index i */
  const fspd = (i, V) => { const f = V.flapSpeeds, q = f && f[i], v = q && (Number.isFinite(q) ? q : q.man); return Number.isFinite(v) ? v : (V.vref || 140) + 72 * (1 - i / S.ac.ldFlap) * (zOf(S.type) < 1 ? .25 : 1); };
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
    if (step) return step === 1 ? one : h; if (F.goAround && (F.kisa || F.tur)) return F.crzFt; if (F.goAround) return Math.max(h, zz() < 1 ? 0 : 3000, ...F.wps.slice(0, -2).map(w => Math.ceil(num(w.msa) / 1000) * 1000)); if (F.ph === 'yaklaşma' || F.dtg < 50 * zz() && (F.ph !== 'tırmanış' || F.dtg < 25 * zz())) return h; if (F.dtg < F.todNm + 9 && F.ph !== 'tırmanış') return big ? one : h; return F.crzFt;
  }
  /** speed the flight plan wants now (kt, or Mach below 1.2) */
  function planSpd() {
    const F = FLT, V = vs(); const hz = HIZ[cls(S.type)]; if (F.goAround) return Math.round(clamp(fspd(1, V) + 6, ...hz.tur)); const st = F.ph === 'tırmanış' || F.ph === 'kalkış' ? 'climb' : F.ph === 'seyir' ? 'cruise' : 'descent'; let v = 0;
    if (typeof PILOT !== 'undefined' && PILOT && PILOT.sched) { try { v = PILOT.sched(st, V); } catch (e) { v = 0; } } if (!(v > 0)) v = st === 'climb' || st === 'cruise' ? (S.alt < 10000 ? hz.tir : prop(S.type) ? 200 : 290) : F.dtg > 24 ? (prop(S.type) ? 210 : 270) : F.dtg > 12 ? hz.iaf : F.dtg > 6 ? hz.faf : V.vapp; if (F.acilAl && st === 'cruise') v = Math.min(iasOf(v), prop(S.type) ? 200 : 245); return v < 1.2 ? Math.round(v * 100) / 100 : Math.round(v);
  }
  /** Speed of the flight plan on the autothrottle, as the flight computer of an airliner does it; stops when the player dials a speed of his own. */
  function fmcSpd() {
    const F = FLT, a = S.ap; yavasTick(); if (typeof FDM !== 'undefined' && FDM.assist || F.yavas || S.gnd || copilot() || !a.athr || !(['NAV', 'LOC'].includes(a.lat) || F.goAround && a.lat === 'TOGA') || S.ra < 400) return; const v = planSpd(); if (F.spdSet && Math.abs(iasOf(a.selSpd) - iasOf(F.spdSet)) > 2 && Math.abs(iasOf(a.selSpd) - iasOf(v)) > 4) F.spdEl = 1; if (!F.spdEl) a.selSpd = F.spdSet = v;
  }
  /** the speed knob belongs to the flight plan again (after a speed the game itself had set for a moment) */
  function spdOto() { const F = FLT; F.spdEl = F.spdSet = 0; F.yavas = null; if (S.apx) { S.apx.man = 1; S.apx.mSpd = undefined; } }
  /** 'Yavaşla' in a hint: a lower speed until flap n is out, then the plan speed again */
  function yavasla(v, n) { S.ap.selSpd = v; S.ap.athr = 1; FLT.spdSet = v; FLT.yavas = { v, n, t: FLT.t }; }
  function yavasTick() { const q = FLT.yavas; if (!q) return; if (S.ap.selSpd !== q.v) FLT.yavas = null; else if (S.ctl.flap >= q.n || FLT.t - q.t > 60 || S.gnd) { spdOto(); S.ap.selSpd = planSpd(); } }
  /** active waypoint after hand flying: the end of the present path segment, or the one after it when already there */
  function wpSync() { const F = FLT, x = S.apx; track(); let i = clamp((F.seg || 1) - 1, 0, F.wps.length - 1); const w = F.wps[i]; if (i < F.wps.length - 1 && (dnm([S.x, S.z], [w.x, w.z]) < 1.6 || Math.abs(wrap180(GEO.brg(S.x, S.z, w.x, w.z) - S.trk)) > 110 && dnm([S.x, S.z], [w.x, w.z]) < 5)) i++; S.ap.wp = i; if (x) { x.dto = F.xt > .4 ? i : -1; x.dtoP = F.xt > .4 ? [S.x, S.z] : null; x.desc = 0; } }
  /** autopilot on, coupled to the route, the plan speed and the cleared altitude; on the final also to the runway */
  function apGo() {
    const A = guid(), a = S.ap, F = FLT; if (!A || S.gnd) return false; wpSync(); F.spdEl = 0; F.spdSet = 0; if (S.apx) S.apx.man = S.apx.mSpd = undefined; const f0 = F.ph === 'yaklaşma' && !F.goAround ? final() : null; a.selAlt = f0 && f0.d > 0 && f0.d < F.plan.A.dF && Math.abs(f0.off) < 4000 * zz() && F.dtg < f0.d + 6 * zz() ? Math.floor(S.alt / 100) * 100 /* on the final it never climbs: level until it meets the glide path */ : S.alt < clrAlt() - 300 && F.ph !== 'yaklaşma' ? clrAlt() : Math.min(clrAlt(), Math.max(F.plan.A.hIf, Math.round(S.alt / 100) * 100)); if (F.ph === 'seyir' && F.dtg > F.todNm + 5) a.selAlt = F.crzFt; a.athr = 1; a.selSpd = planSpd(); S.ctl.ail = S.ctl.ele = S.ctl.rud = 0; A.mode('NAV', 'VNAV'); A.engage(true); if (F.ph === 'yaklaşma' && F.dtg < F.plan.A.L + 2) appGo(); return !!a.on;
  }
  function appGo() { const A = guid(); if (!A) return false; const F = FLT, f = final(); F.appT = F.t; if (S.ap.lat === 'HDG' && S.ap.on && f && Math.abs(f.off) > 90) { wpSync(); A.mode('NAV', null); } A.app(); if (f) S.ap.selAlt = Math.min(S.ap.selAlt, Math.round(f.el / 100) * 100 + 1800); return true; }
  /** autopilot on the runway centre line but above the glide slope: a steeper descent until it captures */
  const above = () => { const a = S.ap, f = a.on && a.lat === 'LOC' && a.armGs && ['VNAV', 'ALT', 'ALT*'].includes(a.ver) && S.ra > (zz() < 1 ? 450 : 900) ? final() : null; return f && f.gs > 25 && f.gs < 250 + f.d * 60 && Math.abs(f.off) < f.d * 55 && f.d > 2.5 * (zz() < 1 ? .4 : 1) && f.d < FLT.plan.A.dF + 1 ? f : null; };
  function catchGs() { const f = above(), A = guid(); if (!f || !A) return false; S.ap.selAlt = Math.round(f.el / 100) * 100 + (f.d > 4 ? 600 : zz() < 1 ? 200 : 300); A.mode(null, 'VS'); S.ap.selVs = -Math.round((S.gs * 5.31 + clamp(200 + f.gs, 250, 600)) / 100) * 100; FLT.yakala = 1; return true; }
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
  let glUst = 0, glideTo = '', turnTo = 0, vsR = 0, iaR = 0;
  /** vertical speed two and a half seconds from now */
  const vsP = () => S.vs + clamp(vsR * 2.5, -2500, 2500);
  let yukC = 0, azHiz = 0, once = 0, hUst = 0, hAlt = 0, genis = 0;
  function byHand(V) {
    const F = FLT, c = S.ctl, a = S.ap, on = ['Otopilot', apGo], b = S.ra > 500 ? on : ['', null], up = F.ph === 'tırmanış' || F.ph === 'kalkış', g0 = iasOf(planSpd()), g = c.flap === 0 && F.dtg > 11 * zz() ? Math.max(g0, Math.min(g0 + 25, cleanSpd() - 10 * zz())) : g0, T = F.goAround ? clrAlt() : up || F.ph === 'seyir' && F.dtg > F.todNm ? F.crzFt : Math.max(F.plan.A.hIf, profAlt(F.dtg)), d = T - S.alt, i = clamp((F.seg || 1) - 1, 0, F.wps.length - 1); let w = F.wps[i]; if (F.wps[i + 1] && dnm([S.x, S.z], [w.x, w.z]) < 2.5) w = F.wps[i + 1];
    const e = wrap180(GEO.brg(S.x, S.z, w.x, w.z) - S.trk), say = (t, el, k = 'bilgi') => H(t, el, k, ...b);
    const v3 = vsP(), az = V.vls + (a.athr ? -4 : 6); if (S.ias < az) azHiz = 1; else if (S.ias > az + 5) azHiz = 0; if (azHiz && (S.ra > 900 || S.ias < V.vls - 9)) return say(S.ctl.thr[0] > .8 || S.ap.athr ? 'Hız az: burnu biraz indir.' : 'Hız azalıyor: burnu biraz indir, gazı aç.', 'pitch', 'uyari'); if (Math.abs(S.rol) > 30) return say('Fazla yattın: kanatları biraz düzelt.', 'roll');
    if (up && d > 300 && S.ra < 1500 && v3 < (once ? 700 : 100)) { once = 1; return say('Önce tırmanalım: burnu biraz kaldır.', 'pitch', 'uyari'); } once = 0;
    { const h = S.alt - T; if (S.ra > 1200 && h > 450 && v3 > (hUst ? -350 : 300)) hUst = 1; else hUst = 0; if (hUst && S.ias < V.vmax - 12) return say(`${nfmt(Math.round(T / 100) * 100)} feeti geçtik: burnu biraz indir.`, 'pitch'); if (h < -450 && v3 < (hAlt ? -200 : -900) && !(F.dtg < F.todNm && !up && !F.goAround)) { hAlt = 1; return say('Dönerken alçalıyoruz: burnu biraz kaldır.', 'pitch'); } hAlt = 0; }   // the height comes before a long turn
    if (Math.abs(e) > 10 && S.ra > 700) turnTo = Math.sign(e); else if (e * turnTo < 4 || S.ra < 700) turnTo = 0; genis = turnTo && zz() === 1 && Math.abs(e) > (genis ? 30 : 60) && S.rol * turnTo < (genis ? 18 : 14) ? 1 : 0; if (turnTo) return S.rol * turnTo > 9 ? genis && S.ra > 1000 ? say(`Dönüş geniş kalıyor: ${turnTo > 0 ? 'sağa' : 'sola'} biraz daha yat.`, 'roll') : say('Güzel, böyle dönmeye devam et.', 'roll') : say(`Rota ${e > 0 ? 'sağda: sağa' : 'solda: sola'} hafifçe yat.`, 'roll'); if (Math.abs(S.rol) > 7) return say('Kanatları düzelt, uçak doğru gitsin.', 'roll');
    if (!a.athr) { const m = Math.max(...c.thr); if (up && d > 800) { if (S.ra > 1500 && m > .95) return H('Kalkış bitti: gazı tırmanış gücüne çek.', 'thr', 'bilgi', 'Ayarla', () => c.thr.fill(.86)); if (m < .7) return H('Tırmanmak için gazı aç.', 'thr', 'bilgi', 'Ayarla', () => c.thr.fill(.86)); } else if (Math.abs(S.ias - g) > 18) return H(`Hız ${Math.round(S.ias)}, ${Math.round(g)} olmalı: gazı ${S.ias > g ? 'kıs' : 'aç'}.`, 'thr', 'bilgi', 'Otomatik gaz', () => { F.spdEl = 0; F.spdSet = 0; a.selSpd = planSpd(); a.athr = 1; if (a.lat !== 'NAV' && guid()) { wpSync(); guid().mode('NAV', null); } }); }
    if (up && d > 400) { if (S.ias > g + (S.alt < 9700 ? 6 : 25) && v3 < 3800) return say('Hız fazla: burnu biraz kaldır.', 'pitch'); if (S.ias < g - 35 && v3 > 1700) return say('Hızlanmak için burnu biraz indir.', 'pitch'); if (v3 < 300) return say('Tırmanmaya devam: burnu biraz kaldır.', 'pitch'); return say(`Çok iyi. ${nfmt(T)} feete tırmanıyoruz.`); }
    const dn = F.dtg < F.todNm && !F.goAround && !up, vw = clamp(d * 1.6, -2600, 1800) - (dn ? 1500 * clamp(S.gs / 420, .4, 1) : 0); if (S.ias > g + 35 && v3 < -900) return say('Hız artıyor: burnu biraz kaldır.', 'pitch'); if (v3 > vw + 600) return say(dn && vw < -500 ? 'Alçalma zamanı: burnu biraz indir.' : `${nfmt(Math.round(T / 100) * 100)} ${d < -900 ? 'feete in' : 'feette kal'}: burnu biraz indir.`, 'pitch'); if (v3 < vw - 700) return say(dn || vw < -500 ? 'Hızlı alçalıyorsun: burnu biraz kaldır.' : 'İrtifa kaybediyorsun: burnu biraz kaldır.', 'pitch');
    return say(`Rotadasın, böyle devam. Piste ${mil(F.dtg)}.`);
  }
  /** All engines out: speed first, then the turn to the nearest runway in reach, then the height. A clean glide costs about 350 ft per NM. */
  function glideHint(V) {
    const c = S.ctl, G = Math.round(c.flap ? fspd(c.flap, V) + 5 : V.green || 210), iP = S.ias + iaR * 6, say = (t, el = 'pitch', b = '', f = null) => S.ap.on && !f ? H(S.ra > 400 ? 'Motorlar sustu, otopilot piste süzülüyor. İzle ya da kolu al.' : 'Otopilot motorsuz indiriyor. Yalnız izle.', '', 'uyari') : H(t, el, 'acil', b, f); const gd = guid() && guid().glide; if (gd && gd.on && gd.txt) return /böyle dönmeye/.test(gd.txt) && gd.spdT && iP > gd.spdT + (glUst ? 6 : 14) && S.vs < -900 ? (glUst = 1, say(`Dönerken burnu biraz kaldır: hız ${Math.round(S.ias)}, ${gd.spdT} yeter.`)) : (glUst = 0, say)(gd.txt, gd.el || 'pitch', gd.btn || '', gd.act || null); let q = null, sc = 1e9;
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
    if (S.gnd && F.td && ['iniş', 'taksi2'].includes(F.ph) && S.belly) return S.gs > 3 ? H('Gövde üstü kayıyoruz: orta çizgide kal, fren tutmaz.', 'rud', 'uyari') : H('Durduk, herkes iyi. Bekle: çekici geliyor.', '');
    if (S.gnd && F.td && ['iniş', 'taksi2'].includes(F.ph) && S.eng.every(e => e.fail)) return S.gs > 3 ? H('Motorlar yok: orta çizgide kal, frenle yavaşça dur.', 'brk') : H('Durduk, herkes iyi. Bekle: çekici geliyor.', '');
    const W = S.warn || {}, c = S.ctl, V = vs(), ac = S.ac, th = Math.max(...c.thr), a = S.ap, cop = copilot(), dal = !a.on && !cop && S.vs < -4200 && S.pit < -7 && S.ra < 9000 && !F.acil && !F.acilAl && cls(F.type) !== 'f', auto = autoCfg(), hard = F.assist === 'gercek', kalkis = canSkip('kalkis') ? ['Pist başına geç', () => skip('kalkis')] : ['', null];
    if (!S.gnd) {
      if (S.eng.every(e => e.fail || !e.on)) {
        if (cop) return H('Motorlar sustu, yardımcı pilot süzülüyor. İstersen kumandayı al.', '', 'acil'); return glideHint(V);
      }
      if (!cop) {
        if (W.stall && !(F.gorev && !F.gorev.don && F.gorev.st && F.gorev.st.on)) return H('Hız çok düştü! Burnu indir, gazı aç.', 'pitch', 'acil'); if ((W.pullup || W.terrain) && F.gorev && !F.gorev.don) return Math.abs(S.rol) > 60 ? H('Yer yaklaşıyor: önce kanatları düzelt!', 'roll', 'acil') : H('Yer yaklaşıyor: kolu kendine çek!', 'pitch', 'acil'); if ((W.pullup || W.terrain) && !(F.ph === 'yaklaşma' && S.ra < 200 && S.vs > -1800 || S.vs > -1800 && inisYer())) return H(S.ias > 280 ? 'Yere çok yakınsın! Kolu kendine çek.' : 'Yere çok yakınsın! Burnu kaldır, tam gaz ver.', 'pitch', 'acil', ...(F.goAround ? ['', null] : ['Pas geç', gaGo])); if (dal) return H('Burun çok aşağıda: kolu kendine çek.', 'pitch', 'uyari');
        const tc = tcasHint(); if (tc) return tc; if (F.gaOrder) return H(F.gaOrder.ne === 'makas' ? 'Rüzgâr makası! Pas geç: tam gaz ver, burnu kaldır.' : 'Pist dolu, pas geç: tam gaz ver, burnu yavaşça kaldır.', 'toga', 'acil', 'Pas geç', gaGo); const go_ = gorevHint(); if (go_) return go_; if (Math.abs(S.rol) > (F.type === 'f16' ? a.on ? 95 : 62 : a.on ? 48 : 38)) return H('Çok yattın. Kanatları düzelt.', 'roll', 'acil');
      }
      const fi = S.eng.findIndex(e => e.fire); if (fi >= 0 && !cop) return H(`${motorAd(fi)} yanıyor: yangın kolunu çek.`, 'fire', 'acil', 'Söndür', () => fireHandle(fi)); const ar = arizaHint(); if (ar) return ar; if (choice) return H('Karar ver: ' + choice.txt, 'choice', 'uyari');
      if (cop) return H(F.ph === 'yaklaşma' ? `Yardımcı pilot indiriyor. Piste ${mil(F.dtg)}.` : `Yardımcı pilot uçuyor. ${F.ph === 'seyir' && F.dtg > F.todNm + 4 ? 'Alçalmaya' : 'Piste'} ${mil(F.ph === 'seyir' && F.dtg > F.todNm + 4 ? F.dtg - F.todNm : F.dtg)}.`, '', 'bilgi', ...(F.ph === 'seyir' && canSkip('yaklasma') ? ['Yaklaşmaya geç', () => skip('yaklasma')] : ['', null]));
      if (S.ias > FDM_vmax(ac) - 2) return H('Çok hızlısın: gazı kıs, burnu biraz kaldır.', 'thr', 'uyari');
      if (c.flap > 0 && S.ias > ac.vfe[c.flap] - 2) { const up = F.ph === 'tırmanış' || F.ph === 'kalkış' || F.goAround; return up ? H(`Bu hızda flapı bir kademe topla.`, 'flap', 'uyari', `Flap ${ac.flapN[c.flap - 1]}`, () => { c.flap--; }) : H(`Flap için hızlısın: ${ac.vfe[c.flap]} altına yavaşla.`, 'flap', 'uyari'); }
      if (F.konf.puruz > .25 && !S.belts) return H('Sallanıyoruz: kemer ışığını yak.', 'belts', 'uyari', 'Yak', () => { S.belts = 1; BUS.emit('chime'); }); if (c.spd > .05 && (S.ra < 900 || F.ph !== 'yaklaşma' && S.alt < profAlt(F.dtg) + 500 && S.ias < Math.max(iasOf(planSpd()), a.athr ? iasOf(a.selSpd) : 0) + 6 && (!a.athr || F.ph === 'seyir') || F.ph === 'tırmanış')) return H('Spoyleri kapat, artık gerekmiyor.', 'spd', 'bilgi', 'Kapat', () => { c.spd = 0; F.spdKap = F.t; });
      if (a.on && !['NAV', 'LOC', 'TOGA', 'ROLLOUT'].includes(a.lat) && !(F.acil && F.ph === 'yaklaşma') && S.ra > 1500 && !(F.ph === 'yaklaşma' && a.armLoc)) return H('Otopilot rotayı izlemiyor: NAV düğmesine bas.', 'nav', 'bilgi', 'Rotaya bağla', apGo); if (a.on && a.lat === 'TOGA' && S.ra > (zz() < 1 ? 350 : 900) && (S.alt > clrAlt() - 600 || F.phT > 40)) return H('Otopilotu rotaya bağla: yeniden yaklaşacağız.', 'nav', 'bilgi', 'Rotaya bağla', apGo);
    } else if (cop && !['biniş', 'park', 'bitti'].includes(F.ph)) return H({ 'hazır': 'Yardımcı pilot geri itmeyi hazırlıyor.', pushback: 'Çekici uçağı geri itiyor.', taksi: `Yardımcı pilot pist ${F.rwy} başına gidiyor.`, bekleme: 'Kalkış iznini bekliyoruz.', 'kalkış': 'Kalkıyoruz.', 'iniş': 'Yavaşlıyoruz.', taksi2: `Park yerine gidiyoruz: ${F.standTo}.` }[F.ph] || '', '', 'bilgi', ...(F.ph === 'taksi2' && canSkip('park') ? ['Park yerine geç', () => skip('park')] : F.ph === 'taksi' ? kalkis : ['', null]));
    switch (F.ph) {
      case 'biniş': return F.wait > 0 ? H('Geciken bagajı bekliyoruz.', 'skip', 'bilgi', ...kalkis) : H(F.yuk ? `Yük yükleniyor: ${nfmt(F.board * F.kargo / 1000, 0)} / ${nfmt(F.kargo / 1000, 0)} ton. Bekle ya da ileri geç.` : `Yolcular biniyor: ${Math.round(F.board * F.nPax)} / ${F.nPax}. Bekle ya da ileri geç.`, 'skip', 'bilgi', ...kalkis);
      case 'hazır': { if (F.slot > 0) return H('Kalkış sırası bekliyoruz, birazdan izin gelecek.', 'skip', 'bilgi', ...kalkis); if (S.door) return H('Kapıları kapat.', 'door', 'bilgi', 'Kapat', () => door(0)); if (!S.lt.beacon && hard) return lamp({ beacon: 1 }, 'Motorlardan önce kırmızı çakar ışığı yak.'); const r = typeof ATC !== 'undefined' && ATC.clr; if (r && !r.push) return helped() ? H('Geri itme iznini bekliyoruz.', 'atc') : ask('itme', 'Kuleden geri itme izni iste.'); return H('İzin geldi: çekici uçağı kapıdan geri itsin.', 'push', 'bilgi', 'Geri itmeyi başlat', () => pushback(true)); }
      case 'pushback': return engOn() ? H('Çekici uçağı geri itiyor, motorlar açılıyor. Bekle.', '') : H('Geri itilirken motorları çalıştır.', 'eng', 'bilgi', 'Motorları çalıştır', () => engines(true));
      case 'taksi': return taxiHint(V, ac, c, th, auto, hard, kalkis);
      case 'bekleme': if (!engOn()) return H('Motorları çalıştır.', 'eng', 'bilgi', 'Çalıştır', () => engines(true)); if (c.flap < 1 && ac.toFlap) return flapH(ac.toFlap, 'Kalkış için flapları aç.'); if (!S.belts) return beltH(1, 'Kalkıştan önce kemer ışığını yak.'); return typeof ATC !== 'undefined' && ATC.cleared && !ATC.cleared.kalkis && ATC.clr.lineup ? H('Piste girip orta çizgide bekle. Kalkış izni sonra gelecek.', 'steer', 'bilgi', ...(c.park ? ['Freni bırak', () => { c.park = 0; }] : ['', null])) : typeof ATC !== 'undefined' && ATC.cleared && !ATC.cleared.kalkis ? helped() ? H('Çizginin gerisinde dur, kulenin kalkış iznini bekle.', 'atc') : ask('kalkis', 'Çizginin gerisinde dur, kalkış izni iste.') : c.park ? H('Kalkış izni geldi: park frenini bırak.', 'park', 'bilgi', 'Bırak', () => { c.park = 0; }) : H('Kalkış izni geldi: piste gir, orta çizgiye dön.', 'steer');
      case 'kalkış': return toHint(V, ac, c, th, auto, hard);
      case 'tırmanış': {
        if (c.gear && !ac.gearFix && S.vs > 0 && (!auto || F.phT > 8)) return H('Tekerlekleri topla.', 'gear', 'bilgi', 'Topla', () => { c.gear = 0; }); if (a.on && a.lat === 'TOGA') return H('Pas geçiyoruz: otopilot tırmanıyor.'); if (c.flap > 0 && S.ra > 900 && S.ias > fspd(c.flap - 1, V) + (auto ? 12 : 0)) return H('Hızlandın: flapı bir kademe topla.', 'flap', 'bilgi', `Flap ${ac.flapN[c.flap - 1]}`, () => { c.flap--; });
        if (!a.on) return F.phT < 30 && S.ias < 235 && Math.abs(S.rol) < 12 && S.vs > 700 ? H('Otopilotu aç ya da kolla uçmaya devam et.', 'ap', 'bilgi', 'Otopilot', apGo) : byHand(V); if (a.selAlt < clrAlt() - 600 && !F.goAround) return H(`Tırmanış izni geldi: otopilot irtifasını ${nfmt(clrAlt())} feete çıkar.`, 'climb', 'bilgi', 'Tırman', altGo); if (S.lt.land && S.alt > 10500 && !auto) return H('10.000 feeti geçtik: iniş ışıklarını kapat.', 'lamba', 'bilgi', 'Kapat', () => { S.lt.land = 0; });
        return H(F.goAround ? 'Tur atıp yeniden yaklaşıyoruz. Otopilot götürüyor.' : `Otopilot ${nfmt(F.crzFt)} feete tırmanıyor. Zamanı hızlandırabilirsin.`, 'skip');
      }
      case 'seyir': {
        if (!a.on) return byHand(V); if (F.dtg < F.todNm + 3 && a.selAlt > clrAlt() + 150 && said()) return altH('Alçalma zamanı'); if (S.belts && S.ac.mtow > 8000 && F.type !== 'f16' && !(F.konf.puruz > .1) && !F.turbArea && !F.acilAl && !F.acil && !F.hasta && !(F.sc && evPlan.length) && !(F.ariza && !F.ariza.gizli) && !(F.hucre && !F.hucre.bitti) && F.phT > 10 && F.dtg > F.todNm + 15) return beltH(0, F.nPax ? 'Hava sakin: kemer ışığını söndür, yolcular rahatlasın.' : 'Hava sakin: kemer ışığını söndür.'); if (F.dtg < F.todNm + 3) return H('Otopilot birazdan alçalmaya başlıyor.');
        if (F.gezi && F.gezi.p[F.gezi.i]) return H(`Sırada ${F.gezi.p[F.gezi.i][3]}: ${Math.max(1, Math.round(dnm([S.x, S.z], F.gezi.p[F.gezi.i])))} mil ileride. Manzaranın tadını çıkar.`);
        return H(`Alçalmaya ${mil(F.dtg - F.todNm)} var. Manzarayı izle ya da ileri geç.`, 'skip', 'bilgi', ...(canSkip('yaklasma') ? ['Yaklaşmaya geç', () => skip('yaklasma')] : ['', null]));
      }
      case 'alçalma': {
        const e = S.alt - profAlt(F.dtg); if (!S.belts) return beltH(1, 'Alçalıyoruz: kemer ışığını yak.'); if (S.alt < 10000 && !S.lt.land && (!auto || S.alt < 8000)) return lamp({ land: 1 }, '10.000 feet altındayız: iniş ışıklarını yak.'); if (!a.on) return byHand(V);
        if (a.selAlt > clrAlt() + 150 && said()) return altH(clrAlt() === F.plan.A.hIf ? 'Alçalmaya devam' : 'Alçalma zamanı'); if (e > 1500) yuksek = 1; else if (e < 400) yuksek = 0; if (yuksek && c.spd < .3 && !yok('spd') && S.alt > F.plan.A.hIf + 1500) return H('Yüksekte kaldık: spoyleri aç, daha hızlı alçalalım.', 'spd', 'uyari', 'Spoyler', () => { c.spd = 1; });
        if (yuksek && c.spd >= .3 && S.vs < -700) return H('Spoyler açık, hızlı alçalıyoruz. Biraz bekle.', 'spd'); const q = yuksek ? null : fast(c, a); if (q) return q; return H(`Otopilot alçalıyor. Piste ${mil(F.dtg)}.`, 'skip', 'bilgi', ...(canSkip('yaklasma') ? ['Yaklaşmaya geç', () => skip('yaklasma')] : ['', null]));
      }
      case 'yaklaşma': return appHint(V, ac, c, a, auto);
      case 'iniş': {
        if (!S.gnd) return H('Sekti: burnu sabit tut, acele etme.', 'pitch', 'uyari'); if (S.gs > 34 && !thr0()) return H('Gazı tamamen kapat.', 'thr', 'uyari', 'Kapat', () => revGo(0)); if (S.gs > 75 && c.rev < .1 && !yok('rev')) return H('Ters itkiyi aç ve frene bas, orta çizgide kal.', 'rev', 'bilgi', 'Ters itki', () => revGo(1)); if (S.gs < 60 && c.rev > .1) return H('Yavaşladın: ters itkiyi kapat.', 'rev', 'bilgi', 'Kapat', () => revGo(0)); if (S.gs > 40) return H('Orta çizgide kal, frenle yavaşla.', 'brk');
        if (a.on) return H('Yavaşladık: otopilotu kapat, yerde uçağı sen sürersin.', 'apoff', 'bilgi', 'Kapat', () => { if (guid()) guid().engage(false); a.on = a.athr = 0; c.abrk = 0; }); if (c.abrk && S.gs < 25 && c.brk < .05 && th < .05) c.abrk = 0; return H(S.gs < 3 ? 'Gazı azıcık aç, parlak çizgiyi izleyip pistten çık.' : 'Parlak çizgiyi izle ve pistten çık.', 'steer', 'bilgi', ...(canSkip('park') ? ['Park yerine geç', () => skip('park')] : ['', null]));
      }
      case 'taksi2': return taxi2Hint(ac, c, th, auto);
      case 'park': return cop || helped() || F.phT < 1 ? H(F.nPax ? 'Harika. Yolcular iniyor, rapor birazdan geliyor.' : 'Harika iş. Rapor birazdan geliyor.') : S.eng.some(e => e.on && !e.fail) ? H('Motorları kapat.', 'engoff', 'bilgi', 'Kapat', () => engines(false)) : S.belts ? beltH(0, 'Kemer ışığını söndür: yolcular kalkabilir.') : H(F.nPax ? 'Harika. Yolcular iniyor.' : 'Harika iş çıkardın.');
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
  let steerT = 0, yuksek = 0;
  function steerH(P, son, ...b) {
    const q = P && P.length > 1 ? onPath2(P) : null; if (S.gs > 28) return H('Taksi için hızlısın: gazı kapat, frene bas.', 'brk', 'uyari'); if (!q) return H(son, 'steer', 'bilgi', ...b); if (Math.abs(q.turn) > 26 && S.gs > 15) return H(`${q.turn > 0 ? 'Sağa' : 'Sola'} dönüş geliyor: 10 knota yavaşla.`, 'brk', 'bilgi', ...b);
    if (Math.abs(q.turn) > (Math.abs(steerT) > 1 && steerT * q.turn > 0 ? 13 : 22)) { steerT = q.turn; return H(`Parlak çizgi ${q.turn > 0 ? 'sağa dönüyor: sağa' : 'sola dönüyor: sola'} kır.`, 'steer', 'bilgi', ...b); } steerT = 0; return H(son + (q.left > 150 ? ` ${q.left > 950 ? nfmt(q.left / 1000, 1) + ' km' : Math.round(q.left / 50) * 50 + ' m'} kaldı.` : ''), 'steer', 'bilgi', ...b);
  }
  /** a request to the controller; once sent, only waiting is left */
  const ask = (k, t) => ATC.asked && ATC.asked(k) ? H('Kuleyi bekle, birazdan cevap verecek.', 'atc') : H(t, 'atc', 'bilgi', 'İzin iste', () => ATC.request(k));
  /** metres from the nose to the holding point of the take-off runway */
  /** established on the last miles before the runway */
  const inisYer = () => FLT.ph === 'yaklaşma' && S.ac.ldFlap < 3 && S.ctl.flap >= S.ac.ldFlap && S.gearPos > .9 && S.vs > -1300 && iniste();
  const iniste = () => { const f = final(); return !!f && f.d > 0 && f.d < 6 && Math.abs(f.off) < 500 && Math.abs(f.gs) < 250; };
  const holdNow = () => { const F = FLT, a = APTS[F.from], r = a && GEO.rwy(a, F.rwy), h = r && holdPt(a, r), n = aheadPt(); return h ? Math.hypot(h[0] - n[0], h[1] - n[1]) : 1e9; };
  function taxiHint(V, ac, c, th, auto, hard, kalkis) {
    if (!engOn()) return H('Motorları çalıştır.', 'eng', 'bilgi', 'Çalıştır', () => engines(true)); if (S.eng.some(e => !e.fail && e.run === 0) && S.gs < 1) return H('Motorlar açılıyor, yarım dakika bekle.', 'eng', 'bilgi', ...kalkis);
    if (typeof ATC !== 'undefined' && ATC.clr && !ATC.clr.taxi && S.gs < 4) return helped() ? H('Taksi iznini bekliyoruz.', 'atc') : ask('taksi', 'Pist başına gitmek için izin iste.'); if (c.flap < 1 && ac.toFlap && (!auto || S.gs > 8 && FLT.phT > 25)) return flapH(ac.toFlap, 'Kalkış için flapları aç.'); if (!S.lt.taxi && !auto && S.gs < 3) return lamp({ taxi: 1 }, 'Taksi ışığını yak.'); if (c.park) return H('Park frenini bırak.', 'park', 'bilgi', 'Bırak', () => { c.park = 0; });
    const cl = typeof ATC === 'undefined' || !ATC.cleared || ATC.cleared.kalkis, hp = holdNow(); if (hp < 170 && !cl) { if (!helped() && !(ATC.asked && ATC.asked('kalkis'))) return ask('kalkis', 'Piste yaklaştık: kalkış izni iste.'); if (hp < 60) return S.gs > 2 ? H('Pist çizgisi burada: dur ve kalkış iznini bekle.', 'brk', 'uyari') : H('Güzel, burada bekle: kule kalkış izni verecek.', 'atc'); if (S.gs > 12) return H('Pist çizgisine geldik: yavaşla.', 'brk'); } if (hp < 60 && cl && S.gs > 1) return H('Kalkış izni geldi: piste gir, orta çizgiye dön.', 'steer');
    if (S.gs < 1) return H(th < .1 ? 'Gazı azıcık aç; uçak yürüyünce kıs.' : 'Uçak ağır, birazdan yürüyecek. Yürümezse gazı biraz daha aç.', 'thr', 'bilgi', ...kalkis); return steerH(FLT.taxiPts, `Parlak çizgiyi izle: pist ${FLT.rwy}.`, ...kalkis);
  }
  function taxi2Hint(ac, c, th, auto) {
    const F = FLT, d = Math.hypot(S.x - F.sp2.x, S.z - F.sp2.z), P = canSkip('park') ? ['Park yerine geç', () => skip('park')] : ['', null]; if (S.ap.on) return H('Yavaşladık: otopilotu kapat, yerde uçağı sen sürersin.', 'apoff', 'bilgi', 'Kapat', () => { if (guid()) guid().engage(false); S.ap.on = S.ap.athr = 0; });
    if (c.rev > .1) return H('Ters itkiyi kapat.', 'rev', 'bilgi', 'Kapat', () => revGo(0)); if (c.flap > 0 && (!auto || F.phT > 12)) return H('Flapları topla.', 'flap', 'bilgi', 'Topla', () => { c.flap = 0; }); if (c.spd > .05 && (!auto || F.phT > 12)) return H('Spoyleri kapat.', 'spd', 'bilgi', 'Kapat', () => { c.spd = 0; }); if ((S.lt.land || S.lt.strobe) && (!auto || F.phT > 12)) return H('Pistten çıktık: iniş ışıklarını kapat.', 'lights', 'bilgi', 'Kapat', () => { S.lt.land = S.lt.strobe = 0; S.lt.taxi = 1; });
    if (d < 14) return S.gs > 2 ? H('Park yerindesin: frene bas ve dur.', 'brk') : H('Durduk: park frenini çek.', 'park', 'bilgi', 'Park freni', () => { c.park = 1; }); if (c.park) return H('Park frenini bırak.', 'park', 'bilgi', 'Bırak', () => { c.park = 0; }); if (S.gs < 1 && th < .1) return H('Gazı azıcık aç; uçak yürüyünce kıs.', 'thr', 'bilgi', ...P); if (d < 90 && S.gs > (d < 40 ? 8 : 11) + (slowPk ? -4 : 0) && (slowPk = 1)) { const q = F.taxi2Pts && F.taxi2Pts.length > 1 ? onPath2(F.taxi2Pts) : null, y = q && Math.abs(q.turn) > 16 ? (q.turn > 0 ? ' ve sağa kır' : ' ve sola kır') : ''; return H(`Park yeri çok yakın: iyice yavaşla${y}.`, 'brk'); } slowPk = 0; return steerH(F.taxi2Pts, `Parlak çizgiyi izle: park yeri ${F.standTo}.`, ...P);
  }
  /** on the runway and in the first seconds of flight */
  function toHint(V, ac, c, th, auto, hard) {
    const F = FLT; if (S.gnd) {
      if (!engOk() && S.eng.some(e => e.fail)) return S.ias > V.v1 - 5 ? H('Motor durdu ama hız yeterli: devam et, burnu ortada tut!', 'rud', 'acil') : S.gs > 5 ? H('Motor durdu: gazı kapat, fren yap!', 'brk', 'acil', 'Durdur', () => { revGo(1); c.abrk = 3; c.brk = 1; }) : H('Motor arızalı, kalkış yok. Güvenle durdun.', '', 'uyari', 'Uçuşu bitir', () => end()); if (!engOn()) return H('Motorları çalıştır.', 'eng', 'bilgi', 'Çalıştır', () => engines(true));
      if (S.gs < 30 && typeof ATC !== 'undefined' && ATC.clr && ATC.clr.lineup && !ATC.cleared.kalkis) return th > .3 ? H('Kalkış izni yok: gazı kapat, bekle.', 'thr', 'uyari', 'Kapat', () => { c.thr.fill(0); }) : H(Math.abs(wrap180(S.hdg - GEO.rwy(APTS[F.from], F.rwy).hdg)) > 6 ? 'Orta çizgiye dön ve orada dur.' : 'Frende bekle: öndeki uçak kalkınca izin gelecek.', 'brk'); if (S.gs < 40 && canSkip('kalkis')) return H('Kalan pist kısa: kalkışa pist başından başla.', 'skip', 'uyari', 'Pist başına geç', () => skip('kalkis')); if (c.flap === 0 && ac.toFlap) return flapH(ac.toFlap, 'Flapsız kalkılmaz: flapları aç.'); if (c.flap > ac.toFlap + 1) return flapH(ac.toFlap, 'Flap kalkış için fazla açık.'); if (c.spd > .05 && th < .5) return H('Spoyleri kapat.', 'spd', 'uyari', 'Kapat', () => { c.spd = 0; });
      if (!auto && !(S.lt.land && S.lt.strobe) && S.gs < 40) return lamp({ land: 1, strobe: 1 }, 'Kalkıştan önce iniş ışıklarını yak.'); if (c.park) return H('Hazırsan park frenini bırak.', 'park', 'bilgi', 'Bırak', () => { c.park = 0; }); if (S.gs < 30 && th < .5 && Math.abs(wrap180(S.hdg - GEO.rwy(APTS[F.from], F.rwy).hdg)) > 8) return H(S.gs < 2 ? 'Azıcık gaz ver, burnu orta çizgiye çevir.' : 'Önce burnu orta çizgiye çevir, sonra gaz ver.', S.gs < 2 ? 'thr' : 'rud'); if (th < .82 && S.ias < V.v1) return H('Gaz kolunu yavaşça en ileri it.', 'thr'); if (c.brk > .1) return H('Freni bırak.', 'brk', 'uyari'); if (S.ias < V.vr - 3) return H(`Orta çizgide kal. Hız ${Math.round(V.vr)} olunca burnu kaldır.`, 'rud'); return H(`Şimdi burnu yavaşça kaldır: ${kol()}.`, 'pitch', 'uyari');
    }
    if (S.vs > 200 && c.gear && !ac.gearFix && S.ra > 60 && (!auto || S.ra > 400)) return H('Yükseliyoruz! Tekerlekleri topla.', 'gear', 'bilgi', 'Topla', () => { c.gear = 0; }); if (S.ra > 40 && S.ias < V.v2 - 4 || S.pit > 19) return H('Burnu biraz indir, hız düşmesin.', 'pitch', 'uyari'); if (Math.abs(S.rol) > 10) return H('Kanatları düzelt.', 'roll'); const yv = zz() < 1 && S.ias > V.v2 + 8; if (S.pit < (yv ? 9 : zz() < 1 ? 4 : S.ra < 400 ? 10 : 7) && S.vs < (yv ? 800 : zz() < 1 ? 350 : S.ra < 400 ? 1800 : 1500)) return H('Burnu biraz daha kaldır.', 'pitch'); return S.ra > 500 && !S.ap.on ? H('Çok güzel kalktın! Otopilotu açabilirsin.', 'ap', 'bilgi', 'Otopilot', apGo) : H('Havalandık! Burnu böyle tut.', 'pitch');
  }
  /** descending faster than the selected speed with the engines at idle: only the spoilers help; closed again once slow */
  function fast(c, a) { const x = S.ias - Math.max(iasOf(a.selSpd), fspd(c.flap, vs()) + 8); if (!a.athr || S.ra < 1100) return null; { const f = final(); if (!a.on && FLT.ph === 'yaklaşma' && f && f.d > .5 && Math.abs(f.off) < 2500 && S.vs < -1700 && f.gs < 150) return H('Hızlı alçalıyorsun: burnu biraz kaldır, uçak da yavaşlar.', 'pitch', 'uyari', 'Otopilot', apGo); } if (c.spd > .05) return x < 6 || S.vs > -300 && x < 25 ? H('Yavaşladık: spoyleri kapat.', 'spd', 'bilgi', 'Kapat', () => { c.spd = 0; FLT.spdKap = FLT.t; }) : H('Spoyler açık, yavaşlıyoruz. Biraz bekle.', 'spd'); const zu = x > (S.type === 'f16' ? 45 : 25) && S.vs < -700; if (!zu) FLT.hizT = 0; else if (!FLT.hizT) FLT.hizT = FLT.t; /* the wanted speed has just dropped: give the aircraft time to slow down by itself */ return !yok('spd') && zu && FLT.t - FLT.hizT > 15 && !(FLT.t - FLT.spdKap < 40) ? H('Hızlıyız: spoyleri aç, uçak yavaşlasın.', 'spd', 'uyari', 'Spoyler', () => { c.spd = 1; }) : null; }
  /** speed (kt) wanted d NM before the threshold; the strip on the screen uses the same figures */
  const finSpd = (d, V = vs()) => { const s = HIZ[cls(S.type)].son; const q = zOf(S.type) < 1 ? d / .32 : d; return q > 8 ? s[0] : q > 5 ? s[1] : V.vapp; };
  /** low, beside the runway, and the present track does not lead back onto it */
  const yanda = f => { const w = (f.r.w || 45) / 2 + 10, po = f.off + Math.tan(clamp(wrap180(S.trk - f.r.hdg), -40, 40) * D2R) * Math.max(0, f.d) * NM; return S.ra < 260 && Math.abs(f.off) > w && Math.abs(po) > w && po * f.off > 0; };
  function appHint(V, ac, c, a, auto) {
    const F = FLT, f = final(); if (!f) return H('Piste hizalan.'); const app = a.lat === 'LOC' || ['GS', 'FLARE'].includes(a.ver) || a.armLoc || a.armGs, A = F.plan.A, Zk = zz(), ters = Math.abs(wrap180(S.trk - f.r.hdg)) > 110 || F.dtg > Math.max(f.d, 0) + 6 * Zk, dN = ters ? Math.max(f.d, F.dtg) : f.d, d1 = dN / (Zk < 1 ? .45 : 1), near = !ters && f.d < A.L + 1.5 * Zk && Math.abs(f.off) < 4000 * Zk, need = d1 < 5 ? ac.ldFlap : d1 < 7 ? ac.ldFlap - 1 : d1 < 11 ? flA() : ac.ldFlap > 1 && Zk === 1 ? 1 : 0, late = auto ? 1.2 : 0;
    if (S.ra < 45) return a.on ? H('Otopilot tekerlekleri koyuyor, izle.') : H('Gazı kapat, burnu çok az kaldır ve bekle.', 'pitch', 'uyari');
    if (!F.acil && F.dtg < A.L + 3 && S.ra > 60 && (S.ra < 500 && (f.gs > 260 || Math.abs(f.off) > 120 && f.d < 1.5 || yanda(f) || f.d < 1.2 && S.gearPos < .5) || f.d < -.25 && S.ra > 120 && f.dist < 6)) return H('Bu yaklaşma olmadı. Pas geç, yeniden deneriz.', 'toga', 'uyari', 'Pas geç', gaGo); if (S.ra < 130 && !a.on) return S.vs > -250 && S.ra > 45 ? H('Alçalmayı kestin: burnu azıcık indir.', 'pitch', 'uyari') : H('Pistin sonuna bak. Birazdan burnu hafifçe kaldıracaksın.', 'pitch');
    if (!S.belts) return beltH(1, 'İnişe geçiyoruz: kemer ışığını yak.'); if (d1 < 6.5 - late && !c.gear) return H('Piste az kaldı: tekerlekleri aç.', 'gear', 'uyari', 'Tekerlek', () => { c.gear = 1; });
    if (a.on && !yok('spd') && a.ver !== 'GS' && S.ra > 1500 && F.dtg > A.L * .6) { const e = S.alt - profAlt(F.dtg); if (e > 900) yuksek = 1; else if (e < 250) yuksek = 0; if (yuksek && c.flap < ac.ldFlap - 1) return c.spd < .3 ? H('Yüksekte kaldık: spoyleri aç, daha hızlı alçalalım.', 'spd', 'uyari', 'Spoyler', () => { c.spd = 1; }) : H('Spoyler açık, hızlı alçalıyoruz. Biraz bekle.', 'spd'); }
    const q = fast(c, a); if (q) return q; if (!a.on && near && !F.goAround && S.vs > (yukC ? 50 : 350) && f.gs > -150 && Math.abs(S.rol) < 8) { yukC = 1; return H('Uçak yükseliyor: burnu azıcık indir.', 'pitch', 'bilgi', 'Otopilot', apGo); } yukC = 0; if (near && d1 < 12 && c.flap < need && !(auto && d1 > need / ac.ldFlap * 4.2)) { const n = c.flap + 1; return S.ias < ac.vfe[n] - 3 ? H('Yavaş uçabilmek için flapı bir kademe aç.', 'flap', 'bilgi', `Flap ${ac.flapN[n]}`, () => { c.flap = n; }) : iasOf(a.selSpd) < ac.vfe[n] - 6 && a.athr ? H('Yavaşlıyoruz: flap için biraz bekle.', 'flap') : H(`Flap için hızı ${Math.round(ac.vfe[n] - 8)} altına indir.`, 'thr', 'bilgi', 'Yavaşla', () => yavasla(ac.vfe[n] - 12, n)); }
    if (d1 < 9 && (!auto || d1 < 5)) { if (!S.lt.land) return lamp({ land: 1 }, 'İniş ışıklarını yak.'); if (!c.arm && !yok('spd')) return H('Spoyleri kur: teker değince kendisi açılsın.', 'arm', 'bilgi', 'Kur', () => { c.arm = 1; }); if (!c.abrk && !yok('abrk')) return H('Otomatik freni kur: yere değince uçak kendi frenlesin.', 'abrk', 'bilgi', 'Kur', () => { c.abrk = 2; }); }
    if (a.on) {
      if (above()) return H('Biraz yüksekteyiz: otopilot daha hızlı alçalsın.', 'vs', 'bilgi', 'Hızlı alçal', catchGs); if (!app && (a.selAlt > clrAlt() + 150 && a.ver !== 'GS') && S.alt > clrAlt() + 200 && said()) return altH('Alçalmaya devam'); const izin = f.d < A.L + 2 || typeof ATC !== 'undefined' && ATC.clr && ATC.clr.app; if (!app && izin && f.d > 2 && f.dist < 28) return H('Yaklaşma izni var: otopilotu piste bağla.', 'app', 'uyari', 'Piste bağla', appGo); if (!app && f.d <= 2 && F.dtg < A.L + 2) return H('Otopilot piste bağlı değil: kumandayı al ya da pas geç.', 'toga', 'uyari', 'Pas geç', gaGo);
      if (f.d < 4.5 * (zz() < 1 ? .28 : 1) && f.d > 0 && F.dtg < A.L + 2 && !['GS', 'FLARE'].includes(a.ver)) return S.ra > 400 && (F.t - F.appT < 8 || f.gs < 0 && f.gs > -400 && f.d > 1 && S.vs > -S.gs * 5.31 + 150 || a.ver === 'VS' && f.gs > 0 && f.gs / Math.max(60, -S.vs - S.gs * 5.31) * 60 < f.d / Math.max(40, S.gs) * 3600 * .7) ? H('Otopilot iniş hattını yakalıyor, birkaç saniye bekle.') : H(f.gs > 150 ? 'Çok yüksek kaldık, otopilot inemez: pas geç.' : 'Otopilot iniş hattını yakalayamadı: pas geç.', 'toga', 'uyari', 'Pas geç', gaGo); if (near && a.athr && f.d < 5 * (zz() < 1 ? .5 : 1) && S.ra > 250 && iasOf(a.selSpd) > V.vapp + 14 && c.flap >= ac.ldFlap - 1) return H('İniş için hızlıyız: hızı iniş hızına indir.', 'spd', 'uyari', 'İniş hızı', () => { spdOto(); a.selSpd = Math.round(V.vapp); }); if (S.ra < 500) return H('Otopilot indiriyor. Pisti izle.'); if (f.d < 5 && a.ver === 'GS' && WX.vis > 1500 && S.gearPos > .9 && S.ias < V.vapp + 15 && c.flap >= ac.ldFlap - 1) return H('Her şey hazır. Elle indirirsen daha çok puan alırsın.', 'apoff', 'bilgi', 'Elle indir', handLand); return H(`Otopilot piste yaklaşıyor. ${mil(near ? f.d : F.dtg)} kaldı.`, 'skip', 'bilgi', ...(canSkip('final') && f.d > 14 ? ['Son yaklaşmaya geç', () => skip('final')] : ['', null]));
    }
    if (!near) return byHand(V);
    // by hand on the final: a wanted track and a wanted rate of descent, told as one small correction
    const d = Math.max(.25, f.d), tgt = a.athr ? iasOf(a.selSpd) : f.d > (zOf(S.type) < 1 ? 2 : 5) ? iasOf(planSpd()) : V.vapp, b = S.ra > (Zk < 1 ? 500 : 900) ? ['Otopilot', apGo] : ['', null], K = (t, el, k = 'bilgi') => H(t, el, k, ...b), want = clamp(-Math.atan2(f.off, d * 750) * R2D, -28, 28), e = wrap180(f.r.hdg + want - S.trk), tol = Math.max(1.5, Math.min(5, d));
    if ((S.ias < V.vls - 2 && c.flap >= ac.ldFlap - 1 || S.ias < V.vls - 8) && !(a.athr && S.ias > V.vls - (Zk < 1 ? 5 : 11))) return K('Yavaş kaldın: gazı aç, burnu azıcık indir.', 'thr', 'uyari'); if (Math.abs(S.rol) > 28) return K('Fazla yattın: kanatları düzelt.', 'roll', 'uyari');
    if (Math.abs(e) > tol) return S.rol * e > 0 && Math.abs(S.rol) > clamp(Math.abs(e) * 1.2, 4, 18) ? K('Güzel, dönüyorsun. Birazdan kanatları düzelt.', 'roll') : K(`Pist ${Math.abs(f.off) < 40 || f.off * e > 0 ? 'hizası için' : f.off > 0 ? 'solunda:' : 'sağında:'} hafifçe ${e > 0 ? 'sağa' : 'sola'} yat.`, 'roll'); if (Math.abs(S.rol) > 5) return K('Hizadasın: kanatları düzelt.', 'roll');
    if (!a.athr && Math.abs(S.ias - tgt) > 12) return H(`Hız ${Math.round(S.ias / 5) * 5}, ${Math.round(tgt)} olmalı: gazı ${S.ias > tgt ? 'kıs' : 'aç'}.`, 'thr', f.d < 4 ? 'uyari' : 'bilgi', S.ra > 300 ? 'Otomatik gaz' : '', () => { F.spdEl = 0; F.spdSet = 0; a.selSpd = planSpd(); a.athr = 1; if (a.lat !== 'LOC' && guid()) guid().mode('NAV', null); });
    const g3 = S.gs * 5.31, on = f.d < A.dF + .4 || f.gs > 0, vw = on ? -g3 - clamp(f.gs * 2.2, -g3, 700) : clamp((clamp(S.alt, A.hIf, A.hIf + 400) - S.alt) * 2, -900, 900), dv = lerp(S.vs, vsP(), .6) - vw, tv = clamp(170 + d * 45, 200, 480) * (1 + (WX.k || 0) * .8);          // gusts alone are no mistake of the player
    if (dv > tv) return K(f.gs > 60 && on ? 'Yüksektesin: burnu azıcık indir.' : on ? 'Alçalma zamanı: burnu azıcık indir.' : 'İrtifayı koru: burnu azıcık indir.', 'pitch'); if (dv < -tv) return K(f.gs < -60 && on ? 'Alçaktasın: burnu azıcık kaldır.' : 'Hızlı alçalıyorsun: burnu azıcık kaldır.', 'pitch', S.ra < 700 ? 'uyari' : 'bilgi');
    return H(f.d < 6 ? 'Çok güzel: 2 beyaz, 2 kırmızı ışık doğru yol.' : `Hizadasın, böyle devam. Piste ${mil(f.d)}.`);
  }

  // =============================================================== tick
  let trT = 0;
  /** co-pilot switched on while going around: he must follow the new route, not the runway he is flying over */
  function copGa() { const F = FLT; if (!F.goAround || S.gnd || !copilot() || PILOT.stage !== 'approach' || F.dtg < (F.kisa ? 10 : 20) || !PILOT.X) return; const x = PILOT.X(); x.stage = PILOT.stage = 'goaround'; x.t = x.k = 0; }
  let slowPk = 0;
  /** who is flying: seconds in the air per pilot, who made the take-off and the landing ('sen' | 'oto' | 'cop') */
  function who(dt) {
    const F = FLT, k = copilot() ? 'cop' : S.ap.on ? 'oto' : 'sen', q = F.kim; if (S.gnd) { if (F.ph === 'kalkış' && S.gs > 60) q.kalkis = k; return; } q[k] += dt; if (S.ra > 2500) q.el = 0; else if (k === 'sen' && S.ra < 1500 && Math.max(Math.abs(S.ctl.ail), Math.abs(S.ctl.ele)) > .04) q.el = (q.el || 0) + dt; if (k !== 'sen') { q.ra = S.ra; q.son = k; }
  }
  /** Call every frame with simulated seconds (any size; long steps are split). */
  /** sets the co-pilot's own stage; he works out the rest */
  const copGo = st => safe(() => { const x = PILOT.X(); x.stage = PILOT.stage = st; x.t = x.k = 0; x.path = null; return true; }, false);
  /** the co-pilot never stays in a stage that leads nowhere: past the runway without landing he goes around; the little aircraft joins the circuit at circuit height */
  function copBak() {
    const F = FLT; if (!copilot() || S.gnd || S.crash || S.eng.every(e => e.fail) || typeof PILOT.X !== 'function') return; const st = PILOT.stage, f = final();
    if (st === 'approach' && f && f.d < -.2 && S.ra > 150 && Math.abs(f.off) < 3000 && Math.abs(wrap180(S.trk - f.r.hdg)) < 60) { note('Yüksek kaldık, bir tur daha atıyoruz.', 'uyari'); copGo('goaround'); }
    else if (st === 'approach' && f && f.r.len && f.d * NM < -Math.max(900, f.r.len * .4) && S.ra < 150 && S.ra > .5 && F.ga < 3 && !S.eng.some(e => e.fail)) { note('Pistin yarısı geride kaldı: tekrar deniyoruz.', 'uyari'); copGo('goaround'); }
    else if (st === 'takeoff' && S.ra > 400 && S.alt > F.crzFt - 350) { safe(() => { S.ap.app = 0; AP.mode('NAV', 'VNAV'); }); copGo('climb'); }
    else if (F.tur && F.wps[S.ap.wp] && ['cruise', 'climb', 'descent'].includes(st) && (st === 'descent' || F.wps[S.ap.wp].k !== 'dep' && F.wps[S.ap.wp].k !== 'yol')) copGo('approach');
    else if (F.type === 'c172' && (st === 'again' || st === 'goaround' && S.ra > 450)) { safe(() => { S.ap.app = 0; AP.mode('NAV', 'VNAV'); }); S.ctl.flap = 0; S.ap.selSpd = 76; copGo(S.alt < F.crzFt - 60 ? 'climb' : 'descent'); }
  }
  function tick(dt) { while (dt > 0 && FLT && !FLT.done) { const h = Math.min(dt, .5); tick1(h); dt -= h; } }
  function tick1(dt) {
    if (last.vs !== undefined && dt > 0) vsR += (clamp((S.vs - last.vs) / dt, -1500, 1500) - vsR) * Math.min(1, dt / .8); if (last.ias !== undefined && dt > 0) iaR += (clamp((S.ias - last.ias) / dt, -8, 8) - iaR) * Math.min(1, dt / 1.5);
    const F = FLT; F.t += dt; F.phT += dt; who(dt); if (S.ra > 200 && !S.gnd && F.from === F.to && F.rwy !== F.rwyTo) F.rwy = F.rwyTo;          // back to the same airport: from now on only the landing runway counts
    if (S.crash) {
      F.crT = (F.crT || 0) + dt; if (!F.crash) { const c = S.crash, v = Math.min(Math.abs(num(c.vs)), last.vs === undefined ? 1e9 : Math.abs(num(last.vs))), h = num(c.hiz || last.gs); F.crash = clone(c); F.tarla = !!c.tarla; F.denize = !F.tarla && F.td && F.td.pist && last.gnd && num(last.gs) < 90 ? 1 : 0; F.ditch = F.tarla || !!F.denize || GEO.surface(S.x, S.z) === 'water' && v < 750 && h < 175 && Math.abs(num(last.rol)) < 14; F.landTod = WX.tod; log(F.denize ? 'Yerde suya girdik: herkes sağ' : F.tarla ? 'Araziye acil iniş: herkes sağ' : F.ditch ? 'Suya iniş: herkes tahliye edildi' : 'Kaza: ' + (c.neden || 'bilinmiyor'), F.ditch ? 'uyari' : 'kotu'); } if (F.crT > 3) end(); return;
    }
    trT += dt; if (trT > .5) { track(); blendWx(); chkWatch(); fmcSpd(); watchHint(trT); copGa(); copBak(); trT = 0; } rewayTick(dt); if (F.turbArea) { F.turbArea.t += dt; if (F.turbArea.t > F.turbArea.d) { F.turbArea = null; log('Türbülans bitti'); } }
    phases(dt); if (F.done) return; comfort(dt); rules(dt); skyTick(dt); tcasTick(dt); arizaTick(dt); hucreTick(dt); gorevTick(dt); gokTick(dt); tdFollow(); if (F.done) return; if (F.hasta) F.hasta.t += dt;
    if (choice) { choice.t = (choice.t || 0) + dt; const h = choice.k === 'hucre'; if (choice.t > (h ? 100 : 240) || F.ph === 'yaklaşma' || S.gnd) { if (F.sc === 'saglik' && !S.gnd) { note('Karar gecikti: yardımcı pilot en yakın meydanı seçti.', 'uyari'); F.gecKarar = 1; choose('divert'); } else choose(h ? 'dolan' : 'devam'); } else if (copilot() && choice.t > 25) choose(choice.sec[0].k); } evT += dt; if (evT > .25) { evT = 0; for (let i = 0; i < evPlan.length; i++) { const e = evPlan[i]; if (e.if() && (F.sc || !mesgul())) { evPlan.splice(i, 1); fire(e.k, e); break; } } }
    if (F.ph === 'seyir' && F.phT > 40 && F.nPax && F.type !== 'c172' && !F.gorev && !F.konf.ikram && !F.ikramT && !(F.konf.puruz > .1)) { F.ikramT = 1; cabinService(); } if (S.fuel < FUELB[F.type] * .22 && !S.gnd && !F.yakitUy) { F.yakitUy = 1; log('Yakıt çok az', 'kotu'); note('Yakıt çok az: en kısa yoldan in.', 'kotu'); }
    last.nz = num(S.nz) || 1; last.vs = S.vs; last.gs = S.gs; last.ias = S.ias; last.rol = S.rol; last.gnd = S.gnd;
  }

  // =============================================================== scoring
  const landWord = v => v < 60 ? 'Tereyağı gibi' : v < 160 ? 'Kadife gibi' : v < 250 ? 'Çok güzel' : v < 400 ? 'Normal, sağlam' : v < 600 ? 'Sertçe' : v < 900 ? 'Çok sert' : 'Tehlikeli derecede sert';
  const vsPts = v => v < 40 ? 95 : v <= 180 ? 100 : v <= 250 ? lerp(100, 92, (v - 180) / 70) : v <= 400 ? lerp(92, 70, (v - 250) / 150) : v <= 600 ? lerp(70, 35, (v - 400) / 200) : v <= 900 ? lerp(35, 5, (v - 600) / 300) : 0;
  /** t: FLT.td-like {vs,nz,ias,vref,off,dist,len,bounces,rol,pist,cross} → {puan 0..100, ayr:[{ad,deger,puan,not}]} */
  function scoreLanding(t) {
    if (!t) return { puan: 0, ayr: [] }; const zone = t.len ? clamp(t.len / 3, 450, 900) : 700, dP = t.dist >= 150 && t.dist <= zone ? 100 : t.dist < 0 ? 0 : t.dist < 150 ? lerp(35, 100, t.dist / 150) : Math.max(0, 100 - (t.dist - zone) / 6), off = Math.abs(t.off), oP = off <= 3 ? 100 : Math.max(0, 100 - (off - 3) * 6), dv = t.tek && FLT && t.tek >= AC[FLT.type].nEng && t.ias > t.vref ? Math.max(0, t.ias - t.vref - 30) : t.ias - t.vref, vP = dv >= -8 && dv <= 10 ? 100 : dv > 10 ? Math.max(0, 100 - (dv - 10) * 5) : Math.max(0, 100 - (-8 - dv) * 7), gP = t.nz <= 1.35 ? 100 : Math.max(0, 100 - (t.nz - 1.35) * 90);
    let p = vsPts(t.vs) * .45 + gP * .1 + oP * .17 + dP * .16 + vP * .12 - t.bounces * 8 - (Math.abs(t.rol) > 6 ? 8 : 0); p = Math.min(p, vsPts(t.vs) + 25); if (t.vs > 900) p = Math.min(p, 20); if (!t.pist) p = Math.min(p, 25); else if (t.cross > 15) p += 4; if (t.govde) p = Math.min(p, 15);
    return { puan: clamp(Math.round(p), 0, 100), ayr: [{ ad: 'Dikey hız', deger: `${Math.round(t.vs)} ft/dk`, puan: Math.round(vsPts(t.vs)), not: landWord(t.vs) }, { ad: 'Teker değme kuvveti', deger: `${nfmt(t.nz, 2)} g`, puan: Math.round(gP) }, { ad: 'Orta çizgi', deger: t.pist ? `${nfmt(off, 1)} m` : 'pist dışı', puan: Math.round(t.pist ? oP : 0) }, { ad: 'Değme noktası', deger: t.pist ? `eşikten ${nfmt(Math.round(t.dist))} m` : '–', puan: Math.round(t.pist ? dP : 0) }, { ad: 'Hız', deger: `${Math.round(t.ias)} knot, hedef ${Math.round(t.vref)}`, puan: Math.round(vP) }] };
  }
  /** 0..100: how much the player flew himself. Take-off 30 %, landing 40 %, time in the air 30 %; skipped parts do not count. {puan, inis, txt} or null */
  function command() {
    const k = FLT.kim, sis = FLT.sc === 'sis' || FLT.td && FLT.td.vis < 800, P = { sen: 100, oto: 65, cop: 0 }, air = k.sen + k.oto + k.cop, q = []; if (k.kalkis) q.push([.3, P[k.kalkis]]); if (k.inis) q.push([.4, sis && k.inis === 'oto' ? 100 : P[k.inis]]); if (air > 20) q.push([.3, 100 * (k.sen + k.oto * .95) / air]); if (!q.length) return null; const w = q.reduce((a, b) => a + b[0], 0), v = Math.round(q.reduce((a, b) => a + b[0] * b[1], 0) / w);
    return { puan: v, txt: k.inis === 'cop' ? 'inişi yardımcı pilot yaptı' : k.inis === 'oto' ? sis ? 'siste otomatik iniş doğru seçimdi' : S.ap.on || k.ra < 150 ? 'inişi otopilot yaptı' : 'inişte kola hiç dokunmadın' : k.kalkis === 'cop' ? 'kalkışı yardımcı pilot yaptı' : v < 90 ? 'yolun bir kısmını yardımcı pilot uçtu' : 'elle uçtun' };
  }
  /** the tip shown in the summary has to be about the fault named before it */
  function tipFor(l, k, t) { if (!k || !l.length || t && t.govde) return l[0] || ''; const re = { inis: /kondun|gazı kapat|Orta çizgi|hızlıydın/, konfor: /Freni|Dönüşlerde|kemer/ }[k]; return re && l.find(q => re.test(q)) || ''; }
  /** short reason for a part of the score that lost points */
  function why(k, t, L, V, late) {
    const K = FLT.konf; if (k === 'inis') { if (!t) return ''; if (!t.pist) return 'piste inmedin'; if (t.govde) return 'tekerlekler kapalıyken gövde üstü indin'; const d = L.ayr.map((a, i) => [(100 - a.puan) * [.45, .1, .17, .16, .12][i], i]).concat([[t.bounces * 8, 5]]).sort((a, b) => b[0] - a[0])[0][1]; return [t.vs > 400 ? `${Math.round(t.vs)} ft/dk ile sert değdin` : `${Math.round(t.vs)} ft/dk ile kondun, tam puan 180 altı`, `tekerlekler sert değdi (${nfmt(t.nz, 2)} g)`, `orta çizgiden ${Math.round(Math.abs(t.off))} m kaydın`, t.dist < 300 ? 'çok erken kondun' : `eşikten ${nfmt(t.dist)} m sonra kondun`, t.ias > t.vref ? 'fazla hızlıydın' : 'fazla yavaştın', `uçak ${t.bounces} kez sekti`][d]; }
    if (k === 'konfor') return FLT.ditch ? 'acil iniş yolcuları sarstı' : FLT.yarali ? 'sallantıda kemer ışığı kapalıydı' : K.bank > 33 ? `${Math.round(K.bank)}° yattın` : K.gMax > 1.5 || K.gMin < .6 ? 'yolda ani hareketler oldu' : t && t.vs > 400 ? 'iniş yolcuları sarstı' : (K.fren || 0) > .42 ? 'çok sert fren yaptın' : late > 12 ? 'yolcular rötardan sıkıldı' : K.turbT > 30 ? 'türbülans yolcuları yordu' : 'kabin biraz sarsıldı';
    if (k === 'zaman') return `${late} dakika geç kaldık`; if (k === 'yakit') return 'plandan fazla yakıt yandı'; if (k === 'usul') { const v = V.slice().sort((a, b) => b.puan - a.puan)[0]; return v ? v.txt.replace(/^./, c => c.toLocaleLowerCase('tr')) + (V.length > 1 ? `, ${V.length - 1} hata daha` : '') : 'kontrol listesi eksik kaldı'; }
    if (k === 'emniyet') return FLT.crash && !FLT.ditch ? 'uçak kaza yaptı' : t && !t.pist ? 'pist dışına indin' : t && t.govde ? 'iniş takımı açılmadan indin' : V.some(v => v.k === 'gaz') ? 'pas geç emrine uymadın' : V.some(v => v.k === 'stall') ? 'uçak hızını yitirdi' : V.some(v => v.k === 'arazi') ? 'yere çok yaklaştın' : t && t.vs > 600 ? 'iniş tehlikeli sertlikteydi' : 'riskli anlar oldu'; return '';
  }
  /** the parts of a job in one phrase: what is missing, else the weakest one */
  function gorevTxt(g) { const n = g.k === 'gezi' ? 0 : g.adim.filter(r => !r.gecis).length - g.sonuc.length, z = g.sonuc.reduce((a, b) => b.puan < a.puan ? b : a); return n > 0 ? `${n} bölüm eksik kaldı` : z.puan < 100 ? `${z.ad} (${z.puan} puan)` : `${g.sonuc.length} bölüm tamam`; }
  /** own scoring of scenarios and jobs: [{ad, puan, w, txt}] or null */
  function ozelPuan(F) {
    const g = F.gorev, q = F.tc, a = F.ariza, o = (ad, puan, w, txt) => [{ ad, puan, w, txt }];
    if (g && g.sonuc.length) return o(g.ad, g.sonuc.reduce((s, r) => s + r.puan, 0) / Math.max(g.sonuc.length, g.k === 'gezi' ? 1 : g.adim.filter(r => !r.gecis).length), 70, gorevTxt(g));
    if (F.sc === 'kus') return F.ditch || F.td ? o('Süzülüş', F.td && F.td.pist && !F.ditch ? 100 : 95, 50, F.td && F.td.pist && !F.ditch ? 'Motorsuz uçağı piste indirdin' : 'Motorsuz uçaktan herkes sağ çıktı') : null;
    if (F.sc === 'saglik') return F.divert === 'sağlık' ? o('Hasta', F.gecKarar ? 75 : 100, 45, F.gecKarar ? 'Karar geç geldi ama hasta yetişti' : 'Hasta hastaneye yetişti') : o('Hasta', 25, 45, 'Ağır hastayla yola devam ettin');
    if (F.sc === 'yakit') { const m = Math.round(S.fuel / FUELB[F.type] * 60); return o('Yakıt', F.ga ? 75 : 100, 30, F.ga ? `Pas geçtin ama yakıt yetti: ${m} dakikalık kaldı` : `İlk denemede indin, ${m} dakikalık yakıt kaldı`); }
    if (F.sc === 'tcas') return o('Kaçış', q && q.ra ? 100 - Math.max(0, q.ters - 2) * 6 : 60, 45, q && q.ra ? (q.ters < 8 ? 'Emre hemen uydun' : 'Emre geç uydun') : 'Uyarı yaşanmadı'); if (F.sc === 'pistdolu') return o('Pas geçme', F.gaUy ? 100 : 25, 45, F.gaUy ? 'Emri hemen uyguladın' : 'Pas geçmedin'); if (F.sc === 'makas') return o('Kaçış', F.makas && F.makas.gec ? 100 : 30, 45, F.makas && F.makas.gec ? 'Tereddüt etmeden pas geçtin' : 'Makasın içinden devam ettin');
    if (F.sc === 'basinc') { const d = F.acilAl; return o('Acil alçalma', d && d.son ? 100 - Math.max(0, d.t - 330) * .2 : 30, 45, d && d.son ? `Güvenli yüksekliğe ${Math.round(d.t / 60)} dakikada indin` : 'Alçalma eksik kaldı'); }
    if (a && (F.sc || a.bitti)) return o('Arıza listesi', a.bitti ? 100 - Math.max(0, (a.sure || a.t) - 120) * .15 : a.gizli ? 100 : 40, F.sc ? 40 : 14, a.bitti || a.gizli ? (num(a.sure) > 200 ? 'Adımlar biraz uzun sürdü' : 'Bütün adımlar yapıldı') : 'Adımlar eksik kaldı'); return null;
  }
  /** Builds the report of the present flight (also usable during the flight as a preview). */
  function build() {
    const F = FLT, full = F.mode === 'tam', t = F.ditch && !(F.td && F.td.pist) ? null : F.td, L = scoreLanding(t), acc = !!F.crash && !F.ditch, ok = !acc && !!(t || F.ditch || F.rtoOk), parts = [], iyi = [], kotu = [], add = (k, ad, puan, w, txt) => parts.push({ k, ad, puan: clamp(Math.round(puan), 0, 100), agirlik: w, txt });
    if (t) add('inis', 'İniş', L.puan, 34, `${Math.round(t.vs)} ft/dk: ${landWord(t.vs).toLocaleLowerCase('tr')}${t.bounces ? `, ${t.bounces} sekme` : ''}`); else if (F.rtoOk) add('inis', 'Kalkış iptali', 95, 34, 'Pistte güvenle duruldu'); else add('inis', 'İniş', F.ditch ? F.td && F.td.vs > 350 ? 70 : 85 : 0, 34, F.ditch ? F.tarla ? 'Araziye kontrollü iniş' : 'Suya kontrollü iniş' : acc ? 'Kaza' : 'İniş yapılmadı');
    const oz = !acc && ozelPuan(F); if (oz) for (const q of oz) add(q.k || 'gorev', q.ad, q.puan, q.w, q.txt);
    if (F.yuk) add('konfor', 'Yük', F.konf.skor * .7 + F.sat * .3, 20, F.konf.skor > 80 ? 'Yük yerinden oynamadı' : 'Yük biraz sarsıldı'); else if (F.nPax) add('konfor', F.vip ? 'Misafirler' : 'Konfor', F.konf.skor * .55 + F.sat * .45, 20, `Memnuniyet %${Math.round(F.sat)}, en çok ${Math.round(F.konf.bank)}° yatış`); const late = full && ok ? Math.round(lateMin()) : 0; if (full && !F.divert) add('zaman', 'Dakiklik', late <= 5 ? 100 : late <= 15 ? 100 - (late - 5) * 2 : Math.max(0, 80 - (late - 15) * 2), 13, late <= 0 ? late < -4 ? `${-late} dakika erken` : 'Tam zamanında' : `${late} dakika geç`);
    const used = Math.max(0, F.fuel0 - S.fuel), planned = F.fuelPlan.sefer + F.fuelPlan.taksi + F.ga * KG.pas[cls(F.type)]; if (full && !F.divert) { const x = used / planned; add('yakit', 'Yakıt', x <= 1.06 ? 100 : 100 - (x - 1.06) * 220, 8, `${nfmt(Math.round(used / 10) * 10)} kg yandı, plan ${nfmt(Math.round(planned / 10) * 10)} kg`); }
    const V = Object.values(F.ihlal).filter(v => v.on), ck = Object.values(F.chk), ckP = ck.length ? ck.reduce((a, b) => a + b, 0) / ck.length : 1; add('usul', 'Usuller', 100 - V.reduce((s, v) => s + v.puan * 1.4, 0) - (1 - ckP) * 22, 15, `${V.length ? V.length + ' hata' : 'Hatasız'}, kontrol listesi %${Math.round(ckP * 100)}`);
    let safe = 100; const on = k => F.ihlal[k] && F.ihlal[k].on; if (acc) safe = 0; else { if (on('stall')) safe -= 30; if (on('arazi')) safe -= 25; if (on('gaz')) safe -= 35; if (t && t.vs > 600) safe -= 30; if (t && !t.pist) safe -= 45; if (t && t.govde) safe -= F.acil ? 25 : 60; if (F.yarali) safe -= 15; if (full && S.fuel < FUELB[F.type] * .15) safe -= 20; if (cls(F.type) !== 'f' && (F.konf.gMax > 2 || F.konf.gMin < .2)) safe -= 15; if (F.tc && F.tc.ters > 14) safe -= 20; if (F.hasta && F.hasta.risk) safe -= 15; } add('emniyet', 'Emniyet', safe, 18, acc ? 'Uçak kaza yaptı' : safe > 90 ? 'Güvenli uçuş' : 'Riskli anlar oldu');
    const cmd = command(); if (cmd && ok) add('kumanda', 'Kumanda', cmd.puan, full ? 16 : 40, cmd.txt);
    const W = parts.reduce((s, p) => s + p.agirlik, 0); let puan = Math.round(parts.reduce((s, p) => s + p.puan * p.agirlik, 0) / W); const acilIyi = F.acil && ok && t && t.pist && F.kim.inis !== 'cop'; if (acilIyi) puan = Math.min(100, puan + 10); if (F.denize) puan = Math.min(puan, 60); else if (F.ditch) puan = Math.max(puan, 72); if (t && t.govde && !F.acil) puan = Math.min(puan, 38); if (!ok) puan = Math.min(puan, acc ? 12 : 35);
    let st = puan >= 88 ? 5 : puan >= 74 ? 4 : puan >= 58 ? 3 : puan >= 40 ? 2 : 1; if (t && t.vs > 600) st = Math.min(st, 3); if (t && (t.vs > 400 || L.puan < 72 || Math.abs(t.off) > 15) && !(F.gorev && F.gorev.sonuc.length)) st = Math.min(st, 4); if (acc || t && t.vs > 900) st = 1; if (t && (!t.pist || t.govde) && !F.acil) st = Math.min(st, t.govde ? 1 : 2); if (F.kim.inis === 'cop') st = Math.min(st, 4);
    const tavan = st < 5 && puan >= 88 && t && F.kim.inis !== 'cop' ? t.vs > 400 ? 'daha yumuşak in' : Math.abs(t.off) > 15 ? `orta çizgiye yakın in (${Math.round(Math.abs(t.off))} m yandaydın)` : L.puan < 72 ? 'inişi iyileştir' : '' : '';   // why the stars stay below the points
    for (const p of parts) if (p.puan >= 90) iyi.push(`${p.ad}: ${p.txt}`); else if (p.puan < 60) kotu.push(`${p.ad}: ${p.txt}`); for (const v of V) kotu.push(v.txt); if (F.ga && t) iyi.push('Pas geçme kararı doğruydu');
    if (F.denize) kotu.push('Yerde suya girdik'); const tips = [], off = acc && !(t && t.pist); if (F.denize) tips.push('İnişten sonra parlak çizgiyi izle, yavaş git; “Park yerine geç” düğmesi de var.'); if (off) tips.push(S.eng.every(e => e.fail >= 1) ? 'Motorlar susunca hızını koru, yere 150 feet kala burnu yavaşça kaldır. İstersen yardımcı pilota bırak.' : 'Yer yaklaşma uyarısı gelince hemen burnu kaldır ve tam gaz ver. Zorlanırsan otopilotu aç.'); if (t && t.govde) tips.push('Yaklaşmada iniş takımını (tekerlekleri) aç: G tuşu ya da Tekerlek düğmesi. Ekranda üç yeşil yanmalı.'); if (t && !off && F.kim.inis !== 'cop') { if (t.vs > 250) tips.push('Pist eşiğini geçince gazı kapat ve burnu 2–3 derece kaldır; uçak kendi kendine otursun.'); if (t.dist > 900) tips.push('Uzun kondun: yaklaşmada hızı ve pist yanındaki iki beyaz iki kırmızı ışığı koru.'); if (Math.abs(t.off) > 6) tips[Math.abs(t.off) > 10 && t.vs < 400 ? 'unshift' : 'push']('Orta çizgi iki tekerleğin arasında kalsın; küçük dümen hareketleri yeter.'); if (t.ias > t.vref + 15 && !(t.tek >= AC[F.type].nEng)) tips.push(`Fazla hızlıydın. Bu ağırlıkta hedef ${Math.round(t.vref + 5)} knot.`); } if ((F.konf.fren || 0) > .42) tips.push('Freni azar azar bas; pist uzun, ters itki işin çoğunu görür.'); if (F.konf.bank > 31 && F.nPax) tips.push('Dönüşlerde 25 dereceden fazla yatma.'); if (F.konf.turbKemersiz > 5) tips.push('Sallantıda kemer ışığını yak.');
    const rep = { no: F.no, from: F.from, to: F.to, inilen: t ? t.icao : '', type: F.type, tipAd: AC[F.type].ad, mode: F.mode, sc: F.sc || null, scAd: F.scAd || '', hat: `${AD(F.from)} – ${AD(F.divIcao || F.to)}`, baslik: acc ? 'Kaza' : F.denize ? 'İndik ama yerde suya girdik' : F.ditch ? F.tarla ? 'Araziye acil iniş: herkes kurtuldu' : 'Suya acil iniş: herkes kurtuldu' : F.rtoOk ? 'Kalkış iptali: doğru karar' : !t ? 'Uçuş yarıda kaldı' : t.govde ? 'Tekerlekler kapalı indin' : ['', 'Zor bir gün', 'Geliştirilmeli', 'İyi uçuş', 'Çok iyi uçuş', 'Kusursuz uçuş'][st],
      yildiz: st, puan, ok, parts, td: t ? clone(t) : null, inis: t ? { kelime: landWord(t.vs), ayr: L.ayr } : null, iyi, kotu, ipucu: tips.slice(0, 3), sat: Math.round(F.sat), yorumlar: F.yorum.slice(-5).reverse(), nPax: F.nPax, sureDk: Math.round(F.t / 60), gecikme: late, yakitKg: Math.round(used), neden: F.crash ? F.crash.neden || '' : '', hik: null, xp: 0, basarim: [], rekor: [], log: F.log };
    if (F.hik && F.hik.need && full && t) { const n = F.hik.need, won = ok && (!F.yanlis && !F.asil || F.divert === 'sağlık') && (n === 'zaman' ? late <= 10 : n === 'inis' ? t.vs < 280 : F.sat >= 72); rep.hik = { ad: F.hik.ad, ok: won, txt: won ? { zaman: 'Zamanında yetiştiler!', inis: 'Yumuşak iniş için alkışladılar.', konfor: 'Çok rahat bir yolculuk oldu.' }[n] : { zaman: 'Geç kaldılar.', inis: 'İnişten pek memnun kalmadılar.', konfor: 'Yolculuk onları yordu.' }[n] }; if (F.yuk) rep.hik.txt = won ? { zaman: 'Yük tam zamanında ulaştı.', inis: 'Yük tek çizik almadan indi.', konfor: 'Yük hiç sarsılmadı.' }[n] : { zaman: 'Yük geç kaldı.', inis: 'Sert iniş yükü sarstı.', konfor: 'Yük yolda çok sarsıldı.' }[n]; }
    if (rep.hik && rep.hik.ok && SON[F.hik.id]) rep.mektup = SON[F.hik.id]; if (F.ziyaret) rep.ziyaret = F.ziyaret; rep.soz = []; rep.gorev = F.gorev ? { ad: F.gorev.ad, k: F.gorev.k, sonuc: F.gorev.sonuc.slice() } : null; rep.yuk = F.yuk; rep.vip = F.vip;
    for (const p of parts) p.neden = p.puan >= 95 ? '' : p.k === 'gorev' ? F.gorev ? p.txt : p.txt.replace(/^./, c => c.toLocaleLowerCase('tr')) : p.k === 'kumanda' ? cmd.txt : why(p.k, t, L, V, late); rep.kumanda = cmd ? cmd.puan : null; const lost = parts.filter(p => p.neden).sort((a, b) => (100 - b.puan) * b.agirlik - (100 - a.puan) * a.agirlik)[0];
    const kum = F.kim.inis === 'cop' ? 'Uçağı yardımcı pilot indirdi: ücretin yatar ama elle inersen daha çok puan ve prim alırsın. ' : '', kay = puan > 98 ? '' : lost && lost.k !== 'kumanda' && (100 - lost.puan) * lost.agirlik / W > 1.5 ? `En çok puan kaybı: ${lost.neden}. ` : lost && lost.k === 'kumanda' && !kum ? `Tam puan için: ${F.kim.inis === 'oto' ? 'inişi elle yap' : F.kim.kalkis === 'cop' ? 'kalkışı elle yap' : 'kumandayı daha çok kendin tut'}. ` : '';
    rep.ozet = `${rep.baslik}. ${off ? `${(F.crash.neden || 'Uçak yere çarptı').replace(/\.$/, '').replace(/( Kaza)+$/, '')}. ` : t ? `Teker koyma ${Math.round(t.vs)} ft/dk: ${landWord(t.vs).toLocaleLowerCase('tr')}. ` : ''}${rep.hik ? `${rep.hik.ad}: ${rep.hik.txt} ` : ''}${acilIyi ? 'Acil durumda uçağı sağ salim indirdin: +10 puan. ' : ''}${kum}${tavan ? `Beşinci yıldız için ${tavan}. ` : ''}${acc ? '' : kay}${tipFor(rep.ipucu, acc || !kay ? '' : lost.k, t)}`.trim(); rep.satirlar = parts.map(p => ({ ad: p.neden ? `${p.ad}: ${p.neden}` : p.ad, val: `${p.puan} / 100` })); if (rep.gorev && rep.gorev.sonuc.length > 1) rep.satirlar.push(...rep.gorev.sonuc.map(q => ({ ad: `${q.ad}: ${q.txt}`, val: `${q.puan} / 100` }))); if (rep.mektup) rep.ozet += ` ${F.hik.ad} yazdı: “${rep.mektup.replace(/[“”]/g, '')}”`; return rep;
  }
  function money(rep) {
    if (FLT.is) { const g = FLT.gorev, K = [], y = Math.round(rep.yakitKg * TL.yakit), pay = rep.ok ? Math.round(g.ucret * (.55 + .15 * rep.yildiz - (rep.yildiz > 3 ? 0 : .05)) / 100) * 100 : 0; if (pay) K.push({ ad: 'Görev ücreti', tl: pay }); K.push({ ad: 'Yakıt', tl: -y }); const gel = pay; return { kalem: K, gelir: gel, gider: y, net: gel - y }; }
    const F = FLT, p = CAREER.filo.find(f => f.reg === F.reg), blk = F.arr - F.dep + clamp(rep.gecikme / 60, -.3, 1.5), big = cls(F.type), K0 = estimate(F.type, F.distNm, F.nPax, F.fare, Math.max(.4, blk), F.kargo, p ? p.sahip : 'kira', rep.yakitKg), gel = K0[0].tl, K = rep.ok ? K0 : K0.filter(k => k.tl < 0), add = (ad, v) => { if (Math.round(v)) K.push({ ad, tl: Math.round(v) }); };
    if (!rep.ok) { if (gel > 0 && F.nPax) add('Bilet iadesi masrafı', -gel * .15); if (F.crash) add('Sigorta muafiyeti', -TL.muafiyet); }
    else {
      if (rep.kumanda >= 60 && F.kim.inis === 'sen') add('Elle uçuş primi', gel * .1 * rep.kumanda / 100); if (F.vip) { if (rep.sat > 78) add('Misafirlerin bahşişi', gel * (rep.yildiz === 5 ? .3 : .15)); } else if (rep.yildiz === 5) add(F.yuk ? 'Kusursuz teslim primi' : 'Memnun yolcu primi', gel * .12); else if (rep.yildiz === 4) add(F.yuk ? 'İyi teslim primi' : 'Memnun yolcu primi', gel * .05); if (rep.sat < 45) add(F.yuk ? 'Hasarlı yük' : 'Şikâyet ve tazminat', -gel * .1); if (rep.gecikme > 20) add('Gecikme tazminatı', -Math.min(gel * .25, F.nPax * 12 * (rep.gecikme - 15))); if (rep.td && rep.td.vs > 600) add('Sert iniş muayenesi', -TL.muayene[big] * (rep.td.vs > 900 ? 2.5 : 1));
      if ((F.yanlis || F.asil) && F.divert !== 'sağlık') add('Yolcuları asıl varışa taşıma', -F.nPax * 700); if (F.yarali) add('Yaralı yolcu tazminatı', -90000); if (F.ditch) add('Sigorta muafiyeti', -TL.muafiyet * .5); if (rep.hik && rep.hik.ok) add(`Hikâye primi: ${rep.hik.ad}`, 15000 * F.hik.b + gel * .05); if (['flap', 'asiri'].some(k => F.ihlal[k] && F.ihlal[k].on)) add('Aşırı hız kontrolü', -TL.muayene[big] * .35);
    }
    const gelir = K.filter(k => k.tl > 0).reduce((s, k) => s + k.tl, 0), gider = -K.filter(k => k.tl < 0).reduce((s, k) => s + k.tl, 0); return { kalem: K, gelir, gider, net: gelir - gider };
  }
  const rank = xp => { let i = 0; RUTBE.forEach((q, j) => { if (xp >= q[0]) i = j; }); return { ad: RUTBE[i][1], i, xp, bu: RUTBE[i][0], sonraki: RUTBE[i + 1] ? RUTBE[i + 1][0] : null, sonrakiAd: RUTBE[i + 1] ? RUTBE[i + 1][1] : null }; };
  /** Ends the flight and books the result; emits 'ended' with the report. Callable at any time ("Uçuşu bitir"). A flight that never left the ground is cancelled free of charge. */
  function end() {
    const F = FLT; if (!F || F.done) return score; if (!CAREER) newCareer(); tickList(); const rep = build(), C = CAREER, t = F.td, pv = F.ph, iptal = !F.liftT && !F.crash && !F.rtoOk, i = C.ist; F.done = true; yrdGeri(F); if (F.kariyer) C.yarim = null; pbk = null; F.taxi = null; if (!F.crash) S.push = 0; F.ph = 'bitti'; BUS.emit('phase', { ph: 'bitti', prev: pv }); rep.iptal = iptal;
    if (iptal) { rep.baslik = 'Uçuş iptal edildi'; rep.ozet = 'Uçuş yerdeyken iptal edildi. Ceza yok.'; rep.yildiz = 0; rep.puan = 0; }
    else {
      if (F.mode === 'serbest' && !F.gorev && !t && !F.crash) { rep.baslik = 'Serbest uçuş bitti'; rep.ozet = 'Serbest uçuş bitti.'; }
      if (F.kariyer) {
        const m = rep.hesap = money(rep), eski = C.rutbe, p = C.filo.find(q => q.reg === F.reg), land = rep.inilen || F.to, hk = C.hat[hatKey(F.from, F.to)]; rep.para = m.net; C.para += m.net; i.gelir += m.gelir; i.gider += m.gider; if (!F.is) for (const [k, w] of [[land, .16], [F.from, .06]]) { const s = C.sehir[k] = C.sehir[k] || { p: 50, n: 0 }; s.p = Math.round(clamp(s.p + ((rep.yildiz - 1) * 25 - s.p) * w, 5, 100) * 10) / 10; if (k === land) s.n++; } C.itibar = clamp(C.itibar + ((rep.yildiz - 1) * 25 - C.itibar) * .08 - (F.crash && !F.ditch ? 12 : 0), 5, 100); C.yildiz = Math.round((1 + C.itibar / 25) * 10) / 10;
        if (p) { p.saat += F.arr - F.dep; p.inis++; p.kondisyon = F.crash ? 100 : Math.max(20, p.kondisyon - .6 - (t && t.vs > 600 ? 8 : t && t.vs > 400 ? 2 : 0)); } rep.xp = F.is ? (rep.ok ? Math.round(F.gorev.xp * (.4 + rep.yildiz * .15)) : 5) : rep.ok ? Math.round((rep.yildiz * 24 + F.distNm / 12 + (!i.apt[land] ? 30 : 0)) * (rep.kumanda === null ? 1 : .5 + rep.kumanda / 200)) : 5; C.xp += rep.xp; C.rutbe = rank(C.xp).ad; if (C.rutbe !== eski) { rep.terfi = C.rutbe; note(`Terfi: ${C.rutbe}!`, 'iyi'); }
        if (F.is && rep.ok) C.isler[F.is] = (C.isler[F.is] || 0) + 1; if (rep.ok) { i.yolcu += F.is ? 0 : F.nPax; if (APTS[land] && !F.is) C.loc = land; if (hk) hk.ucus++; } bank(); C.saat = Math.max(C.saat, F.arr) + .7; if (C.saat > 21.5) { rep.gunSonu = nextDay(); rep.ozet += ' Gün bitti; yarın yeni seferler var.'; } if (rep.terfi) rep.ozet = `Terfi ettin: ${rep.terfi}! ` + rep.ozet;
        rep.satirlar.push(...m.kalem.map(k => ({ ad: k.ad, val: k.tl })), { ad: 'Deneyim puanı', val: rep.xp });
        if (!F.is) sozIsle(rep); if (rank(C.xp).ad !== C.rutbe) { C.rutbe = rep.terfi = rank(C.xp).ad; note(`Terfi: ${C.rutbe}!`, 'iyi'); rep.ozet = `Terfi ettin: ${rep.terfi}! ` + rep.ozet; }
      }
      if (F.sc && rep.ok && rep.yildiz > (C.sc[F.sc] || 0)) C.sc[F.sc] = rep.yildiz;
      if (rep.ok || F.crash) {
        i.ucus++; if (F.crash && !F.ditch) i.kaza++; i.saat += F.t / 3600; i.yakit += rep.yakitKg; if (rep.ok) { i.nm += F.mode === 'inis' ? 10 : F.distNm; i.tip[F.type] = (i.tip[F.type] || 0) + 1; if (t && t.pist) i.apt[t.icao] = (i.apt[t.icao] || 0) + 1; } C.seri = rep.ok && rep.yildiz >= 4 ? C.seri + 1 : 0; C.sefer = i.ucus; C.saatler = Math.round(i.saat * 10) / 10; C.sonTip = F.type;
        C.defter.unshift({ gun: C.gun, no: F.no, from: F.from, to: rep.inilen || F.to, type: F.type, mode: F.is || F.sc || F.mode, yildiz: rep.yildiz, puan: rep.puan, fpm: t ? Math.round(t.vs) : null, pax: F.nPax, net: F.kariyer ? rep.para : null, dk: rep.sureDk, kaza: F.crash && !F.ditch ? 1 : 0 }); C.defter.length = Math.min(200, C.defter.length); if (F.kariyer) rep.hedef = hedefBak(rep);
      }
      if (t && t.pist && rep.ok && t.kim !== 'cop') { const K = C.rekor, rec = (k, v, low, ad) => { const o = K[k]; if (!o || (low ? v < o.v : v > o.v)) { if (o) rep.rekor.push(ad); K[k] = { v, no: F.no, apt: t.icao, type: F.type, gun: C.gun }; } }; rec('fpm', Math.round(t.vs), 1, `En yumuşak iniş: ${Math.round(t.vs)} ft/dk`); rec('puan', rep.puan, 0, `En yüksek puan: ${rep.puan}`); rec('ruzgar', t.cross, 0, `En sert yan rüzgâr: ${t.cross} knot`); if (F.mode === 'tam') rec('yol', F.distNm, 0, `En uzun uçuş: ${F.distNm} NM`); if (F.kariyer) rec('kar', rep.para, 0, `En kârlı uçuş: ${tl(rep.para)}`); }
    }
    offers = null; rep.basarim = checkAch(iptal ? null : rep); score = rep; BUS.emit('ended', rep); return rep;
  }
  function checkAch(rep) {
    const C = CAREER, F = FLT, out = [], t = rep && rep.td, i = C.ist, ok = rep && rep.ok && t && t.pist, own = ok && t.kim !== 'cop', el = ok && t.kim === 'sen', n = Object.keys(i.apt).length, got = (k, c) => { if (c && !C.basarim[k]) { C.basarim[k] = C.gun; out.push({ k, ad: BASARIM[k][0], txt: BASARIM[k][1] }); } }; got('filo', C.filo.length >= 3); got('bas', C.rutbe === 'Baş Pilot');
    if (rep) { got('ilk', ok); got('kadife', el && t.vs < 120); got('tereyag', el && t.vs < 60); got('bes', own && rep.yildiz === 5); got('ustust', C.seri >= 3); got('merkez', el && Math.abs(t.off) < 1); got('gece', ok && t.gece); got('sis', own && t.vis < 900); got('ruzgar', own && t.cross >= 20); got('firtina', own && t.wx === 'firtina'); got('tekmotor', own && t.tek === 1); got('planor', own && t.tek === AC[F.type].nEng); got('su', !!F.ditch && !F.tarla && !F.denize); got('pasgec', ok && F.ga > 0); got('genis', ok && wide(F.type)); }
    if (rep) { got('rize', ok && F.type === 'at76' && t.icao === 'LTFO'); got('balon', F.balonGor || F.gezi && F.gezi.bal > 0); got('tcas', F.tcasOk && rep.ok); got('a380', ok && F.type === 'a388'); got('kralice', ok && F.type === 'b748'); got('kargo', ok && F.yuk); got('vip', ok && F.vip && rep.hik && rep.hik.ok); got('okul', ok && F.is === 'ders' && F.gorev.sonuc.length >= 5); got('gosteri', ok && F.is === 'gosteri' && rep.yildiz >= 4); got('ses', F.is === 'ses' && F.gorev.sonuc.some(q => q.ad === 'Ses duvarı' && q.puan >= 60)); got('makas', own && F.makas && F.makas.gec); got('ariza', ok && F.ariza && F.ariza.bitti); got('hucre', ok && F.hucre && F.hucre.sec === 'dolan'); }
    const kac = l => l.filter(k => i.tip[k]).length; got('sozlesme', (C.sozBitti || 0) >= 5); got('sevgi', Object.values(C.sehir || {}).some(s => s.p > 80)); got('onlu', kac(Object.keys(AC)) >= 10); got('boeing', kac(['b738', 'b77w', 'b748']) >= 2); got('airbus', kac(['a20n', 'a359', 'a388']) >= 2); got('kesif', n >= 6); got('tumyurt', n >= Object.keys(APTS).length); got('yolcu1', i.yolcu >= 1000); got('yolcu2', i.yolcu >= 10000); got('senaryo', SC.every(s => s.is || C.sc[s.id])); for (const o of out) note(`Başarım: ${o.ad}`, 'iyi'); return out;
  }
  /** [{k, ad, txt, var (true when earned)}] */
  const achievements = () => Object.keys(BASARIM).map(k => ({ k, ad: BASARIM[k][0], txt: BASARIM[k][1], var: !!(CAREER && CAREER.basarim[k]) }));

  // =============================================================== life of the airline: contracts, goals, cities, news, logbook
  /** contracts: three small tasks run at any time; no deadline, a finished one pays and is replaced */
  const SOZ = {
    hat: s => `${AD(s.a)} ile ${AD(s.b)} arasında ${s.hedef} sefer yap.`, sehir: s => `${AD(s.a)} meydanına ${s.hedef} kez in.`, yumusak: s => `${s.hedef} kez 250 ft/dk altında, yumuşak in.`, zaman: s => `${s.hedef} seferi zamanında bitir.`,
    yolcu: s => `Toplam ${nfmt(s.hedef)} yolcu taşı.`, yildiz: s => `${s.hedef} uçuşta en az 4 yıldız al.`, kargo: s => `Kargo uçuşlarında ${nfmt(s.hedef / 1000, 0)} ton yük taşı.`, elle: s => `${s.hedef} inişi kendi elinle yap.`, gece: s => `${s.hedef} kez gece in.`
  };
  const SOZAD = { hat: 'Hat anlaşması', sehir: 'Şehir anlaşması', yumusak: 'Yumuşak iniş haftası', zaman: 'Dakiklik sözü', yolcu: 'Turizm acentesi', yildiz: 'Kalite belgesi', kargo: 'Kargo anlaşması', elle: 'Usta pilot programı', gece: 'Gece hattı' };
  function yeniSoz(r) {
    const C = CAREER, ids = Object.keys(APTS), T = C.filo.map(f => f.type), var_ = C.soz.map(s => s.tur), l = Object.keys(SOZ).filter(k => !var_.includes(k) && (k !== 'kargo' || T.includes('b748')) && (k !== 'gece' || C.ist.ucus > 6) && (k !== 'yildiz' || C.ist.ucus > 2)), tur = pick(l, r), kat = Math.max(1, Math.min(3, 1 + C.ist.ucus / 15)), s = { id: C.sozNo = (C.sozNo || 0) + 1, tur, n: 0, hedef: 2, odul: 0 };
    if (tur === 'hat' || tur === 'sehir') { s.a = C.loc; const ty = C.filo.length ? pick(T.filter(airliner).length ? T.filter(airliner) : ['b738'], r) : 'b738'; s.b = wpick(ids.filter(i => i !== s.a), r, i => uygun(ty, dist2(s.a, i))); if (tur === 'sehir') { s.a = s.b; delete s.b; } s.hedef = 2; s.odul = 2.4e5; }
    else { const q = { yumusak: [3, 2.4e5], zaman: [3, 2.2e5], yolcu: [Math.round(Math.min(900, 250 * kat) / 50) * 50, 2.6e5], yildiz: [3, 2.6e5], kargo: [150000, 6e5], elle: [3, 2.5e5], gece: [1, 2e5] }[tur]; s.hedef = q[0]; s.odul = q[1]; }
    s.odul = Math.round(s.odul * (.8 + .5 * r()) * kat / 5000) * 5000; return s;
  }
  function sozHazir() { const C = CAREER; if (!C || !C.basladi) return; const r = rng((C.tohum ^ Math.imul(C.sozNo || 0, 7331) ^ 0x51f3) >>> 0); C.soz = C.soz.filter(s => s && SOZ[s.tur] && (!s.a || APTS[s.a]) && (!s.b || APTS[s.b])); while (C.soz.length < 3) C.soz.push(yeniSoz(r)); }
  /** replaces a contract the player does not want */
  function sozDegis(id) { const C = CAREER, i = C.soz.findIndex(s => s.id === id); if (i < 0) return { ok: false, txt: 'Sözleşme bulunamadı.' }; C.soz.splice(i, 1); sozHazir(); offers = null; return { ok: true, txt: 'Yeni bir teklif geldi.' }; }
  function sozIsle(rep) {
    const C = CAREER, F = FLT, t = rep.td; if (!C.basladi || !rep.ok || !F.kariyer) return; sozHazir(); const land = rep.inilen || F.to;
    for (const s of C.soz) {
      const k = s.tur, ek = k === 'hat' ? (hatKey(s.a, s.b) === hatKey(F.from, land) ? 1 : 0) : k === 'sehir' ? (land === s.a && F.from !== land ? 1 : 0) : k === 'yumusak' ? (t && t.pist && t.vs < 250 ? 1 : 0) : k === 'zaman' ? (F.mode === 'tam' && rep.gecikme <= 5 ? 1 : 0) : k === 'yolcu' ? F.nPax : k === 'yildiz' ? (rep.yildiz >= 4 ? 1 : 0) : k === 'kargo' ? (F.yuk ? F.kargo : 0) : k === 'elle' ? (t && t.kim === 'sen' ? 1 : 0) : k === 'gece' ? (t && t.gece ? 1 : 0) : 0;
      if (!ek) continue; s.n = Math.min(s.hedef, s.n + ek); if (s.n >= s.hedef) { C.para += s.odul; C.xp += 20; C.sozBitti = (C.sozBitti || 0) + 1; s.bitti = 1; rep.soz.push({ ad: SOZAD[k], txt: SOZ[k](s), odul: s.odul }); rep.satirlar.push({ ad: `Sözleşme tamam: ${SOZAD[k]}`, val: s.odul }); note(`Sözleşme tamam: ${SOZAD[k]}. ${tl(s.odul)} kasada!`, 'iyi'); C.sehir[land] = C.sehir[land] || { p: 50, n: 0 }; C.sehir[land].p = Math.min(100, C.sehir[land].p + 5); } else rep.satirlar.push({ ad: `Sözleşme: ${SOZAD[k]}`, val: k === 'yolcu' ? `${nfmt(s.n)} / ${nfmt(s.hedef)}` : k === 'kargo' ? `${nfmt(s.n / 1000)} / ${nfmt(s.hedef / 1000)} ton` : `${s.n} / ${s.hedef}` });
    }
    C.soz = C.soz.filter(s => !s.bitti); sozHazir();
  }
  /** long goals: [name, sentence, value now, target, reward] */
  const HEDEF = {
    filo3: ['Küçük filo', 'Filonda üç uçak olsun.', C => C.filo.length, 3, 5e5], ucus25: ['Alışkanlık', '25 sefer tamamla.', C => C.ist.ucus, 25, 6e5], sehir4: ['Sevilen marka', 'Dört şehirde itibarın 65’i geçsin.', C => Object.values(C.sehir).filter(s => s.p >= 65).length, 4, 8e5], hat4: ['Hat ağı', 'Dört düzenli hat aç.', C => Object.keys(C.hat).length, 4, 8e5],
    kaptan: ['Dört çizgi', 'Kaptan rütbesine yüksel.', C => rank(C.xp).i, 2, 5e5], yolcu5: ['Beş bin yolcu', '5.000 yolcu taşı.', C => C.ist.yolcu, 5000, 1e6], jumbo: ['Gökyüzünün kraliçesi', 'Filona 747-8 kat.', C => C.filo.some(f => f.type === 'b748') ? 1 : 0, 1, 3e6], tip6: ['Her uçağın dili', 'Altı farklı tiple uç.', C => Object.keys(C.ist.tip).length, 6, 1e6], yurt: ['Bütün yurt', 'On iki meydanın hepsine in.', C => Object.keys(C.ist.apt).length, 12, 1.5e6], a380: ['Filonun tacı', 'Filona A380 kat.', C => C.filo.some(f => f.type === 'a388') ? 1 : 0, 1, 6e6], itibar85: ['En iyi havayolu', 'İtibarın 85’i geçsin.', C => C.itibar, 85, 2e6], ucus100: ['Yüzüncü sefer', '100 sefer tamamla.', C => C.ist.ucus, 100, 4e6]
  };
  const hedefVal = k => { const v = safe(() => HEDEF[k][2](CAREER), 0); return Number.isFinite(v) ? v : 0; };
  /** pays reached goals; → list of names */
  function hedefBak(rep) { const C = CAREER, out = []; if (!C.basladi) return out; for (const k in HEDEF) if (!C.hedef[k] && hedefVal(k) >= (k === 'yurt' ? Object.keys(APTS).length : HEDEF[k][3])) { C.hedef[k] = C.gun; C.para += HEDEF[k][4]; out.push(k); note(`Hedef tamam: ${HEDEF[k][0]}. ${tl(HEDEF[k][4])} ödül!`, 'iyi'); if (rep) rep.satirlar.push({ ad: `Hedef tamam: ${HEDEF[k][0]}`, val: HEDEF[k][4] }); } return out; }
  /** For the office screen: running contracts first, then the next long goals: [{id, tur:'soz'|'hedef', ad, txt, n, hedef, oran 0..1, odul, bitti}] */
  function hedefler(hepsi) {
    const C = CAREER; if (!C) return []; sozHazir(); const a = C.soz.map(s => ({ id: s.id, tur: 'soz', ad: SOZAD[s.tur], txt: SOZ[s.tur](s), n: s.n, hedef: s.hedef, oran: s.n / s.hedef, odul: s.odul, bitti: false })), b = Object.keys(HEDEF).map(k => { const [ad, txt, , h, o] = HEDEF[k], H1 = k === 'yurt' ? Object.keys(APTS).length : h, n = Math.min(H1, hedefVal(k)); return { id: k, tur: 'hedef', ad, txt, n: Math.floor(n), hedef: H1, oran: clamp(n / H1, 0, 1), odul: o, bitti: !!C.hedef[k] }; });
    return a.concat(hepsi ? b : b.filter(q => !q.bitti).slice(0, 4));
  }
  /** what the towns think of the airline: [{icao, ad, puan 0..100, sefer, soz}] best first */
  const sehirler = () => Object.keys(APTS).map(i => { const s = CAREER && CAREER.sehir[i] || { p: 50, n: 0 }; return { icao: i, ad: APTS[i].sehir, puan: Math.round(s.p), sefer: s.n, soz: !s.n ? 'Seni henüz tanımıyorlar' : s.p > 80 ? 'Sana hayranlar' : s.p > 62 ? 'Seni seviyorlar' : s.p > 42 ? 'Memnunlar' : 'Biraz kırgınlar' }; }).sort((a, b) => b.puan - a.puan || b.sefer - a.sefer);
  /** daily news line. C.haber = [{gun, txt}] newest first */
  function haberYaz(son) {
    const C = CAREER, r = rng((C.tohum ^ Math.imul(C.gun, 48271)) >>> 0), d = doyNow(), ay = ayOf(d), D = C.defter.filter(q => q.gun >= C.gun - 1 && q.net !== null), en = D.filter(q => q.fpm).sort((a, b) => a.fpm - b.fpm)[0], ct = sehirler().filter(s => s.sefer), l = [];
    if (son && son.kaza) l.push('Sigorta ekibi çalışıyor. İlay Airlines: “Herkes güvende, uçmaya devam ediyoruz.”'); if (en && en.fpm < 150) l.push(`${AD(en.to)} inişi konuşuluyor: “Yere değdiğimizi anlamadık.”`); if (ct[0] && ct[0].puan > 64) l.push(`${ct[0].ad} halkı İlay Airlines’ı seviyor: biletler erken bitiyor.`); const k = ct[ct.length - 1]; if (k && k.puan < 40) l.push(`${k.ad} yolcuları daha rahat uçuş istiyor. Güzel bir sefer gönüllerini alır.`);
    if (C.filo.some(f => f.type === 'a388')) l.push('A380 meydana inince herkes telefonunu çıkarıyor.'); if (C.filo.some(f => f.type === 'b748')) l.push('747’nin burnundan yük alması izlenmeye değer: bu hafta üç kez alkışlandı.'); if (C.seri >= 3) l.push(`Üst üste ${C.seri} güzel uçuş: kabin ekibi kaptanıyla övünüyor.`);
    const M = ['Yeni yılın ilk günleri: doğuda pistler karla kaplı.', 'Kar Van’a çok yakışıyor; pilotlar buz önlemeyi unutmuyor.', 'İlk çiçekler açtı, Kapadokya’da balon mevsimi başlıyor.', 'Kapadokya’da balonlar şafakta havalanıyor. Kaçırma.', 'Sahil otelleri dolmaya başladı: Dalaman ve Bodrum seferleri kârlı.', 'Okullar kapanıyor, tatil yolcusu geliyor.', 'Yaz ortası: sahil uçakları dolu, öğleden sonra fırtına bulutlarına dikkat.', 'Yayla mevsimi: Rize ve Trabzon biletleri kapışılıyor.', 'Tatilciler dönüyor, akşam uçakları kalabalık.', 'Kapadokya’da sonbahar ışığı: fotoğrafçılar yollarda.', 'Karadeniz’de yağmur başladı, Rize’de pist ıslak.', 'Yılın son ayı: erken karanlık, bol gece inişi.'];
    l.push(M[ay], M[ay]); l.push('Yeni tahta açıklandı: bugün hangi şehre?', 'Uçuş okulunda yer var: küçük uçakla keyifli bir ders seni bekliyor.', 'Akdeniz sahilinde hava gösterisi hazırlığı sürüyor.', 'Bakım ekibi gece boyu çalıştı: bütün uçaklar pırıl pırıl.', 'Kabin ekibinin yeni tarifi: seyirde sıcak simit ve çay.', 'Kule ekibi maket uçak yarışması düzenledi, birinci bir A380 yaptı.', 'Bir öğrenci sınıfı apronu gezdi. En çok motoru sevdiler.', 'Kayıp oyuncak ayı bulundu: koltuk 12A’dan sahibine uçtu.', 'Yakıt ekibi hatırlatıyor: yumuşak tırmanış, daha az yakıt.', 'Pilotların kahvaltı sohbeti: en güzel iniş hangi pistte?', 'Bozkır üstünde bulut denizi vardı, fotoğraflar elden ele dolaşıyor.', 'Terminalin önüne çiçek ekildi: gelen yolcular gülümsüyor.', 'Çocuklar soruyor: uçak nasıl havada kalıyor? Cevap kanatta.', 'Rüzgâr çorabı yenilendi. Kule: “Rengi hâlâ turuncu.”', 'Emekli bir kaptan meydana uğradı, eski defterini genç pilotlara gösterdi.'); const eski = C.haber.slice(0, 9).map(h => h.txt), n = l.filter(t => !eski.includes(t)), txt = (n.length ? n : l)[Math.min((n.length ? n : l).length - 1, Math.floor(Math.pow(r(), 1.4) * (n.length ? n : l).length))];
    C.haber.unshift({ gun: C.gun, txt }); C.haber.length = Math.min(12, C.haber.length); return txt;
  }
  /** the news of today: {gun, txt, eski:[…]} */
  function haber() { const C = CAREER; if (!C) return { gun: 1, txt: '', eski: [] }; if (!C.haber.length || C.haber[0].gun !== C.gun) haberYaz(null); return { gun: C.gun, txt: C.haber[0].txt, eski: C.haber.slice(1, 6) }; }
  /** Logbook: {toplam:[{ad,val}], tip:[{type,ad,n}], apt:[{icao,ad,n}], son:[last flights with text], rekor:[{ad,val}]} */
  function defter() {
    const C = CAREER, i = C.ist, D = C.defter, son8 = D.filter(q => q.fpm && !q.kaza).slice(0, 10), o = son8.length ? Math.round(son8.reduce((s, q) => s + q.fpm, 0) / son8.length) : 0, y = D.slice(0, 20).filter(q => q.yildiz), K = C.rekor;
    return { toplam: [{ ad: 'Uçuş', val: nfmt(i.ucus) }, { ad: 'Uçuş saati', val: nfmt(i.saat, 1) }, { ad: 'Yolcu', val: nfmt(i.yolcu) }, { ad: 'Yol', val: nfmt(i.nm) + ' deniz mili' }, { ad: 'Ortalama yıldız', val: y.length ? nfmt(y.reduce((s, q) => s + q.yildiz, 0) / y.length, 1) : '–' }, { ad: 'Son inişlerin ortalaması', val: o ? `${o} ft/dk` : '–' }, { ad: 'Pas geçme', val: nfmt(i.pas || 0) }, { ad: 'Sözleşme', val: nfmt(C.sozBitti || 0) }],
      tip: Object.keys(i.tip).filter(t => AC[t]).map(t => ({ type: t, ad: AC[t].kisa || AC[t].ad, n: i.tip[t] })).sort((a, b) => b.n - a.n), apt: Object.keys(i.apt).filter(k => APTS[k]).map(k => ({ icao: k, ad: AD(k), n: i.apt[k] })).sort((a, b) => b.n - a.n),
      son: D.slice(0, 30).map(q => Object.assign({ ad: q.from === q.to ? AD(q.from) : `${AD(q.from)} – ${AD(q.to)}`, tipAd: AC[q.type] ? AC[q.type].kisa || AC[q.type].ad : q.type }, q)), rekor: [K.fpm && { ad: 'En yumuşak iniş', val: `${K.fpm.v} ft/dk, ${AD(K.fpm.apt)}` }, K.puan && { ad: 'En yüksek puan', val: `${K.puan.v}` }, K.ruzgar && { ad: 'En sert yan rüzgâr', val: `${K.ruzgar.v} knot` }, K.yol && { ad: 'En uzun uçuş', val: `${nfmt(K.yol.v)} deniz mili` }, K.kar && { ad: 'En kârlı uçuş', val: tl(K.kar.v) }].filter(Boolean) };
  }
  /** Letter of a passenger after a good flight with a story */
  const SON = { futbol: 'Maçı 2-1 kazandık, gol sana!', gelin: 'Balayımız gökyüzünde başladı, teşekkürler.', ogrenci: 'Annem kapıda sarıldı, kokusunu özlemişim.', findik: 'Pazarlık tamam, bir çuval fındık yolda.', dede: 'Dedem herkese anlatıyor: ‘Bulutların üstüne çıktım.’', doktor: 'Ameliyat başarılı geçti. Bir hayat kurtuldu.', koro: 'Birinci olduk! Şarkıyı sana armağan ettik.', kayak: 'İlk izleri biz açtık!', kahvalti: 'Otlu peynir harikaydı, sana da ayırdık.', kedi: 'Kediler iki renkli gözleriyle bize baktı durdu.', tatil: 'Deniz tam hayalimizdeki gibi.', dalis: 'Tüpler sapasağlam, ilk dalışta kaplumbağa gördük.', kongre: 'Açılış konuşmasına tam vaktinde girdik.', halay: 'Halay üç saat sürdü, davul da sağlam.', dugun: 'Kınaya yetiştik, gelin ağladı, hepimiz güldük.', sef: 'Baklava tek parça, altın madalya bizim!', satranc: 'Yarıda kalan oyunu indikten sonra bitirdik.', film: 'Gün batımını yakaladık, sahne muhteşem oldu.', emekli: 'Kırk yıl sonra aynı sırada oturduk.', bebek: 'Dedesinin burnunu tuttu ve güldü.', cay: 'Fuardan ödülle döndük, çayın bizden.', balon: 'Balondan el salladık, belki sen de gördün.', foto: 'En güzel kare camdan çıktı.', yayla: 'Horonu kaçırmadık!', gurbet: 'On iki yıl sonra kapıyı annem açtı.', kaplumbaga: 'Bu gece otuz yavru denize ulaştı.', yelken: 'Rüzgâr bizden yanaydı, ikinci olduk.', pilotaday: 'Not defterime yazdım: “Ben de böyle ineceğim.”', evlilik: '“Evet” dedi! Bulutların üstünde!', robot: 'Robot finalde! Kablosu bile kopmadı.', kitap: 'Çocuklar en çok uzay kitabını sevdi.',
    v_yildiz: 'Uyumuşum bile. Seninle yine uçmak isterim.', v_is: 'İmza atıldı. Bu başarıda payın büyük.', v_orkestra: 'Kemanım yerinde, konser senin için.', v_doktor: 'Hasta uyandı, ailesi sana dua ediyor.', v_dugun: 'Elli yılın en güzel günüydü.', v_sampiyon: 'Davul zurna yarım saat susmadı.', v_sef: 'Pasta ayakta kaldı, düğün şahane geçti.', v_bilim: 'Kuyruklu yıldızı gördük. Bir daha yetmiş yıl sonra!' };
  /** jobs outside the timetable offered today: school, sightseeing, display (one or two a day, fixed pay, no aircraft needed) */
  function isTeklif(r) {
    const C = CAREER, out = []; if (!C.basladi || C.ist.ucus < 1) return out; const n = rank(C.xp).i, l = Object.keys(ISLER).filter(k => APTS[ISLER[k].apt] && (ISLER[k].rutbe || 0) <= n && !(GEZI[k] && GEZI[k].tod < C.saat - .95)), ders = C.isler.ders ? null : 'ders', a = ders || pick(l.filter(k => k !== 'ders' && ISLER[k].type === 'c172'), r), jet = n >= 1 && r() < .55 ? pick(l.filter(k => ISLER[k].type === 'f16'), r) : null;
    for (const k of [a, jet]) if (k && ISLER[k]) { const J = ISLER[k], G = GEZI[k], dep = G ? Math.max(G.tod, Math.min(C.saat + .2, G.tod + .5)) : Math.max(C.saat + .5, 9 + 4 * r()), w = Object.assign(makeWx(J.apt, 'acik', dep, doyNow(), rng(C.gun * 7 + 3)), { wind: 4, gust: 0, turb: .03, cells: false }), rw = runways(APTS[J.apt], J.type, w, true)[0].r.id; out.push({ id: `is${C.gun}_${C.ist.ucus}_${k}`, rwy: rw, rwyTo: rw, is: k, ozel: J.ad, no: J.k === 'ders' ? 'OKUL' : J.k === 'gezi' ? 'GEZİ' : 'GÖSTERİ', from: J.apt, to: J.apt, fromAd: AD(J.apt), toAd: J.ad, type: J.type, tipAd: AC[J.type].ad, dep: Math.round(dep * 12) / 12, arr: dep + .7, blokSaat: .7, distNm: 30, nPax: 0, wx0: w, wx1: w, hava0: 'Açık', hava1: 'Açık', hik: { id: 'is', ad: J.ad, txt: J.txt, n: 0, need: '' }, tahmin: { kalem: [{ ad: 'Görev ücreti', tl: J.ucret }], net: J.ucret }, kazanc: J.ucret, zorluk: J.type === 'f16' ? 4 : 1, kariyer: true, stand: 'Özel', doy: doyNow(), tohum: 1 }); }
    return out;
  }

  // =============================================================== save / load
  /** Plain JSON-safe object, versioned. Of a career flight in the air only the offer and the stage are kept (career.yarim); start() goes on from there. */
  function save() {
    if (!CAREER) newCareer(); const F = FLT; const yer = S.gnd && F && F.liftT && F.td;          // landed but not yet at the stand: the flight goes on with the final
    if (F && F.kariyer && !F.done && !F.terk) CAREER.yarim = S.crash || S.gnd && !yer || !F.liftT ? null : { id: F.ofr, o: sefer0 && sefer0.id === F.ofr ? clone(sefer0) : null, sat: Math.round(F.sat), g: yer ? 10 : Math.round(F.dtg), w: yer ? 'final' : F.ph === 'tırmanış' && !F.goAround && S.alt < F.crzFt - 4000 && F.dtg > F.todNm + 15 ? 'tirmanis' : F.dtg > F.todNm + 10 ? 'seyir' : F.dtg > 13 ? 'yaklasma' : 'final' }; return { app: 'ilay-airlines', v: 1, t: Date.now(), career: clone(CAREER) };
  }
  /** Accepts the object or its JSON string; returns true when the career was restored. Bad data changes nothing. */
  function load(d) {
    try {
      if (typeof d === 'string') d = JSON.parse(d); const c = d && d.career; if (!c || d.app !== 'ilay-airlines' || !(d.v >= 1) || !Number.isFinite(c.para) || !Array.isArray(c.filo)) return false;
      const keep = CAREER, b = clone(newCareer({ tohum: 1 })), m = Object.assign({}, b, clone(c)), obj = o => o && typeof o === 'object' && !Array.isArray(o); CAREER = keep; m.ist = Object.assign({}, b.ist, obj(c.ist) ? clone(c.ist) : {}); for (const k in b.ist) if (typeof m.ist[k] !== typeof b.ist[k] || m.ist[k] === null) m.ist[k] = b.ist[k];
      for (const k in b) { if (Array.isArray(b[k])) { if (!Array.isArray(m[k])) m[k] = b[k]; } else if (obj(b[k])) { if (!obj(m[k])) m[k] = b[k]; } else if (typeof b[k] === 'number' ? !Number.isFinite(m[k]) : typeof m[k] !== typeof b[k]) m[k] = b[k]; }
      m.filo = m.filo.filter(f => f && AC[f.type] && f.reg); if (!m.filo.length) m.filo = b.filo; if (!APTS[m.loc]) m.loc = b.loc; for (const k in m.sehir) if (!m.sehir[k] || !Number.isFinite(m.sehir[k].p)) delete m.sehir[k]; m.haber = m.haber.filter(h => h && h.txt); if (!AC[m.sonTip]) m.sonTip = m.filo[0].type; m.itibar = clamp(m.itibar, 5, 100); m.rutbe = rank(m.xp).ad; m.v = 1; CAREER = m; offers = null; return true;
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
    hint, hintObj, clrAlt, apGo, handLand, gaGo, checklist, info: info2, guide, gates, pushback, engines, door, boardNow, cabinService, announced, pa, hizNow: () => { const F = FLT; if (!F || S.gnd) return 0; const v = safe(() => iasOf(planSpd()), 0); return Number.isFinite(v) ? Math.round(v / 10) * 10 : 0; }, fire, haber, hedefler, sozDegis, sehirler, defter, kilit: kilitOf, isler: ISLER, isBasla, eveDon, pistDolu, sirada, kuyruk, tcas, mesgul, dolas, raGo, acilAlcal, motorAd, saatYon, flA, yok, fireHandle, choices, choose, divert, goAround, nearest: nearestDiv, final, vs, profAlt, pointAt, lateMin, finSpd, cls, tasOf, makeWx, wxText, windOn, hhmm, spell, tl, scoreLanding, route, taxiNames, holdPt, holdNow, helped, viol, seed(n) { R = rng(n >>> 0); }
  };
})();
